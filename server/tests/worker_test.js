// Runs the Worker against an in-memory copy of the D1 tables. node server/tests/worker_test.js
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../worker.js';
const sql = new DatabaseSync(':memory:');
for (const f of ['../schema.sql', '../migration-002.sql']) sql.exec(readFileSync(new URL(f, import.meta.url), 'utf8'));
const stmt = (q, a = []) => ({ bind: (...x) => stmt(q, x), first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }), run: async () => sql.prepare(q).run(...a) });
const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...await crypto.subtle.exportKey('jwk', pair.publicKey), kid: 'k1' };
const env = { DB: { prepare: q => stmt(q), batch: async s => { for (const x of s) await x.run(); } }, GOOGLE_CLIENT_ID: 'cid', OWNER_EMAILS: 'owner@gmail.com', ORIGIN: 'https://aiprof.org.in', TEST_JWKS: { keys: [jwk] } };
const enc = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
async function cred(mail, extra = {}) {
  const head = enc({ alg: 'RS256', kid: 'k1' }) + '.' + enc({ aud: 'cid', iss: 'https://accounts.google.com', exp: Date.now() / 1000 + 600, email_verified: true, email: mail, sub: 'sub-' + mail, name: mail.split('@')[0], ...extra });
  return head + '.' + Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, new TextEncoder().encode(head))).toString('base64url');
}
let pass = 0, fail = 0;
async function call(name, body, token, origin = env.ORIGIN) {
  const r = await worker.fetch(new Request('https://x.dev/' + name, { method: 'POST', headers: { Origin: origin, Authorization: 'Bearer ' + token }, body: JSON.stringify(body) }), env);
  return { s: r.status, ...await r.json() };
}
const is = (what, ok) => { ok ? pass++ : (fail++, console.log('FAIL', what)); };
const login = async (mail, extra) => call('login', { credential: await cred(mail, extra) });

const owner = await login('owner@gmail.com'); is('owner signs in', owner.user?.role === 'owner');
is('unlisted gmail refused', (await login('x@gmail.com')).s === 403);
is('wrong audience refused', (await login('a@cbs.du.ac.in', { aud: 'other' })).s === 401);
is('expired refused', (await login('a@cbs.du.ac.in', { exp: 1 })).s === 401);
const good = await cred('a@cbs.du.ac.in');
is('tampered refused', (await call('login', { credential: good.split('.')[0] + '.' + enc({ email: 'owner@gmail.com' }) + '.' + good.split('.')[2] })).s === 401);
is('other website refused', (await call('me', {}, owner.token, 'https://evil.example')).s === 403);
is('no token refused', (await call('me', {}, 'nothing')).s === 401);
is('inherited name is not a route', (await call('toString', {}, owner.token)).s === 404);

const cls = await call('createClass', { name: 'BMS 6A' }, owner.token); is('class made', cls.code?.length === 6);
const a = await login('a@cbs.du.ac.in'); is('college email signs in', a.user?.role === 'student');
is('look-alike domain refused', (await login('a@ac.in.evil.com')).s === 403);
is('student cannot create class', (await call('createClass', { name: 'n' }, a.token)).s === 403);
is('student cannot add teacher', (await call('addTeacher', { email: 'a@cbs.du.ac.in' }, a.token)).s === 403);
is('wrong code', (await call('join', { code: 'ZZZZZZ' }, a.token)).s === 404);
const j = await call('join', { code: cls.code.toLowerCase(), nickname: 'Ace' }, a.token); is('joins with nickname', j.classes?.[0].nickname === 'Ace');
is('cannot export', (await call('export', { classId: cls.id }, a.token)).s === 403);
is('team with outsider refused', (await call('team', { classId: cls.id, name: 'Falcons', emails: ['z@gmail.com'] }, a.token)).s === 400);
const t = await call('team', { classId: cls.id, name: 'Falcons', emails: ['B@cbs.du.ac.in', 'a@cbs.du.ac.in'] }, a.token); is('team made', t.classes?.[0].team.emails.length === 2);
const b = await login('b@cbs.du.ac.in'); is('teammate lands in team without a code', b.classes?.[0]?.team?.name === 'Falcons');
const c = await login('c@cbs.du.ac.in'); await call('join', { code: cls.code }, c.token);
is('cannot take a member of another team', (await call('team', { classId: cls.id, name: 'Owls', emails: ['b@cbs.du.ac.in'] }, c.token)).s === 409);
is('team name unique, any case', (await call('team', { classId: cls.id, name: 'falcons' }, c.token)).s === 409);
is('nickname unique', (await call('nickname', { classId: cls.id, nickname: 'Ace' }, c.token)).s === 409);

const post = (tok, key, score, asTeam, simId = 'sim-011') => call('attempt', { classId: cls.id, simId, score, max: 10, key, asTeam }, tok);
is('team result', (await post(b.token, 'run-1', 6, true)).ok);
is('repeat ignored', (await post(b.token, 'run-1', 6, true)).repeat);
await post(a.token, 'run-2', 8, true);
is('own result', (await post(c.token, 'run-3', 5, false)).ok);
is('impossible score refused', (await post(c.token, 'run-4', 11, false)).s === 400);
is('team result needs a team', (await post(c.token, 'run-5', 5, true)).s === 400);
await post(b.token, 'run-6', 10, true, 'sim-018');
const board = await call('board', { classId: cls.id }, c.token);
is('team points: best per game, added', board.teams?.[0].points === 180 && board.teams[0].games === 2);
is('individuals apart from teams', board.individuals?.length === 1 && board.individuals[0].points === 50);
const out = await login('d@cbs.du.ac.in'); is('non-member cannot see board', (await call('board', { classId: cls.id }, out.token)).s === 403);

await call('nickname', { classId: cls.id, nickname: '=1+1' }, c.token);
const csv = (await call('export', { classId: cls.id }, owner.token)).csv; is('export has rows', csv.split('\n').length === 5); is('no formula in export', csv.includes('"\'=1+1"'));

const c2 = await call('createClass', { name: 'BMS 6C' }, owner.token);
is('CSV upload', (await call('roster', { classId: c2.id, csv: 'name,email\nX,x@gmail.com\nY,y@cbs.du.ac.in\n' }, owner.token)).added === 2);
const x = await login('x@gmail.com'); is('listed gmail signs in', x.user?.role === 'student');
is('listed joins', (await call('join', { code: c2.code }, x.token)).s === 200);
is('list excludes other college emails', (await call('join', { code: c2.code }, c.token)).s === 403);

await call('addTeacher', { email: 't@gmail.com' }, owner.token);
const tt = await login('t@gmail.com'); is('teacher signs in', tt.user?.role === 'teacher');
is('teacher cannot read another teacher\'s class', (await call('export', { classId: cls.id }, tt.token)).s === 403);
await call('removeFromTeam', { classId: cls.id, email: 'b@cbs.du.ac.in' }, owner.token);
is('teacher can remove from team', (await call('me', {}, b.token)).classes[0].team === null);
const e = await login('e@cbs.du.ac.in'); await call('join', { code: cls.code }, e.token);
is('student cannot remove a student', (await call('removeStudent', { classId: cls.id, email: 'c@cbs.du.ac.in' }, e.token)).s === 403);
is('other teacher cannot remove', (await call('removeStudent', { classId: cls.id, email: 'e@cbs.du.ac.in' }, tt.token)).s === 403);
is('remove student', (await call('removeStudent', { classId: cls.id, email: 'c@cbs.du.ac.in' }, owner.token)).ok);
is('removed loses the class', (await call('me', {}, c.token)).classes.length === 0);
is('removed cannot rejoin', (await call('join', { code: cls.code }, c.token)).s === 403);
is('removed cannot be added to a team', (await call('team', { classId: cls.id, name: 'Kites', emails: ['c@cbs.du.ac.in'] }, e.token)).s === 400);
is('removed leaves leaderboard', (await call('board', { classId: cls.id }, owner.token)).individuals.length === 0);
is('removed marked in export', (await call('export', { classId: cls.id }, owner.token)).csv.includes('"c@cbs.du.ac.in","=1+1","1"') || (await call('export', { classId: cls.id }, owner.token)).csv.includes('"c@cbs.du.ac.in","\'=1+1","1"'));
await call('restoreStudent', { classId: cls.id, email: 'c@cbs.du.ac.in' }, owner.token);
is('restored is back', (await call('me', {}, c.token)).classes.length === 1);
is('student cannot close', (await call('closeClass', { classId: cls.id }, e.token)).s === 403);
is('close', (await call('closeClass', { classId: cls.id }, owner.token)).teaching.some(k => k.id === cls.id && k.closed));
const f = await login('f@cbs.du.ac.in');
is('closed: no join', (await call('join', { code: cls.code }, f.token)).s === 404);
is('closed: no team', (await call('team', { classId: cls.id, name: 'Kites' }, e.token)).s === 403);
is('closed: no score', (await post(e.token, 'run-9', 5, false)).s === 403);
await call('closeClass', { classId: cls.id, open: true }, owner.token);
is('reopened', (await post(e.token, 'run-9', 5, false)).ok);
is('teacher cannot remove teacher', (await call('removeTeacher', { email: 't@gmail.com' }, tt.token)).s === 403);
is('owner cannot be removed as teacher', (await call('removeTeacher', { email: 'owner@gmail.com' }, owner.token)).s === 404);
await call('removeTeacher', { email: 't@gmail.com' }, owner.token);
is('removed teacher loses rights', (await call('createClass', { name: 'x' }, tt.token)).s === 403);
await call('logout', {}, b.token); is('logout ends session', (await call('me', {}, b.token)).s === 401);
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
