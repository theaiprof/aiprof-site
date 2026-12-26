/* Teacher-only pages. The repository is public, so teaching notes are committed only in encrypted form.
   teacher-src/ (git-ignored) holds the readable pages; the matching public path gets a sign-in page with the
   encrypted copy inside. Every teacher has a personal code that unlocks the shared content key.

   node tools/teacher.js init   --codes FILE [--count 200]   make a new code register (refuses to overwrite)
   node tools/teacher.js lock   --codes FILE [--new-key]     encrypt teacher-src/ into the site and rewrite the key list
   node tools/teacher.js unlock --codes FILE | --code CODE   restore teacher-src/ from the encrypted pages
   To withdraw a code: set its status to "revoked" in the register, then run lock with --new-key.
   Never commit the register or teacher-src/. MIT licence. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'teacher-src'), RING = path.join(ROOT, 'assets/data/teacher-keys.json');
const ITER = 150000, ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; };
const has = n => process.argv.includes('--' + n);
const die = m => { console.error(m); process.exit(1); };
const norm = c => c.toUpperCase().replace(/[^A-Z0-9]/g, '');
const b64 = b => Buffer.from(b).toString('base64');
function derive(code, salt, iter) { return crypto.pbkdf2Sync(norm(code), salt, iter, 64, 'sha512'); }
function seal(key, buf, aad) { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv); c.setAAD(Buffer.from(aad)); return b64(Buffer.concat([iv, c.update(buf), c.final(), c.getAuthTag()])); }
function open(key, s, aad) { const b = Buffer.from(s, 'base64'), d = crypto.createDecipheriv('aes-256-gcm', key, b.subarray(0, 12)); d.setAAD(Buffer.from(aad)); d.setAuthTag(b.subarray(-16)); return Buffer.concat([d.update(b.subarray(12, -16)), d.final()]); }
function newCode() { let s = ''; while (s.length < 12) { const b = crypto.randomBytes(1)[0]; if (b < 248) s += ABC[b % 31]; } return s.match(/.{4}/g).join('-'); }
function parseCSV(t) {
  const rows = []; let row = [], f = '', q = false; t = t.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; } else f += c; }
  if (f || row.length) { row.push(f); rows.push(row); }
  const h = rows.shift().map(x => x.trim().toLowerCase()); return rows.filter(r => r.join('')).map(r => Object.fromEntries(h.map((k, i) => [k, (r[i] || '').trim()])));
}
function register() { const f = arg('codes'); if (!f || !fs.existsSync(f)) die('Give the code register: --codes FILE'); return parseCSV(fs.readFileSync(f, 'utf8')); }
function masterFrom(codes) {
  const ring = JSON.parse(fs.readFileSync(RING)), salt = Buffer.from(ring.salt, 'base64');
  for (const c of codes) { const d = derive(c, salt, ring.iter), id = d.subarray(0, 8).toString('hex'); if (ring.keys[id]) return open(d.subarray(32), ring.keys[id], id).subarray(0, 32); }
  die('No code in the register opens the current key list.');
}
function walk(d, out = []) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p, out) : out.push(path.relative(SRC, p).split(path.sep).join('/')); } return out; }
const RE_DATA = /<script type="application\/json" id="locked">(.*?)<\/script>/s;

function stub(rel, title, data, pack, kase) {
  const up = '../'.repeat(rel.split('/').length - 1);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>For registered teachers: ${title}</title>
<meta name="robots" content="noindex">
<meta name="aiprof-locked" content="1">
<link rel="icon" type="image/svg+xml" href="${up}assets/img/logo-mark.svg">
<link rel="stylesheet" href="${up}assets/sim.css">
</head>
<body>
<header><a class="wm" href="${up}">The AI Prof</a></header>
<main>
<section class="card" id="gate">
<p class="tag">Registered teachers</p>
<h1 style="margin-top:8px">${title}</h1>
<p>This page gives away the answers, so it opens only with a teacher code.</p>
<form id="gate-form">
<label for="gate-code"><b>Your teacher code</b></label>
<input id="gate-code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" style="display:block;width:100%;max-width:320px;min-height:48px;margin:6px 0 10px;padding:0 12px;font:inherit;letter-spacing:.06em;border:1px solid var(--muted);border-radius:4px">
<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" id="gate-keep" style="width:20px;height:20px"> Remember me on this device (not on a shared or lab computer)</label>
<div class="row"><button class="primary" id="gate-go">Open</button></div>
<p id="gate-msg" role="alert" class="neg"></p>
</form>
<noscript><p>This page needs JavaScript.</p></noscript>
<p>No code yet? <a href="${up}teachers/#access">Ask for teacher access</a>. It is free.</p>
<p class="note">Student? ${kase ? 'You need only the case. <a href="./">Read the case</a>.' : pack ? 'Play the simulation first: your learning note opens when you finish. <a href="./">Go to the simulation</a>.' : '<a href="' + up + 'simulations/">Go to the simulations</a>.'}</p>
</section>
</main>
<script type="application/json" id="locked">${data}</script>
<script src="${up}assets/js/teacher-gate.js" data-root="${up}" data-path="${rel}"></script>
</body>
</html>
`;
}

const cmd = process.argv[2];
if (cmd === 'init') {
  const f = arg('codes') || die('--codes FILE'); if (fs.existsSync(f)) die('Register already exists: ' + f);
  const n = +(arg('count') || 200), rows = ['no,code,status,name,email,college,issued_on,notes', `0,${newCode()},issued,Owner,,,,Your own code. Never share it.`];
  for (let i = 1; i <= n; i++) rows.push(`${i},${newCode()},free,,,,,`);
  fs.writeFileSync(f, rows.join('\r\n') + '\r\n', { mode: 0o600 }); console.log('Wrote', n + 1, 'codes');
} else if (cmd === 'lock') {
  const reg = register(), live = reg.filter(r => r.status !== 'revoked');
  if (new Set(reg.map(r => norm(r.code))).size !== reg.length) die('Duplicate code in the register.');
  if (reg.some(r => norm(r.code).length < 12)) die('Every code needs 12 characters.');
  if (!fs.existsSync(SRC)) die('teacher-src/ is missing. Run unlock first.');
  const fresh = has('new-key') || !fs.existsSync(RING);
  const master = fresh ? crypto.randomBytes(32) : masterFrom(live.map(r => r.code));
  const files = walk(SRC);
  if (!fresh) { const known = JSON.parse(fs.readFileSync(RING)).files || []; const gone = known.filter(f => !files.includes(f)); if (gone.length) die('Missing from teacher-src/: ' + gone.join(', ')); }
  const shared = [];
  for (const rel of files) {
    if (!rel.endsWith('.html')) { shared.push([rel, fs.readFileSync(path.join(SRC, rel))]); continue; }
    const src = fs.readFileSync(path.join(SRC, rel)), t = /<title>(.*?)<\/title>/s.exec(src), title = t ? t[1].replace(/ [—|] The AI Prof$/, '') : 'Teaching note';
    const out = path.join(ROOT, rel); fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, stub(rel, title, seal(master, src, rel), rel.startsWith('simulations/'), rel.startsWith('cases/')));
  }
  const salt = crypto.randomBytes(16), keys = {};
  for (const r of live) { const d = derive(r.code, salt, ITER), id = d.subarray(0, 8).toString('hex'); const no = Buffer.alloc(2); no.writeUInt16BE(+r.no); keys[id] = seal(d.subarray(32), Buffer.concat([master, no]), id); }
  const sorted = Object.fromEntries(Object.keys(keys).sort().map(k => [k, keys[k]]));
  fs.writeFileSync(RING, JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), files, keys: sorted }) + '\n');
  fs.writeFileSync(path.join(ROOT, 'tools/teacher-src.enc.json'), JSON.stringify(Object.fromEntries(shared.map(([r, b]) => [r, seal(master, b, r)]))) + '\n');
  console.log('Locked', files.length, 'files for', live.length, 'codes', fresh ? '(new key)' : '');
} else if (cmd === 'unlock') {
  const master = masterFrom(arg('code') ? [arg('code')] : register().filter(r => r.status !== 'revoked').map(r => r.code));
  const enc = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/teacher-src.enc.json'))), files = JSON.parse(fs.readFileSync(RING)).files;
  for (const rel of files) {
    const data = enc[rel] || RE_DATA.exec(fs.readFileSync(path.join(ROOT, rel), 'utf8'))[1], out = path.join(SRC, rel);
    fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, open(master, data, rel));
  }
  console.log('Restored', files.length, 'files to teacher-src/');
} else die('Use: init, lock or unlock. See the top of this file.');
