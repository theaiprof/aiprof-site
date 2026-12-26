/* AI Prof classroom: sign-in, classes, attempts, feedback. Cloudflare Worker + D1. MIT licence.
   Pages come from the site repository at a fixed commit (SITE_BASE). No secret lives in this file. */
const SIMS = {
  'SIM-011': { t: 'The Stranger Test: The Night Shift', p: 'simulations/sim-011-stranger-test/', f: 'solo.html', max: 100, min: -100, k: ['nightshift.v1'] },
  'SIM-012': { t: 'Initiating Coverage: Fingerprints', p: 'simulations/sim-012-initiating-coverage/', f: 'fingerprints.html', max: 50, min: 0, k: ['aiprof.sim012.fingerprints.v1'] },
  'SIM-013': { t: 'Tint War: Eight Quarters', p: 'simulations/sim-013-tint-war/', f: 'eightquarters.html', max: 40, min: 0, k: [] },
  'SIM-014': { t: 'Review Cycle: Early Warning', p: 'simulations/sim-014-review-cycle/', f: 'earlywarning.html', max: 500, min: 0, k: ['earlywarning.v1'] },
  'SIM-002': { t: 'Zero-Sum Trading', p: 'simulations/sim-002-zero-sum-trading/', f: 'solo-play.html', k: [] },
  'SIM-003': { t: "Empty Rooms Don't Keep", p: 'simulations/sim-003-empty-rooms/', f: 'play.html', k: [] },
  'SIM-004': { t: 'Mind the Gap', p: 'simulations/sim-004-mind-the-gap/', f: 'play.html', k: [] },
  'SIM-005': { t: 'Seven Ps, One Promise', p: 'simulations/sim-005-seven-ps/', f: 'play.html', k: [] },
  'SIM-006': { t: 'Chai Cart Economics', p: 'simulations/sim-006-chai-cart/', f: 'play.html', k: [] },
  'SIM-007': { t: 'The Kirana Ledger', p: 'simulations/sim-007-kirana-ledger/', f: 'play.html', k: [] },
  'SIM-008': { t: 'Capital Call', p: 'simulations/sim-008-capital-call/', f: 'play.html', k: [] },
  'SIM-009': { t: 'First Team', p: 'simulations/sim-009-first-team/', f: 'play.html', k: [] },
  'SIM-010': { t: 'Last Berth', p: 'simulations/sim-010-last-berth/', f: 'play.html', k: [] },
  'SIM-015': { t: 'Trace', p: 'simulations/sim-015-trace/', f: 'play.html', k: [] },
  'SIM-016': { t: 'Cut the Crowd', p: 'simulations/sim-016-cut-the-crowd/', f: 'play.html', k: [] },
  'SIM-018': { t: 'Kaun Lega?', p: 'simulations/sim-018-kaun-lega/', f: 'shadow.html', k: [] },
  'SIM-019': { t: 'Shelf Life', p: 'simulations/sim-019-shelf-life/', f: 'unboxed.html', k: [] },
  'SIM-020': { t: 'Gate to Galli', p: 'simulations/sim-020-gate-to-galli/', f: 'ratelist.html', k: [] },
  'SIM-021': { t: 'Cut Through', p: 'simulations/sim-021-cut-through/', f: 'thumbstop.html', k: [] }
};
/* a simulation without max saves only that it was finished, and the time taken */
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', json: 'application/json', webp: 'image/webp', png: 'image/png', ico: 'image/x-icon' };
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', DAY = 86400;
const now = () => Math.floor(Date.now() / 1000);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
function rand(n) { let s = ''; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < 248 && s.length < n) s += ABC[b % 31]; return s; }
const norm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const mail = e => String(e || '').trim().toLowerCase();
const okMail = e => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/.test(e) && e.length < 120;
const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
class Bad extends Error { constructor(m, s = 400) { super(m); this.s = s; } }
const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...h } });

async function session(req, env) {
  const m = /(?:^|;\s*)sid=([a-f0-9]{64})/.exec(req.headers.get('cookie') || ''); if (!m) return null;
  const u = await env.DB.prepare("SELECT s.id sid, s.class_id scope, u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.expires>? AND u.status='active'").bind(await sha(m[1]), now()).first();
  if (u && u.scope) { u.scopes = [...(u.scope > 0 ? [u.scope] : []), ...(await all(env, 'SELECT class_id c FROM session_scopes WHERE session_id=?', u.sid)).map(x => x.c)]; u.sj = JSON.stringify(u.scopes); }
  return u;
}
/* a student who signs in with a PIN sees only the classes that this PIN opened */
const may = (u, id) => !u.scope || u.scopes.includes(+id);
const MINE = '(? IS NULL OR c.id IN (SELECT value FROM json_each(?)))';
const scopeOps = (env, sid, ids) => ids.map(i => env.DB.prepare('INSERT OR IGNORE INTO session_scopes(session_id,class_id) VALUES(?,?)').bind(sid, i));
async function signIn(env, userId, scopes, url) {
  const scope = scopes ? -1 : null, t = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.batch([
    env.DB.prepare('INSERT INTO sessions(id,user_id,class_id,expires) VALUES(?,?,?,?)').bind(await sha(t), userId, scope, now() + 30 * DAY), ...scopeOps(env, await sha(t), scopes || []),
    env.DB.prepare('UPDATE users SET last_seen=? WHERE id=?').bind(now(), userId)]);
  return json({ ok: 1 }, 200, { 'set-cookie': `sid=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * DAY}${url.protocol === 'https:' ? '; Secure' : ''}` });
}
/* the same student on the same phone: add the class to the sign-in they already have */
async function enter(req, env, userId, ids, url) {
  const u = await session(req, env);
  if (u && u.scope && u.id === userId) { await env.DB.batch(scopeOps(env, u.sid, ids.filter(i => !u.scopes.includes(i))).concat(env.DB.prepare('UPDATE users SET last_seen=? WHERE id=?').bind(now(), userId))); return json({ ok: 1 }); }
  return signIn(env, userId, ids, url);
}
async function userFor(env, email, name) {
  await env.DB.prepare('INSERT OR IGNORE INTO users(email,name,created_at) VALUES(?,?,?)').bind(email, name || null, now()).run();
  return env.DB.prepare('SELECT * FROM users WHERE email=?').bind(email).first();
}
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function google(token, env) {
  if (!env.GOOGLE_CLIENT_ID) throw new Bad('Google sign-in is not switched on yet.');
  const [h, p, s] = String(token || '').split('.'); if (!s) throw new Bad('Sign-in failed. Try again.', 401);
  const dec = x => JSON.parse(new TextDecoder().decode(b64u(x))), head = dec(h), c = dec(p);
  const keys = (await (await fetch(env.GOOGLE_CERTS || 'https://www.googleapis.com/oauth2/v3/certs', { cf: { cacheTtl: 3600 } })).json()).keys, k = keys.find(x => x.kid === head.kid);
  if (!k || head.alg !== 'RS256') throw new Bad('Sign-in failed. Try again.', 401);
  const key = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(s), new TextEncoder().encode(h + '.' + p));
  if (!ok || c.aud !== env.GOOGLE_CLIENT_ID || !/^(https:\/\/)?accounts\.google\.com$/.test(c.iss) || c.exp < now() || !c.email_verified) throw new Bad('Sign-in failed. Try again.', 401);
  return c;
}
const teach = u => (u.role === 'teacher' || u.role === 'owner') && !u.scope;
async function own(env, u, id) {
  const c = teach(u) && await env.DB.prepare('SELECT * FROM classes WHERE id=? AND teacher_id=?').bind(+id || 0, u.id).first();
  if (!c) throw new Bad('Class not found.', 404); return c;
}
async function memberOf(env, u, classId) {
  if (!may(u, classId)) throw new Bad('Class not found.', 404);
  const m = await env.DB.prepare('SELECT * FROM members WHERE class_id=? AND user_id=? AND removed_at IS NULL').bind(+classId || 0, u.id).first();
  if (!m) throw new Bad('Class not found.', 404); return m;
}
/* wrong tries, counted per person or per network */
async function brake(env, key, max, secs) {
  const f = await env.DB.prepare('SELECT count(*) n FROM login_fails WHERE email=? AND at>?').bind(key, now() - secs).first();
  if (f.n >= max) throw new Bad('Too many tries. Wait a little and try again.', 429);
}
const miss = (env, key) => env.DB.prepare('INSERT INTO login_fails(email,at) VALUES(?,?)').bind(key, now()).run();
const net = async req => 'net:' + (await sha(req.headers.get('cf-connecting-ip') || 'local')).slice(0, 20);
/* student PINs: slow to compute, salted with the email, so one PIN can open all of a student's classes.
   A teacher who resets a PIN changes it for their own class only. (Old ones, p$, were salted per class.) */
async function pinHash(email, pin, classId) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  return (classId ? 'p$' : 'q$') + hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('aiprof|' + (classId ? classId + '|' : '') + email), iterations: 10000 }, k, 256));
}
/* sections and tutorial groups: the teacher makes the list, so "a", "Sec A" and "Section A" all become "A" */
const lst = v => String(v || '').split(',').map(x => x.trim().replace(/\s+/g, ' ').slice(0, 30)).filter(Boolean);
const plain = v => String(v || '').toLowerCase().trim().replace(/^((tutorial|section|sec|group|grp|tut)(?=[\s.:-]|\d|$)[\s.:-]*)+/, '').replace(/[^\p{L}\p{N}]/gu, '');
const pick = (list, v) => { const k = plain(v); return (k && list.find(x => plain(x) === k)) || null; };
const merge = (list, more) => { const o = []; for (const x of [...list, ...more]) if (x && plain(x) && !pick(o, x)) o.push(x); return o.slice(0, 40); };
/* puts the names in rows into the class's own spelling, and adds new ones to the class list */
async function tidy(env, c, vals, col) {
  const list = merge(lst(c[col]), vals.flatMap(lst)); if (list.length !== lst(c[col]).length) { await env.DB.prepare(`UPDATE classes SET ${col}=? WHERE id=?`).bind(list.join(','), c.id).run(); c[col] = list.join(','); }
  return v => pick(list, v);
}
const isDay = v => /^\d{4}-\d\d-\d\d$/.test(v || '') ? v : null, dayAfter = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
/* every class gets a deletion date: the teacher's, or 30 days after it ends, or seven months from now */
const goneOn = b => isDay(b.delete_on) || dayAfter(isDay(b.ends_on) || new Date().toISOString().slice(0, 10), isDay(b.ends_on) ? 30 : 210);
const domains = v => [...new Set(String(v || '').toLowerCase().split(/[\s,;]+/).map(x => x.replace(/^.*@/, '')).filter(x => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(x)))].slice(0, 5).join(',') || null;
const okPin = p => /^\d{6}$/.test(p) && !/^(\d)\1+$/.test(p) && !'01234567890'.includes(p) && !'09876543210'.includes(p);
const okDomain = (c, e) => { const l = String(c.domains || '').split(',').filter(Boolean), d = e.split('@')[1] || ''; return !l.length || l.some(x => d === x || d.endsWith('.' + x)); };
async function classByCode(req, env, code) {
  /* a right code always works, so one person's wrong tries cannot shut out a whole college network */
  const c = norm(code).length === 6 && await env.DB.prepare('SELECT * FROM classes WHERE code=? AND archived_at IS NULL').bind(norm(code)).first();
  if (!c) { const key = await net(req); await brake(env, key, 60, 900); await miss(env, key); throw new Bad('No class has that code. Check it with your teacher.', 404); }
  return c;
}
/* join_open: 0 closed, 1 anyone with the class code (and the right email ending), 2 only emails on the teacher's list */
async function mayJoin(env, c, e) {
  if (c.join_open === 2) { if (!await env.DB.prepare('SELECT 1 x FROM roster WHERE class_id=? AND email=?').bind(c.id, e).first()) throw new Bad('This email is not on the class list. Use the email you gave your teacher, or ask your teacher to add this one.', 403); return; }
  if (!c.join_open) throw new Bad('Joining is closed for this class. Ask your teacher.', 403);
  if (!okDomain(c, e)) throw new Bad('Use your college email. It should end with ' + c.domains.split(',').join(' or ') + '.', 403);
}
async function addMember(env, c, u, b) {
  const nick = str(b.nickname, 20).replace(/[<>]/g, ''); if (nick.length < 2 || nick.includes('@')) throw new Bad('Choose a nickname of 2 to 20 letters. Do not use your email.');
  if (!b.agree) throw new Bad('Please read the notice and tick the box.');
  const old = await env.DB.prepare('SELECT id,removed_at FROM members WHERE class_id=? AND user_id=?').bind(c.id, u.id).first();
  if (old) throw new Bad(old.removed_at ? 'Your teacher has removed you from this class.' : 'You are already in this class. Sign in with your PIN.');
  if (await env.DB.prepare('SELECT 1 x FROM members WHERE class_id=? AND lower(nickname)=lower(?)').bind(c.id, nick).first()) throw new Bad('That nickname is taken. Try another.');
  const r = await env.DB.prepare('SELECT * FROM roster WHERE class_id=? AND email=?').bind(c.id, u.email).first() || {}, name = r.name || str(b.name, 80) || u.name, secs = lst(c.sections), sec = pick(secs, r.section) || pick(secs, b.section) || r.section || null, grps = lst(c.groups), grp = pick(grps, r.tutorial_group) || pick(grps, b.group) || r.tutorial_group || null;
  if (secs.length && !sec) throw new Bad('Choose your section.');
  if (!name) throw new Bad('Write your full name.');
  await env.DB.batch([
    env.DB.prepare('INSERT INTO roster(class_id,email,name,section,tutorial_group) VALUES(?,?,?,?,?) ON CONFLICT(class_id,email) DO UPDATE SET name=excluded.name, section=excluded.section, tutorial_group=excluded.tutorial_group').bind(c.id, u.email, name, sec, grp),
    env.DB.prepare('INSERT INTO members(class_id,user_id,nickname,section,tutorial_group,joined_at) VALUES(?,?,?,?,?,?)').bind(c.id, u.id, nick, sec, grp, now()),
    env.DB.prepare("INSERT OR REPLACE INTO consents(user_id,class_id,kind,version,given,at) VALUES(?,?,'notice','2',1,?)").bind(u.id, c.id, now())]);
}
const all = async (env, q, ...b) => (await env.DB.prepare(q).bind(...b).all()).results;
const log = (env, u, a, c, t) => env.DB.prepare('INSERT INTO access_log(user_id,action,class_id,target,at) VALUES(?,?,?,?,?)').bind(u.id, a, c || null, t || null, now()).run();
const A_COLS = 'a.id,a.assignment_id,a.member_id,a.attempt_no,a.started_at,a.finished_at,a.active_seconds,a.score,a.score_max,a.late,a.offline,a.received_at';
const ts = v => v === '' || v == null ? null : Number.isFinite(+v) ? Math.floor(+v) : null;

async function api(req, env, url) {
  const path = url.pathname.slice(5), post = req.method === 'POST';
  let b = {};
  if (post) {
    if (req.headers.get('x-class') !== '1' || (req.headers.get('origin') && req.headers.get('origin') !== url.origin)) throw new Bad('Not allowed.', 403);
    const t = await req.text(); if (t.length > (path === 'teacher/register' ? 700000 : 300000)) throw new Bad('Too much data.', 413);
    try { b = t ? JSON.parse(t) : {}; } catch { throw new Bad('Bad request.'); }
    if (!b || typeof b !== 'object') throw new Bad('Bad request.');
  }
  if (path === 'health') return json({ ok: true, classes: (await env.DB.prepare('SELECT count(*) n FROM classes').first()).n });
  if (path === 'login/code' && post) {
    const e = mail(b.email), code = await sha(norm(b.code)), t = now();
    const s = await env.DB.prepare("SELECT * FROM users WHERE email=? AND code_hash=? AND status='active'").bind(e, code).first();
    if (s) return signIn(env, s.id, null, url);
    const q = await env.DB.prepare('SELECT status,reason FROM teacher_requests WHERE email=? AND code_hash=?').bind(e, code).first();
    if (q && q.status === 'pending') throw new Bad('Your registration is waiting to be checked. Please try again later.', 403);
    if (q && q.status === 'rejected') throw new Bad('Your registration was not accepted' + (q.reason ? ': ' + q.reason : '.') + ' You may register again.', 403);
    /* codes hold about 59 random bits, so a right code always works: no one can lock another person out */
    const f = await env.DB.prepare('SELECT count(*) n FROM login_fails WHERE email=? AND at>?').bind(e, t - 900).first();
    if (f.n >= 8) throw new Bad('Too many wrong tries. Wait 15 minutes.', 429);
    await env.DB.prepare('INSERT INTO login_fails(email,at) VALUES(?,?)').bind(e.slice(0, 120), t).run();
    throw new Bad('That email and code do not match.', 401);
  }
  /* students: college email + class code. A new student joins at once; a known one gives the PIN they chose. */
  if (path === 'join/check' && post) {
    const e = mail(b.email); if (!okMail(e)) throw new Bad('Check the email address.');
    const c = await classByCode(req, env, b.code);
    const m = await env.DB.prepare('SELECT m.removed_at,u.google_sub g,(SELECT r.code_hash FROM roster r WHERE r.class_id=m.class_id AND r.email=u.email) h FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=? AND u.email=?').bind(c.id, e).first();
    if (m && m.removed_at) throw new Bad('Your teacher has removed you from this class.', 403);
    if (!m) await mayJoin(env, c, e);
    const secs = m ? [] : await all(env, 'SELECT DISTINCT section FROM members WHERE class_id=? AND removed_at IS NULL AND section IS NOT NULL ORDER BY 1 LIMIT 12', c.id);
    return json({ known: !!m, nopin: !!m && !m.h && !m.g, sections: lst(c.sections), groups: lst(c.groups), class: { name: c.name, course: c.course, notice_name: c.notice_name, notice_contact: c.notice_contact, delete_on: c.delete_on } });
  }
  if (path === 'join/new' && post) {
    const e = mail(b.email); if (!okMail(e)) throw new Bad('Check the email address.');
    const c = await classByCode(req, env, b.code), pin = str(b.pin, 12); await mayJoin(env, c, e);
    if (!okPin(pin)) throw new Bad('Choose a PIN of 6 digits that is not simple, like 123456 or 111111.');
    if (!str(b.name, 80)) throw new Bad('Write your full name.');
    const u = await userFor(env, e, str(b.name, 80)); if (u.status !== 'active') throw new Bad('This account is not active.', 403);
    await addMember(env, c, u, b);
    await env.DB.prepare('UPDATE roster SET code_hash=? WHERE class_id=? AND email=?').bind(await pinHash(e, pin), c.id, e).run();
    return enter(req, env, u.id, [c.id], url);
  }
  if (path === 'join/pin' && post) { /* a class brought back from a backup has no PINs: the student chooses one again */
    const e = mail(b.email), c = await classByCode(req, env, b.code), pin = str(b.pin, 12); if (!okPin(pin)) throw new Bad('Choose a PIN of 6 digits that is not simple, like 123456 or 111111.');
    const r = await env.DB.prepare("UPDATE roster SET code_hash=? WHERE class_id=? AND email=? AND code_hash IS NULL AND EXISTS(SELECT 1 FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=roster.class_id AND u.email=roster.email AND m.removed_at IS NULL AND u.google_sub IS NULL AND u.status='active') RETURNING email").bind(await pinHash(e, pin), c.id, e).first();
    if (!r) throw new Bad('This email already has a PIN. Sign in with it, or ask your teacher for a new one.', 403);
    return enter(req, env, (await env.DB.prepare('SELECT id FROM users WHERE email=?').bind(e).first()).id, [c.id], url);
  }
  if (path === 'login/pin' && post) { /* the class code is not needed: the PIN opens every class it belongs to */
    const e = mail(b.email), key = `pin:${e}`.slice(0, 140), pin = str(b.pin, 12); await brake(env, key, 8, 900);
    const l = await all(env, "SELECT r.class_id c,r.code_hash h,u.id FROM roster r JOIN users u ON u.email=r.email JOIN members m ON m.class_id=r.class_id AND m.user_id=u.id AND m.removed_at IS NULL JOIN classes c ON c.id=r.class_id WHERE r.email=? AND r.code_hash IS NOT NULL AND c.archived_at IS NULL AND u.status='active' ORDER BY r.class_id DESC", e);
    const h = await pinHash(e, pin), ok = l.filter(r => r.h === h);
    if (!ok.length) for (const r of l.filter(r => r.h.startsWith('p$')).slice(0, 3)) if (r.h === await pinHash(e, pin, r.c)) { ok.push(r); await env.DB.prepare('UPDATE roster SET code_hash=? WHERE class_id=? AND email=?').bind(h, r.c, e).run(); }
    if (!ok.length) { await miss(env, key); throw new Bad('That email and PIN do not match. If you forgot the PIN, ask your teacher for a new one.', 401); }
    return enter(req, env, ok[0].id, ok.map(r => r.c), url);
  }
  /* teachers register with a college ID card; the owner checks it */
  if (path === 'teacher/register' && post) {
    const e = mail(b.email), name = str(b.name, 80), college = str(b.college, 120), dept = str(b.dept, 80), photo = String(b.photo || ''), key = 'reg:' + await net(req);
    if (!okMail(e)) throw new Bad('Check the email address.'); if (name.length < 3 || college.length < 3) throw new Bad('Write your full name and your college.');
    if (!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(photo) || photo.length > 640000) throw new Bad('Add a clear photo of your college ID card.');
    if (!b.agree) throw new Bad('Please read the notice and tick the box.');
    await brake(env, key, 40, DAY);
    if ((await env.DB.prepare("SELECT count(*) n FROM teacher_requests WHERE status='pending'").first()).n >= 200) throw new Bad('Registration is full for now. Please write to hey@aiprof.org.in.', 429);
    if (await env.DB.prepare("SELECT 1 x FROM teacher_requests WHERE email=? AND status='pending'").bind(e).first()) throw new Bad('This email is already waiting to be checked.');
    if (await env.DB.prepare("SELECT 1 x FROM users WHERE email=? AND role IN ('teacher','owner')").bind(e).first()) throw new Bad('This email already has a teacher account. If you lost your code, write to hey@aiprof.org.in.');
    const code = rand(12); await miss(env, key);
    await env.DB.prepare("INSERT INTO teacher_requests(email,name,college,dept,code_hash,photo,status,created_at) VALUES(?,?,?,?,?,?,'pending',?)").bind(e, name, college, dept || null, await sha(code), photo, now()).run();
    return json({ code: code.match(/.{4}/g).join('-') });
  }
  if (path === 'login/google' && post) {
    const c = await google(b.credential, env), e = mail(c.email); let u = await userFor(env, e, c.name);
    if (u.google_sub && u.google_sub !== c.sub) throw new Bad('This email is linked to another Google account. Ask your teacher.', 403);
    if (u.status !== 'active') throw new Bad('This account is not active.', 403);
    await env.DB.prepare('UPDATE users SET google_sub=?, name=coalesce(?,name) WHERE id=?').bind(c.sub, c.name || null, u.id).run();
    return signIn(env, u.id, null, url);
  }
  const u = await session(req, env);
  if (path === 'me' && !u) return json({ user: null, google: env.GOOGLE_CLIENT_ID || null });
  if (!u) throw new Bad('Please sign in.', 401);
  if (path === 'me') {
    const joined = await all(env, "SELECT c.id,c.name,c.course,c.college,c.term,m.nickname,(SELECT count(*) FROM assignments s WHERE s.class_id=c.id AND (s.opens_at IS NULL OR s.opens_at<=?) AND (s.section IS NULL OR lower(s.section)=lower(coalesce(m.section,''))) AND NOT EXISTS(SELECT 1 FROM attempts a WHERE a.assignment_id=s.id AND a.member_id=m.id AND a.finished_at IS NOT NULL)) todo,(SELECT count(*) FROM feedback f WHERE f.member_id=m.id AND f.opened_at IS NULL) unread " + 'FROM members m JOIN classes c ON c.id=m.class_id WHERE m.user_id=? AND m.removed_at IS NULL AND c.archived_at IS NULL AND ' + MINE + ' ORDER BY c.id DESC', now(), u.id, u.sj || null, u.sj || null);
    const invited = u.scope ? [] : await all(env, 'SELECT c.id,c.name,c.course,c.notice_name,c.notice_contact,c.delete_on,c.sections,c.groups FROM roster r JOIN classes c ON c.id=r.class_id WHERE r.email=? AND c.archived_at IS NULL AND NOT EXISTS(SELECT 1 FROM members m WHERE m.class_id=c.id AND m.user_id=?)', u.email, u.id);
    const teaches = teach(u) ? await all(env, 'SELECT c.*, (SELECT count(*) FROM roster r WHERE r.class_id=c.id) listed, (SELECT count(*) FROM members m WHERE m.class_id=c.id AND m.removed_at IS NULL) joined, (SELECT count(*) FROM assignments a WHERE a.class_id=c.id) nsims FROM classes c WHERE teacher_id=? ORDER BY id DESC', u.id) : [];
    if (teaches.length) { const l = await all(env, 'SELECT DISTINCT a.class_id c,a.sim_id s FROM assignments a JOIN classes c ON c.id=a.class_id WHERE c.teacher_id=?', u.id); for (const c of teaches) c.simlist = l.filter(x => x.c === c.id).map(x => x.s); }
    const notes = teach(u) && !!await env.DB.prepare("SELECT 1 x FROM settings WHERE k='notes'").first();
    return json({ notes, user: { email: u.email, name: u.name, role: u.scope ? 'student' : u.role }, joined, invited, teaches, google: env.GOOGLE_CLIENT_ID || null, sims: Object.fromEntries(Object.entries(SIMS).map(([k, v]) => [k, v.t])), scored: Object.keys(SIMS).filter(k => SIMS[k].max), play: Object.fromEntries(Object.entries(SIMS).map(([k, v]) => [k, v.p + v.f])) });
  }
  if (path === 'logout' && post) { await env.DB.prepare('DELETE FROM sessions WHERE id=?').bind(u.sid).run(); return json({ ok: 1 }, 200, { 'set-cookie': 'sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' }); }
  if (path === 'teachers' && post) {
    if (u.role !== 'owner' || u.scope) throw new Bad('Not allowed.', 403);
    const e = mail(b.email); if (!okMail(e)) throw new Bad('Check the email address.');
    const t = await userFor(env, e, str(b.name, 80)), code = rand(12); if (t.role === 'owner') throw new Bad('That is the owner account.');
    await env.DB.prepare("UPDATE users SET role='teacher', status='active', code_hash=? WHERE id=?").bind(await sha(code), t.id).run(); await log(env, u, 'teacher-added', null, e);
    return json({ email: e, code: code.match(/.{4}/g).join('-') });
  }
  if (path.startsWith('teachers/')) {
    if (u.role !== 'owner' || u.scope) throw new Bad('Not allowed.', 403);
    let q;
    if (path === 'teachers/list' && !post) {
      await env.DB.prepare("UPDATE teacher_requests SET photo=NULL, status='rejected', reason='No decision in 30 days.', decided_at=? WHERE status='pending' AND created_at<?").bind(now(), now() - 30 * DAY).run();
      const [pending, teachers] = await Promise.all([
        all(env, "SELECT id,email,name,college,dept,created_at FROM teacher_requests WHERE status='pending' ORDER BY id"),
        all(env, "SELECT u.id,u.email,u.name,u.status,u.last_seen,(SELECT college FROM teacher_requests t WHERE t.email=u.email AND t.status='approved' ORDER BY id DESC LIMIT 1) college,(SELECT count(*) FROM classes c WHERE c.teacher_id=u.id) classes FROM users u WHERE u.role='teacher' ORDER BY u.id DESC LIMIT 500")]);
      return json({ pending, teachers });
    }
    if (!post && (q = /^teachers\/photo\/(\d+)$/.exec(path))) { const r = await env.DB.prepare('SELECT photo FROM teacher_requests WHERE id=?').bind(+q[1]).first(); if (!r || !r.photo) throw new Bad('The photo has been deleted.', 404); await log(env, u, 'id-card-viewed', null, q[1]); return json({ photo: r.photo }); }
    if (path === 'teachers/decide' && post) {
      const r = await env.DB.prepare("SELECT * FROM teacher_requests WHERE id=? AND status='pending'").bind(+b.id || 0).first(); if (!r) throw new Bad('Already decided.', 404);
      const ops = [env.DB.prepare('UPDATE teacher_requests SET status=?, reason=?, photo=NULL, decided_at=? WHERE id=?').bind(b.ok ? 'approved' : 'rejected', b.ok ? null : str(b.reason, 200) || null, now(), r.id)];
      if (b.ok) { const t = await userFor(env, r.email, r.name); if (t.role === 'owner') throw new Bad('That is the owner account.'); ops.push(env.DB.prepare("UPDATE users SET role='teacher', status='active', name=?, code_hash=? WHERE id=?").bind(r.name, r.code_hash, t.id)); }
      await env.DB.batch(ops); await log(env, u, b.ok ? 'teacher-approved' : 'teacher-rejected', null, r.email); return json({ ok: 1 });
    }
    if (path === 'teachers/block' && post) { const r = await env.DB.prepare("UPDATE users SET status=? WHERE id=? AND role='teacher' RETURNING email").bind(b.block ? 'blocked' : 'active', +b.id || 0).first(); if (!r) throw new Bad('Teacher not found.', 404); await log(env, u, b.block ? 'teacher-blocked' : 'teacher-unblocked', null, r.email); return json({ ok: 1 }); }
    throw new Bad('Not found.', 404);
  }
  if (path === 'classes' && post) {
    if (!teach(u)) throw new Bad('Not allowed.', 403);
    const name = str(b.name, 80); if (!name) throw new Bad('Give the class a name.');
    const r = await env.DB.prepare('INSERT INTO classes(teacher_id,name,course,code,starts_on,ends_on,delete_on,notice_name,notice_contact,created_at,domains,join_open,college,term,sections,groups) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id')
      .bind(u.id, name, str(b.course, 80), rand(6), isDay(b.starts_on), isDay(b.ends_on), goneOn(b), str(b.notice_name, 80) || u.name || 'Your teacher', str(b.notice_contact, 120) || 'hey@aiprof.org.in', now(), domains(b.domains), +b.join_open === 2 ? 2 : 1, str(b.college, 120) || null, str(b.term, 40) || null, merge([], lst(b.sections)).join(',') || null, merge([], lst(b.groups)).join(',') || null).first();
    return json({ id: r.id });
  }
  if (path === 'join' && post) {
    let c; /* already signed in with Google: by class code, or because the teacher listed this email */
    if (b.class_id && !norm(b.code)) { c = await env.DB.prepare('SELECT c.* FROM classes c JOIN roster r ON r.class_id=c.id WHERE c.id=? AND r.email=? AND c.archived_at IS NULL').bind(+b.class_id, u.email).first(); if (!c) throw new Bad('Class not found.', 404); }
    else { c = await classByCode(req, env, b.code); await mayJoin(env, c, u.email); }
    await addMember(env, c, u, b);
    if (u.scope) await env.DB.batch([...scopeOps(env, u.sid, [c.id]), env.DB.prepare("UPDATE roster SET code_hash=(SELECT r.code_hash FROM roster r WHERE r.email=roster.email AND r.class_id IN (SELECT value FROM json_each(?)) AND r.code_hash LIKE 'q$%' LIMIT 1) WHERE class_id=? AND email=?").bind(u.sj, c.id, u.email)]);
    return json({ id: c.id });
  }
  if (path === 'restore' && post) { /* first half: a new class from a backup file, with its own code */
    if (!teach(u)) throw new Bad('Not allowed.', 403);
    const k = b.class || {}, A = (Array.isArray(b.assignments) ? b.assignments : []).filter(a => SIMS[a.sim_id]).slice(0, 100), M = (Array.isArray(b.members) ? b.members : []).filter(m => okMail(mail(m.email))).slice(0, 1000).map(m => ({ ...m, email: mail(m.email), nickname: str(m.nickname, 20) || 'Player' + m.id })), R = (Array.isArray(b.roster) ? b.roster : []).filter(r => okMail(mail(r.email))).slice(0, 1000).map(r => ({ ...r, email: mail(r.email) }));
    if (!k.name) throw new Bad('This is not a class backup file.');
    const t = now(), future = isDay(k.delete_on) > new Date().toISOString().slice(0, 10) ? k.delete_on : null, id = (await env.DB.prepare('INSERT INTO classes(teacher_id,name,course,code,starts_on,ends_on,delete_on,notice_name,notice_contact,created_at,domains,join_open,college,term,sections,groups) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id').bind(u.id, str(k.name, 66) + ' (from backup)', str(k.course, 80) || null, rand(6), isDay(k.starts_on), isDay(k.ends_on), future || goneOn({}), str(k.notice_name, 80) || u.name || 'Your teacher', str(k.notice_contact, 120) || 'hey@aiprof.org.in', t, domains(k.domains), [0, 1, 2].includes(k.join_open) ? k.join_open : 1, str(k.college, 120) || null, str(k.term, 40) || null, lst(k.sections).join(',') || null, lst(k.groups).join(',') || null).first()).id;
    const jm = JSON.stringify(M), jr = JSON.stringify([...R, ...M.filter(m => !R.some(r => r.email === m.email))]), ja = JSON.stringify(A);
    await env.DB.batch([
      env.DB.prepare("INSERT OR IGNORE INTO roster(class_id,email,name,section,tutorial_group) SELECT ?,value->>'email',value->>'name',value->>'section',value->>'tutorial_group' FROM json_each(?)").bind(id, jr),
      env.DB.prepare("INSERT OR IGNORE INTO users(email,name,created_at) SELECT value->>'email',value->>'name',? FROM json_each(?)").bind(t, jm),
      env.DB.prepare("INSERT OR IGNORE INTO members(class_id,user_id,nickname,section,tutorial_group,teacher_note,joined_at,removed_at) SELECT ?,u.id,value->>'nickname',value->>'section',value->>'tutorial_group',value->>'teacher_note',coalesce(value->>'joined_at',?),value->>'removed_at' FROM json_each(?) JOIN users u ON u.email=value->>'email'").bind(id, t, jm),
      env.DB.prepare("INSERT INTO assignments(class_id,sim_id,sim_variant,opens_at,due_at,max_attempts,reveal,leaderboard,created_at,section) SELECT ?,value->>'sim_id','class',value->>'opens_at',value->>'due_at',coalesce(value->>'max_attempts',3),'after_finish',coalesce(value->>'leaderboard','off'),?,value->>'section' FROM json_each(?) ORDER BY key").bind(id, t, ja)]);
    const [nm, na] = await Promise.all([all(env, 'SELECT m.id,u.email FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=?', id), all(env, 'SELECT id FROM assignments WHERE class_id=? ORDER BY id', id)]);
    await log(env, u, 'class-restored', id); return json({ id, members: Object.fromEntries(nm.map(x => [x.email, x.id])), assignments: Object.fromEntries(na.map((x, i) => [A[i].id, x.id])) });
  }
  if (path === 'notes/key' && post) { /* the owner connects the locked teaching notes once; the key stays on the server */
    if (u.role !== 'owner' || u.scope) throw new Bad('Not allowed.', 403);
    if (!/^[A-Za-z0-9+/]{43}=$/.test(b.key || '')) throw new Bad('That code did not work.');
    try { await unlock(env, 'teachers/notes/index.html', b.key); } catch (e) { throw new Bad('That code does not open the notes.'); }
    await env.DB.prepare("INSERT OR REPLACE INTO settings(k,v) VALUES('notes',?)").bind(b.key).run(); await log(env, u, 'notes-connected'); return json({ ok: 1 });
  }
  /* add one simulation to several classes at once */
  if (path === 'library/add' && post) {
    if (!teach(u)) throw new Bad('Not allowed.', 403); if (!SIMS[b.sim_id]) throw new Bad('Choose a simulation.');
    const j = JSON.stringify((Array.isArray(b.classes) ? b.classes : []).map(Number).filter(Boolean).slice(0, 100)); if (j === '[]') throw new Bad('Choose at least one class.');
    const r = await env.DB.prepare("INSERT INTO assignments(class_id,sim_id,sim_variant,opens_at,due_at,max_attempts,reveal,leaderboard,created_at) SELECT c.id,?,'class',?,?,?,'after_finish','off',? FROM classes c WHERE c.teacher_id=? AND c.archived_at IS NULL AND c.id IN (SELECT value FROM json_each(?)) AND NOT EXISTS(SELECT 1 FROM assignments a WHERE a.class_id=c.id AND a.sim_id=? AND a.section IS NULL)").bind(b.sim_id, ts(b.opens_at), ts(b.due_at), Math.min(20, Math.max(1, +b.max_attempts || 3)), now(), u.id, j, b.sim_id).run();
    return json({ added: r.meta.changes });
  }
  let m;
  if ((m = /^class\/(\d+)(?:\/([a-z]+))?$/.exec(path))) {
    const c = await own(env, u, m[1]), what = m[2] || '';
    if (!post && what === '') {
      const [members, assignments, attempts, feedback, roster] = await Promise.all([
        all(env, 'SELECT m.id,m.nickname,m.section,m.tutorial_group,m.teacher_note,m.joined_at,m.removed_at,u.email,coalesce(r.name,u.name) name,u.last_seen FROM members m JOIN users u ON u.id=m.user_id LEFT JOIN roster r ON r.class_id=m.class_id AND r.email=u.email WHERE m.class_id=?', c.id),
        all(env, 'SELECT * FROM assignments WHERE class_id=? ORDER BY id', c.id),
        all(env, `SELECT ${A_COLS} FROM attempts a JOIN assignments s ON s.id=a.assignment_id WHERE s.class_id=? ORDER BY a.id`, c.id),
        all(env, 'SELECT id,member_id,batch,body,created_at,opened_at FROM feedback WHERE class_id=? ORDER BY id', c.id),
        all(env, 'SELECT email,name,section,tutorial_group,1 x FROM roster WHERE class_id=? ORDER BY email', c.id)]);
      await log(env, u, 'class-opened', c.id);
      return json({ class: c, members, assignments, attempts, feedback, roster, now: now() });
    }
    if (!post && what === 'live') { const s = +url.searchParams.get('since') || 0; return json({ attempts: await all(env, `SELECT ${A_COLS} FROM attempts a JOIN assignments s ON s.id=a.assignment_id WHERE s.class_id=? AND a.received_at>=?`, c.id, s), joined: (await env.DB.prepare('SELECT count(*) n FROM members WHERE class_id=?').bind(c.id).first()).n, now: now() }); }
    if (!post && what === 'decisions') return json({ decisions: await all(env, 'SELECT d.* FROM decisions d JOIN attempts a ON a.id=d.attempt_id JOIN assignments s ON s.id=a.assignment_id WHERE s.class_id=? AND d.attempt_id>?', c.id, +url.searchParams.get('after') || 0) });
    if (!post) throw new Bad('Not found.', 404);
    if (what === 'roster') {
      const seen = new Set(), rows = (Array.isArray(b.rows) ? b.rows : []).slice(0, 500).map(r => ({ e: mail(r.email), n: str(r.name, 80), s: str(r.section, 30), g: str(r.tutorial_group, 30) })).filter(r => okMail(r.e) && !seen.has(r.e) && seen.add(r.e));
      if (!rows.length) throw new Bad('No valid emails found. The first row must have a column named email.');
      const S = await tidy(env, c, rows.map(r => r.s.replace(/,/g, ' ')), 'sections'), G = await tidy(env, c, rows.map(r => r.g.replace(/,/g, ' ')), 'groups'); rows.forEach(r => { r.s = S(r.s) || ''; r.g = G(r.g) || ''; });
      const j = JSON.stringify(rows);
      await env.DB.batch([
        env.DB.prepare("INSERT INTO roster(class_id,email,name,section,tutorial_group) SELECT ?, value->>'e', nullif(value->>'n',''), nullif(value->>'s',''), nullif(value->>'g','') FROM json_each(?) WHERE true ON CONFLICT(class_id,email) DO UPDATE SET name=coalesce(excluded.name,name), section=coalesce(excluded.section,section), tutorial_group=coalesce(excluded.tutorial_group,tutorial_group)").bind(c.id, j),
        env.DB.prepare('UPDATE members SET section=r.section, tutorial_group=r.tutorial_group FROM roster r, users u WHERE members.class_id=? AND u.id=members.user_id AND r.class_id=members.class_id AND r.email=u.email').bind(c.id)]);
      return json({ added: rows.length });
    }
    if (what === 'settings') {
      if (b.new_code) await env.DB.prepare('UPDATE classes SET code=? WHERE id=?').bind(rand(6), c.id).run();
      else await env.DB.prepare('UPDATE classes SET join_open=?, domains=? WHERE id=?').bind([0, 1, 2].includes(+b.join_open) ? +b.join_open : 1, domains(b.domains), c.id).run();
      return json({ ok: 1 });
    }
    if (what === 'unlist') { /* only someone who has not joined; a member is removed instead */
      const r = await env.DB.prepare('DELETE FROM roster WHERE class_id=? AND email=? AND NOT EXISTS(SELECT 1 FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=roster.class_id AND u.email=roster.email) RETURNING email').bind(c.id, mail(b.email)).first();
      if (!r) throw new Bad('That student has joined already. Remove them under Students.'); return json({ ok: 1 });
    }
    if (what === 'lists') { /* a section that has students in it stays on the list */
      const use = k => all(env, `SELECT DISTINCT ${k} v FROM members WHERE class_id=? AND ${k} IS NOT NULL AND removed_at IS NULL`, c.id), [us, ug] = await Promise.all([use('section'), use('tutorial_group')]);
      const s = merge(lst(b.sections), us.map(x => x.v)), g = merge(lst(b.groups), ug.map(x => x.v));
      await env.DB.prepare('UPDATE classes SET sections=?, groups=? WHERE id=?').bind(s.join(',') || null, g.join(',') || null, c.id).run(); return json({ sections: s, groups: g });
    }
    if (what === 'backup') { await env.DB.prepare('UPDATE classes SET backup_at=? WHERE id=?').bind(now(), c.id).run(); await log(env, u, 'backup', c.id); return json({ ok: 1 }); }
    if (what === 'fill') { /* second half of bringing back a backup: attempts, then choices, then feedback */
      const part = n => JSON.stringify((Array.isArray(b[n]) ? b[n] : []).slice(0, 1500)), K = `r${c.id}-`;
      if (b.attempts) await env.DB.prepare("INSERT OR IGNORE INTO attempts(assignment_id,member_id,attempt_no,client_key,started_at,finished_at,active_seconds,score,score_max,late,offline,received_at) SELECT s.id,m.id,value->>'n',?||(value->>'o'),value->>'b',value->>'f',value->>'t',value->>'s',value->>'x',coalesce(value->>'l',0),coalesce(value->>'w',0),coalesce(value->>'r',value->>'b') FROM json_each(?) JOIN assignments s ON s.id=value->>'a' AND s.class_id=? JOIN members m ON m.id=value->>'m' AND m.class_id=?").bind(K, part('attempts'), c.id, c.id).run();
      if (b.decisions) await env.DB.prepare("INSERT OR IGNORE INTO decisions(attempt_id,seq,decision,concept,choice,points,points_max) SELECT a.id,value->>'q',value->>'d',value->>'c',value->>'x',value->>'p',value->>'m' FROM json_each(?) JOIN attempts a ON a.client_key=?||(value->>'o')").bind(part('decisions'), K).run();
      if (b.feedback) await env.DB.prepare("INSERT INTO feedback(class_id,member_id,kind,batch,body,created_at,opened_at) SELECT ?,m.id,'teacher',value->>'g',substr(value->>'y',1,3000),value->>'t',value->>'u' FROM json_each(?) JOIN members m ON m.id=value->>'m' AND m.class_id=?").bind(c.id, part('feedback'), c.id).run();
      return json({ ok: 1 });
    }
    if (what === 'edit') {
      const name = str(b.name, 80); if (!name) throw new Bad('Give the class a name.');
      await env.DB.prepare('UPDATE classes SET name=?,course=?,college=?,term=?,notice_name=?,notice_contact=?,delete_on=? WHERE id=?').bind(name, str(b.course, 80) || null, str(b.college, 120) || null, str(b.term, 40) || null, str(b.notice_name, 80) || u.name || 'Your teacher', str(b.notice_contact, 120) || 'hey@aiprof.org.in', isDay(b.delete_on) || c.delete_on || goneOn({ ends_on: c.ends_on }), c.id).run(); return json({ ok: 1 });
    }
    if (what === 'copy') { /* same simulations and settings, no students */
      const name = str(b.name, 80); if (!name) throw new Bad('Give the new class a name.');
      const r = await env.DB.prepare('INSERT INTO classes(teacher_id,name,course,code,starts_on,ends_on,delete_on,notice_name,notice_contact,created_at,domains,join_open,college,term,sections,groups) SELECT teacher_id,?,course,?,starts_on,ends_on,delete_on,notice_name,notice_contact,?,domains,CASE WHEN join_open=2 THEN 2 ELSE 1 END,college,term,sections,groups FROM classes WHERE id=? RETURNING id').bind(name, rand(6), now(), c.id).first();
      await env.DB.prepare('INSERT INTO assignments(class_id,sim_id,sim_variant,opens_at,due_at,max_attempts,reveal,leaderboard,created_at,section) SELECT ?,sim_id,sim_variant,opens_at,due_at,max_attempts,reveal,leaderboard,?,section FROM assignments WHERE class_id=? ORDER BY id').bind(r.id, now(), c.id).run(); return json({ id: r.id });
    }
    if (what === 'archive') { await env.DB.prepare('UPDATE classes SET archived_at=? WHERE id=?').bind(b.on ? now() : null, c.id).run(); return json({ ok: 1 }); }
    if (what === 'unassign') {
      const r = await env.DB.prepare('DELETE FROM assignments WHERE id=? AND class_id=? AND NOT EXISTS(SELECT 1 FROM attempts a WHERE a.assignment_id=assignments.id) RETURNING id').bind(+b.id || 0, c.id).first();
      if (!r) throw new Bad('Students have already played this, so it stays with their records.'); return json({ ok: 1 });
    }
    if (what === 'pin') {
      const r = await env.DB.prepare('SELECT u.id,u.email FROM members m JOIN users u ON u.id=m.user_id WHERE m.id=? AND m.class_id=?').bind(+b.id || 0, c.id).first(); if (!r) throw new Bad('Student not found.', 404);
      let pin; do pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0'); while (!okPin(pin));
      await env.DB.batch([env.DB.prepare('UPDATE roster SET code_hash=? WHERE class_id=? AND email=?').bind(await pinHash(r.email, pin), c.id, r.email), env.DB.prepare('DELETE FROM session_scopes WHERE class_id=? AND session_id IN (SELECT id FROM sessions WHERE user_id=?)').bind(c.id, r.id), env.DB.prepare('DELETE FROM sessions WHERE user_id=? AND class_id=?').bind(r.id, c.id), env.DB.prepare('DELETE FROM login_fails WHERE email=?').bind(`pin:${r.email}`.slice(0, 140))]);
      await log(env, u, 'pin-reset', c.id, r.email); return json({ pin });
    }
    if (what === 'members') { /* many at once: remove, restore, or move to another section or group */
      const j = JSON.stringify((Array.isArray(b.ids) ? b.ids : []).map(Number).filter(Boolean).slice(0, 500)), IN = 'class_id=? AND id IN (SELECT value FROM json_each(?))';
      if (j === '[]') throw new Bad('Choose at least one student.');
      if (b.act === 'remove') await env.DB.prepare(`UPDATE members SET removed_at=? WHERE ${IN}`).bind(now(), c.id, j).run();
      else if (b.act === 'restore') await env.DB.prepare(`UPDATE members SET removed_at=NULL WHERE ${IN}`).bind(c.id, j).run();
      else if (b.act === 'move') { const s = b.section ? (await tidy(env, c, [str(b.section, 30).replace(/,/g, ' ')], 'sections'))(b.section) : null, g = b.group ? (await tidy(env, c, [str(b.group, 30).replace(/,/g, ' ')], 'groups'))(b.group) : null; if (!s && !g) throw new Bad('Write the new section or group.'); await env.DB.batch([env.DB.prepare(`UPDATE members SET section=coalesce(?,section), tutorial_group=coalesce(?,tutorial_group) WHERE ${IN}`).bind(s, g, c.id, j), env.DB.prepare('UPDATE roster SET section=m.section, tutorial_group=m.tutorial_group FROM members m, users u WHERE roster.class_id=? AND m.class_id=roster.class_id AND u.id=m.user_id AND roster.email=u.email').bind(c.id)]); }
      else throw new Bad('Not found.', 404);
      await log(env, u, 'students-' + b.act, c.id, j.slice(0, 200)); return json({ ok: 1 });
    }
    if (what === 'assign') {
      const opens = ts(b.opens_at), due = ts(b.due_at), max = Math.min(20, Math.max(1, +b.max_attempts || 3)), lb = ['off', 'first', 'improved'].includes(b.leaderboard) ? b.leaderboard : 'off', sec = b.section ? (await tidy(env, c, [str(b.section, 30).replace(/,/g, ' ')], 'sections'))(b.section) : null;
      if (opens && due && due <= opens) throw new Bad('The due date must be after the open date.');
      if (b.id) await env.DB.prepare('UPDATE assignments SET opens_at=?,due_at=?,max_attempts=?,leaderboard=?,section=? WHERE id=? AND class_id=?').bind(opens, due, max, lb, sec, +b.id, c.id).run();
      else { if (!SIMS[b.sim_id]) throw new Bad('Choose a simulation.'); await env.DB.prepare("INSERT INTO assignments(class_id,sim_id,sim_variant,opens_at,due_at,max_attempts,reveal,leaderboard,created_at,section) VALUES(?,?,'class',?,?,?,'after_finish',?,?,?)").bind(c.id, b.sim_id, opens, due, max, lb, now(), sec).run(); }
      return json({ ok: 1 });
    }
    if (what === 'member') {
      const id = +b.id || 0, r = await env.DB.prepare('SELECT * FROM members WHERE id=? AND class_id=?').bind(id, c.id).first(); if (!r) throw new Bad('Student not found.', 404);
      const v = (k, n) => b[k] === undefined ? r[k] : str(b[k], n) || null;
      await env.DB.prepare('UPDATE members SET nickname=?,section=?,tutorial_group=?,teacher_note=?,removed_at=? WHERE id=?').bind(v('nickname', 20) || r.nickname, v('section', 30), v('tutorial_group', 30), v('teacher_note', 2000), b.removed === undefined ? r.removed_at : b.removed ? now() : null, id).run();
      return json({ ok: 1 });
    }
    if (what === 'feedback') {
      const body = str(b.body, 3000), ids = (Array.isArray(b.members) ? b.members : []).map(Number).filter(Boolean).slice(0, 500); if (!body || !ids.length) throw new Bad('Write a message and choose at least one student.');
      const r = await env.DB.prepare("INSERT INTO feedback(class_id,member_id,kind,batch,body,created_at) SELECT m.class_id,m.id,'teacher',?,?,? FROM members m WHERE m.class_id=? AND m.removed_at IS NULL AND m.id IN (SELECT value FROM json_each(?))").bind(str(b.batch, 40) || null, body, now(), c.id, JSON.stringify(ids)).run();
      return json({ sent: r.meta.changes });
    }
    throw new Bad('Not found.', 404);
  }
  if (path === 'my/section' && post) { /* joined before the teacher made the sections: choose once */
    const me = await memberOf(env, u, b.class_id), c = await env.DB.prepare('SELECT * FROM classes WHERE id=?').bind(me.class_id).first(), s = me.section || pick(lst(c.sections), b.section), g = me.tutorial_group || pick(lst(c.groups), b.group);
    if (lst(c.sections).length && !s) throw new Bad('Choose your section.');
    await env.DB.batch([env.DB.prepare('UPDATE members SET section=?, tutorial_group=? WHERE id=?').bind(s, g, me.id), env.DB.prepare('UPDATE roster SET section=?, tutorial_group=? WHERE class_id=? AND email=?').bind(s, g, c.id, u.email)]); return json({ ok: 1 });
  }
  if ((m = /^student\/(\d+)$/.exec(path)) && !post) {
    const me = await memberOf(env, u, m[1]), cid = me.class_id;
    const [cls, assignments, attempts, decisions, feedback, peers] = await Promise.all([
      env.DB.prepare('SELECT id,name,course,notice_name,notice_contact,delete_on,sections,groups FROM classes WHERE id=?').bind(cid).first(),
      all(env, "SELECT id,sim_id,opens_at,due_at,max_attempts,leaderboard FROM assignments s WHERE class_id=? AND (section IS NULL OR lower(section)=lower(?) OR EXISTS(SELECT 1 FROM attempts a WHERE a.assignment_id=s.id AND a.member_id=?)) ORDER BY id", cid, me.section || '', me.id),
      all(env, `SELECT ${A_COLS} FROM attempts a WHERE a.member_id=? ORDER BY a.id`, me.id),
      all(env, 'SELECT d.* FROM decisions d JOIN attempts a ON a.id=d.attempt_id WHERE a.member_id=?', me.id),
      all(env, 'SELECT id,body,created_at,opened_at FROM feedback WHERE member_id=? ORDER BY id DESC', me.id),
      all(env, 'SELECT a.assignment_id s,a.attempt_no n,a.member_id m,a.score,a.score_max x,mm.nickname k FROM attempts a JOIN assignments s ON s.id=a.assignment_id JOIN members mm ON mm.id=a.member_id WHERE s.class_id=? AND a.finished_at IS NOT NULL AND a.score_max>0 AND mm.removed_at IS NULL ORDER BY a.id', cid)]);
    const pct = r => Math.max(0, r.score / r.x * 100), middle = {}, board = {};
    for (const s of assignments) {
      const mine = peers.filter(p => p.s === s.id), by = {}; mine.forEach(p => (by[p.m] = by[p.m] || []).push(p));
      const firsts = Object.values(by).map(l => pct(l[0])).sort((a, b2) => a - b2), n = firsts.length;
      if (n >= 10) middle[s.id] = n % 2 ? firsts[(n - 1) / 2] : (firsts[n / 2 - 1] + firsts[n / 2]) / 2;
      if (s.leaderboard !== 'off') board[s.id] = Object.values(by).filter(l => s.leaderboard === 'first' || l.length > 1).map(l => ({ k: l[0].k, me: l[0].m === me.id, v: Math.round(s.leaderboard === 'first' ? pct(l[0]) : Math.max(...l.slice(1).map(pct)) - pct(l[0])) })).filter(r => s.leaderboard === 'first' || r.v > 0).sort((a, b2) => b2.v - a.v).slice(0, 10);
    }
    return json({ class: cls, me: { nickname: me.nickname, section: me.section, group: me.tutorial_group }, assignments, attempts, decisions, feedback, middle, board, now: now() });
  }
  if (path === 'feedback/open' && post) { await env.DB.prepare('UPDATE feedback SET opened_at=? WHERE id=? AND opened_at IS NULL AND member_id IN (SELECT id FROM members WHERE user_id=? AND (? IS NULL OR class_id IN (SELECT value FROM json_each(?))))').bind(now(), +b.id || 0, u.id, u.sj || null, u.sj || null).run(); return json({ ok: 1 }); }
  if ((m = /^note\/(\d+)$/.exec(path)) && !post) {
    const s = await assignmentFor(env, u, m[1]);
    if (!await env.DB.prepare('SELECT 1 x FROM attempts WHERE assignment_id=? AND member_id=? AND finished_at IS NOT NULL').bind(s.id, s.member.id).first()) throw new Bad('Your learning note opens after you finish the simulation.', 403);
    return site(env, SIMS[s.sim_id].p + 'student-note.json');
  }
  if (path === 'attempt/start' && post) {
    const s = await assignmentFor(env, u, b.assignment), t = now();
    if (s.opens_at && t < s.opens_at) throw new Bad('This simulation is not open yet.', 403);
    const mine = await all(env, 'SELECT id,attempt_no,finished_at,client_key FROM attempts WHERE assignment_id=? AND member_id=? ORDER BY attempt_no', s.id, s.member.id), open = mine.find(a => !a.finished_at);
    if (open) return json({ no: open.attempt_no, key: open.client_key, max: s.max_attempts });
    if (mine.length >= s.max_attempts) return json({ no: 0, max: s.max_attempts });
    const key = hex(crypto.getRandomValues(new Uint8Array(16)));
    await env.DB.prepare('INSERT INTO attempts(assignment_id,member_id,attempt_no,client_key,started_at,received_at) VALUES(?,?,?,?,?,?)').bind(s.id, s.member.id, mine.length + 1, key, t, t).run();
    return json({ no: mine.length + 1, key, max: s.max_attempts });
  }
  if (path === 'attempt/submit' && post) {
    const s = await assignmentFor(env, u, b.assignment), S = SIMS[s.sim_id], t = now();
    const a = await env.DB.prepare('SELECT * FROM attempts WHERE client_key=? AND assignment_id=? AND member_id=?').bind(str(b.key, 40), s.id, s.member.id).first();
    if (!a) throw new Bad('Attempt not found.', 404); if (a.finished_at) return json({ no: a.attempt_no, max: s.max_attempts, again: 1 });
    if (S.max && (typeof b.score !== 'number' || !(b.score >= S.min && b.score <= S.max))) throw new Bad('Score out of range.');
    const parts = (S.max && Array.isArray(b.parts) ? b.parts : []).slice(0, 30).map((p, i) => ({ i, d: str(p.d, 160), c: str(p.c, 60), x: str(p.x, 300), p: Number.isFinite(p.p) ? p.p : null, m: Number.isFinite(p.m) ? p.m : null }));
    const at = Math.min(t, Math.max(a.started_at, ts(b.finished_at) || t));
    await env.DB.batch([
      env.DB.prepare('UPDATE attempts SET finished_at=?,score=?,score_max=?,active_seconds=?,late=?,offline=?,received_at=? WHERE id=? AND finished_at IS NULL').bind(at, S.max ? b.score : null, S.max || null, Math.min(6 * 3600, Math.max(0, ts(b.seconds) || 0)), s.due_at && at > s.due_at ? 1 : 0, t - at > 60 ? 1 : 0, t, a.id),
      env.DB.prepare("INSERT OR IGNORE INTO decisions(attempt_id,seq,decision,concept,choice,points,points_max) SELECT ?, value->>'i', value->>'d', value->>'c', value->>'x', value->>'p', value->>'m' FROM json_each(?)").bind(a.id, JSON.stringify(parts))]);
    return json({ no: a.attempt_no, max: s.max_attempts });
  }
  throw new Bad('Not found.', 404);
}
async function assignmentFor(env, u, id) {
  const s = await env.DB.prepare('SELECT s.* FROM assignments s JOIN classes c ON c.id=s.class_id WHERE s.id=? AND c.archived_at IS NULL').bind(+id || 0).first();
  if (!s) throw new Bad('Not found.', 404); s.member = await memberOf(env, u, s.class_id);
  if (s.section && s.section.toLowerCase() !== (s.member.section || '').toLowerCase() && !await env.DB.prepare('SELECT 1 x FROM attempts WHERE assignment_id=? AND member_id=?').bind(s.id, s.member.id).first()) throw new Bad('This simulation is for another section.', 403);
  return s;
}
async function site(env, path) {
  if (!/^[A-Za-z0-9_][A-Za-z0-9._/-]*$/.test(path) || path.includes('..')) throw new Bad('Not found.', 404);
  const r = await fetch(env.SITE_BASE + path, { cf: { cacheTtl: 86400, cacheEverything: true } }); if (!r.ok) throw new Bad('Not found.', 404);
  const ext = path.split('.').pop();
  return new Response(r.body, { headers: { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': ext === 'html' || ext === 'json' ? 'no-store' : 'public, max-age=300', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex', 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin' } });
}
/* a locked page of the public site, opened here for a signed-in teacher */
async function unlock(env, path, key) {
  const t = await (await site(env, path)).text(), m = /<script type="application\/json" id="locked">([^<]+)<\/script>/.exec(t); if (!m) return null;
  const d = b64u(m[1].trim()), k = await crypto.subtle.importKey('raw', b64u(key), 'AES-GCM', false, ['decrypt']);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12), additionalData: new TextEncoder().encode(path) }, k, d.slice(12)));
}
async function notes(req, env, url) {
  const u = await session(req, env); if (!u || !teach(u)) return Response.redirect(url.origin + '/#/teacher', 302);
  let path = decodeURIComponent(url.pathname.slice(7)); if (path.endsWith('/') || !path) path += 'index.html';
  if (path.startsWith('assets/') || !path.endsWith('.html')) return site(env, path);
  const s = await env.DB.prepare("SELECT v FROM settings WHERE k='notes'").first(); if (!s) throw new Bad('The teaching notes are not connected yet.', 404);
  const h = await unlock(env, path, s.v); if (h === null) return Response.redirect('https://aiprof.org.in/' + path, 302);
  const bar = '<div style="background:#17202A;color:#fff;font:14px/1.5 sans-serif;padding:8px 16px;display:flex;flex-wrap:wrap;gap:6px 16px;justify-content:space-between"><span>Teacher copy. Contains answers: please do not share with students.</span><span><a style="color:#fff" href="/notes/teachers/notes/index.html">All teaching notes</a> &middot; <a style="color:#fff" href="/#/">My classes</a></span></div>';
  return new Response(h.replace(/<body[^>]*>/, x => x + bar), { headers: { 'content-type': TYPES.html, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer' } });
}
async function play(req, env, url) {
  const m = /^\/play\/(\d+|try)\/(.+)$/.exec(url.pathname), home = Response.redirect(url.origin + '/', 302); if (!m) return home;
  const u = await session(req, env); if (!u) return home;
  if (m[1] === 'try') { /* a teacher plays as a student; nothing is saved */
    const q = /^(SIM-\d{3})\/(.+)$/.exec(m[2]), T = q && SIMS[q[1]]; if (!T || !teach(u)) return home;
    if (!q[2].endsWith('.html')) { if (!q[2].startsWith(T.p) && !q[2].startsWith('assets/')) throw new Bad('Not found.', 404); return site(env, q[2]); }
    return q[2] === T.p + T.f ? game(env, q[2], { t: 1, u: u.id, o: T.max ? 0 : 1 }) : Response.redirect(url.origin + '/#/sims', 302);
  }
  const s = await assignmentFor(env, u, m[1]), S = SIMS[s.sim_id];
  if (!m[2].endsWith('.html')) { if (!m[2].startsWith(S.p) && !m[2].startsWith('assets/')) throw new Bad('Not found.', 404); const r = await site(env, m[2]); return !S.max && m[2].endsWith('.js') && m[2].startsWith(S.p) ? new Response(honest(await r.text()), { headers: r.headers }) : r; }
  if (m[2] !== S.p + S.f) return Response.redirect(url.origin + '/#/s/' + s.class_id, 302);
  if (s.opens_at && now() < s.opens_at) return Response.redirect(url.origin + '/#/s/' + s.class_id, 302);
  return game(env, m[2], { a: s.id, c: s.class_id, m: s.member.id, u: u.id, o: S.max ? 0 : 1 });
}
/* pages written for public play say that nothing is sent; in a class that must be put right */
const SEEN = 'your class record shows only that you finished, and the time taken';
const honest = t => t.replace(/No accounts, no analytics(, no data transmitted|, nothing saved once you close this tab)?/g, 'In class, ' + SEEN).replace(/([Nn])othing (is )?sent anywhere/g, (x, n) => (n === 'N' ? 'Y' : 'y') + SEEN.slice(1)).replace(/Nothing is sent\b/g, 'Y' + SEEN.slice(1));
async function game(env, path, conf) {
  const r = await site(env, path); let t = await r.text();
  t = t.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, '')
    .replace(/Nothing is sent anywhere, and no one, including your teacher, can see them unless you show them\./g, 'Each attempt you finish is saved to your class record, where your teacher can see it.')
    .replace(/(Saved on this phone only|Your code and record stay on this device)/g, 'Saved to your class record').replace(/nothing is sent anywhere/g, 'finished attempts are saved to your class record').replace(/Nothing is sent anywhere/g, 'Finished attempts are saved to your class record').replace(/(It is not a login and) is not sent anywhere/g, '$1 it only deals your cases');
  if (conf.o && !conf.t) t = honest(t);
  const cfg = JSON.stringify(conf).replace(/</g, '\\u003c');
  t = t.replace(/<head>/i, `<head><script>window.__CLASS=${cfg}</script><script src="/class-bridge.js"></script>`);
  return new Response(t, { headers: r.headers });
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url), isApi = url.pathname.startsWith('/api/');
    try {
      if (isApi) return await api(req, env, url);
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new Bad('Not allowed.', 405);
      if (url.pathname.startsWith('/play/')) return await play(req, env, url);
      if (url.pathname.startsWith('/notes/')) return await notes(req, env, url);
      if (url.pathname === '/') { const r = await site(env, 'classroom/index.html'); r.headers.set('content-security-policy', "default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://accounts.google.com/gsi/; img-src 'self' data: blob:; base-uri 'none'; frame-ancestors 'none'"); r.headers.set('cross-origin-opener-policy', 'same-origin-allow-popups'); return r; }
      if (/^\/(app|charts|qr|class-bridge)\.js$|^\/app\.css$/.test(url.pathname)) return await site(env, 'classroom' + url.pathname);
      if (url.pathname.startsWith('/assets/')) return await site(env, url.pathname.slice(1));
      throw new Bad('Not found.', 404);
    } catch (e) {
      if (!(e instanceof Bad)) console.error(e.stack || e);
      const s = e instanceof Bad ? e.s : 500, t = e instanceof Bad ? e.message : 'Something went wrong. Please try again.';
      return isApi ? json({ error: t }, s) : new Response(t, { status: s, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  },
  /* Daily: remove old sign-ins, and classes whose deletion date has passed. */
  async scheduled(ev, env) {
    const t = now(), d = new Date().toISOString().slice(0, 10), gone = '(SELECT id FROM classes WHERE delete_on IS NOT NULL AND delete_on < ?)';
    await env.DB.batch([
      env.DB.prepare('DELETE FROM session_scopes WHERE session_id IN (SELECT id FROM sessions WHERE expires<?)').bind(t), env.DB.prepare('DELETE FROM sessions WHERE expires<?').bind(t), env.DB.prepare('DELETE FROM login_fails WHERE at<?').bind(t - DAY),
      env.DB.prepare("UPDATE teacher_requests SET photo=NULL, status='rejected', reason='No decision in 30 days.', decided_at=? WHERE status='pending' AND created_at<?").bind(t, t - 30 * DAY),
      env.DB.prepare(`DELETE FROM decisions WHERE attempt_id IN (SELECT a.id FROM attempts a JOIN assignments s ON s.id=a.assignment_id WHERE s.class_id IN ${gone})`).bind(d),
      env.DB.prepare(`DELETE FROM feedback WHERE class_id IN ${gone}`).bind(d),
      env.DB.prepare(`DELETE FROM attempts WHERE assignment_id IN (SELECT id FROM assignments WHERE class_id IN ${gone})`).bind(d),
      ...['assignments', 'members', 'roster', 'consents', 'access_log', 'sessions', 'session_scopes'].map(x => env.DB.prepare(`DELETE FROM ${x} WHERE class_id IN ${gone}`).bind(d)),
      env.DB.prepare('DELETE FROM classes WHERE delete_on IS NOT NULL AND delete_on < ?').bind(d),
      env.DB.prepare("DELETE FROM users WHERE role='student' AND NOT EXISTS(SELECT 1 FROM members m WHERE m.user_id=users.id) AND coalesce(last_seen,created_at)<?").bind(t - 30 * DAY)]);
  }
};
