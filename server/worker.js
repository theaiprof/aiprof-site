/* AI Prof classroom: sign-in, classes, attempts, feedback. Cloudflare Worker + D1. MIT licence.
   Pages come from the site repository at a fixed commit (SITE_BASE). No secret lives in this file. */
const SIMS = {
  'SIM-011': { t: 'The Stranger Test: The Night Shift', p: 'simulations/sim-011-stranger-test/', f: 'solo.html', max: 100, min: -100, k: ['nightshift.v1'] },
  'SIM-012': { t: 'Initiating Coverage: Fingerprints', p: 'simulations/sim-012-initiating-coverage/', f: 'fingerprints.html', max: 50, min: 0, k: ['aiprof.sim012.fingerprints.v1'] },
  'SIM-013': { t: 'Tint War: Eight Quarters', p: 'simulations/sim-013-tint-war/', f: 'eightquarters.html', max: 40, min: 0, k: [] },
  'SIM-014': { t: 'Review Cycle: Early Warning', p: 'simulations/sim-014-review-cycle/', f: 'earlywarning.html', max: 500, min: 0, k: ['earlywarning.v1'] }
};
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
  return env.DB.prepare("SELECT s.id sid, s.class_id scope, u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.expires>? AND u.status='active'").bind(await sha(m[1]), now()).first();
}
async function signIn(env, userId, scope, url) {
  const t = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.batch([
    env.DB.prepare('INSERT INTO sessions(id,user_id,class_id,expires) VALUES(?,?,?,?)').bind(await sha(t), userId, scope || null, now() + 30 * DAY),
    env.DB.prepare('UPDATE users SET last_seen=? WHERE id=?').bind(now(), userId)]);
  return json({ ok: 1 }, 200, { 'set-cookie': `sid=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * DAY}${url.protocol === 'https:' ? '; Secure' : ''}` });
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
  if (u.scope && u.scope !== +classId) throw new Bad('Class not found.', 404);
  const m = await env.DB.prepare('SELECT * FROM members WHERE class_id=? AND user_id=? AND removed_at IS NULL').bind(+classId || 0, u.id).first();
  if (!m) throw new Bad('Class not found.', 404); return m;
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
    const t = await req.text(); if (t.length > 300000) throw new Bad('Too much data.', 413);
    try { b = t ? JSON.parse(t) : {}; } catch { throw new Bad('Bad request.'); }
    if (!b || typeof b !== 'object') throw new Bad('Bad request.');
  }
  if (path === 'health') return json({ ok: true, classes: (await env.DB.prepare('SELECT count(*) n FROM classes').first()).n });
  if (path === 'login/code' && post) {
    const e = mail(b.email), code = await sha(norm(b.code)), t = now();
    const s = await env.DB.prepare("SELECT * FROM users WHERE email=? AND code_hash=? AND status='active'").bind(e, code).first();
    if (s) return signIn(env, s.id, null, url);
    const r = await env.DB.prepare('SELECT class_id,name FROM roster WHERE email=? AND code_hash=?').bind(e, code).first();
    if (r) { const u = await userFor(env, e, r.name); if (u.status === 'active') return signIn(env, u.id, r.class_id, url); }
    /* codes hold about 59 random bits, so a right code always works: no one can lock another person out */
    const f = await env.DB.prepare('SELECT count(*) n FROM login_fails WHERE email=? AND at>?').bind(e, t - 900).first();
    if (f.n >= 8) throw new Bad('Too many wrong tries. Wait 15 minutes.', 429);
    await env.DB.prepare('INSERT INTO login_fails(email,at) VALUES(?,?)').bind(e.slice(0, 120), t).run();
    throw new Bad('That email and code do not match.', 401);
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
    const joined = await all(env, 'SELECT c.id,c.name,c.course,m.nickname FROM members m JOIN classes c ON c.id=m.class_id WHERE m.user_id=? AND m.removed_at IS NULL AND c.archived_at IS NULL AND (? IS NULL OR c.id=?)', u.id, u.scope, u.scope);
    const invited = await all(env, 'SELECT c.id,c.name,c.course,c.notice_name,c.notice_contact,c.delete_on FROM roster r JOIN classes c ON c.id=r.class_id WHERE r.email=? AND c.archived_at IS NULL AND (? IS NULL OR c.id=?) AND NOT EXISTS(SELECT 1 FROM members m WHERE m.class_id=c.id AND m.user_id=?)', u.email, u.scope, u.scope, u.id);
    const teaches = teach(u) ? await all(env, 'SELECT c.*, (SELECT count(*) FROM roster r WHERE r.class_id=c.id) listed, (SELECT count(*) FROM members m WHERE m.class_id=c.id AND m.removed_at IS NULL) joined FROM classes c WHERE teacher_id=? AND archived_at IS NULL ORDER BY id DESC', u.id) : [];
    return json({ user: { email: u.email, name: u.name, role: u.scope ? 'student' : u.role }, joined, invited, teaches, google: env.GOOGLE_CLIENT_ID || null, sims: Object.fromEntries(Object.entries(SIMS).map(([k, v]) => [k, v.t])) });
  }
  if (path === 'logout' && post) { await env.DB.prepare('DELETE FROM sessions WHERE id=?').bind(u.sid).run(); return json({ ok: 1 }, 200, { 'set-cookie': 'sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' }); }
  if (path === 'teachers' && post) {
    if (u.role !== 'owner' || u.scope) throw new Bad('Not allowed.', 403);
    const e = mail(b.email); if (!okMail(e)) throw new Bad('Check the email address.');
    const t = await userFor(env, e, str(b.name, 80)), code = rand(12); if (t.role === 'owner') throw new Bad('That is the owner account.');
    await env.DB.prepare("UPDATE users SET role='teacher', status='active', code_hash=? WHERE id=?").bind(await sha(code), t.id).run(); await log(env, u, 'teacher-added', null, e);
    return json({ email: e, code: code.match(/.{4}/g).join('-') });
  }
  if (path === 'classes' && post) {
    if (!teach(u)) throw new Bad('Not allowed.', 403);
    const name = str(b.name, 80); if (!name) throw new Bad('Give the class a name.');
    const r = await env.DB.prepare('INSERT INTO classes(teacher_id,name,course,code,starts_on,ends_on,delete_on,notice_name,notice_contact,created_at) VALUES(?,?,?,?,?,?,?,?,?,?) RETURNING id')
      .bind(u.id, name, str(b.course, 80), rand(6), str(b.starts_on, 10) || null, str(b.ends_on, 10) || null, str(b.delete_on, 10) || null, str(b.notice_name, 80) || 'Your teacher', str(b.notice_contact, 120) || 'hey@aiprof.org.in', now()).first();
    return json({ id: r.id });
  }
  if (path === 'join' && post) {
    const c = await env.DB.prepare('SELECT * FROM classes WHERE archived_at IS NULL AND (code=? OR id=?)').bind(norm(b.code) || '-', +b.class_id || 0).first();
    const r = c && await env.DB.prepare('SELECT * FROM roster WHERE class_id=? AND email=?').bind(c.id, u.email).first();
    if (!c || (u.scope && u.scope !== c.id) || (!r && (c.allowlist_only || !norm(b.code)))) throw new Bad('We could not find you in that class. Check the code, or ask your teacher to add ' + u.email + '.', 404);
    const nick = str(b.nickname, 20).replace(/[<>]/g, ''); if (nick.length < 2 || nick.includes('@')) throw new Bad('Choose a nickname of 2 to 20 letters. Do not use your email.');
    if (!b.agree) throw new Bad('Please read the notice and tick the box.');
    const old = await env.DB.prepare('SELECT id,removed_at FROM members WHERE class_id=? AND user_id=?').bind(c.id, u.id).first();
    if (old) throw new Bad(old.removed_at ? 'Your teacher has removed you from this class.' : 'You are already in this class.');
    if (await env.DB.prepare('SELECT 1 x FROM members WHERE class_id=? AND lower(nickname)=lower(?)').bind(c.id, nick).first()) throw new Bad('That nickname is taken. Try another.');
    await env.DB.batch([
      env.DB.prepare('INSERT INTO members(class_id,user_id,nickname,section,tutorial_group,joined_at) VALUES(?,?,?,?,?,?)').bind(c.id, u.id, nick, r ? r.section : null, r ? r.tutorial_group : null, now()),
      env.DB.prepare("INSERT OR REPLACE INTO consents(user_id,class_id,kind,version,given,at) VALUES(?,?,'notice','1',1,?)").bind(u.id, c.id, now())]);
    return json({ id: c.id });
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
        all(env, 'SELECT email,name,section,tutorial_group,code_hash IS NOT NULL has_code FROM roster WHERE class_id=? ORDER BY email', c.id)]);
      await log(env, u, 'class-opened', c.id);
      return json({ class: c, members, assignments, attempts, feedback, roster, now: now() });
    }
    if (!post && what === 'live') { const s = +url.searchParams.get('since') || 0; return json({ attempts: await all(env, `SELECT ${A_COLS} FROM attempts a JOIN assignments s ON s.id=a.assignment_id WHERE s.class_id=? AND a.received_at>=?`, c.id, s), joined: (await env.DB.prepare('SELECT count(*) n FROM members WHERE class_id=?').bind(c.id).first()).n, now: now() }); }
    if (!post && what === 'decisions') return json({ decisions: await all(env, 'SELECT d.* FROM decisions d JOIN attempts a ON a.id=d.attempt_id JOIN assignments s ON s.id=a.assignment_id WHERE s.class_id=? AND d.attempt_id>?', c.id, +url.searchParams.get('after') || 0) });
    if (!post) throw new Bad('Not found.', 404);
    if (what === 'roster') {
      const seen = new Set(), rows = (Array.isArray(b.rows) ? b.rows : []).slice(0, 500).map(r => ({ e: mail(r.email), n: str(r.name, 80), s: str(r.section, 30), g: str(r.tutorial_group, 30) })).filter(r => okMail(r.e) && !seen.has(r.e) && seen.add(r.e));
      if (!rows.length) throw new Bad('No valid emails found. The first row must have a column named email.');
      const j = JSON.stringify(rows);
      await env.DB.batch([
        env.DB.prepare("INSERT INTO roster(class_id,email,name,section,tutorial_group) SELECT ?, value->>'e', nullif(value->>'n',''), nullif(value->>'s',''), nullif(value->>'g','') FROM json_each(?) WHERE true ON CONFLICT(class_id,email) DO UPDATE SET name=coalesce(excluded.name,name), section=coalesce(excluded.section,section), tutorial_group=coalesce(excluded.tutorial_group,tutorial_group)").bind(c.id, j),
        env.DB.prepare('UPDATE members SET section=r.section, tutorial_group=r.tutorial_group FROM roster r, users u WHERE members.class_id=? AND u.id=members.user_id AND r.class_id=members.class_id AND r.email=u.email').bind(c.id)]);
      return json({ added: rows.length });
    }
    if (what === 'codes') {
      const want = Array.isArray(b.emails) ? b.emails.map(mail) : null;
      const rows = (await all(env, 'SELECT email,name,code_hash FROM roster WHERE class_id=?', c.id)).filter(r => want ? want.includes(r.email) : !r.code_hash).slice(0, 500), out = [];
      for (const r of rows) { const code = rand(12); out.push({ email: r.email, name: r.name, code: code.match(/.{4}/g).join('-'), h: await sha(code) }); }
      await env.DB.prepare("UPDATE roster SET code_hash=(SELECT value->>'h' FROM json_each(?) WHERE value->>'email'=roster.email) WHERE class_id=? AND email IN (SELECT value->>'email' FROM json_each(?))").bind(JSON.stringify(out), c.id, JSON.stringify(out)).run();
      await log(env, u, 'codes-made', c.id, String(out.length));
      return json({ codes: out.map(({ h, ...r }) => r) });
    }
    if (what === 'assign') {
      const opens = ts(b.opens_at), due = ts(b.due_at), max = Math.min(20, Math.max(1, +b.max_attempts || 3)), lb = ['off', 'first', 'improved'].includes(b.leaderboard) ? b.leaderboard : 'off';
      if (opens && due && due <= opens) throw new Bad('The due date must be after the open date.');
      if (b.id) await env.DB.prepare('UPDATE assignments SET opens_at=?,due_at=?,max_attempts=?,leaderboard=? WHERE id=? AND class_id=?').bind(opens, due, max, lb, +b.id, c.id).run();
      else { if (!SIMS[b.sim_id]) throw new Bad('Choose a simulation.'); await env.DB.prepare("INSERT INTO assignments(class_id,sim_id,sim_variant,opens_at,due_at,max_attempts,reveal,leaderboard,created_at) VALUES(?,?,'class',?,?,?,'after_finish',?,?)").bind(c.id, b.sim_id, opens, due, max, lb, now()).run(); }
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
  if ((m = /^student\/(\d+)$/.exec(path)) && !post) {
    const me = await memberOf(env, u, m[1]), cid = me.class_id;
    const [cls, assignments, attempts, decisions, feedback, peers] = await Promise.all([
      env.DB.prepare('SELECT id,name,course,notice_name,notice_contact,delete_on FROM classes WHERE id=?').bind(cid).first(),
      all(env, 'SELECT id,sim_id,opens_at,due_at,max_attempts,leaderboard FROM assignments WHERE class_id=? ORDER BY id', cid),
      all(env, `SELECT ${A_COLS} FROM attempts a WHERE a.member_id=? ORDER BY a.id`, me.id),
      all(env, 'SELECT d.* FROM decisions d JOIN attempts a ON a.id=d.attempt_id WHERE a.member_id=?', me.id),
      all(env, 'SELECT id,body,created_at,opened_at FROM feedback WHERE member_id=? ORDER BY id DESC', me.id),
      all(env, 'SELECT a.assignment_id s,a.attempt_no n,a.member_id m,a.score,a.score_max x,mm.nickname k FROM attempts a JOIN assignments s ON s.id=a.assignment_id JOIN members mm ON mm.id=a.member_id WHERE s.class_id=? AND a.finished_at IS NOT NULL AND mm.removed_at IS NULL ORDER BY a.id', cid)]);
    const pct = r => Math.max(0, r.score / r.x * 100), middle = {}, board = {};
    for (const s of assignments) {
      const mine = peers.filter(p => p.s === s.id), by = {}; mine.forEach(p => (by[p.m] = by[p.m] || []).push(p));
      const firsts = Object.values(by).map(l => pct(l[0])).sort((a, b2) => a - b2), n = firsts.length;
      if (n >= 10) middle[s.id] = n % 2 ? firsts[(n - 1) / 2] : (firsts[n / 2 - 1] + firsts[n / 2]) / 2;
      if (s.leaderboard !== 'off') board[s.id] = Object.values(by).filter(l => s.leaderboard === 'first' || l.length > 1).map(l => ({ k: l[0].k, me: l[0].m === me.id, v: Math.round(s.leaderboard === 'first' ? pct(l[0]) : Math.max(...l.slice(1).map(pct)) - pct(l[0])) })).filter(r => s.leaderboard === 'first' || r.v > 0).sort((a, b2) => b2.v - a.v).slice(0, 10);
    }
    return json({ class: cls, me: { nickname: me.nickname }, assignments, attempts, decisions, feedback, middle, board, now: now() });
  }
  if (path === 'feedback/open' && post) { await env.DB.prepare('UPDATE feedback SET opened_at=? WHERE id=? AND opened_at IS NULL AND member_id IN (SELECT id FROM members WHERE user_id=? AND (? IS NULL OR class_id=?))').bind(now(), +b.id || 0, u.id, u.scope, u.scope).run(); return json({ ok: 1 }); }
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
    if (typeof b.score !== 'number' || !(b.score >= S.min && b.score <= S.max)) throw new Bad('Score out of range.');
    const parts = (Array.isArray(b.parts) ? b.parts : []).slice(0, 30).map((p, i) => ({ i, d: str(p.d, 160), c: str(p.c, 60), x: str(p.x, 300), p: Number.isFinite(p.p) ? p.p : null, m: Number.isFinite(p.m) ? p.m : null }));
    const at = Math.min(t, Math.max(a.started_at, ts(b.finished_at) || t));
    await env.DB.batch([
      env.DB.prepare('UPDATE attempts SET finished_at=?,score=?,score_max=?,active_seconds=?,late=?,offline=?,received_at=? WHERE id=? AND finished_at IS NULL').bind(at, b.score, S.max, Math.min(6 * 3600, Math.max(0, ts(b.seconds) || 0)), s.due_at && at > s.due_at ? 1 : 0, t - at > 60 ? 1 : 0, t, a.id),
      env.DB.prepare("INSERT OR IGNORE INTO decisions(attempt_id,seq,decision,concept,choice,points,points_max) SELECT ?, value->>'i', value->>'d', value->>'c', value->>'x', value->>'p', value->>'m' FROM json_each(?)").bind(a.id, JSON.stringify(parts))]);
    return json({ no: a.attempt_no, max: s.max_attempts });
  }
  throw new Bad('Not found.', 404);
}
async function assignmentFor(env, u, id) {
  const s = await env.DB.prepare('SELECT s.* FROM assignments s JOIN classes c ON c.id=s.class_id WHERE s.id=? AND c.archived_at IS NULL').bind(+id || 0).first();
  if (!s) throw new Bad('Not found.', 404); s.member = await memberOf(env, u, s.class_id); return s;
}
async function site(env, path) {
  if (!/^[A-Za-z0-9_][A-Za-z0-9._/-]*$/.test(path) || path.includes('..')) throw new Bad('Not found.', 404);
  const r = await fetch(env.SITE_BASE + path, { cf: { cacheTtl: 86400, cacheEverything: true } }); if (!r.ok) throw new Bad('Not found.', 404);
  const ext = path.split('.').pop();
  return new Response(r.body, { headers: { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': ext === 'html' || ext === 'json' ? 'no-store' : 'public, max-age=300', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex', 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin' } });
}
async function play(req, env, url) {
  const m = /^\/play\/(\d+)\/(.+)$/.exec(url.pathname), home = Response.redirect(url.origin + '/', 302); if (!m) return home;
  const u = await session(req, env); if (!u) return home;
  const s = await assignmentFor(env, u, m[1]), S = SIMS[s.sim_id];
  if (!m[2].endsWith('.html')) { if (!m[2].startsWith(S.p) && !m[2].startsWith('assets/')) throw new Bad('Not found.', 404); return site(env, m[2]); }
  if (m[2] !== S.p + S.f) return Response.redirect(url.origin + '/#/s/' + s.class_id, 302);
  if (s.opens_at && now() < s.opens_at) return Response.redirect(url.origin + '/#/s/' + s.class_id, 302);
  const r = await site(env, m[2]); let t = await r.text();
  t = t.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, '')
    .replace(/Nothing is sent anywhere, and no one, including your teacher, can see them unless you show them\./g, 'Each attempt you finish is saved to your class record, where your teacher can see it.')
    .replace(/(Saved on this phone only|Your code and record stay on this device)/g, 'Saved to your class record').replace(/nothing is sent anywhere/g, 'finished attempts are saved to your class record').replace(/Nothing is sent anywhere/g, 'Finished attempts are saved to your class record').replace(/(It is not a login and) is not sent anywhere/g, '$1 it only deals your cases');
  const cfg = JSON.stringify({ a: s.id, c: s.class_id, m: s.member.id, k: S.k }).replace(/</g, '\\u003c');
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
      if (url.pathname === '/') { const r = await site(env, 'classroom/index.html'); r.headers.set('content-security-policy', "default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://accounts.google.com/gsi/; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'"); r.headers.set('cross-origin-opener-policy', 'same-origin-allow-popups'); return r; }
      if (/^\/(app|charts|class-bridge)\.js$|^\/app\.css$/.test(url.pathname)) return await site(env, 'classroom' + url.pathname);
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
      env.DB.prepare('DELETE FROM sessions WHERE expires<?').bind(t), env.DB.prepare('DELETE FROM login_fails WHERE at<?').bind(t - DAY),
      env.DB.prepare(`DELETE FROM decisions WHERE attempt_id IN (SELECT a.id FROM attempts a JOIN assignments s ON s.id=a.assignment_id WHERE s.class_id IN ${gone})`).bind(d),
      env.DB.prepare(`DELETE FROM feedback WHERE class_id IN ${gone}`).bind(d),
      env.DB.prepare(`DELETE FROM attempts WHERE assignment_id IN (SELECT id FROM assignments WHERE class_id IN ${gone})`).bind(d),
      ...['assignments', 'members', 'roster', 'consents', 'access_log', 'sessions'].map(x => env.DB.prepare(`DELETE FROM ${x} WHERE class_id IN ${gone}`).bind(d)),
      env.DB.prepare('DELETE FROM classes WHERE delete_on IS NOT NULL AND delete_on < ?').bind(d),
      env.DB.prepare("DELETE FROM users WHERE role='student' AND NOT EXISTS(SELECT 1 FROM members m WHERE m.user_id=users.id) AND coalesce(last_seen,created_at)<?").bind(t - 30 * DAY)]);
  }
};
