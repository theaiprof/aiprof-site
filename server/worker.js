/* The AI Prof classroom server (Cloudflare Worker + D1). Sign-in is Google only; no passwords are stored.
   Settings: GOOGLE_CLIENT_ID, OWNER_EMAILS (comma list), ORIGIN (the site). Binding: DB. MIT licence.
   Scores arrive from the student's browser, so they are leaderboard points, never marks. */
import * as KF from './game.js';
const KFID = 'sim-023';
const DAY = 864e5, SIMS = ['sim-011', 'sim-018', 'sim-021'], SOLO = ['sim-011', 'sim-012', 'sim-013', 'sim-014'], TRIES = 10, ASSIGN = /^sim-0(0[2-9]|1\d|2[0-3])$/, COLLEGE = /@([a-z0-9-]+\.)*[a-z0-9-]+\.(edu|ac\.in|edu\.in)$/i;
let jwks = null, jwksAt = 0;
const boards = new Map();

const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const text = u => new TextDecoder().decode(u);
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
const rand = (n, abc) => [...crypto.getRandomValues(new Uint8Array(n))].map(x => abc[x % abc.length]).join('');
class Bad extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const need = (ok, status, msg) => { if (!ok) throw new Bad(status, msg); };
const clean = (s, max) => String(s ?? '').trim().replace(/\s+/g, ' ').slice(0, max);
const email = s => String(s ?? '').trim().toLowerCase();
// With a class list, only listed students count as members; a corrected list takes effect at once.
const LISTED = '(NOT EXISTS(SELECT 1 FROM roster r WHERE r.class_id=m.class_id) OR EXISTS(SELECT 1 FROM roster r JOIN users lu ON lu.email=r.email WHERE r.class_id=m.class_id AND lu.id=m.user_id))';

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
  const banned = async (classId, mail) => one('SELECT 1 x FROM bans WHERE class_id=? AND email_hash=?', classId, await sha(classId + ':' + mail));
  async function allowed(cls, mail) {
    if (await banned(cls.id, mail)) return false;
    if (await one('SELECT 1 x FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=? AND u.email=? AND m.removed_at IS NOT NULL', cls.id, mail)) return false;
    if (await one('SELECT 1 x FROM roster WHERE class_id=? AND email=?', cls.id, mail)) return true;
    return !await one('SELECT 1 x FROM roster WHERE class_id=? LIMIT 1', cls.id) && COLLEGE.test(mail);
  }
  const member = (classId, userId) => one('SELECT m.* FROM members m WHERE m.class_id=? AND m.user_id=? AND m.removed_at IS NULL AND ' + LISTED, classId, userId);
  // Only an accepted invite counts as being in a team.
  const teamOf = (classId, mail) => one('SELECT t.id, t.name FROM team_members m JOIN teams t ON t.id=m.team_id WHERE m.class_id=? AND m.email=? AND m.accepted_at IS NOT NULL', classId, mail);
  const invite = (teamId, classId, mail, by, accepted) => run('INSERT OR IGNORE INTO team_members (team_id,class_id,email,added_by,added_at,accepted_at) VALUES (?,?,?,?,?,?)', teamId, classId, mail, by, Date.now(), accepted ? Date.now() : null);
  // The team's join code, made the first time someone needs it.
  async function teamCode(classId, teamId) {
    const t = await one('SELECT code FROM teams WHERE id=?', teamId);
    if (t.code) return t.code;
    let code; do code = rand(4, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); while (await one('SELECT 1 x FROM teams WHERE class_id=? AND code=?', classId, code));
    await run('UPDATE teams SET code=? WHERE id=?', code, teamId);
    return code;
  }
  const tidy = classId => run('DELETE FROM teams WHERE class_id=? AND id NOT IN (SELECT team_id FROM team_members) AND id NOT IN (SELECT team_id FROM team_attempts) AND id NOT IN (SELECT team_id FROM stages WHERE team_id IS NOT NULL)', classId);
  async function join(cls, user, wanted) {
    const m = await member(cls.id, user.id);
    if (m) return m;
    need(!cls.archived_at, 403, 'This class is closed.');
    need(!await one('SELECT 1 x FROM members WHERE class_id=? AND user_id=? AND removed_at IS NOT NULL', cls.id, user.id) && !await banned(cls.id, user.email), 403, 'Your teacher removed you from this class.');
    need(await allowed(cls, user.email), 403, 'This email is not on the class list.');
    const nick = clean(wanted, 30);
    need(nick.length >= 2 && !nick.includes('@'), 400, 'Choose a nickname (not your email). Classmates will see it.');
    need(!await one('SELECT 1 x FROM members WHERE class_id=? AND nickname=? COLLATE NOCASE', cls.id, nick), 409, 'That nickname is taken.');
    await run('INSERT INTO members (class_id,user_id,nickname,joined_at) VALUES (?,?,?,?)', cls.id, user.id, nick, Date.now());
    return member(cls.id, user.id);
  }
  // Deletes one student's data in one class. A removal is remembered only as a scrambled (hashed) note.
  async function forgetIn(classId, mail) {
    const u = await one('SELECT id FROM users WHERE email=?', mail);
    await run('DELETE FROM team_members WHERE class_id=? AND email=?', classId, mail);
    await run('DELETE FROM joins WHERE class_id=? AND email=?', classId, mail);
    if (u) {
      const m = await one('SELECT id, removed_at FROM members WHERE class_id=? AND user_id=?', classId, u.id);
      if (m) {
        if (m.removed_at) await run('INSERT OR IGNORE INTO bans VALUES (?,?)', classId, await sha(classId + ':' + mail));
        await run('DELETE FROM attempts WHERE member_id=?', m.id);
        await run('DELETE FROM feedback WHERE member_id=?', m.id);
        await run('DELETE FROM members WHERE id=?', m.id);
      }
      await run('DELETE FROM consents WHERE class_id=? AND user_id=?', classId, u.id);
      const rows = await all('SELECT gt.game_id g, gt.team_id t FROM game_teams gt JOIN games x ON x.id=gt.game_id WHERE x.class_id=?', classId);
      if (rows.length) await kfSave(rows, s => { for (const role of KF.rolesOf(s, u.id)) delete s.seats[role]; delete s.away[u.id]; });
    }
    await tidy(classId);
  }
  // Blanks a student account that is in no class any more. The empty row stays so team records still add up.
  async function wipe(mail) {
    const u = await one("SELECT id FROM users WHERE email=? AND role='student'", mail);
    if (!u || await one('SELECT 1 x FROM members WHERE user_id=?', u.id)) return;
    await run('DELETE FROM sessions WHERE user_id=?', u.id);
    await run('DELETE FROM access_log WHERE user_id=?', u.id);
    await run('DELETE FROM team_members WHERE email=?', mail);
    await run("UPDATE users SET email=?, name=NULL, google_sub=NULL, last_seen=NULL, agreed_at=NULL, status='blocked' WHERE id=?", 'erased-' + u.id, u.id);
  }
  const classFor = async id => { const c = await one('SELECT * FROM classes WHERE id=?', id); need(c, 404, 'No such class.'); return c; };
  const teaches = (user, cls) => need(user.role === 'owner' || (user.role === 'teacher' && cls.teacher_id === user.id), 403, 'Teachers only.');

  // Kaveri Fresh. A team's play is one row. A write goes through only if nobody else wrote in between.
  // The free plan allows 50 database queries a request, so a whole class is read and written in a few.
  const kfGame = classId => one('SELECT * FROM games WHERE class_id=? AND sim_id=? ORDER BY id DESC LIMIT 1', classId, KFID);
  const kfLive = classId => one('SELECT 1 x FROM assignments WHERE class_id=? AND sim_id=? AND is_open=1', classId, KFID);
  const changed = r => (r.meta ? r.meta.changes : r.changes) === 1;
  // keys: [{g, t}] rows to change. make: a row that does not exist yet is created.
  async function kfSave(keys, change, make) {
    const done = new Map();
    let todo = keys;
    for (let i = 0; i < 12 && todo.length; i++) {
      const games = [...new Set(todo.map(k => k.g))], rows = await all('SELECT game_id g, team_id t, state, v FROM game_teams WHERE game_id IN (' + games.map(() => '?').join(',') + ')', ...games);
      const writes = [], keyed = [];
      for (const k of todo) {
        const row = rows.find(r => r.g === k.g && r.t === k.t);
        if (!row && !make) continue;
        const s = row ? JSON.parse(row.state) : KF.fresh();
        change(s, k);
        const next = JSON.stringify(s);
        done.set(k.g + ':' + k.t, s);
        if (row && next === row.state) continue;
        writes.push(row ? db.prepare('UPDATE game_teams SET state=?, v=v+1 WHERE game_id=? AND team_id=? AND v=?').bind(next, k.g, k.t, row.v)
          : db.prepare('INSERT OR IGNORE INTO game_teams (game_id,team_id,state) VALUES (?,?,?)').bind(k.g, k.t, next));
        keyed.push(k);
      }
      if (!writes.length) return done;
      const results = await db.batch(writes);
      todo = keyed.filter((k, n) => !changed(results[n]));
      if (todo.length) await new Promise(ok => setTimeout(ok, 5 + Math.random() * 40));
    }
    need(!todo.length, 409, 'Busy. Try again.');
    return done;
  }
  // Every accepted, present student in the class's teams, in one query.
  const kfEveryone = classId => all('SELECT t.team_id team, u.id uid, m.nickname nick FROM team_members t JOIN users u ON u.email=t.email JOIN members m ON m.user_id=u.id AND m.class_id=t.class_id WHERE t.class_id=? AND t.accepted_at IS NOT NULL AND m.removed_at IS NULL AND ' + LISTED + ' ORDER BY m.nickname', classId);
  const kfPeople = async (classId, teamId) => (await kfEveryone(classId)).filter(p => p.team === teamId).map(({ uid, nick }) => ({ uid, nick }));
  // Brings a team up to date: frees seats left by people who moved away, starts or moves the clock.
  const kfMove = (game, people, now, change) => s => {
    if (s.step === 'lobby') for (const r of KF.ROLES) if (s.seats[r] && !people.some(p => p.uid === s.seats[r])) delete s.seats[r];
    try { change ? change(s) : KF.advance(s, game.mode, now); } catch (e) { if (e instanceof KF.Refused) throw new Bad(409, e.message); throw e; }
  };
  const kfTick = async (game, teamId, people, now, change) => (await kfSave([{ g: game.id, t: teamId }], kfMove(game, people, now, change), true)).get(game.id + ':' + teamId);
  const kfNames = (s, people) => Object.fromEntries(KF.ROLES.map(r => [r, s.seats[r] ? (people.find(p => p.uid === s.seats[r])?.nick || 'left the team') : null]));
  async function kfMine(classId, u) {
    const cls = await classFor(classId), game = await kfGame(cls.id);
    const m = await member(cls.id, u.id); need(m, 403, 'Join the class first.');
    const t = await teamOf(cls.id, u.email);
    return { cls, game, t, live: !!await kfLive(cls.id) && !cls.archived_at };
  }
  async function kfReply(cls, game, t, u, live, s, people) {
    const out = { now: Date.now(), game: { id: game.id, mode: game.mode, revealed: !!game.revealed, live }, team: t.name, me: u.id, view: KF.view(s, u.id), names: kfNames(s, people) };
    return out;
  }
  // All teams of the class, brought up to date. steer: a teacher's action on the teams in 'only' (or all).
  async function kfRows(cls, game, steer, only) {
    const teams = await all('SELECT id, name FROM teams WHERE class_id=? ORDER BY length(name), name', cls.id), now = Date.now();
    const everyone = await kfEveryone(cls.id), of = id => everyone.filter(p => p.team === id);
    const started = new Set((await all('SELECT team_id t FROM game_teams WHERE game_id=?', game.id)).map(r => r.t));
    if (steer) {
      const keys = teams.filter(t => of(t.id).length && (!only || t.id === only)).map(t => ({ g: game.id, t: t.id }));
      await kfSave(keys, (s, k) => kfMove(game, of(k.t), now, x => KF.steer(x, game.mode, now, steer.name, steer.body))(s), true);
    }
    const keys = teams.filter(t => started.has(t.id) || (steer && of(t.id).length)).map(t => ({ g: game.id, t: t.id }));
    const states = await kfSave(keys, (s, k) => kfMove(game, of(k.t), now)(s));
    return teams.filter(t => of(t.id).length || started.has(t.id)).map(t => ({ t, people: of(t.id), s: states.get(game.id + ':' + t.id) || KF.fresh() }));
  }
  // Pausing or restarting the game on the dashboard holds or releases every clock.
  async function kfClocks(cls, name) {
    const game = await kfGame(cls.id);
    if (game) await kfRows(cls, game, { name, body: {} });
  }

  return {
    async login(body) {
      need(body.agreed === true, 400, 'Tick the box to agree first.');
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
      await run('UPDATE users SET agreed_at=?, last_seen=? WHERE id=?', Date.now(), Date.now(), u.id);
      await run('DELETE FROM sessions WHERE expires_at<?', Date.now());
      const token = rand(40, 'abcdefghijklmnopqrstuvwxyz0123456789');
      await run('INSERT INTO sessions VALUES (?,?,?)', await sha(token), u.id, Date.now() + 120 * DAY);
      await run('INSERT INTO access_log (user_id,action,at) VALUES (?,?,?)', u.id, 'login', Date.now());
      return { token, ...await this.me(null, u) };
    },
    async me(_, u) {
      const rows = await all('SELECT c.id, c.name, c.code, c.archived_at IS NOT NULL closed, m.nickname FROM members m JOIN classes c ON c.id=m.class_id WHERE m.user_id=? AND m.removed_at IS NULL AND ' + LISTED, u.id);
      for (const c of rows) {
        const t = await teamOf(c.id, u.email);
        c.waiting = (await one('SELECT t.name FROM joins j JOIN teams t ON t.id=j.team_id WHERE j.class_id=? AND j.email=?', c.id, u.email))?.name || '';
        if (!t) { c.team = null; continue; }
        const mates = await all('SELECT email, accepted_at IS NULL invited FROM team_members WHERE team_id=?', t.id);
        c.team = { ...t, code: await teamCode(c.id, t.id), emails: mates.map(x => x.email), invited: mates.filter(x => x.invited).map(x => x.email), asked: !!await one('SELECT 1 x FROM requests WHERE team_id=?', t.id) };
      }
      // Students see only games their teacher has started at least once.
      for (const c of rows) c.games = await all('SELECT sim_id sim, is_open open FROM assignments WHERE class_id=? AND opens_at IS NOT NULL ORDER BY sim_id', c.id);
      const invites = [];
      for (const i of await all('SELECT tm.class_id classId, c.name, t.name team, b.email by, tm.accepted_at IS NOT NULL fixed FROM team_members tm JOIN classes c ON c.id=tm.class_id JOIN teams t ON t.id=tm.team_id JOIN users b ON b.id=tm.added_by WHERE tm.email=? AND c.archived_at IS NULL', u.email)) {
        const inClass = !!await member(i.classId, u.id);
        if ((!i.fixed || !inClass) && await allowed({ id: i.classId }, u.email)) invites.push({ ...i, member: inClass });
      }
      const teaching = u.role === 'student' ? [] : await all(u.role === 'owner' ? 'SELECT id,name,code,archived_at IS NOT NULL closed FROM classes' : 'SELECT id,name,code,archived_at IS NOT NULL closed FROM classes WHERE teacher_id=?', ...(u.role === 'owner' ? [] : [u.id]));
      return { user: { email: u.email, name: u.name, role: u.role }, classes: rows, teaching, invites };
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
      // 'add' keeps the old list; otherwise the new file replaces it, so a wrong address is corrected by uploading again.
      await db.batch([...(body.mode === 'add' ? [] : [db.prepare('DELETE FROM roster WHERE class_id=?').bind(cls.id)]), ...found.map(m => db.prepare('INSERT OR IGNORE INTO roster (class_id,email) VALUES (?,?)').bind(cls.id, m))]);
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
      need(!t, 403, 'Your team is set. Ask your teacher to approve a change.');
      const mates = [...new Set((body.emails || []).map(email).filter(m => m && m !== u.email))];
      need(mates.length <= 9, 400, 'A team can have 10 members at most.');
      for (const m of mates) {
        need(await allowed(cls, m), 400, m + ' is not on the class list or a college email.');
        need(!await one('SELECT 1 x FROM team_members WHERE class_id=? AND email=?', cls.id, m), 409, m + ' is already in or invited to a team.');
      }
      const name = clean(body.name, 30); need(name.length >= 2, 400, 'Choose a team name.');
      need(!await one('SELECT 1 x FROM teams WHERE class_id=? AND name=?', cls.id, name), 409, 'That team name is taken.');
      await run('DELETE FROM team_members WHERE class_id=? AND email=?', cls.id, u.email);
      await run('INSERT INTO teams (class_id,name,created_by,created_at) VALUES (?,?,?,?)', cls.id, name, u.id, Date.now());
      t = await one('SELECT id,name FROM teams WHERE class_id=? AND name=?', cls.id, name);
      await invite(t.id, cls.id, u.email, u.id, true);
      for (const m of mates) await invite(t.id, cls.id, m, u.id, false);
      await tidy(cls.id);
      return this.me(null, u);
    },
    async respond(body, u) {
      const cls = await classFor(body.classId);
      const row = await one('SELECT accepted_at FROM team_members WHERE class_id=? AND email=?', cls.id, u.email);
      need(row && !(row.accepted_at && await member(cls.id, u.id)), 404, 'That invite is gone.');
      if (body.accept === true) {
        need(!cls.archived_at, 403, 'This class is closed.');
        await join(cls, u, body.nickname);
        await run('UPDATE team_members SET accepted_at=COALESCE(accepted_at,?) WHERE class_id=? AND email=?', Date.now(), cls.id, u.email);
      } else {
        need(!row.accepted_at, 403, 'Your teacher set this team.');
        await run('DELETE FROM team_members WHERE class_id=? AND email=?', cls.id, u.email); await tidy(cls.id);
      }
      return this.me(null, u);
    },
    // A new name or new members wait for the teacher.
    async requestChange(body, u) {
      const cls = await classFor(body.classId);
      need(await member(cls.id, u.id), 403, 'Join the class first.');
      need(!cls.archived_at, 403, 'This class is closed.');
      const t = await teamOf(cls.id, u.email); need(t, 400, 'Form a team first.');
      const list = v => [...new Set((v || []).map(email).filter(m => m.includes('@')))].slice(0, 9);
      const name = clean(body.name, 30), add = list(body.add), drop = list(body.remove);
      need(name.length >= 2 || add.length || drop.length, 400, 'Say what should change.');
      await run('INSERT OR REPLACE INTO requests (class_id,team_id,asked_by,name,add_emails,remove_emails,created_at) VALUES (?,?,?,?,?,?,?)', cls.id, t.id, u.id, name.length >= 2 ? name : null, add.join(' '), drop.join(' '), Date.now());
      return this.me(null, u);
    },
    async decide(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const q = await one('SELECT * FROM requests WHERE id=? AND class_id=?', body.id, cls.id); need(q, 404, 'That request is gone.');
      if (body.approve === true) {
        const add = String(q.add_emails || '').split(' ').filter(Boolean), drop = String(q.remove_emails || '').split(' ').filter(Boolean);
        need(!q.name || !await one('SELECT 1 x FROM teams WHERE class_id=? AND name=? AND id<>?', cls.id, q.name, q.team_id), 409, 'That team name is taken. Reject the request.');
        for (const m of add) need(await allowed(cls, m) && !await one('SELECT 1 x FROM team_members WHERE class_id=? AND email=? AND team_id<>?', cls.id, m, q.team_id), 409, m + ' is not eligible or is in another team.');
        const now = (await all('SELECT email FROM team_members WHERE team_id=?', q.team_id)).map(x => x.email);
        need(new Set([...now.filter(m => !drop.includes(m)), ...add]).size <= 10, 400, 'A team can have 10 members at most.');
        if (q.name) await run('UPDATE teams SET name=? WHERE id=?', q.name, q.team_id);
        for (const m of drop) await run('DELETE FROM team_members WHERE team_id=? AND email=?', q.team_id, m);
        for (const m of add) await invite(q.team_id, cls.id, m, u.id, false);
      }
      await run('DELETE FROM requests WHERE id=?', q.id);
      await tidy(cls.id);
      return { ok: true };
    },
    // A student asks to join a team with its code; the teacher approves it.
    async joinTeam(body, u) {
      const cls = await classFor(body.classId);
      need(await member(cls.id, u.id), 403, 'Join the class first.');
      need(!cls.archived_at, 403, 'This class is closed.');
      need(!await teamOf(cls.id, u.email), 403, 'Your team is set. Ask your teacher to approve a change.');
      const t = await one('SELECT id FROM teams WHERE class_id=? AND code=?', cls.id, clean(body.code, 8).toUpperCase());
      need(t, 404, 'That team code is not right.');
      await run('INSERT OR REPLACE INTO joins (class_id,email,team_id,at) VALUES (?,?,?,?)', cls.id, u.email, t.id, Date.now());
      return this.me(null, u);
    },
    async decideJoin(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const list = body.all === true ? await all('SELECT email, team_id FROM joins WHERE class_id=?', cls.id) : await all('SELECT email, team_id FROM joins WHERE class_id=? AND email=?', cls.id, email(body.email));
      need(list.length, 404, 'That request is gone.');
      const skipped = [];
      for (const q of list) {
        if (body.approve === true) {
          const full = (await one('SELECT COUNT(*) n FROM team_members WHERE team_id=?', q.team_id)).n >= 10;
          if (full || !await allowed(cls, q.email) || await teamOf(cls.id, q.email)) skipped.push(q.email);
          else {
            await run('DELETE FROM team_members WHERE class_id=? AND email=?', cls.id, q.email);
            await invite(q.team_id, cls.id, q.email, u.id, true);
          }
        }
        await run('DELETE FROM joins WHERE class_id=? AND email=?', cls.id, q.email);
      }
      await tidy(cls.id);
      return { skipped };
    },
    // Puts every joined student who has no team (and no pending invite) into new teams of about 'size'.
    async autoTeams(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const size = Math.min(10, Math.max(2, Math.round(Number(body.size)) || 6)), prefix = clean(body.prefix, 16) || 'Team';
      const free = (await all('SELECT u.email FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=? AND m.removed_at IS NULL AND ' + LISTED + ' AND NOT EXISTS(SELECT 1 FROM team_members t WHERE t.class_id=m.class_id AND t.email=u.email)', cls.id)).map(x => x.email);
      need(free.length, 400, 'Everyone who has joined already has a team or an invite.');
      for (let i = free.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [free[i], free[j]] = [free[j], free[i]]; }
      const count = Math.ceil(free.length / size);
      let made = 0, no = 1;
      for (let k = 0; k < count; k++) {
        let name; do name = prefix + ' ' + no++; while (await one('SELECT 1 x FROM teams WHERE class_id=? AND name=?', cls.id, name));
        await run('INSERT INTO teams (class_id,name,created_by,created_at) VALUES (?,?,?,?)', cls.id, name, u.id, Date.now());
        const t = await one('SELECT id FROM teams WHERE class_id=? AND name=?', cls.id, name);
        for (let i = k; i < free.length; i += count) { await invite(t.id, cls.id, free[i], u.id, true); await run('DELETE FROM joins WHERE class_id=? AND email=?', cls.id, free[i]); }
        made++;
      }
      return { teams: made, students: free.length };
    },
    // CSV lines of "email, team name": the teacher places students straight into teams.
    async setTeams(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const rows = [];
      for (const line of String(body.csv || '').split(/\r?\n/)) {
        const cells = line.split(/[,;\t]/).map(x => x.trim().replace(/^"|"$/g, ''));
        const i = cells.findIndex(x => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(x));
        const name = i < 0 ? '' : clean(cells.find((x, j) => j !== i && x.length), 30);
        if (name) rows.push([email(cells[i]), name]);
      }
      need(rows.length && rows.length <= 500, 400, 'Each line needs an email and a team name (1 to 500 lines).');
      const hasList = !!await one('SELECT 1 x FROM roster WHERE class_id=? LIMIT 1', cls.id), skipped = [];
      let placed = 0;
      for (const [mail, name] of rows) {
        if (await banned(cls.id, mail) || await one('SELECT 1 x FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=? AND u.email=? AND m.removed_at IS NOT NULL', cls.id, mail)) { skipped.push(mail + ' (removed)'); continue; }
        if (!hasList && !COLLEGE.test(mail)) { skipped.push(mail + ' (not a college email)'); continue; }
        let t = await one('SELECT id FROM teams WHERE class_id=? AND name=?', cls.id, name);
        if (!t) { await run('INSERT INTO teams (class_id,name,created_by,created_at) VALUES (?,?,?,?)', cls.id, name, u.id, Date.now()); t = await one('SELECT id FROM teams WHERE class_id=? AND name=?', cls.id, name); }
        if ((await one('SELECT COUNT(*) n FROM team_members WHERE team_id=? AND email<>?', t.id, mail)).n >= 10) { skipped.push(mail + ' (team full)'); continue; }
        if (hasList) await run('INSERT OR IGNORE INTO roster (class_id,email) VALUES (?,?)', cls.id, mail);
        await run('DELETE FROM team_members WHERE class_id=? AND email=?', cls.id, mail);
        await invite(t.id, cls.id, mail, u.id, true);
        placed++;
      }
      await tidy(cls.id);
      return { placed, skipped };
    },
    // Teacher: add a game, start or pause it, or take it off (only if no one has a score in it).
    async setGame(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const sim = clean(body.simId, 20); need(ASSIGN.test(sim) && ['add', 'start', 'pause', 'remove'].includes(body.state), 400, 'Bad game.');
      let a = await one('SELECT id FROM assignments WHERE class_id=? AND sim_id=?', cls.id, sim);
      if (body.state === 'remove') {
        need(a, 404, 'That game is not on this class.');
        need(!await one('SELECT 1 x FROM attempts WHERE assignment_id=?', a.id), 409, 'It has scores. Pause it instead.');
        await run('DELETE FROM assignments WHERE id=?', a.id);
        return { ok: true };
      }
      if (!a) { await run('INSERT INTO assignments (class_id,sim_id,created_at) VALUES (?,?,?)', cls.id, sim, Date.now()); a = await one('SELECT id FROM assignments WHERE class_id=? AND sim_id=?', cls.id, sim); }
      if (body.state === 'start') await run('UPDATE assignments SET is_open=1, opens_at=COALESCE(opens_at,?) WHERE id=?', Date.now(), a.id);
      if (body.state === 'pause') await run('UPDATE assignments SET is_open=0 WHERE id=?', a.id);
      if (sim === KFID && (body.state === 'start' || body.state === 'pause')) await kfClocks(cls, body.state === 'start' ? 'resume' : 'pause');
      return { ok: true };
    },
    async eraseStudent(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const mail = email(body.email);
      need(await one('SELECT 1 x FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=? AND u.email=? UNION SELECT 1 FROM team_members WHERE class_id=? AND email=? UNION SELECT 1 FROM roster WHERE class_id=? AND email=?', cls.id, mail, cls.id, mail, cls.id, mail), 404, 'No data for that email in this class.');
      await forgetIn(cls.id, mail);
      // The last address stays: an empty list would open the class to every college email.
      await run('DELETE FROM roster WHERE class_id=? AND email=? AND (SELECT COUNT(*) FROM roster WHERE class_id=?)>1', cls.id, mail, cls.id);
      await wipe(mail);
      return { ok: true };
    },
    async members(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const joined = await all('SELECT u.email, m.nickname, m.removed_at IS NOT NULL removed, ' + LISTED + ' listed, t.name team, tm.accepted_at IS NULL invited FROM members m JOIN users u ON u.id=m.user_id LEFT JOIN team_members tm ON tm.class_id=m.class_id AND tm.email=u.email LEFT JOIN teams t ON t.id=tm.team_id WHERE m.class_id=? ORDER BY u.email', cls.id);
      const waiting = await all('SELECT tm.email, t.name team, tm.accepted_at IS NULL invited FROM team_members tm JOIN teams t ON t.id=tm.team_id WHERE tm.class_id=? AND NOT EXISTS(SELECT 1 FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=tm.class_id AND u.email=tm.email) ORDER BY tm.email', cls.id);
      const games = await all('SELECT sim_id sim, is_open open, opens_at IS NOT NULL started FROM assignments WHERE class_id=? ORDER BY sim_id', cls.id);
      const requests = await all('SELECT q.id, t.name team, u.email by, q.name, q.add_emails added, q.remove_emails removed FROM requests q JOIN teams t ON t.id=q.team_id JOIN users u ON u.id=q.asked_by WHERE q.class_id=? ORDER BY q.created_at', cls.id);
      const joins = await all('SELECT j.email, t.name team FROM joins j JOIN teams t ON t.id=j.team_id WHERE j.class_id=? ORDER BY j.at', cls.id);
      return { joined, waiting, games, requests, joins };
    },
    async removeFromTeam(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      await run('DELETE FROM team_members WHERE class_id=? AND email=?', cls.id, email(body.email));
      await tidy(cls.id);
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
      const mail = email(body.email), ban = await banned(cls.id, mail);
      const m = await one('SELECT m.id FROM members m JOIN users u ON u.id=m.user_id WHERE m.class_id=? AND u.email=? AND m.removed_at IS NOT NULL', cls.id, mail);
      need(m || ban, 404, 'That email was not removed from this class.');
      if (m) await run('UPDATE members SET removed_at=NULL WHERE id=?', m.id);
      await run('DELETE FROM bans WHERE class_id=? AND email_hash=?', cls.id, await sha(cls.id + ':' + mail));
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
      const sim = clean(body.simId, 20), score = Number(body.score), max = Number(body.max), solo = body.solo === true, part = clean(body.key, 40), key = u.id + ':' + cls.id + ':' + sim + (solo ? ':solo:' : ':') + part;
      need((solo ? SOLO : SIMS).includes(sim) && part.length > 0 && max > 0 && score >= 0 && score <= max, 400, 'Bad result.');
      if (await one('SELECT 1 x FROM attempts WHERE client_key=?', key)) return { ok: true, repeat: true };
      const a = await one('SELECT id FROM assignments WHERE class_id=? AND sim_id=? AND is_open=1', cls.id, sim);
      need(a, 403, 'Your teacher has not started this game.');
      const t = solo ? null : await teamOf(cls.id, u.email);
      need(solo || t, 400, 'Form a team first.');
      const used = solo ? await one('SELECT COUNT(*) n FROM attempts x WHERE x.assignment_id=? AND x.member_id=? AND NOT EXISTS(SELECT 1 FROM team_attempts y WHERE y.attempt_id=x.id)', a.id, m.id)
        : await one('SELECT COUNT(*) n FROM attempts x JOIN team_attempts y ON y.attempt_id=x.id WHERE x.assignment_id=? AND y.team_id=?', a.id, t.id);
      need(used.n < TRIES, 429, 'No more tries for this game.');
      const no = (await one('SELECT COALESCE(MAX(attempt_no),0)+1 n FROM attempts WHERE assignment_id=? AND member_id=?', a.id, m.id)).n;
      await run('INSERT INTO attempts (assignment_id,member_id,attempt_no,client_key,score,score_max,finished_at,received_at) VALUES (?,?,?,?,?,?,?,?)', a.id, m.id, no, key, score, max, Date.now(), Date.now());
      if (t) await run('INSERT INTO team_attempts SELECT id,? FROM attempts WHERE client_key=?', t.id, key);
      return { ok: true };
    },
    // What happened at each stage of a game. Written by the student's device, read only by the teacher.
    async stage(body, u) {
      const cls = await classFor(body.classId), m = await member(cls.id, u.id);
      need(m, 403, 'Join the class first.');
      need(!cls.archived_at, 403, 'This class is closed.');
      const sim = clean(body.simId, 20), solo = body.solo === true, key = clean(body.key, 40), list = Array.isArray(body.stages) ? body.stages : [];
      need((solo ? SOLO : SIMS).includes(sim) && key && list.length >= 1 && list.length <= 20, 400, 'Bad result.');
      need(await one('SELECT 1 x FROM assignments WHERE class_id=? AND sim_id=? AND is_open=1', cls.id, sim), 403, 'Your teacher has not started this game.');
      const t = solo ? null : await teamOf(cls.id, u.email);
      need(solo || t, 400, 'Form a team first.');
      need((await one('SELECT COUNT(*) n FROM stages WHERE class_id=? AND member_id=? AND sim_id=?', cls.id, m.id, sim)).n + list.length <= 600, 429, 'No more results for this game.');
      const num = v => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v))) ? null : Number(v);
      for (const s of list) {
        const name = clean(s.stage, 40); need(name, 400, 'Bad result.');
        await run('INSERT OR REPLACE INTO stages (class_id,member_id,team_id,sim_id,run,stage,score,max,detail,at) VALUES (?,?,?,?,?,?,?,?,?,?)', cls.id, m.id, t ? t.id : null, sim, key, name, num(s.score), num(s.max), clean(s.detail, 300), Date.now());
      }
      return { ok: true };
    },
    async exportStages(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const rows = await all('SELECT u.email, m.nickname, t.name team, s.sim_id, s.run, s.stage, s.score, s.max, s.detail, s.at FROM stages s JOIN members m ON m.id=s.member_id JOIN users u ON u.id=m.user_id LEFT JOIN teams t ON t.id=s.team_id WHERE s.class_id=? ORDER BY s.sim_id, t.name, u.email, s.at', cls.id);
      return { csv: csv(['email', 'nickname', 'team', 'sim_id', 'run', 'stage', 'score', 'max', 'percent', 'detail', 'time'], rows.map(r => ({ ...r, percent: r.max > 0 && r.score !== null ? Math.round(100 * r.score / r.max) : '', time: new Date(r.at).toISOString() }))) };
    },
    // One row per try, in order, for each student (solo) or team: the learning curve.
    async exportCurve(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const rows = await all('SELECT u.email, t.name team, s.sim_id, a.score, a.score_max, a.finished_at FROM attempts a JOIN assignments s ON s.id=a.assignment_id JOIN members m ON m.id=a.member_id JOIN users u ON u.id=m.user_id LEFT JOIN team_attempts x ON x.attempt_id=a.id LEFT JOIN teams t ON t.id=x.team_id WHERE s.class_id=? ORDER BY a.finished_at, a.id', cls.id);
      const seen = new Map(), out = [];
      for (const r of rows) {
        const who = r.team ? 'team:' + r.team : r.email, k = who + '|' + r.sim_id, pct = Math.round(100 * r.score / r.score_max);
        const p = seen.get(k) || { n: 0, first: pct }; p.n++; seen.set(k, p);
        out.push({ who: r.team || r.email, mode: r.team ? 'team' : 'solo', sim_id: r.sim_id, try: p.n, percent: pct, change_from_first: pct - p.first, time: new Date(r.finished_at).toISOString() });
      }
      out.sort((a, b) => (a.sim_id + a.mode + a.who).localeCompare(b.sim_id + b.mode + b.who) || a.try - b.try);
      return { csv: csv(['who', 'mode', 'sim_id', 'try', 'percent', 'change_from_first', 'time'], out) };
    },
    // Two separate tables, each the best percentage in each game, added up.
    async board(body, u) {
      const cls = await classFor(body.classId);
      if (!await member(cls.id, u.id)) teaches(u, cls);
      const base = 'FROM attempts a JOIN assignments s ON s.id=a.assignment_id LEFT JOIN team_attempts ta ON ta.attempt_id=a.id';
      const teams = await all("SELECT name, ROUND(SUM(best)) points, COUNT(*) games FROM (SELECT t.name name, t.id k, MAX(100.0*a.score/a.score_max) best " + base + " JOIN teams t ON t.id=ta.team_id JOIN members m ON m.id=a.member_id WHERE s.class_id=? AND m.removed_at IS NULL AND " + LISTED + " GROUP BY t.id, s.sim_id) GROUP BY k ORDER BY points DESC, name", cls.id);
      const individuals = await all("SELECT name, ROUND(SUM(best)) points, COUNT(*) games FROM (SELECT m.nickname name, m.id k, MAX(100.0*a.score/a.score_max) best " + base + " JOIN members m ON m.id=a.member_id WHERE s.class_id=? AND ta.team_id IS NULL AND m.removed_at IS NULL AND " + LISTED + " GROUP BY m.id, s.sim_id) GROUP BY k ORDER BY points DESC, name", cls.id);
      return { teams, individuals };
    },
    // ---- Kaveri Fresh: student ----
    async kfGet(body, u) {
      const { cls, game, t, live } = await kfMine(body.classId, u);
      if (!game || !t) return { now: Date.now(), game: null, team: t ? t.name : null };
      const people = await kfPeople(cls.id, t.id);
      return kfReply(cls, game, t, u, live, await kfTick(game, t.id, people, Date.now()), people);
    },
    async kfDo(body, u) {
      const { cls, game, t, live } = await kfMine(body.classId, u);
      need(game, 403, 'Your teacher has not opened the game.');
      need(t, 400, 'Form or join a team first, on My classroom.');
      need(live || body.name === 'left' || body.name === 'back', 403, 'Your teacher has closed the game.');
      const people = await kfPeople(cls.id, t.id), now = Date.now();
      const s = await kfTick(game, t.id, people, now, s => KF.act(s, game.mode, now, u.id, clean(body.name, 12), body));
      return kfReply(cls, game, t, u, live, s, people);
    },
    // Everyone in the class sees who has sent what, round by round. Choices appear when the teacher reveals them.
    async kfBoard(body, u) {
      const cls = await classFor(body.classId);
      if (!await member(cls.id, u.id)) teaches(u, cls);
      const kept = boards.get(cls.id);
      if (kept && kept.db === db && Date.now() - kept.at < 5000) return { ...kept.body, now: Date.now() };
      const game = await kfGame(cls.id);
      if (!game) return { now: Date.now(), game: null, teams: [] };
      const teams = (await kfRows(cls, game)).map(({ t, people, s }) => {
        const r = s.step === 'done' && game.revealed ? KF.score(s) : null;
        return { name: t.name, step: s.step, ends: s.ends, left: s.left, names: kfNames(s, people), rounds: KF.rounds(s), done: s.step === 'done',
          result: r && { choices: r.choices, expect: s.policy.expect, gap: r.gap, points: r.points, wrong: r.wrong } };
      });
      const out = { now: Date.now(), game: { id: game.id, mode: game.mode, revealed: !!game.revealed }, teams };
      boards.set(cls.id, { db, at: Date.now(), body: out });
      return out;
    },
    // ---- Kaveri Fresh: teacher ----
    async kfTeach(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const name = clean(body.name, 12), now = Date.now();
      if (name !== 'get') boards.delete(cls.id);
      let game = await kfGame(cls.id);
      if (name === 'open') {
        need(!cls.archived_at, 403, 'This class is closed.');
        need(['written', 'talk'].includes(body.mode), 400, 'Choose a version.');
        await run('INSERT INTO games (class_id,sim_id,mode,created_at) VALUES (?,?,?,?)', cls.id, KFID, body.mode, now);
        await run('INSERT OR IGNORE INTO assignments (class_id,sim_id,created_at) SELECT ?,?,? WHERE NOT EXISTS(SELECT 1 FROM assignments WHERE class_id=? AND sim_id=?)', cls.id, KFID, now, cls.id, KFID);
        await run('UPDATE assignments SET is_open=1, opens_at=COALESCE(opens_at,?) WHERE class_id=? AND sim_id=?', now, cls.id, KFID);
        game = await kfGame(cls.id);
      }
      if (!game) return { now, game: null, teams: [] };
      if (name === 'delete') {
        await run('DELETE FROM game_teams WHERE game_id IN (SELECT id FROM games WHERE class_id=? AND sim_id=?)', cls.id, KFID);
        await run('DELETE FROM games WHERE class_id=? AND sim_id=?', cls.id, KFID);
        await run('UPDATE assignments SET is_open=0 WHERE class_id=? AND sim_id=?', cls.id, KFID);
        return { now, game: null, teams: [] };
      }
      if (name === 'reveal') { await run('UPDATE games SET revealed=? WHERE id=?', body.on === false ? 0 : 1, game.id); game = await kfGame(cls.id); }
      let steer = null, only = null;
      if (['pause', 'resume', 'minute', 'next', 'restart', 'seat', 'clear'].includes(name)) {
        const one_team = ['next', 'restart', 'seat', 'clear'].includes(name);
        need(!one_team || body.teamId, 400, 'Choose a team.');
        only = body.teamId ? Number(body.teamId) : null;
        if (name === 'seat' && body.uid) need((await kfPeople(cls.id, only)).some(p => p.uid === Number(body.uid)), 400, 'That student is not in this team.');
        steer = { name, body: { role: body.role, uid: body.uid ? Number(body.uid) : null } };
      }
      const rows = await kfRows(cls, game, steer, only);
      if (name === 'csv') {
        const head = ['team', 'version', 'step', 'points_out_of_15', 'choices', 'board_expected', 'gap', 'own_targets_met', 'gone_wrong', 'missed', 'left_page', 'policy', 'plan', 'guesses'];
        return { csv: csv(head, rows.map(({ t, people, s }) => {
          const r = KF.score(s), nick = id => people.find(p => p.uid === +id)?.nick || 'left the team';
          return { team: t.name, version: game.mode, step: s.step, points_out_of_15: s.step === 'done' ? r.points : '', choices: s.picks.map((c, i) => (i + 1) + (c || '-')).join(' '), board_expected: s.policy.expect.map((c, i) => (i + 1) + (c || '-')).join(' '), gap: s.step === 'done' ? r.gap : '', own_targets_met: s.step === 'done' ? Object.entries(r.own).filter(([, met]) => met).map(([x]) => KF.NAMES[x] + ' (' + (people.find(p => p.uid === s.seats[x])?.nick || 'left the team') + ')').join('; ') : '', gone_wrong: s.step === 'done' ? r.wrong.join('; ') : '', missed: s.step === 'done' ? r.missed.map(x => KF.NAMES[x]).join('; ') : '', left_page: KF.exits(s, now).map(a => nick(a.uid) + ' ' + a.times + 'x ' + Math.round(a.ms / 1000) + 's').join('; '), policy: s.policy.text, plan: s.plan.final, guesses: Object.entries(s.guess).map(([x, g]) => KF.NAMES[x] + ': ' + g.text).join(' | ') };
        })) };
      }
      return { now: Date.now(), sheet: { owners: KF.OWNERS, targets: KF.TARGETS, notes: KF.TEACHER_NOTES }, game: { id: game.id, mode: game.mode, revealed: !!game.revealed, live: !!await kfLive(cls.id) }, teams: rows.map(({ t, people, s }) => ({
        id: t.id, name: t.name, people, step: s.step, ends: s.ends, left: s.left, seats: s.seats, names: kfNames(s, people), rounds: KF.rounds(s), waiting: KF.waiting(s), clash: s.clash,
        away: KF.exits(s, Date.now()).map(a => ({ uid: a.uid, nick: people.find(p => p.uid === a.uid)?.nick || 'left the team', times: a.times, ms: a.ms, since: a.since })),
        policy: s.policy.text, plan: s.plan.final, guesses: s.guess, result: s.step === 'done' ? KF.score(s) : null, expect: s.policy.expect })) };
    },
    async export(body, u) {
      const cls = await classFor(body.classId); teaches(u, cls);
      const rows = await all('SELECT u.email, m.nickname, m.removed_at IS NOT NULL removed, t.name team, s.sim_id, a.attempt_no, a.score, a.score_max, a.finished_at FROM members m JOIN users u ON u.id=m.user_id LEFT JOIN team_members tm ON tm.class_id=m.class_id AND tm.email=u.email AND tm.accepted_at IS NOT NULL LEFT JOIN teams t ON t.id=tm.team_id LEFT JOIN attempts a ON a.member_id=m.id LEFT JOIN assignments s ON s.id=a.assignment_id WHERE m.class_id=? ORDER BY u.email, a.finished_at', cls.id);
      const head = ['email', 'nickname', 'removed', 'team', 'sim_id', 'attempt_no', 'score', 'score_max', 'finished_at'];
      return { csv: csv(head, rows.map(r => ({ ...r, finished_at: r.finished_at ? new Date(r.finished_at).toISOString() : '' }))) };
    }
  };
}

// A leading =, +, - or @ would run as a formula when the file is opened in a spreadsheet.
function csv(head, rows) {
  const cell = v => { let x = String(v ?? ''); if (/^[=+\-@\t\r]/.test(x) && typeof v !== 'number') x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; };
  return [head.join(','), ...rows.map(r => head.map(k => cell(r[k])).join(','))].join('\n');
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
