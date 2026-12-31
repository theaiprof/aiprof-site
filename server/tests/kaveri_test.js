// A full Kaveri Fresh class through the Worker, on an in-memory copy of the tables. node server/tests/kaveri_test.js
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../worker.js';
import * as KF from '../game.js';
const sql = new DatabaseSync(':memory:');
sql.exec('PRAGMA foreign_keys=ON');
for (const f of ['../schema.sql', '../migration-002.sql', '../migration-003.sql', '../migration-004.sql', '../migration-005.sql', '../migration-006.sql', '../migration-007.sql']) sql.exec(readFileSync(new URL(f, import.meta.url), 'utf8'));
const stmt = (q, a = []) => ({ bind: (...x) => stmt(q, x), first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }), run: async () => sql.prepare(q).run(...a) });
const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...await crypto.subtle.exportKey('jwk', pair.publicKey), kid: 'k1' };
const env = { DB: { prepare: q => stmt(q), batch: async s => { for (const x of s) await x.run(); } }, GOOGLE_CLIENT_ID: 'cid', OWNER_EMAILS: 'owner@gmail.com', ORIGIN: 'https://aiprof.org.in', TEST_JWKS: { keys: [jwk] } };
const enc = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
async function login(mail) {
  const head = enc({ alg: 'RS256', kid: 'k1' }) + '.' + enc({ aud: 'cid', iss: 'https://accounts.google.com', exp: Date.now() / 1000 + 600, email_verified: true, email: mail, sub: 'sub-' + mail, name: mail.split('@')[0] });
  const credential = head + '.' + Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, new TextEncoder().encode(head))).toString('base64url');
  return call('login', { credential, agreed: true });
}
async function call(name, body, token) {
  const r = await worker.fetch(new Request('https://x.dev/' + name, { method: 'POST', headers: { Origin: env.ORIGIN, Authorization: 'Bearer ' + token }, body: JSON.stringify(body) }), env);
  return { s: r.status, ...await r.json() };
}
let pass = 0, fail = 0;
const is = (what, ok) => { ok ? pass++ : (fail++, console.log('FAIL', what)); };
let clock = Date.now(); const real = Date.now; Date.now = () => clock; const wait = min => { clock += min * 60000 + 5000; };

/* the kit's score sheet */
let good = 0;
for (let n = 0; n < 64; n++) { const s = KF.fresh(); s.picks = [0, 1, 2, 3, 4, 5].map(i => (n >> i) & 1 ? 'B' : 'A'); const r = KF.score(s); if (r.met === 4 && !r.wrong.length) good++; }
is('only 3 of 64 meet every target with nothing wrong', good === 3);
is('choice names caught', KF.names_a_choice('Do 1A now') && KF.names_a_choice('choose option B') && !KF.names_a_choice('Grow online with 12 products in a year'));

const owner = await login('owner@gmail.com'), cls = await call('createClass', { name: 'DSC 16' }, owner.token), classId = cls.id;
const who = ['a', 'b', 'c', 'd', 'e', 'f', 'g'], kid = {};
for (const w of who) { kid[w] = await login(w + '@cbs.du.ac.in'); await call('join', { code: cls.code, nickname: w.toUpperCase() + 'nick' }, kid[w].token); }
await call('setTeams', { classId, csv: ['a', 'b', 'c', 'd', 'e', 'f'].map(w => w + '@cbs.du.ac.in, Red').join('\n') + '\ng@cbs.du.ac.in, Blue' }, owner.token);
const role = { a: 'board', b: 'bh', c: 'mkt', d: 'ops', e: 'fin' };
const get = w => call('kfGet', { classId }, kid[w].token);
const act = async (w, name, extra = {}) => call('kfDo', { classId, name, role: role[w], step: (await get(w)).view?.step, ...extra }, kid[w].token);
const teach = (name, extra = {}) => call('kfTeach', { classId, name, ...extra }, owner.token);
const red = async () => (await teach('get')).teams.find(t => t.name === 'Red');

is('nothing before the teacher opens', (await get('a')).game === null);
is('student cannot open', (await call('kfTeach', { classId, name: 'open', mode: 'written' }, kid.a.token)).s === 403);
is('teacher opens', (await teach('open', { mode: 'written' })).game.mode === 'written');
is('classroom lists the game as open', (await call('me', {}, kid.a.token)).classes[0].games.some(g => g.sim === 'sim-023' && g.open));
is('takes a role', (await act('a', 'take')).view.mine[0] === 'board');
is('cannot take a second role', (await call('kfDo', { classId, name: 'take', role: 'bh' }, kid.a.token)).s === 409);
is('cannot take a taken role', (await call('kfDo', { classId, name: 'take', role: 'board' }, kid.b.token)).s === 409);
/* four joining at once must all be kept */
await Promise.all(['b', 'c', 'd'].map(w => call('kfDo', { classId, name: 'take', role: role[w] }, kid[w].token)));
let t = await red(); is('writes at the same moment are all kept', ['board', 'bh', 'mkt', 'ops'].every(r => t.seats[r]));
is('clock waits for the fifth role', t.step === 'lobby');
is('clock starts when full', (await act('e', 'take')).view.step === 'read');
is('a sixth student watches', (await get('f')).view.mine.length === 0);
is('cannot swap after the start', (await call('kfDo', { classId, name: 'drop' }, kid.a.token)).s === 409);
is('only the Board gets the owners note', !!(await get('a')).view.owners && !(await get('b')).view.owners && !(await get('f')).view.owners);
is('each sees only their own target', Object.keys((await get('c')).view.targets).join() === 'mkt');
for (const w of 'abcde') await act(w, 'ready');
is('all ready moves to the Board', (await get('a')).view.step === 'board');
is('only the Board writes the policy', (await act('b', 'policy', { role: 'board', text: 'x' })).s === 409);
is('choice letters refused', (await act('a', 'policy', { text: 'Do 1A', expect: 'AAAAAA'.split(''), send: true })).s === 409);
is('41 words refused', (await act('a', 'policy', { text: 'w '.repeat(41), expect: 'AAAAAA'.split(''), send: true })).s === 409);
await act('a', 'policy', { text: 'Grow online fast and keep shopkeepers', expect: 'AABAAB'.split(''), send: true });
is('Business Head now reads the policy', (await get('b')).view.policy.text.startsWith('Grow'));
is('function heads never see the policy', (await get('c')).view.policy === undefined && (await get('c')).view.expect === undefined);
is('policy cannot be changed', (await act('a', 'policy', { step: 'board', text: 'new' })).s === 409);
await act('b', 'plan', { text: 'Push online and take back stock' });
is('function heads do not see a plan being typed', (await get('c')).view.plan === undefined);
wait(7); is('time up sends what was typed', (await get('c')).view.plan === 'Push online and take back stock');
is('left the page is recorded', (await act('c', 'left')).s === 200);
clock += 20000; await act('c', 'back');
await act('c', 'left'); clock += 3000; await act('c', 'back');
t = await red(); const flag = t.away.find(a => a.nick === 'Cnick');
is('teacher sees two exits and the seconds', flag.times === 2 && flag.ms === 23000);
is('classmates do not see the flag', !JSON.stringify(await call('kfBoard', { classId }, kid.g.token)).includes('away'));
await act('c', 'pick', { picks: ['A', 'A'], send: true });
is('a function head sees only own choices', (await get('d')).view.picks.every(p => p === null));
is('choices cannot be changed', (await act('c', 'pick', { picks: ['B', 'B'] })).s === 409);
let board = await call('kfBoard', { classId }, kid.g.token), row = board.teams.find(x => x.name === 'Red');
is('class board shows who has sent', row.rounds.mkt === 'in' && row.rounds.ops === 'working' && row.names.mkt === 'Cnick' && !row.result);
await act('d', 'pick', { picks: [null, null, 'B', 'A'] });
await teach('pause'); clock += 600000; is('pause holds the clock', (await get('d')).view.step === 'choose');
await teach('resume'); await teach('minute'); wait(8); is('the added minute holds', (await get('d')).view.step === 'choose');
wait(1); const end = (await get('a')).view;
is('finished', end.step === 'done');
is('typed choices count, nothing typed is missed', end.result.choices.join('') === 'AABABA' && end.result.missed.join() === 'fin');
is('score adds up', end.result.matched === 4 && end.result.points === Math.max(0, end.result.parts.intent + end.result.parts.targets + end.result.parts.safe - 2));
is('the team sees its score', (await get('f')).view.result.points === end.result.points);
board = await call('kfBoard', { classId }, kid.g.token);
is('class sees no choices before reveal', !board.teams.find(x => x.name === 'Red').result);
await teach('reveal'); board = await call('kfBoard', { classId }, kid.g.token);
is('class sees choices after reveal', board.teams.find(x => x.name === 'Red').result.choices.join('') === 'AABABA');
const out = (await teach('csv')).csv;
is('CSV has the team and the exits', out.includes('"Red"') && out.includes('Cnick 2x 23s'));

/* talk on CLASH, and a role handed over for an absent student */
await teach('open', { mode: 'talk' });
for (const w of 'abcd') await act(w, 'take');
const c = (await red()).people.find(p => p.nick === 'Cnick').uid;
await teach('seat', { teamId: (await red()).id, role: 'fin', uid: c });
is('teacher gives the fifth role to a teammate', (await get('c')).view.mine.join() === 'mkt,fin' && (await get('c')).view.step === 'read');
wait(7); await act('a', 'policy', { text: 'Stay safe', expect: 'BBBBBA'.split(''), send: true });
await act('b', 'plan', { text: 'Spend little', send: true });
is('talk version has a check step', (await get('c')).view.step === 'check');
await act('c', 'clash'); await act('d', 'follow'); await act('c', 'follow', { role: 'fin' });
is('CLASH opens the talk', (await get('a')).view.step === 'talk1');
await act('b', 'plan', { text: 'Spend little and keep cash', send: true });
wait(3); is('then the whole team', (await get('d')).view.step === 'talk2' && (await get('d')).view.plan === 'Spend little and keep cash');
wait(5); is('then they choose', (await get('d')).view.step === 'choose');
await teach('next', { teamId: (await red()).id }); is('teacher can end a step', (await get('d')).view.step === 'done');
await teach('restart', { teamId: (await red()).id }); is('restart keeps the seats and starts again', (await get('a')).view.step === 'read');
is('erase removes the student seat', (await call('eraseStudent', { classId, email: 'a@cbs.du.ac.in' }, owner.token)).ok && !(await red()).seats.board);
await teach('delete'); is('delete removes every run', sql.prepare('SELECT COUNT(*) n FROM games').get().n === 0 && sql.prepare('SELECT COUNT(*) n FROM game_teams').get().n === 0);

Date.now = real;
console.log(pass + ' passed, ' + fail + ' failed');
if (fail) process.exit(1);
