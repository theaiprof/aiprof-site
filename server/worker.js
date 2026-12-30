/* The AI Prof classroom server (Cloudflare Worker + D1). Sign-in is Google only; no passwords are stored.
   Settings: GOOGLE_CLIENT_ID, OWNER_EMAILS (comma list), ORIGIN (the site). Binding: DB. MIT licence.
   Scores arrive from the student's browser, so they are leaderboard points, never marks. */
const DAY = 864e5, COLLEGE = /@([a-z0-9-]+\.)*[a-z0-9-]+\.(edu|ac\.in|edu\.in)$/i;
let jwks = null, jwksAt = 0;

const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const text = u => new TextDecoder().decode(u);
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
const rand = (n, abc) => [...crypto.getRandomValues(new Uint8Array(n))].map(x => abc[x % abc.length]).join('');
class Bad extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const need = (ok, status, msg) => { if (!ok) throw new Bad(status, msg); };
const clean = (s, max) => String(s ?? '').trim().replace(/\s+/g, ' ').slice(0, max);
const email = s => String(s ?? '').trim().toLowerCase();

async function googleUser(token, env) {
  const [h, p, s] = String(token).split('.');
  need(s, 401, 'Sign-in failed.');
  if (env.TEST_JWKS) jwks = env.TEST_JWKS;
  else if (!jwks || Date.now() - jwksAt > 36e5) { jwks = await (await fetch('https://www.googleapis.com/oauth2/v3/certs')).json(); jwksAt = Date.now(); }
  const head = JSON.parse(text(b64(h))), jwk = jwks.keys.find(k => k.kid === head.kid);
  need(jwk && head.alg === 'RS256', 401, 'Sign-in failed.');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  need(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64(s), new TextEncoder().encode(h + '.' + p)), 401, 'Sign-in failed.');
  const c = JSON.parse(text(b64(p)));
  need(c.aud === env.GOOGLE_CLIENT_ID && /^(https:\/\/)?accounts\.google\.com$/.test(c.iss) && c.exp * 1000 > Date.now() && c.email_verified, 401, 'Sign-in failed.');
  return { sub: c.sub, email: email(c.email), name: clean(c.name, 80) };
}

function api(env) {
  const db = env.DB;
  const one = (sql, ...a) => db.prepare(sql).bind(...a).first();
  const all = async (sql, ...a) => (await db.prepare(sql).bind(...a).all()).results;
  const run = (sql, ...a) => db.prepare(sql).bind(...a).run();
  const owners = String(env.OWNER_EMAILS || '').split(',').map(email).filter(Boolean);

  // A class with an uploaded list admits only that list; without one, college addresses (.edu, .ac.in, .edu.in).
  async function allowed(cls, mail) {
    if (await one('SELECT 1 x FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=? AND u.email=? AND m.removed_at IS NOT NULL', cls.id, mail)) return false;
    const listed = await one('SELECT 1 x FROM roster WHERE class_id=? AND email=?', cls.id, mail);
    if (listed) return true;
    const any = await one('SELECT 1 x FROM roster WHERE class_id=? LIMIT 1', cls.id);
    return !any && COLLEGE.test(mail);
  }
  const member = (classId, userId) => one('SELECT * FROM members WHERE class_id=? AND user_id=? AND removed_at IS NULL', classId, userId);
  const teamOf = (classId, mail) => one('SELECT t.id, t.name FROM team_members m JOIN teams t ON t.id=m.team_id WHERE m.class_id=? AND m.email=?', classId, mail);
  async function join(cls, user, wanted) {
    let m = await member(cls.id, user.id);
    if (m) return m;
    need(!cls.archived_at, 403, 'This class is closed.');
    need(!await one('SELECT 1 x FROM members WHERE class_id=? AND user_id=?', cls.id, user.id), 403, 'Your teacher removed you from this class.');
    need(await allowed(cls, user.email), 403, 'This email is not on the class list.');
    const base = clean(wanted, 30) || clean(user.name, 30) || user.email.split('@')[0];
    let nick = base;
    for (let i = 2; await one('SELECT 1 x FROM members WHERE class_id=? AND nickname=?', cls.id, nick); i++) nick = base + ' ' + i;
    await run('INSERT INTO members (class_id,user_id,nickname,joined_at) VALUES (?,?,?,?)', cls.id, user.id, nick, Date.now());
    return member(cls.id, user.id);
  }
  const classFor = async id => { const c = await one('SELECT * FROM classes WHERE id=?', id); need(c, 404, 'No such class.'); return c; };
  const teaches = (user, cls) => need(user.role === 'owner' || (user.role === 'teacher' && cls.teacher_id === user.id), 403, 'Teachers only.');

  return {
    async login(body) {
      const g = await googleUser(body.credential, env);
      const isOwner = owners.includes(g.email);
      let u = await one('SELECT * FROM users WHERE email=?', g.email);
      if (!u) {
        need(isOwner || COLLEGE.test(g.email) || await one('SELECT 1 x FROM roster WHERE email=?', g.email), 403, 'Use your college email, or ask your teacher to add you to the class list.');
        await run('INSERT INTO users (google_sub,email,name,role,created_at) VALUES (?,?,?,?,?)', g.sub, g.email, g.name, isOwner ? 'owner' : 'student', Date.now());
      } else {
        need(u.status === 'active' && (!u.google_sub || u.google_sub === g.sub), 403, 'This account cannot sign in.');
        await run('UPDATE users SET google_sub=?, name=?, last_seen=?, role=? WHERE id=?', g.sub, g.name, Date.now(), isOwner ? 'owner' : u.role, u.id);
      }
      u = await one('SELECT * FROM users WHERE email=?', g.email);
      // A teammate already typed this email: put the student into that class and team without any code.
      for (const t of await all('SELECT class_id FROM team_members WHERE email=?', u.email)) try { await join(await classFor(t.class_id), u); } catch (e) { if (!(e instanceof Bad)) throw e; }
      const token = rand(40, 'abcdefghijklmnopqrstuvwxyz0123456789');
      await run('INSERT INTO sessions VALUES (?,?,?)', await sha(token), u.id, Date.now() + 120 * DAY);
      await run('INSERT INTO access_log (user_id,action,at) VALUES (?,?,?)', u.id, 'login', Date.now());
      return { token, ...await this.me(null, u) };
    },
    async me(_, u) {
      const rows = await all('SELECT c.id, c.name, c.code, c.archived_at IS NOT NULL closed, m.nickname FROM members m JOIN classes c ON c.id=m.class_id WHERE m.user_id=? AND m.removed_at IS NULL', u.id);
      for (const c of rows) { const t = await teamOf(c.id, u.email); c.team = t ? { ...t, emails: (await all('SELECT email FROM team_members WHERE team_id=?', t.id)).map(x => x.email) } : null; }
      const teaching = u.role === 'student' ? [] : await all(u.role === 'owner' ? 'SELECT id,name,code,archived_at IS NOT NULL closed FROM classes' : 'SELECT id,name,code,archived_at IS NOT NULL closed FROM classes WHERE teacher_id=?', ...(u.role === 'owner' ? [] : [u.id]));
      return { user: { email: u.email, name: u.name, role: u.role }, classes: rows, teaching };
    },
    async logout(_, u, token) { await run('DELETE FROM sessions WHERE token_hash=?', await sha(token)); return { ok: true }; },
    async addTeacher(body, u) {
      need(u.role === 'owner', 403, 'Owner only.');
      const mail = email(body.email); need(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail), 400, 'Enter an email.');
      await run("INSERT INTO users (email,role,created_at) VALUES (?,'teacher',?) ON CONFLICT(email) DO UPDATE SET role=CASE role WHEN 'owner' THEN 'owner' ELSE 'teacher' END", mail, Date.now());
      return { ok: true };
    },
    async createClass(body, u) {
      need(u.role !== 'student', 403, 'Teachers only.');
      const name = clean(body.name, 60); need(name, 400, 'Name the class.');
      const code = rand(6, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
      await run('INSERT INTO classes (teacher_id,name,course,code,created_at) VALUES (?,?,?,?,?)', u.id, name, clean(body.course, 60), code, Date.now());
      return one('SELECT id,name,code FROM classes WHERE code=?', code);
    },
    async roster(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const found = [...new Set(String(body.csv || '').toLowerCase().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g) || [])];
      need(found.length && found.length <= 500, 400, 'The file needs 1 to 500 email addresses.');
      await db.batch(found.map(m => db.prepare('INSERT OR IGNORE INTO roster (class_id,email) VALUES (?,?)').bind(cls.id, m)));
      return { added: found.length };
    },
    async join(body, u) {
      const cls = await one('SELECT * FROM classes WHERE code=? AND archived_at IS NULL', clean(body.code, 12).toUpperCase());
      need(cls, 404, 'That class code is not right.');
      await join(cls, u, body.nickname); return this.me(null, u);
    },
    async nickname(body, u) {
      const cls = await classFor(body.classId), m = await member(cls.id, u.id), nick = clean(body.nickname, 30);
      need(m, 403, 'Join the class first.'); need(nick.length >= 2, 400, 'Choose a nickname.');
      need(!await one('SELECT 1 x FROM members WHERE class_id=? AND nickname=? AND id<>?', cls.id, nick, m.id), 409, 'That nickname is taken.');
      await run('UPDATE members SET nickname=? WHERE id=?', nick, m.id);
      return this.me(null, u);
    },
    async team(body, u) {
      const cls = await classFor(body.classId);
      need(await member(cls.id, u.id), 403, 'Join the class first.');
      need(!cls.archived_at, 403, 'This class is closed.');
      let t = await teamOf(cls.id, u.email);
      const mates = [...new Set((body.emails || []).map(email).filter(m => m && m !== u.email))];
      for (const m of mates) {
        need(await allowed(cls, m), 400, m + ' is not on the class list or a college email.');
        const other = await teamOf(cls.id, m);
        need(!other || (t && other.id === t.id), 409, m + ' is already in a team. Ask your teacher.');
      }
      const size = t ? (await one('SELECT COUNT(*) n FROM team_members WHERE team_id=?', t.id)).n : 1;
      const current = t ? (await all('SELECT email FROM team_members WHERE team_id=?', t.id)).map(x => x.email) : [];
      need(size + mates.filter(m => !current.includes(m)).length <= 10, 400, 'A team can have 10 members at most.');
      if (!t) {
        const name = clean(body.name, 30); need(name.length >= 2, 400, 'Choose a team name.');
        need(!await one('SELECT 1 x FROM teams WHERE class_id=? AND name=?', cls.id, name), 409, 'That team name is taken.');
        await run('INSERT INTO teams (class_id,name,created_by,created_at) VALUES (?,?,?,?)', cls.id, name, u.id, Date.now());
        t = await one('SELECT id,name FROM teams WHERE class_id=? AND name=?', cls.id, name);
        await run('INSERT INTO team_members VALUES (?,?,?,?,?)', t.id, cls.id, u.email, u.id, Date.now());
      }
      for (const m of mates) await run('INSERT OR IGNORE INTO team_members VALUES (?,?,?,?,?)', t.id, cls.id, m, u.id, Date.now());
      return this.me(null, u);
    },
    async removeFromTeam(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      await run('DELETE FROM team_members WHERE class_id=? AND email=?', cls.id, email(body.email));
      return { ok: true };
    },
    async removeStudent(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const mail = email(body.email);
      await run('DELETE FROM team_members WHERE class_id=? AND email=?', cls.id, mail);
      const m = await one('SELECT m.id FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=? AND u.email=?', cls.id, mail);
      need(m, 404, 'That email has not joined this class.');
      await run('UPDATE members SET removed_at=? WHERE id=?', Date.now(), m.id);
      return { ok: true };
    },
    async restoreStudent(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const m = await one('SELECT m.id FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=? AND u.email=? AND m.removed_at IS NOT NULL', cls.id, email(body.email));
      need(m, 404, 'That email was not removed from this class.');
      await run('UPDATE members SET removed_at=NULL WHERE id=?', m.id);
      return { ok: true };
    },
    async removeTeacher(body, u) {
      need(u.role === 'owner', 403, 'Owner only.');
      const t = await one("SELECT id FROM users WHERE email=? AND role='teacher'", email(body.email));
      need(t, 404, 'That email is not a teacher.');
      await run("UPDATE users SET role='student' WHERE id=?", t.id);
      return { ok: true };
    },
    async closeClass(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      await run('UPDATE classes SET archived_at=? WHERE id=?', body.open ? null : Date.now(), cls.id);
      return this.me(null, u);
    },
    async attempt(body, u) {
      const cls = await classFor(body.classId), m = await member(cls.id, u.id);
      need(m, 403, 'Join the class first.');
      need(!cls.archived_at, 403, 'This class is closed.');
      const sim = clean(body.simId, 20), score = Number(body.score), max = Number(body.max), key = u.id + ':' + clean(body.key, 40);
      need(/^sim-\d{3}$/.test(sim) && key.length > 6 && max > 0 && score >= 0 && score <= max, 400, 'Bad result.');
      if (await one('SELECT 1 x FROM attempts WHERE client_key=?', key)) return { ok: true, repeat: true };
      let a = await one('SELECT id FROM assignments WHERE class_id=? AND sim_id=?', cls.id, sim);
      if (!a) { await run("INSERT INTO assignments (class_id,sim_id,leaderboard,created_at) VALUES (?,?,'on',?)", cls.id, sim, Date.now()); a = await one('SELECT id FROM assignments WHERE class_id=? AND sim_id=?', cls.id, sim); }
      const t = body.asTeam ? await teamOf(cls.id, u.email) : null;
      need(!body.asTeam || t, 400, 'Form a team first.');
      const no = (await one('SELECT COALESCE(MAX(attempt_no),0)+1 n FROM attempts WHERE assignment_id=? AND member_id=?', a.id, m.id)).n;
      await run('INSERT INTO attempts (assignment_id,member_id,attempt_no,client_key,score,score_max,finished_at,received_at) VALUES (?,?,?,?,?,?,?,?)', a.id, m.id, no, key, score, max, Date.now(), Date.now());
      if (t) await run('INSERT INTO team_attempts SELECT id,? FROM attempts WHERE client_key=?', t.id, key);
      return { ok: true };
    },
    // Points: the best percentage in each game, added up. Teams and individuals are ranked apart.
    async board(body, u) {
      const cls = await classFor(body.classId);
      if (!await member(cls.id, u.id)) teaches(u, cls);
      const base = 'FROM attempts a JOIN assignments s ON s.id=a.assignment_id LEFT JOIN team_attempts ta ON ta.attempt_id=a.id';
      const individuals = await all("SELECT name, ROUND(SUM(best)) points, COUNT(*) games FROM (SELECT m.nickname name, m.id k, MAX(100.0*a.score/a.score_max) best " + base + " JOIN members m ON m.id=a.member_id WHERE s.class_id=? AND ta.team_id IS NULL AND m.removed_at IS NULL GROUP BY m.id, s.sim_id) GROUP BY k ORDER BY points DESC, name", cls.id);
      const teams = await all("SELECT name, ROUND(SUM(best)) points, COUNT(*) games FROM (SELECT t.name name, t.id k, MAX(100.0*a.score/a.score_max) best " + base + " JOIN teams t ON t.id=ta.team_id WHERE s.class_id=? GROUP BY t.id, s.sim_id) GROUP BY k ORDER BY points DESC, name", cls.id);
      return { individuals, teams };
    },
    async export(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const rows = await all('SELECT u.email, m.nickname, m.removed_at IS NOT NULL removed, t.name team, s.sim_id, a.attempt_no, a.score, a.score_max, a.finished_at FROM members m JOIN users u ON u.id=m.user_id LEFT JOIN team_members tm ON tm.class_id=m.class_id AND tm.email=u.email LEFT JOIN teams t ON t.id=tm.team_id LEFT JOIN attempts a ON a.member_id=m.id LEFT JOIN assignments s ON s.id=a.assignment_id WHERE m.class_id=? ORDER BY u.email, a.finished_at', cls.id);
      // A leading =, +, - or @ would run as a formula when the file is opened in a spreadsheet.
      const cell = v => { let x = String(v ?? ''); if (/^[=+\-@\t\r]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; };
      const head = ['email', 'nickname', 'removed', 'team', 'sim_id', 'attempt_no', 'score', 'score_max', 'finished_at'];
      return { csv: [head.join(','), ...rows.map(r => head.map(k => cell(k === 'finished_at' && r[k] ? new Date(r[k]).toISOString() : r[k])).join(','))].join('\n') };
    }
  };
}

export default {
  async fetch(req, env) {
    const origin = env.ORIGIN || 'https://aiprof.org.in';
    const head = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'POST', 'Cache-Control': 'no-store', Vary: 'Origin' };
    const send = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: head });
    if (req.method === 'OPTIONS') return new Response(null, { headers: head });
    try {
      need(req.method === 'POST' && req.headers.get('Origin') === origin, 403, 'Not allowed.');
      const name = new URL(req.url).pathname.slice(1), h = api(env);
      need(Object.hasOwn(h, name), 404, 'Not found.');
      const raw = await req.text(); need(raw.length <= 50000, 413, 'Too large.');
      let body; try { body = JSON.parse(raw || '{}'); } catch { throw new Bad(400, 'Bad request.'); }
      if (name === 'login') return send(await h.login(body || {}));
      const token = (req.headers.get('Authorization') || '').replace('Bearer ', '');
      const user = await env.DB.prepare("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.status='active'").bind(await sha(token), Date.now()).first();
      need(user, 401, 'Please sign in again.');
      return send(await h[name](body || {}, user, token));
    } catch (e) {
      if (e instanceof Bad) return send({ error: e.message }, e.status);
      console.log(e.stack);
      return send({ error: 'Something went wrong. Try again.' }, 500);
    }
  }
};
