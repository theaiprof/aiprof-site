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
const env = { DB: { prepare: q => stmt(q), batch: async s => { const out = []; for (const x of s) out.push(await x.run()); return out; } }, GOOGLE_CLIENT_ID: 'cid', OWNER_EMAILS: 'owner@gmail.com', ORIGIN: 'https://aiprof.org.in', TEST_JWKS: { keys: [jwk] } };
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
for (let n = 0; n < 64; n++) { const s = KF.fresh(); s.picks = [0, 1, 2, 3, 4, 5].map(i => (n >> i) & 1 ? 'B' : 'A'); const r = KF.score(s); if (Object.values(r.targets).every(Boolean) && !r.wrong.length) good++; }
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
is('the Board cannot mark choices before the policy is locked', (await act('a', 'expect', { expect: 'AAAAAA'.split('') })).s === 409);
is('function heads and the Business Head can guess while they wait', (await act('c', 'guess', { text: 'Grow fast', send: true })).s === 200 && (await act('b', 'guess', { text: 'Keep shops', send: true })).s === 200);
is('a locked guess cannot change', (await act('c', 'guess', { text: 'other' })).s === 409);
is('the Board does not guess', (await act('a', 'guess', { text: 'x' })).s === 409);
await act('a', 'policy', { text: 'Grow online fast and keep shopkeepers', send: true });
is('a guess is private until the end', (await get('a')).view.guesses === undefined && !JSON.stringify((await get('d')).view).includes('Grow fast'));
is('Business Head cannot guess once the policy is in front of them', (await act('b', 'guess', { text: 'late' })).s === 409);
await act('a', 'expect', { expect: 'AABAAB'.split(''), send: true });
is('marks cannot be changed', (await act('a', 'expect', { expect: 'BBBBBB'.split('') })).s === 409);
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
is('a 3 second slip is not flagged', flag.times === 1 && flag.ms === 20000);
is('classmates do not see the flag', !JSON.stringify(await call('kfBoard', { classId }, kid.g.token)).includes('away'));
await act('c', 'pick', { picks: ['A', 'A'], send: true });
is('a function head sees only own choices', (await get('d')).view.picks.every(p => p === null));
is('choices cannot be changed', (await act('c', 'pick', { picks: ['B', 'B'] })).s === 409);
clock += 6000; /* the class board is kept for five seconds */
let board = await call('kfBoard', { classId }, kid.g.token), row = board.teams.find(x => x.name === 'Red');
is('class board shows who has sent', row.rounds.mkt === 'in' && row.rounds.ops === 'working' && row.names.mkt === 'Cnick' && !row.result);
await act('d', 'pick', { picks: [null, null, 'B', 'A'] });
await teach('pause'); clock += 600000; is('pause holds the clock', (await get('d')).view.step === 'choose');
await teach('resume'); await teach('minute'); wait(8); is('the added minute holds', (await get('d')).view.step === 'choose');
wait(1); const end = (await get('a')).view;
is('finished', end.step === 'done');
is('typed choices count, nothing typed is missed', end.result.choices.join('') === 'AABABA' && end.result.missed.join() === 'fin');
is('two points a match, one a problem avoided, targets kept out of the team score', end.result.matched === 4 && end.result.parts.intent === 8 && end.result.points === Math.max(0, 8 + end.result.parts.safe - 2));
is('a student sees only their own target', Object.keys(end.result.own).join() === 'board'.slice(0, 0) && Object.keys((await get('c')).view.result.own).join() === 'mkt' && !('targets' in end.result) && Object.keys((await get('c')).view.targets).join() === 'mkt');
is('the owners note stays with the Board', !!(await get('a')).view.owners && !(await get('c')).view.owners);
const page = ['../../simulations/sim-023-kaveri-fresh/kf.js', '../../simulations/sim-023-kaveri-fresh/live.js', '../kaveri-shared.js'].map(f => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
is('the page carries no private text', [KF.OWNERS, ...Object.values(KF.TARGETS), ...KF.TEACHER_NOTES].every(t => !page.includes(t)) && !/from '[^']*game\.js'/.test(page));
is('the Board has no private target', !('board' in KF.TARGETS) && !('board' in (await get('a')).view.targets));
is('the teacher screen gets the sheet from the server', (await teach('get')).sheet.targets.fin === KF.TARGETS.fin);
is('guesses open at the end', (await get('d')).view.guesses.mkt === 'Grow fast');
is('the team sees its score', (await get('f')).view.result.points === end.result.points);
board = await call('kfBoard', { classId }, kid.g.token);
is('class sees no choices before reveal', !board.teams.find(x => x.name === 'Red').result);
await teach('reveal'); board = await call('kfBoard', { classId }, kid.g.token);
is('class sees choices after reveal', board.teams.find(x => x.name === 'Red').result.choices.join('') === 'AABABA');
const out = (await teach('csv')).csv;
is('CSV has the team and the exits', out.includes('"Red"') && out.includes('Cnick 1x 20s'));

/* talk on CLASH, and a role handed over for an absent student */
await teach('open', { mode: 'talk' });
for (const w of 'abcd') await act(w, 'take');
const c = (await red()).people.find(p => p.nick === 'Cnick').uid;
await teach('seat', { teamId: (await red()).id, role: 'fin', uid: c });
is('teacher gives the fifth role to a teammate', (await get('c')).view.mine.join() === 'mkt,fin' && (await get('c')).view.step === 'read');
wait(7); await act('a', 'policy', { text: 'Stay safe', send: true });
await act('b', 'plan', { text: 'Spend little', send: true });
is('the plan step waits for the Board marks', (await get('c')).view.step === 'plan');
await act('a', 'expect', { expect: 'BBBBBA'.split(''), send: true });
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

/* a full section: 14 teams of five, within the free plan's 50 queries a request (a batch counts as one) */
let used = 0, most = 0;
const prepare = env.DB.prepare, batch = env.DB.batch;
env.DB.prepare = q => { const count = o => ({ bind: (...x) => count(o.bind(...x)), first: () => (used++, o.first()), all: () => (used++, o.all()), run: () => (used++, o.run()), raw: o }); return count(prepare(q)); };
env.DB.batch = async list => { used++; return batch(list.map(x => x.raw)); };
const counted = async fn => { used = 0; const r = await fn(); most = Math.max(most, used); return r; };
const big = await call('createClass', { name: 'Big' }, owner.token), many = [];
for (let i = 0; i < 70; i++) { const k = await login('s' + i + '@cbs.du.ac.in'); await call('join', { code: big.code, nickname: 'S' + i }, k.token); many.push(k); }
await call('setTeams', { classId: big.id, csv: many.map((k, i) => 's' + i + '@cbs.du.ac.in, T' + Math.floor(i / 5)).join('\n') }, owner.token);
const bt = (name, extra = {}) => counted(() => call('kfTeach', { classId: big.id, name, ...extra }, owner.token));
await bt('open', { mode: 'written' });
for (let i = 0; i < 70; i++) await counted(() => call('kfDo', { classId: big.id, name: 'take', role: KF.ROLES[i % 5] }, many[i].token));
is('all 14 teams start', (await bt('get')).teams.filter(x => x.step === 'read').length === 14);
wait(7);
let all14 = await bt('get'); is('14 clocks move in one request', all14.s === 200 && all14.teams.every(x => x.step === 'board'));
all14 = await bt('pause'); is('pause reaches all 14', all14.teams.every(x => x.left !== null));
all14 = await bt('resume'); is('resume reaches all 14', all14.teams.every(x => x.left === null));
await bt('minute');
is('class board for a full section', (await counted(() => call('kfBoard', { classId: big.id }, many[0].token))).teams.length === 14);
await counted(() => call('setGame', { classId: big.id, simId: 'sim-023', state: 'pause' }, owner.token));
is('pausing on the dashboard stops every clock', (await bt('get')).teams.every(x => x.left !== null));
await counted(() => call('setGame', { classId: big.id, simId: 'sim-023', state: 'start' }, owner.token));
is('and starting releases them', (await bt('get')).teams.every(x => x.left === null));
await bt('csv');
await counted(() => call('eraseStudent', { classId: big.id, email: 's3@cbs.du.ac.in' }, owner.token));
is('no request goes over 50 queries (most was ' + most + ')', most <= 50);
console.log('most queries in one request:', most);

/* false flags */
{ const g = KF.fresh(); for (const r of KF.ROLES) g.seats[r] = r.length + r.charCodeAt(0);
  KF.advance(g, 'written', 0);
  const id = g.seats.mkt, say = (now, name, body) => KF.act(g, 'written', now, id, name, body), seen = now => KF.exits(g, now)[0];
  say(1000, 'left', { n: 1 }); is('nobody is out in the first 5 seconds', !seen(5000));
  is('after that the teacher sees them out', seen(7000).since === 1000 && seen(7000).times === 1);
  say(3000, 'back', { n: 1, ms: 2000 }); is('a short slip leaves nothing', !seen(9000));
  say(9000, 'left', { n: 1 }); is('a late copy of an old exit is ignored', !seen(60000));
  say(20000, 'back', { n: 2, ms: 8000 }); is('a long absence counts even if the exit never arrived', seen(20000).times === 1 && seen(20000).ms === 8000);
  say(21000, 'back', { n: 2, ms: 8000 }); is('a repeated return is counted once', seen(21000).times === 1);
  say(30000, 'left', { n: 3 }); say(31000, 'back', {}); is('a quick reload is not flagged', seen(31000).times === 1);
  say(40000, 'left', { n: 4 }); g.step = 'choose'; g.ends = 90000; KF.advance(g, 'written', 100000);
  is('the end of the game closes an open absence', g.step === 'done' && seen(500000).times === 2 && seen(500000).since === null);
}

/* who can be doubled up, and clearing a flag */
{ const g = KF.fresh(); g.seats = { board: 1, bh: 2, mkt: 3, ops: 4 };
  const seat = (role, uid) => KF.steer(g, 'written', 0, 'seat', { role, uid });
  seat('fin', 3); is('a function head can hold two head roles', g.seats.mkt === 3 && g.seats.fin === 3);
  seat('bh', 1); is('one student never holds Board and Business Head', g.seats.bh === 1 && !g.seats.board);
  seat('board', 3); is('moving a function head to Board frees their head roles', g.seats.board === 3 && !g.seats.mkt && !g.seats.fin);
  g.away[3] = { times: 2, ms: 30000, since: null, n: 0, last: 9 }; KF.steer(g, 'written', 0, 'clear', { uid: 3 });
  is('the teacher can clear a flag', KF.exits(g, 0).length === 0);
}

/* codes typed but not sent are blanked when the clock sends them */
const k = KF.fresh(); for (const r of KF.ROLES) k.seats[r] = r;
KF.advance(k, 'written', 0); k.step = 'plan'; k.ends = 0; k.plan.text = 'do 1a then 3 B and choice 4, keep 2 a day';
KF.advance(k, 'written', 10000);
is('codes are blanked, plain words kept', k.plan.final === 'do ___ then ___ and ___, keep 2 a day');

Date.now = real;
console.log(pass + ' passed, ' + fail + ' failed');
if (fail) process.exit(1);
