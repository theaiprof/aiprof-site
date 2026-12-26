// Engine checks for SIM-018 Kaun Lega? and its solo, Shadow.
// Run: node tests/engine_test.js [path/to/kaun-lega-facilitator-pack.json]
// Without the private pack, the team engine is checked on public rules and on a small synthetic deck written
// for testing (it shares nothing with the class deck), and the solo is checked on its public bank.
// With the pack, the worked examples of the spec (the 30-student reference run with six plans, the room numbers,
// the deal mix, the twins and the Team 1 payload) are replayed from the pack and every figure is checked.
'use strict';
const path = require('path'), fs = require('fs');
const DIR = path.join(__dirname, '..');
require(path.join(DIR, 'kl-labels.js'));
require(path.join(DIR, 'kl-engine.js'));
require(path.join(DIR, 'shadow-bank.js'));
require(path.join(DIR, 'shadow-engine.js'));
const L = globalThis.KLL, E = globalThis.KL, B = globalThis.SHADOW_BANK, S = globalThis.SH;
let pass = 0, fail = 0;
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) pass++; else { fail++; console.log('FAIL', name, '\n  got ', g, '\n  want', w); }
}
function ok(name, cond) { eq(name, !!cond, true); }
let seed = 12345; function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
function ri(n) { return Math.floor(rnd() * n); }

// ---------------------------------------------------------------- labels and condition index (S06 6.3)
eq('condition offsets', L.VARS.map(v => v.offset), [0, 4, 6, 10, 16, 19, 22, 27, 30, 33, 39]);
eq('last condition index is 42', E.condIndex(11, 3), 42);
eq('km 25 to 75 is index 21', E.condIndex(6, 2), 21);
eq('replacing a petrol one is index 29', E.condIndex(8, 2), 29);
eq('main use family errands is index 25', E.condIndex(7, 3), 25);
for (let i = 1; i <= 42; i++) { const c = E.condOf(i); eq('condOf round trip ' + i, E.condIndex(c.v, c.val), i); }
eq('condOf 0 and 43 are empty', [E.condOf(0), E.condOf(43)], [null, null]);
eq('seen variables are V1 to V8', L.VARS.filter(v => v.seen).map(v => v.v), [1, 2, 3, 4, 5, 6, 7, 8]);
eq('basis 0, 1, 2 are attribute, benefit, competitor', [0, 1, 2].map(i => L.basisInfo(i).t), ['P1', 'P2', 'P5']);
eq('basis 5 is use occasion family errands', L.basisInfo(5), { t: 'P3', p: 3, name: 'Use occasion', words: 'Use occasion: family errands' });
eq('basis 8 is user students', L.basisInfo(8).words, 'User: students');
eq('proof support table', L.SUPPORTS, { 1: [1], 2: [2], 3: [3], 4: [3, 5], 5: [4], 6: [6], 7: [5] });
eq('target in words', E.targetWords([E.condIndex(2, 1), E.condIndex(5, 1), E.condIndex(7, 3)]), 'Women who live in Bhopal city, whose main use is family errands');

// ---------------------------------------------------------------- plan codes (S06 6.12)
const T4 = { team: 4, cond: [21, 29], est: 35, basis: 2, claims: [1, 3], proof: 1 };
eq('worked example payload', E.planPayload(T4), 2383304663745);
eq('worked example code', E.encodePlan(T4), '4AQ80-WHC2T');
eq('second example code', E.encodePlan({ team: 7, cond: [25], est: 20, basis: 5, claims: [3, 5], proof: 4 }), '7CG00-HBM9P');
eq('decode 4AQ80-WHC2T', E.decodePlan('4AQ80-WHC2T').plan, T4);
eq('decode ignores case, spaces and dash; O is 0', E.decodePlan(' 4aq8o whc2t ').plan, T4);
eq('decode 7CG00-HBM9P', E.decodePlan('7CG00-HBM9P').plan, { team: 7, cond: [25], est: 20, basis: 5, claims: [3, 5], proof: 4 });
eq('I and L read as 1', E.clean('il-io'), '1110');
ok('a short code is refused', !E.decodePlan('4AQ80-WHC2').ok);
eq('bad check message', E.decodePlan('4AQ80-WHC2V').err, 'This code did not check. Read it again from the phone.');
function randomPlan() {
  const vars = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].sort(() => rnd() - 0.5).slice(0, 1 + ri(3));
  const cond = vars.map(v => E.condIndex(v, 1 + ri(L.VARS[v - 1].values.length)));
  const claims = [1, 2, 3, 4, 5, 6].sort(() => rnd() - 0.5).slice(0, 1 + ri(3));
  return { team: 1 + ri(18), cond, est: 5 * ri(21), basis: ri(14), claims, proof: 1 + ri(7) };
}
let rt = 0, caught = 0, trials = 0;
for (let i = 0; i < 10000; i++) {
  const p = randomPlan(), code = E.encodePlan(p), d = E.decodePlan(code);
  if (d.ok && JSON.stringify(d.plan) === JSON.stringify(p)) rt++;
  const s = code.replace('-', ''), pos = ri(10);
  let ch; do { ch = E.ALPHA.charAt(ri(32)); } while (ch === s.charAt(pos));
  trials++; if (!E.decodePlan(s.slice(0, pos) + ch + s.slice(pos + 1)).ok) caught++;
}
eq('10,000 random plans round-trip', rt, 10000);
ok('a single changed character is refused in at least 98% of trials (' + (100 * caught / trials).toFixed(2) + '%)', caught / trials >= 0.98);
eq('plan problems', [E.planProblem({ team: 1, cond: [], est: 0, basis: 0, claims: [1], proof: 1 }), E.planProblem({ team: 1, cond: [1, 2], est: 0, basis: 0, claims: [1], proof: 1 }),
  E.planProblem({ team: 1, cond: [1], est: 0, basis: 0, claims: [1, 1], proof: 1 }), E.planProblem({ team: 19, cond: [1], est: 0, basis: 0, claims: [1], proof: 1 })],
  ['Choose at least one condition.', 'Each variable can be used once.', 'Claims must be different benefits.', 'Team must be 1 to 18.']);
eq('statement', E.statement(T4), 'For people who ride 25 to 75 km a day, who are replacing a petrol two-wheeler, Team 4\u2019s badge is the electric scooter that costs the least to run, and is safe and easy for the whole family because it costs about 25 paise a km to run.');

// ---------------------------------------------------------------- engine rules on a synthetic deck
function synth(over) {
  const c = Object.assign({ badge: 1, seg: 'A', name: 'Test', age: 30, g: 'W', occ: 'o3', town: 't1', inc: 'i2', km: 40, cur: 'c2', use: 'u1', pri: 'b1', sec: 'b3', stated: 'b1',
    att: 'W', dec: 'Self', decNeed: null, ready: 'r1', base: 2.5, perf: 'Meets', factors: { B: 'Pe', C: 'So', D: '-', E: 'So', F: 'Pe' } }, over);
  c.ab = E.ageBand(c.age); c.kb = E.kmBand(c.km); c.gb = c.g === 'W' ? 1 : 2; return c;
}
const P1 = { team: 1, cond: [E.condIndex(7, 1)], est: 20, claims: [1], proof: 1, basis: 1 }; // commuters, b1 proved, benefit
eq('score: one proved primary claim', E.score(synth({}), P1), 3);
eq('score: secondary claim, unproved, wait-and-watch', E.score(synth({}), { team: 1, cond: [1], est: 0, claims: [3], proof: 1, basis: 1 }), 0.75);
eq('score: sceptic ignores an unproved claim', E.score(synth({ att: 'S', pri: 'b4' }), { team: 1, cond: [1], est: 0, claims: [4], proof: 1, basis: 1 }), 0);
eq('score: confusion b1 with b6', E.score(synth({}), { team: 1, cond: [1], est: 0, claims: [1, 6], proof: 1, basis: 1 }), 2);
eq('score: three-claim weights', E.score(synth({ sec: 'b5' }), { team: 1, cond: [1], est: 0, claims: [1, 5, 3], proof: 4, basis: 1 }), 1 + 0.5 + 0);
eq('score: attribute basis', [E.score(synth({ att: 'E' }), Object.assign({}, P1, { basis: 0 })), E.score(synth({ att: 'S' }), Object.assign({}, P1, { basis: 0 }))], [2.5, 3.5]);
eq('score: use occasion match and miss', [E.score(synth({}), Object.assign({}, P1, { basis: 3 })), E.score(synth({}), Object.assign({}, P1, { basis: 4 }))], [4, 2.5]);
eq('score: user match and miss', [E.score(synth({ occ: 'o1' }), Object.assign({}, P1, { basis: 8 })), E.score(synth({}), Object.assign({}, P1, { basis: 8 }))], [4, 2.5]);
eq('score: competitor basis', [E.score(synth({ att: 'S' }), Object.assign({}, P1, { basis: 2 })), E.score(synth({}), Object.assign({}, P1, { basis: 2 })), E.score(synth({ cur: 'c1' }), Object.assign({}, P1, { basis: 2 }))], [2.5, 4, 3]);
// purchase decision
const deck = [
  synth({ badge: 1 }),                                             // bought from 1, satisfied
  synth({ badge: 2, base: 3 }),                                    // S = 3, not above 3: OLD
  synth({ badge: 3, ready: 'r3' }),                                // NOT YET, liked 1
  synth({ badge: 4, dec: 'Father', decNeed: 'b3' }),               // family wants b3: FAMILY
  synth({ badge: 5, use: 'u3' }),                                  // not in team 1's target
  synth({ badge: 6, perf: 'Short' }),                              // bought on b1 claim: MISLED
  synth({ badge: 7, perf: 'Short', pri: 'b4', sec: 'b1', att: 'E', base: 1 }), // bought on a secondary claim: DISAPPOINTED
  synth({ badge: 8, perf: 'Exceeds' })                             // DELIGHTED
];
const r1 = E.run(deck, [P1]);
eq('outcomes on the synthetic deck', r1.outcomes.map(o => o.outcome + (o.team || '') + (o.liked ? '/' + o.liked : '') + (o.post ? ':' + o.post : '')),
  ['BOUGHT1:SATISFIED', 'OLD', 'NOTYET/1', 'FAMILY/1', 'UNREACHED', 'BOUGHT1:MISLED', 'BOUGHT1:DISAPPOINTED', 'BOUGHT1:DELIGHTED']);
eq('misled tile carries the claim words', r1.outcomes[5].misledClaim, 'costs the least to run');
// family gate steers to a team that speaks to the decider
const P2 = { team: 2, cond: [E.condIndex(7, 1)], est: 20, claims: [1, 3], proof: 1, basis: 1 };
const r2 = E.run([synth({ badge: 1, dec: 'Father', decNeed: 'b3' })], [P1, P2]);
eq('family gate: only team 2 claims what the father needs, so the family steers the buyer there', [r2.outcomes[0].scores, r2.outcomes[0].outcome, r2.outcomes[0].team], [{ 1: 3, 2: 3.375 }, 'BOUGHT', 2]);
const r3 = E.run([synth({ badge: 1, dec: 'Father', decNeed: 'b3' })], [P1, Object.assign({}, P2, { claims: [1] , team: 2})]);
eq('family gate: nobody claims the need, so FAMILY with the favourite as liked', [r3.outcomes[0].outcome, r3.outcomes[0].liked], ['FAMILY', 1]);
// tie order: higher S, then first claim equals pri, then fewer claims, then lower team number; entry order does not matter
const PA = { team: 5, cond: [1, E.condIndex(7, 1)].slice(1), est: 0, claims: [1], proof: 1, basis: 1 };
const PB = { team: 3, cond: [E.condIndex(7, 1)], est: 0, claims: [1], proof: 1, basis: 1 };
eq('tie on everything: lower team number wins', E.run([synth({})], [PA, PB]).outcomes[0].team, 3);
eq('entry order does not change outcomes', E.run([synth({})], [PB, PA]).outcomes[0].team, 3);
const PC = { team: 1, cond: [E.condIndex(7, 1)], est: 0, claims: [3, 1], proof: 4, basis: 1 };
const PD = { team: 2, cond: [E.condIndex(7, 1)], est: 0, claims: [1, 6], proof: 1, basis: 3 };
const tieDeck = [synth({ sec: 'b3', att: 'E' })];
const sc = [E.score(tieDeck[0], PC), E.score(tieDeck[0], PD)];
eq('scores used in the claim-order tie', sc, [3, 3]);
eq('tie on S: the team whose first claim is what they want most wins', E.run(tieDeck, [PC, PD]).outcomes[0].team, 2);
// needs-only targets are half reached
const big = []; for (let i = 1; i <= 21; i++) big.push(synth({ badge: i, pri: 'b5' }));
const PN = t => ({ team: t, cond: [E.condIndex(10, 5)], est: 0, claims: [5], proof: 7, basis: 1 });
eq('needs-only reach, team 1 (odd positions)', E.reached(big, PN(1)).length, 10);
eq('needs-only reach, team 2 (even positions)', E.reached(big, PN(2)).length, 11);
ok('needs-only reach is never all', E.reached(big, PN(3)).length < big.length);
eq('a target with one seen condition reaches everyone', E.reached(big, { team: 1, cond: [E.condIndex(10, 5), E.condIndex(2, 1)], est: 0, claims: [5], proof: 7, basis: 1 }).length, 21);
// diagnosis order
const tgt = [synth({ pri: 'b1' }), synth({ pri: 'b1' }), synth({ pri: 'b3' })];
eq('diagnosis codes', [
  E.diagnosis({ claims: [1, 6], proof: 1 }, tgt), E.diagnosis({ claims: [3], proof: 1 }, tgt), E.diagnosis({ claims: [1, 3, 5], proof: 1 }, tgt),
  E.diagnosis({ claims: [3], proof: 3 }, tgt), E.diagnosis({ claims: [1], proof: 1 }, tgt), E.diagnosis({ claims: [1], proof: 1 }, [])], [2, 3, 1, 4, 0, 4]);
// result payload
const tr = E.teamResult(r1, 1);
const rd = E.readPayload('https://aiprof.org.in/simulations/sim-018-kaun-lega/team.html#r=' + tr.payload);
ok('a payload reads back', rd.ok);
eq('payload fields', [rd.r.team, rd.r.size, rd.r.you, rd.r.old, rd.r.family, rd.r.notyet, rd.r.misled, rd.r.disappointed, rd.r.delighted, rd.r.vetoes], [1, 7, 4, 1, 1, 1, 1, 1, 1, 1]);
const xs = tr.payload.split('.'); xs[4] = String(+xs[4] + 1);
ok('a changed digit is refused', !E.readPayload(xs.join('.')).ok);
eq('payload check formula', E.payloadCheck([1, 1, 30, 7, 20, 7, 2, 6, 0, 5, 0, 0, 1, 1, 0, 0, 0, 4, 0, 1, 0, 4, 0, 0, 1, 1, 0, 0, 1]), 80);
const noPlan = E.teamResult(r1, 9);
ok('a team with no plan gets an all-zero result', noPlan.noPlan && noPlan.size === 0 && noPlan.reached === 0 && E.readPayload(noPlan.payload).ok);
eq('determinism', JSON.stringify(E.run(deck, [P1, P2]).outcomes), JSON.stringify(E.run(deck, [P2, P1]).outcomes));

// ---------------------------------------------------------------- Shadow (S14)
const st5 = {}, fa = {};
B.forEach(j => j.moments.forEach(m => { st5[m.stage] = (st5[m.stage] || 0) + 1; fa[m.factor] = (fa[m.factor] || 0) + 1; }));
eq('bank: 12 journeys of 6 moments', [B.length, B.every(j => j.moments.length === 6)], [12, true]);
eq('bank: stage keys', st5, { PR: 13, IS: 11, EA: 12, PD: 15, PP: 21 });
eq('bank: factor keys', [fa.Cu, fa.So, fa.Pe, fa.Ps], [5, 26, 18, 23]);
eq('bank: "Not in this story" is right for Cultural in J1, J2, J3, J6, J7, J9, J11', B.filter(j => !S.factorPresent(j, 'Cu')).map(j => j.id), ['J1', 'J2', 'J3', 'J6', 'J7', 'J9', 'J11']);
eq('bank: and for Personal only in J10', B.filter(j => !S.factorPresent(j, 'Pe')).map(j => j.id), ['J10']);
eq('bank: Social and Psychological appear in every journey', B.every(j => S.factorPresent(j, 'So') && S.factorPresent(j, 'Ps')), true);
eq('bank: said vs did keys a, b, c', [0, 1, 2].map(k => B.filter(j => j.said.key === k).length), [3, 4, 5]);
eq('bank: option counts', B.every(j => j.forecast.options.length === 3 && j.said.options.length === 3 && j.same.options.length === 4), true);
eq('FNV-1a of "a"', S.fnv1a('a'), 0xe40c292c);
const ids = B.map(j => j.id);
['SH-7KQ3', 'SH-2222', 'SH-ZZZZ', 'SH-AB9X'].forEach(code => {
  const seen = []; for (let n = 1; n <= 6; n++) seen.push.apply(seen, S.journeysFor(code, ids, n));
  eq('six plays without a repeat for ' + code, seen.slice().sort(), ids.slice().sort());
  eq('replaying play 3 gives the same deal for ' + code, JSON.stringify(S.dealPlay(code, B, 3)), JSON.stringify(S.dealPlay(code, B, 3)));
  for (let c = 1; c <= 4; c++) { const prev = S.cycleOrder(code, ids, c - 1), cur = S.cycleOrder(code, ids, c); ok('cycle ' + c + ' does not open with the last journey of the cycle before (' + code + ')', cur[0] !== prev[11]); }
});
ok('different visitor codes deal differently', JSON.stringify(S.journeysFor('SH-7KQ3', ids, 1)) !== JSON.stringify(S.journeysFor('SH-2222', ids, 1)) || JSON.stringify(S.journeysFor('SH-7KQ3', ids, 2)) !== JSON.stringify(S.journeysFor('SH-2222', ids, 2)));
// scoring
const j1 = B[0], perfect = { stages: j1.moments.map(m => m.stage), forecast: j1.forecast.key, influence: {}, said: j1.said.key, same: j1.same.key };
S.FACTORS.forEach(f => { const k = j1.moments.findIndex(m => m.factor === f); perfect.influence[f] = k >= 0 ? k + 1 : 0; });
eq('a perfect journey scores 25', S.scoreJourney(j1, perfect).score, 25);
const wrongInf = JSON.parse(JSON.stringify(perfect)); wrongInf.influence.Cu = 1;
eq('tapping a moment for an absent factor is wrong', S.scoreJourney(j1, wrongInf).influenceRight, 3);
const j10 = B.find(j => j.id === 'J10'), a10 = { stages: [], forecast: -1, influence: { Cu: 3, So: 2, Pe: 0, Ps: 1 }, said: -1, same: -1 };
eq('J10: "Not in this story" is right for Personal', S.scoreJourney(j10, a10).influenceMarks, { Cu: true, So: true, Pe: true, Ps: true });
// tallies and weakest stage
const stt = S.emptyState('SH-7KQ3'); const dl = S.dealPlay('SH-7KQ3', B, 1);
const res = dl.map(d => { const j = B.find(x => x.id === d.id); return S.scoreJourney(j, { stages: j.moments.map(() => 'PR'), forecast: -1, influence: { Cu: 0, So: 0, Pe: 0, Ps: 0 }, said: -1, same: -1 }); });
S.addPlay(stt, B, 1, dl, res, '2026-12-20');
eq('tallies count 12 stage moments and 8 influence rows', [Object.values(stt.stageTally).reduce((a, x) => a + x[1], 0), Object.values(stt.factorTally).reduce((a, x) => a + x[1], 0)], [12, 8]);
const w = S.weakest(stt);
ok('weakest stage is reported below 70%', w === null || w.share < 0.7);
// carry code
const tot = { plays: 9, stageRight: 77, forecastRight: 10, influenceRight: 51, saidRight: 12, segRight: 14 };
const cc = S.carryEncode(tot);
eq('carry code shape', /^[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/.test(cc), true);
eq('carry code round-trips', S.carryDecode(cc).t, tot);
let cRefused = 0, cTrials = 0;
const flat = cc.replace(/-/g, '');
for (let p = 0; p < 12; p++) for (const ch of S.ALPHA) { if (ch === flat[p]) continue; cTrials++; if (!S.carryDecode(flat.slice(0, p) + ch + flat.slice(p + 1)).ok) cRefused++; }
ok('carry code: a single changed character is refused (' + cRefused + ' of ' + cTrials + ')', cRefused / cTrials > 0.95);
eq('visitor code shape', /^SH-[2-9A-HJKMNP-TV-Z]{4}$/.test(S.newCode()), true);

// ---------------------------------------------------------------- public files: no dashes, no external requests
const pub = fs.readdirSync(DIR).filter(f => /\.(html|js|css)$/.test(f));
pub.forEach(f => {
  const t = fs.readFileSync(path.join(DIR, f), 'utf8');
  ok('no em or en dash in ' + f, !/[\u2013\u2014]/.test((t).replace(/<title>[\s\S]*?<\/title>/, '').replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, '')));
  ok('no external script or stylesheet in ' + f, !/<script[^>]+src=["']https?:|<link[^>]+stylesheet[^>]+href=["']https?:|fetch\(|XMLHttpRequest/.test(t));
});

// ---------------------------------------------------------------- with the private pack
// ---- second playtest (25 Dec 2026): renumbering and the concept-tests page
const pubFiles = [];
(function walk(d) { fs.readdirSync(d).forEach(f => { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else pubFiles.push(p); }); })(DIR);
const OLD_IDS = /sim-015-ripple|sim-016-kaun-lega|sim-017-shelf-life|sim-018-gate-to-galli|sim-019-cut-through|SIM-016 Kaun|Kaun Lega\?? \(?SIM-016/;
pubFiles.filter(f => f !== __filename).forEach(f => ok('no old sim number in ' + path.relative(DIR, f), !OLD_IDS.test(fs.readFileSync(f, 'utf8'))));
const CT = path.join(DIR, '../../teacher-src/simulations/sim-018-kaun-lega/concept-tests.html'), hasCT = fs.existsSync(CT); // teacher-only: see tools/README.md
const ctHtml = hasCT ? fs.readFileSync(CT, 'utf8') : '';
if (!hasCT) console.log('(teacher-src/ not present: concept-test checks skipped)');
if (hasCT) ok('concept tests: robots noindex', /<meta name="robots" content="noindex/.test(ctHtml));
if (hasCT) ok('concept tests: Form A and Form B', /id="a"><h2>Form A/.test(ctHtml) && /id="b"><h2>Form B/.test(ctHtml));
const ctKeys = [...ctHtml.matchAll(/<tr><td>([1-5])<\/td><td>([a-d])<\/td><td>([a-d])<\/td>/g)].map(m => [m[2], m[3]]);
if (hasCT) eq('concept tests: key table has five rows', ctKeys.length, 5);
if (hasCT) ok('concept tests: both short-answer rubrics', /Form A item 6 \(0 to 2\)/.test(ctHtml) && /Form B item 6 \(0 to 2\)/.test(ctHtml));

const packPath = process.argv[2];
if (packPath) {
  const pack = JSON.parse(fs.readFileSync(packPath, 'utf8')), F = pack.fixture;
  ok('pack shape', pack.pack === 'kaunlega' && pack.personas.length === 30 && pack.twins.length === 60);
  // deal mix (S06 6.2)
  Object.keys(F.deal).forEach(n => eq('deal mix at ' + n, E.segCounts(E.deal(pack, +n)), F.deal[n]));
  const d30 = E.segCounts(E.deal(pack, 30)), d60 = E.segCounts(E.deal(pack, 60)), d90 = E.segCounts(E.deal(pack, 90));
  eq('deal mix doubles at 60 and triples at 90', [Object.keys(d30).map(k => d30[k] * 2), Object.keys(d30).map(k => d30[k] * 3)], [Object.values(d60), Object.values(d90)]);
  // twins (S12 check 5) and stored fields
  pack.twins.forEach(t => {
    const b = pack.personas[t.baseId - 1];
    ok('twin ' + t.badge + ' keeps age band and km band', E.ageBand(t.age) === E.ageBand(b.age) && E.kmBand(t.km) === E.kmBand(b.km) && t.age >= 18);
    if (b.pri === 'b1') ok('b1 twin ' + t.badge + ' does not cross 30 km', (t.km >= 30) === (b.km >= 30));
  });
  const names = pack.personas.map(p => p.name).concat(pack.twins.map(t => t.name));
  eq('all 90 names are distinct', new Set(names).size, 90);
  const SB = { A: 2.5, B: 2.5, C: 2.5, D: 2.0, E: 3.25, F: 2.5 }, AM = { E: -0.5, W: 0, S: 0.5 };
  pack.personas.forEach(p => {
    eq('incumbent bar of persona ' + p.id, p.base, SB[p.seg] + AM[p.att]);
    const k = p.km, perf = { b1: k > 75 ? 'Short' : k >= 30 ? 'Exceeds' : 'Meets', b2: k > 75 ? 'Short' : 'Meets', b3: 'Exceeds', b4: 'Meets', b5: p.town === 't1' ? 'Meets' : 'Short', b6: 'Meets' }[p.pri];
    eq('perf of persona ' + p.id, p.perf, perf);
    eq('segment wants of persona ' + p.id, pack.segments[p.seg].wants, p.pri);
    ok('decider need set only when someone else decides (' + p.id + ')', (p.dec === 'Self') === (p.decNeed === null));
  });
  // reference run (S06 6.13, private.md P5)
  const cards = E.deal(pack, F.N), run = E.run(cards, E.TEST_PLANS);
  F.rows.forEach((row, i) => {
    const o = run.outcomes[i];
    eq('reference badge ' + row.badge + ' outcome', [o.outcome, o.team, o.liked, o.post], [row.outcome, row.team, row.liked, row.post]);
    eq('reference badge ' + row.badge + ' scores', o.scores, row.scores);
    eq('reference badge ' + row.badge + ' bar and segment', [cards[i].base, cards[i].seg, cards[i].name], [row.base, row.seg, row.name]);
  });
  eq('reference chain', E.chain(run), { UNREACHED: F.chain.UNREACHED, NOTYET: F.chain.NOTYET, OLD: F.chain.OLD, FAMILY: F.chain.FAMILY, BOUGHT: F.chain.BOUGHT, DELIGHTED: F.chain.DELIGHTED, SATISFIED: F.chain.SATISFIED, DISAPPOINTED: F.chain.DISAPPOINTED, MISLED: F.chain.MISLED });
  F.teams.forEach(x => {
    const r = E.teamResult(run, x.t), buyers = {}; E.SEGS.forEach((s, i) => { if (r.buyers[i]) buyers[s] = r.buyers[i]; });
    eq('team ' + x.t + ' row', [r.size, r.est, r.reached, E.SEGS[r.modal], r.modalCount, r.crowd, r.you, r.rival, r.old, r.family, r.notyet, buyers, r.delighted, r.satisfied, r.disappointed, r.misled, L.DIAG[r.diag].name, r.vetoes],
      [x.size, x.est, x.reached, x.modal, x.modalCount, x.crowd, x.you, x.rival, x.old, x.family, x.notyet, x.buyers, x.delighted, x.satisfied, x.disappointed, x.misled, x.diag, x.vetoes]);
  });
  eq('team 1 payload', E.teamResult(run, 1).payload, F.team1Payload);
  eq('team 5 reaches', E.reached(cards, E.TEST_PLANS[4]).map(c => c.badge), F.team5Reaches);
  const pur = {}; for (let v = 1; v <= 11; v++) pur[v] = Math.round(100 * E.purity(cards, v));
  eq('purity at N = 30', pur, F.purity30);
  [60, 90].forEach(n => { const cs = E.deal(pack, n); eq('best demographic purity is 50% at N = ' + n, [Math.round(100 * E.bestDemographic(cs)), Math.round(100 * E.purity(cs, 10))], [50, 100]); });
  const sr = E.statedReal(cards);
  eq('stated vs real at N = 30', [sr.stated, sr.real], [F.stated30, F.real30]);
  const fe = E.factorCounts(cards, 'E'), ff = E.factorCounts(cards, 'F');
  eq('factor check line E at N = 30', { So: fe.So, Pe: fe.Pe, other: fe.Cu + fe.Ps + fe['-'] }, { So: F.factorsE30.So, Pe: F.factorsE30.Pe, other: 0 });
  eq('factor check line F at N = 30', { Cu: ff.Cu, So: ff.So, Pe: ff.Pe, Ps: ff.Ps }, F.factorsF30);
  const fe60 = E.factorCounts(E.deal(pack, 60), 'F'), fe90 = E.factorCounts(E.deal(pack, 90), 'E');
  eq('factor counts double at 60 and triple at 90', [fe60.Cu, fe60.Ps, fe90.So, fe90.Pe], [16, 22, 51, 39]);
  const tot150 = { Cu: 0, So: 0, Pe: 0, Ps: 0, none: 0 };
  pack.personas.forEach(p => ['B', 'C', 'D', 'E', 'F'].forEach(k => { const f = p.factors[k]; tot150[f === '-' ? 'none' : f]++; }));
  eq('field-sheet key totals over 150 lines', tot150, F.factorTotals150);
  const sh = E.showOfHands(E.deal(pack, 60), 6, 3);
  eq('show of hands: km over 75 at N = 60', [sh.count, sh.pct], [F.over75at60.count, F.over75at60.pct]);
  eq('show of hands label', sh.count + ' of ' + sh.of + ' (' + sh.pct + '%)', '8 of 60 (13%)');
  // twin first and skips
  const tf = E.deal(pack, 30, { twinFirst: true });
  eq('twin first: badge 1 is the first twin of persona 1', [tf[0].badge, tf[0].name, tf[0].seg], [1, pack.twins[0].name, pack.personas[0].seg]);
  eq('twin first keeps the deal mix', E.segCounts(tf), F.deal[30]);
  const sk = E.deal(pack, 30, { skip: [6, 25] });
  eq('skipped badges are not dealt', [sk.length, sk.some(c => c.badge === 6 || c.badge === 25)], [28, false]);
  eq('badge 31 is a twin of persona 1', [E.deal(pack, 31)[30].name, E.deal(pack, 31)[30].seg], [pack.twins[0].name, pack.personas[0].seg]);
  // P-16 segment map: crowding
  const mp = E.segmentMap(run);
  ok('segment map covers every dealt card once', mp.reduce((a, m) => a + m.count, 0) === 30);
  // privacy: no persona or segment name in the public folder (S12 check 11)
  const priv = names.concat(Object.keys(pack.segments).map(k => pack.segments[k].name));
  const files = [];
  (function walk(d) { fs.readdirSync(d).forEach(f => { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else files.push(p); }); })(DIR);
  files.forEach(f => {
    const t = fs.readFileSync(f, 'utf8');
    const hits = priv.filter(n => t.indexOf(n) >= 0);
    eq('no persona or segment name in ' + path.relative(DIR, f), hits, []);
  });
  if (hasCT) eq('concept tests: page keys match the pack (Form A)', ctKeys.map(k => k[0]), pack.keys.conceptTests.A);
  if (hasCT) eq('concept tests: page keys match the pack (Form B)', ctKeys.map(k => k[1]), pack.keys.conceptTests.B);
  console.log('Pack checks ran on ' + path.basename(packPath) + '.');
} else {
  console.log('No pack given: the reference run, room numbers and privacy grep were skipped. Pass the path to kaun-lega-facilitator-pack.json to run them.');
}

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
