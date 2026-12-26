/* node server/bundle.js <commit> : makes server/dist/worker.js, one file that also creates its own tables on the first visit.
   Needs two settings in Cloudflare: DB (the D1 database) and OWNER ("email|SHA-256 of the owner's personal code"). */
const fs = require('fs'), d = __dirname + '/', sha = process.argv[2]; if (!/^[0-9a-f]{40}$/.test(sha || '')) throw new Error('Give the full commit of the pages.');
const w = fs.readFileSync(d + 'worker.js', 'utf8'), seed = fs.readFileSync(d + 'demo-seed.js', 'utf8').replace(/if \(typeof module.*/, '');
const sql = fs.readFileSync(d + 'schema.sql', 'utf8').replace(/--.*/g, '').split(';').map(s => s.trim()).filter(Boolean);
if (!w.includes('export default {')) throw new Error('entry not found');
const out = w.replace('export default {', 'const APP = {') + `
${seed}
const SCHEMA = ${JSON.stringify(sql)};
let ready = false;
async function setup(env) {
  if (ready) return;
  const t = await env.DB.prepare("SELECT count(*) n FROM sqlite_master WHERE name='users'").first();
  if (!t.n) { const [email, hash] = String(env.OWNER || '').split('|'); if (!/^\\S+@\\S+$/.test(email) || !/^[0-9a-f]{64}$/.test(hash || '')) throw new Error('OWNER is not set'); const n = Math.floor(Date.now() / 1000);
    await env.DB.batch(SCHEMA.map(s => env.DB.prepare(s)).concat(env.DB.prepare("INSERT INTO users(id,email,name,role,status,created_at,code_hash) VALUES(1,?,'Prof. H','owner','active',?,?)").bind(email.toLowerCase(), n, hash), demoSQL(1, n).map(s => env.DB.prepare(s)), env.DB.prepare('UPDATE classes SET join_open=0 WHERE id=9001'))); }
  const v = await env.DB.prepare("SELECT count(*) n FROM sqlite_master WHERE name='teacher_requests'").first();
  if (!v.n) await env.DB.batch([SCHEMA.find(s => s.includes('teacher_requests')), 'ALTER TABLE classes ADD COLUMN join_open INTEGER NOT NULL DEFAULT 1', 'ALTER TABLE classes ADD COLUMN domains TEXT', 'UPDATE classes SET join_open=0 WHERE id=9001'].map(s => env.DB.prepare(s)));
  const v2 = await env.DB.prepare("SELECT count(*) n FROM sqlite_master WHERE name='session_scopes'").first();
  if (!v2.n) await env.DB.batch([SCHEMA.find(s => s.includes('session_scopes')), 'ALTER TABLE classes ADD COLUMN college TEXT', 'ALTER TABLE classes ADD COLUMN term TEXT', 'ALTER TABLE assignments ADD COLUMN section TEXT'].map(s => env.DB.prepare(s)));
  const v3 = await env.DB.prepare("SELECT count(*) n FROM sqlite_master WHERE name='settings'").first();
  if (!v3.n) await env.DB.batch([SCHEMA.find(s => s.includes('EXISTS settings')), 'ALTER TABLE classes ADD COLUMN sections TEXT', 'ALTER TABLE classes ADD COLUMN groups TEXT', 'ALTER TABLE classes ADD COLUMN backup_at INTEGER',
    ...[['sections', 'section'], ['groups', 'tutorial_group']].map(x => \`UPDATE classes SET \${x[0]}=(SELECT group_concat(v) FROM (SELECT DISTINCT \${x[1]} v FROM members WHERE class_id=classes.id AND \${x[1]} IS NOT NULL ORDER BY 1))\`),
    "UPDATE classes SET delete_on=date('now','+210 days') WHERE delete_on IS NULL AND id<>9001"].map(s => env.DB.prepare(s)));
  /* OWNER in Cloudflare is the master copy of the owner's code, so a lost code is replaced there */
  const [oe, oh] = String(env.OWNER || '').split('|'); if (/^[0-9a-f]{64}$/.test(oh || '')) await env.DB.prepare("UPDATE users SET code_hash=? WHERE id=1 AND role='owner' AND email=? AND code_hash<>?").bind(oh, oe.trim().toLowerCase(), oh).run();
  ready = true;
}
const withBase = env => Object.assign({}, env, { SITE_BASE: env.SITE_BASE || 'https://raw.githubusercontent.com/theaiprof/aiprof-site/${sha}/' });
export default {
  async fetch(q, env, c) { try { await setup(env); } catch (e) { console.log(String(e)); return new Response('The class area is not set up yet.', { status: 503 }); } return APP.fetch(q, withBase(env), c); },
  async scheduled(e, env, c) { await setup(env); return APP.scheduled(e, withBase(env), c); }
};
`;
fs.mkdirSync(d + 'dist', { recursive: true }); fs.writeFileSync(d + 'dist/worker.full.js', out);
