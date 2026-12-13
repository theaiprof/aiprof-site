// Engine checks for SIM-014 Review Cycle and its solo, Early Warning.
// Run: node tests/engine_test.js [path/to/review-cycle-facilitator-pack.json]
// Without the private facilitator file, the team engine is checked on the synthetic scenario S0 below, which
// shares nothing with the class scenario (every contribution 100, misfit size 10, traps on other businesses,
// invented trap values), and the solo is checked for its guarantees, its habit averages and its carry code.
// With the facilitator file, the worked games, codes, readings, agenda points and the solo's worked shifts
// in the Chairman's booklet are replayed from the file and every figure is checked against it.
'use strict';
const path = require('path'), fs = require('fs');
require(path.join(__dirname, '..', 'rc-engine.js'));
require(path.join(__dirname, '..', 'ew-engine.js'));
const RC = globalThis.RC, EW = globalThis.EW;
let pass = 0, fail = 0;
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) pass++; else { fail++; console.log('FAIL', name, '\n  got ', g, '\n  want', w); }
}
function ok(name, cond) { eq(name, !!cond, true); }
const LI = l => RC.LABELS.indexOf(l);
function countsOf(o) { return RC.U.map(u => { const a = [0, 0, 0, 0, 0]; Object.keys(o[u] || {}).forEach(k => { a[LI(k)] = o[u][k]; }); return a; }); }
function contestsOf(o) { return RC.U.map(u => (o[u] ? LI(o[u]) : null)); }
function misRow(r) { return r ? [r.budTxt, r.premTxt, !r.pin, r.ms] : null; }
function singleTypos(code) { const s = RC.clean(code), out = []; for (let p = 0; p < s.length; p++) for (const ch of RC.ALPHA) if (ch !== s[p]) out.push(s.slice(0, p) + ch + s.slice(p + 1)); return out; }

// ---------------------------------------------------------------- public rules
eq('alphabet has 32 symbols and no 0, 1, I or O', [RC.ALPHA.length, /[01IO]/.test(RC.ALPHA)], [32, false]);
eq('code entry ignores case, spaces and dashes', RC.clean(' 2ak6-27lp rqcq '), '2AK627LPRQCQ');
ok('0, O, 1 and I are flagged', RC.badSymbol('Q2-0OIA') && !RC.badSymbol('27LP-RQCQ'));
// S04 4.1 class sizes: Division size, Cells and threshold
const sizes = { 40: [4, 4, 3], 44: [4, 4, 3], 48: [4, 4, 3], 50: [4, 5, 4], 54: [4, 5, 4], 60: [4, 6, 4], 64: [4, 7, 5], 66: [5, 6, 4], 72: [5, 7, 5], 78: [5, 8, 6], 84: [5, 9, 6] };
Object.keys(sizes).forEach(S => { const t = RC.teamSizes(+S); eq('class of ' + S, [t.D, t.N, t.T], sizes[S]); });
for (let S = 40; S <= 84; S++) { const t = RC.teamSizes(S); ok('every Cell has 4 to 6 students at ' + S, t.sizes.every(x => x >= 4 && x <= 6) && t.sizes.reduce((a, b) => a + b, 0) === S - 6 * t.D); }
eq('fit table: Build, Hold, Harvest, Divest, Demerge', RC.F, [[0, 0, 0, 1], [1, 0, 0, 0], [2, 1, 1, 0], [2, 1, 0, 0], [2, 1, 0, 0]]);
eq('rule L3 fitting letters', [0, 1, 2, 3, 4].map(RC.fittingLetters), ['MMMM', 'MMMM', 'EEEE', 'PPPP', 'PPPP']);
eq('module price from the release value', [0, 4, 5, 12].map(RC.moduleBand), [20, 18, 17.5, 14]);

// ---------------------------------------------------------------- synthetic scenario S0
const S0 = 'S0.2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C2C4356223A3L4J2C233W2N2Y73454434544345443454434544999992C262822Y273AVA';
const d0 = RC.decodeScenario(S0), sc = d0.sc;
ok('S0 decodes', d0.ok);
eq('S0 values', [sc.V.every(r => r.every(v => v === 100)), sc.s, sc.trap, sc.prot, sc.fixFirst], [true, [10, 10, 10, 10, 10, 10], [2, 1, 3, 4, 0, 0], 5, 0]);
eq('S0 trap parameters', sc.tp, { struct: 40, premFix: 50, premC: 80, premGain: 10, creditThr: 1, creditCost: 60, culture: 20, head: 30 });
eq('S0 re-encodes to itself', RC.encodeScenario(sc, 0), S0);
eq('S0 check and box checks', [RC.scenarioCheck(S0.slice(3)), RC.boxes(S0.slice(3)).map(RC.boxCheck).join('')], [872, 'EEEE7ED']);
ok('a scenario with one symbol changed is refused', singleTypos(S0.slice(3)).filter((s, i) => i % 7 === 0).every(s => !RC.decodeScenario('S0.' + s).ok));
ok('a short scenario is refused', !RC.decodeScenario(S0.slice(0, 100)).ok && !RC.decodeScenario('').ok);
eq('a refused scenario says scan again', RC.decodeScenario('S0.XYZ').err, 'That code did not read correctly. Scan again.');

// S0 worked game: 4 Cells (T = 3), contests, the protected business, the late twist.
const counts0 = [[3, 1, 0, 0, 0], [2, 2, 0, 0, 0], [1, 1, 0, 0, 2], [0, 2, 2, 0, 0], [0, 4, 0, 0, 0], [0, 0, 0, 3, 1]];
const rv0 = RC.review(counts0, 4, [null, 0, 4, 2, 0, null], sc);
eq('S0 review', rv0, { T: 3, A: [0, 1, 4, 1, 1, 3], cons: ['Strong', 'Split', 'Split', 'Split', 'Strong', 'Strong'],
  contest: [null, 'Granted', 'Refused: not enough clout', 'Granted', 'Refused: the Cells agree', null], L: [0, 0, 4, 2, 1, 1], envelope: true, analytic: 600, approved: 600, politics: 0 });
const letters0 = ['CCCC', 'MMPM', 'MMMP', 'EEMP', 'MMMM', 'PPPP'], ks0 = [0, 0, 12, 13], plan0 = { L: rv0.L, letters: letters0 };
const su0 = RC.setupCode(rv0.L, letters0);
eq('S0 setup code', su0, { code: '2AK6-27LP-RQCQ-P2GE', c: 460, t: 204 });
eq('S0 release codes', [1, 2, 3, 4].map(q => RC.releaseCode(q, ks0[q - 1], su0.t)), ['Q1-2ESP', 'Q2-AESQ', 'Q3-QETV', 'Q4-YWTZ']);
const nc0 = RC.play(sc, plan0, ks0);
eq('S0 no-control total', nc0.total, 170);
eq('S0 no-control by business [con, misfit, structure, premise, credit, culture]', nc0.losses.map(l => [l.con, l.mis, l.st, l.pr, l.cr, l.cu]),
  [[-110, 0, 0, 210, 0, 0], [20, 0, 80, 0, 0, 0], [20, 20, 0, 0, 60, 0], [40, 20, 0, 0, 0, 40], [100, 0, 0, 0, 0, 0], [100, 0, 0, 0, 0, 0]]);
eq('S0 no-control readings', nc0.mis.map(m => m.map(misRow)), [
  [['-3.0', '88', false, 'On track'], ['-13.0', '7.0', false, 'Off track'], ['-4.0', '8.0', false, 'Off track'], ['+5.0', '20.0', false, 'Off track'], ['-3.0', '3.0', false, 'On track'], ['-1.0', '72', false, 'On track']],
  [['-2.0', '91', false, 'On track'], ['-14.0', '6.5', false, 'Off track'], ['-9.0', '9.0', false, 'Off track'], ['+5.0', '20.0', false, 'Off track'], ['-3.0', '3.5', false, 'On track'], ['-4.0', '66', false, 'On track']],
  [['+1.0', '87', false, 'On track'], ['-2.0', '7.2', false, 'On track'], null, ['-4.0', '14.0', true, 'Off track'], ['-4.0', '4.0', false, 'On track'], ['0.0', '74', false, 'On track']],
  [['+2.0', '89', false, 'On track'], ['-3.0', '7.4', false, 'On track'], null, ['-3.0', '13.5', true, 'Off track'], ['-4.0', '4.5', true, 'On track'], ['-1.0', '73', false, 'On track']]]);
const cellX = { sensors: { prem: [0], ms: [1, 2, 3], desk: false }, triggers: [{ u: 0, cond: 'prem', a: 'freeze' }, { u: 1, cond: 'ms', a: 'fix' }], manual: { 1: { u: 2, a: 'head' }, 2: { u: 5, a: 'head' }, 3: { u: 3, a: 'fix' } } };
let r0 = RC.results(sc, plan0, ks0, cellX);
eq('S0 cell X', [r0.mine, r0.control, r0.run.losses.map(l => l.con), r0.panel.map(p => p.status), r0.heads, r0.headCost],
  [270, 100, [-110, 80, 60, 40, 100, 100], ['Caught', 'Caught', 'Missed', 'Caught', 'Missed'], 1, 30]);
eq('S0 cell X events', r0.run.events.map(e => e.map(x => [x.kind, x.u, x.a, x.declined])), [[['trigger', 1, 'fix', false], ['manual', 2, 'head', false]], [['manual', 5, 'head', true]], [['manual', 3, 'fix', false]], []]);
const cellY = { sensors: { prem: [], ms: [4], desk: true }, triggers: [{ u: 1, cond: 'bud', a: 'head' }, { u: 2, cond: 'bud', a: 'freeze' }], manual: { 1: { u: 0, a: 'freeze' } } };
r0 = RC.results(sc, plan0, ks0, cellY);
eq('S0 cell Y', [r0.mine, r0.control, r0.run.losses.map(l => l.con), r0.panel.map(p => p.status)], [190, 20, [20, -90, 20, 40, 100, 100], ['Made worse', 'Made worse', 'Caught', 'Missed', 'Missed']]);
eq('S0 cell Y budget triggers act from the next quarter', r0.run.events.map(e => e.filter(x => x.kind === 'trigger').map(x => [x.n, x.when, x.q])), [[[1, 'next', 1]], [[2, 'next', 2]], [], []]);

// Bridge and Division view
const br0 = RC.bridge(sc, rv0, plan0, ks0);
eq('S0 bridge', [br0.momentum, br0.execution, br0.noControl, br0.split, br0.best], [600, 430, 170, { mis: 40, st: 80, pr: 210, cr: 60, cu: 40 }, 600]);
for (let u = 0; u < 6; u++) {
  const dv = RC.divisionView(sc, plan0, ks0, u);
  eq('S0 Division view ' + RC.U[u] + ' equals the no-control row', [dv.rows.map(misRow), dv.loss.con], [nc0.mis.map(m => misRow(m[u])), nc0.losses[u].con]);
}
// Replay and restore: the same inputs give the same screens at every quarter.
for (let q = 1; q <= 4; q++) {
  const a = RC.play(sc, plan0, ks0.slice(0, q), cellX), b = RC.play(sc, plan0, ks0.slice(0, q), cellX);
  eq('replay is identical at quarter ' + q, a.mis.map(m => m.map(misRow)), b.mis.map(m => m.map(misRow)));
  eq('restoring at quarter ' + q + ' shows the same readings as the full year', a.mis.map(m => m.map(misRow)), RC.play(sc, plan0, ks0, cellX).mis.slice(0, q).map(m => m.map(misRow)));
}

// ---------------------------------------------------------------- codes
eq('S0 setup code decodes', (() => { const d = RC.decodeSetup('2ak6 27lp rqcq p2ge'); return [d.ok, d.L, d.letters, d.t]; })(), [true, rv0.L, letters0, 204]);
let accepted = singleTypos(su0.code).filter(s => RC.decodeSetup(s).ok);
eq('every single-symbol change to the S0 setup code is refused (16 x 31)', [singleTypos(su0.code).length, accepted.length], [496, 0]);
let rnd = EW.mulberry(99), roundTrip = 0, typoAcc = 0;
for (let i = 0; i < 300; i++) {
  const L = RC.U.map(() => Math.floor(rnd() * 5)), lt = RC.U.map(() => [0, 1, 2, 3].map(() => RC.LETTERS[Math.floor(rnd() * 4)]).join(''));
  const c = RC.setupCode(L, lt), d = RC.decodeSetup(c.code);
  if (d.ok && JSON.stringify([d.L, d.letters]) === JSON.stringify([L, lt])) roundTrip++;
  if (i < 40) typoAcc += singleTypos(c.code).filter(s => RC.decodeSetup(s).ok).length;
}
eq('300 random plans round-trip through the setup code', roundTrip, 300);
eq('no single-symbol change is accepted on 40 random setup codes', typoAcc, 0);
ok('a setup code with a label index above 4 is refused', (() => { // build bits by hand: first label 5
  let b = '101' + '000'.repeat(5) + '00'.repeat(24) + '0000', d = []; for (let i = 0; i < 70; i += 5) d.push(parseInt(b.slice(i, i + 5), 2));
  let c = 0; d.forEach((x, i) => { c += (i + 1) * x; }); c %= 1021; d.push(Math.floor(c / 32), c % 32);
  return !RC.decodeSetup(d.map(x => RC.ALPHA[x]).join('')).ok;
})());
let relAcc = 0, relTot = 0;
[204, 17, 255].forEach(t => [1, 2, 3, 4].forEach(q => [0, 7, 12, 15].forEach(k => {
  const code = RC.releaseCode(q, k, t), d = RC.decodeRelease(code, t, q);
  if (!(d.ok && d.k === k)) { fail++; console.log('FAIL release round trip', code); } else pass++;
  singleTypos(code.slice(3)).forEach(s => { relTot++; if (RC.decodeRelease('Q' + q + '-' + s, t, q).ok) relAcc++; });
})));
eq('no single-symbol change to a release code is accepted (48 codes x 124)', [relTot, relAcc], [5952, 0]);
eq('a release code for another session is refused', RC.decodeRelease(RC.releaseCode(1, 0, 204), 17, 1).err, 'This code is for another session.');
eq('a release code for another quarter is refused', RC.decodeRelease(RC.releaseCode(2, 0, 204), 204, 1).err, 'This is not the Quarter 1 code.');

// ---------------------------------------------------------------- review rules and edge cases
eq('tie goes to Hold, then Build', RC.review([[2, 2, 0, 0, 0], [2, 0, 2, 0, 0], [0, 0, 2, 2, 0], [0, 0, 0, 2, 2], [0, 0, 0, 0, 0], [1, 1, 1, 1, 1]], 4, [], sc).A, [1, 0, 2, 3, 1, 1]);
eq('no card counts as Hold: an empty row is Hold, Split', (r => [r.A[4], r.cons[4]])(RC.review([[], [], [], [], [0, 0, 0, 0, 0], []], 4, [], sc)), [1, 'Split']);
eq('clout 1 cannot win a split contest; clout 2 can', RC.review([[2, 2, 0, 0, 0], [2, 2, 0, 0, 0], [2, 2, 0, 0, 0], [2, 2, 0, 0, 0], [2, 2, 0, 0, 0], [2, 2, 0, 0, 0]], 4, [0, 0, 0, 0, 0, 0], sc).L, [1, 0, 1, 0, 0, 0]);
(function () { // a budget of exactly -5.0 is red and fires a budget trigger; a business that has left never fires
  const p = { L: [1, 1, 3, 1, 1, 1], letters: ['MMMM', 'MMMM', 'MMMM', 'MMMM', 'MMMM', 'MMMM'] }, y = RC.play(sc, p, [0, 0, 0, 0], {});
  const tx = y.mis[0][0], ho = y.mis[0][5];
  eq('a Hold business with M letters reads its base minus 4', [tx.budTxt, ho.budTxt], ['-6.0', '-2.0']);
  const p2 = { L: [1, 1, 1, 1, 1, 1], letters: ['PPPP', 'MMMM', 'MMMM', 'MMMM', 'MMMM', 'MMMM'] }, y2 = RC.play(sc, p2, [0, 0, 0, 0], { triggers: [{ u: 0, cond: 'bud', a: 'fix' }] });
  eq('TX P letters in Q1: -2 - 3 = -5.0, red, and the budget trigger fires', [y2.mis[0][0].budTxt, y2.mis[0][0].colour, y2.events[0].length], ['-5.0', 'red', 1]);
  const y3 = RC.play(sc, p, [0, 0, 0, 0], { sensors: { prem: [], ms: [2] }, triggers: [{ u: 2, cond: 'bud', a: 'fix' }] });
  ok('a divested business shows as gone from Quarter 3 and never fires later', y3.mis[2][2] === null && y3.mis[3][2] === null);
  eq('module price 18.0 sits on the band edge and is in band', RC.play(sc, p, [4], {}).mis[0][3].pin, true);
})();

// ---------------------------------------------------------------- Early Warning (solo)
eq('test codes', [1, 2, 3].map(EW.testCode), ['EW-N2JZYA', 'EW-RCBKWN', 'EW-R3G4SH']);
eq('32 storylines, 8 units', [Object.keys(EW.ST).length, EW.UNITS.length], [32, 8]);
eq('rounding: half away from zero, -0 as 0', [EW.rhalf(2.25, 1), EW.rhalf(-2.25, 1), EW.rhalf(-0.04, 1), EW.rhalf(0.5, 0), EW.rhalf(-0.5, 0)], [2.3, -2.3, 0, 1, -1]);
(function () {
  let viol = 0, scares = true, cover = true, N = 0;
  const hab = { first_any: 0, first_flag: 0, two_flags: 0, perfect: 0 };
  for (let i = 1; i <= 300; i++) {
    const code = EW.testCode(i), seen = new Set();
    for (let n = 1; n <= 8; n++) {
      const d = EW.deal(code, n);
      if (d.slots.filter(s => ['SB', 'SL'].includes(EW.ST[s].ty)).length !== 1) scares = false;
      d.slots.forEach(s => seen.add(s));
      d.slots.forEach((sid, w) => {
        const wt = EW.watch(code, n, w, sid), b = wt.b, ty = wt.ty, rows = wt.rows;
        rows.forEach(r => {
          const flag = r.pout || r.mout, red = r.colour === 'red';
          if (r.t < b && (flag || red)) viol++;
          if (!['SB', 'SL'].includes(ty) && r.t >= b && !flag) viol++;
          if (ty === 'SL' && ((flag && r.t !== b) || (r.t === b && !r.pout))) viol++;
          if (ty === 'SB' && flag) viol++;
          if (r.Btxt === '-0.0' || r.Btxt === '+0.0') viol++;
        });
        const key = EW.ST[sid].key, at = f => { const r = rows.find(f); return r ? r.t : null; };
        const a1 = at(r => r.pout || r.mout || r.colour === 'red'), a2 = at(r => r.pout || r.mout);
        let a3 = null; for (let j = 1; j < 12; j++) if ((rows[j].pout || rows[j].mout) && (rows[j - 1].pout || rows[j - 1].mout)) { a3 = rows[j].t; break; }
        hab.first_any += EW.score(wt, a1, key).points; hab.first_flag += EW.score(wt, a2, key).points;
        hab.two_flags += EW.score(wt, a3, key).points; hab.perfect += EW.score(wt, wt.s, key).points;
      });
      N++;
    }
    if (seen.size !== 32) cover = false;
  }
  eq('solo guarantees hold over 300 codes x 8 shifts x 5 watches x 12 months (no flag or red from noise)', viol, 0);
  ok('every shift has exactly one scare', scares);
  ok('every 8 consecutive shifts show all 32 storylines', cover);
  const avg = k => Math.round(hab[k] / N * 10) / 10, want = { first_any: 394.1, first_flag: 444.1, two_flags: 446.1, perfect: 500 };
  Object.keys(want).forEach(k => ok('habit average ' + k + ' is ' + avg(k) + ', within 0.1 of ' + want[k], Math.abs(avg(k) - want[k]) <= 0.1));
})();
(function () {
  const rec = { caught: 3, late: 1, missed: 2, wolf: 4, steady: 5, early: 1, right: 2 }, c = EW.carryCode('EW-N2JZYA', 9, rec), d = EW.readCarry(c);
  eq('carry code round trip', [d.ok, d.code, d.next, d.rec], [true, 'EW-N2JZYA', 9, rec]);
  const s = c.replace(/[^A-Z0-9]/g, '').slice(4);
  let acc = 0; for (let p = 0; p < 24; p++) for (const ch of EW.ALPHA) if (ch !== s[p] && EW.readCarry('EWC1' + s.slice(0, p) + ch + s.slice(p + 1)).ok) acc++;
  eq('no single-symbol change to a carry code is accepted', acc, 0);
  const sc2 = EW.score({ st: EW.ST['0.1'], s: 5 }, 10, 'freeze');
  eq('an alarm five months late is Too late and keeps its response points', [sc2.outcome, sc2.points], ['Too late', 40]);
  eq('an alarm before the start month is Cried wolf (early)', EW.score({ st: EW.ST['0.1'], s: 5 }, 4, 'freeze'), { outcome: 'Cried wolf', points: 0, timing: 0, resp: 0, early: true });
})();

// ---------------------------------------------------------------- the private facilitator file
const packPath = process.argv[2];
if (packPath) {
  const P = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  eq('facilitator file format and schema', [P.format, P.schemaVersion], ['review-cycle-facilitator-pack', 1]);
  const d1 = RC.decodeScenario(P.scenario.string), S = d1.sc;
  ok('class scenario decodes', d1.ok);
  eq('class scenario check', RC.scenarioCheck(P.scenario.string.slice(3)), P.scenario.check);
  eq('class scenario box checks', RC.boxes(P.scenario.string.slice(3)).map(RC.boxCheck), P.scenario.boxChecks);
  eq('class scenario value table', S.V, P.valueTable.V);
  eq('class scenario misfit sizes', S.s, P.valueTable.misfit);
  eq('class scenario new-head letters', RC.U.map((u, i) => S.NH[i].every(x => x === 7) ? 'n/a' : S.NH[i].map(x => RC.LETTERS[x]).join('')), RC.U.map(u => P.newHead[u]));
  eq('momentum and best plan', [S.V.reduce((t, r) => t + r[1], 0), RC.bestPlan(S)], [P.valueTable.momentum, P.valueTable.best]);
  eq('class scenario re-encodes to itself', RC.encodeScenario(S, 1), P.scenario.string);
  const tags = {};
  ['A', 'B'].forEach(g => {
    const W = P.worked[g], X = W.expect, rv = RC.review(countsOf(W.counts), W.N, contestsOf(W.contests), S);
    eq('Game ' + g + ' review', [rv.analytic, rv.approved, rv.politics, rv.envelope, rv.A.map(l => RC.LABELS[l]), rv.cons, rv.L.map(l => RC.LABELS[l])],
      [X.analytic, X.approved, X.politics, X.envelope, X.A, X.cons, X.L]);
    eq('Game ' + g + ' contests', Object.keys(X.contest).map(u => rv.contest[RC.U.indexOf(u)].split(':')[0]), Object.values(X.contest));
    const su = RC.setupCode(rv.L, W.letters); tags[g] = su.t;
    eq('Game ' + g + ' setup code', [su.code, su.c, su.t], [X.setup, X.c, X.t]);
    eq('Game ' + g + ' release codes', [1, 2, 3, 4].map(q => RC.releaseCode(q, W.k[q - 1], su.t)), X.release);
    eq('Game ' + g + ' setup decodes to the plan', (d => [d.L, d.letters])(RC.decodeSetup(X.setup)), [rv.L, W.letters]);
    eq('Game ' + g + ': every single-symbol change to the setup code is refused', singleTypos(X.setup).filter(s => RC.decodeSetup(s).ok).length, 0);
    const plan = { L: rv.L, letters: W.letters }, nc = RC.play(S, plan, W.k);
    eq('Game ' + g + ' no-control total', nc.total, X.noControl);
    eq('Game ' + g + ' no-control by business', nc.losses.map(l => [l.con, l.mis, l.st, l.pr, l.cr, l.cu]), X.byBusiness);
    eq('Game ' + g + ' no-control readings (every MIS cell)', nc.mis.map(m => m.map(misRow)), X.mis);
    const br = RC.bridge(S, rv, plan, W.k);
    eq('Game ' + g + ' Bridge', [br.momentum, br.analytic, br.politics, br.approved, br.execution, br.split, br.noControl, br.best],
      [P.valueTable.momentum, X.analytic, X.politics, X.approved, X.execution, X.split, X.noControl, P.valueTable.best]);
    for (let u = 0; u < 6; u++) {
      const dv = RC.divisionView(S, plan, W.k, u);
      eq('Game ' + g + ' Division view ' + RC.U[u], [dv.rows.map(misRow), dv.loss.con], [X.mis.map(m => m[u]), X.byBusiness[u][0]]);
      const said = [1, 2, 3, 4].map(q => !(u === 2 && q === 1)), active = dv.rows.filter(x => x).length;
      eq('Game ' + g + ' ' + RC.U[u] + ' quarters said On plan while Off track', dv.rows.filter((x, q) => x && x.off && said[q] && q < active).length, P.agenda.onWhileOff[g][u]);
      const pts = RC.agendaPoints(P.agenda.cards[u].rule, rv.L, W.letters, said, nc.total, P.agenda.group);
      eq('Game ' + g + ' agenda points ' + RC.U[u], pts.total, P.agenda.worked[g][u]);
    }
    W.cells.forEach(cell => {
      const r = RC.results(S, plan, W.k, cell.control), E = cell.expect;
      eq('Game ' + g + ' ' + cell.name + ' total', r.mine, E.total);
      eq('Game ' + g + ' ' + cell.name + ' by business', r.run.losses.map(l => l.con), E.con);
      if (E.control != null) eq('Game ' + g + ' ' + cell.name + ' your control', r.control, E.control);
      if (E.panel) eq('Game ' + g + ' ' + cell.name + ' loss sources', r.panel.map(p => p.status), E.panel);
      if (E.heads != null) eq('Game ' + g + ' ' + cell.name + ' heads', [r.heads, r.headCost], [E.heads, E.headCost]);
      (E.readings || []).forEach((x, j) => {
        const m = r.run.mis[x.q - 1][P.valueTable.order.indexOf(x.u)], tag = cell.name + ' reading ' + (j + 1);
        if (x.bud != null) eq(tag + ' budget', m.budTxt, x.bud);
        if (x.stir != null) eq(tag + ' desk', m.stir, x.stir);
        if (x.colour != null) eq(tag + ' colour', m.colour, x.colour);
      });
    });
  });
  const rA = P.worked.A.expect.release[0];
  eq('a Game A release code is refused by a phone holding the Game B setup code', RC.decodeRelease(rA, tags.B, 1).err, 'This code is for another session.');
  P.holdChecks.forEach((h, i) => {
    const r = RC.play(S, { L: [1, 1, 1, 1, 1, 1], letters: h.letters }, P.twists[0].k);
    eq('Hold for all six, check ' + (i + 1), r.total, h.total);
    if (h.con) eq('Hold for all six, by business', r.losses.map(l => l.con), h.con);
  });
  ok('twist variants are four whole numbers each, quarter 1 unbroken', P.twists.length >= 1 && P.twists.every(t => Array.isArray(t.k) && t.k.length === 4 && t.k[0] === 0 && t.k.every(n => Number.isInteger(n) && n >= 0)));
  // The solo's worked attempts (S14 14.12)
  const Q = P.solo, H = EW.fnv(Q.code), r = EW.mulberry(H);
  eq('solo hash, rotations, generator and order', [H, H % 8, [0, 1, 2, 3, 4, 5, 6, 7].map(p => (H >>> (2 * p)) % 3), [r(), r(), r()].map(x => x.toFixed(6)), EW.deal(Q.code, 1).perm, EW.fnv(Q.code + '|1|0'), EW.fnv(Q.code + '|1|0|b')],
    [Q.H, Q.Hmod8, Q.rot, Q.firstR, Q.perm, Q.fnv10, Q.fnv10b]);
  const rec = EW.emptyRecord();
  Q.shifts.forEach(sh => {
    const d = EW.deal(Q.code, sh.n); let tot = 0;
    eq('solo shift ' + sh.n + ' master row and storylines', [d.row, d.slots], [sh.row, sh.watches.map(w => w.sid)]);
    sh.watches.forEach((w, i) => {
      const wt = EW.watch(Q.code, sh.n, i, w.sid), sc3 = EW.score(wt, w.alarm, w.resp); EW.addToRecord(rec, sc3); tot += sc3.points;
      const tag = 'solo shift ' + sh.n + ' watch ' + (i + 1) + ' (' + w.sid + ')';
      eq(tag + ' break and start month', [wt.b, wt.s], [w.b, w.s]);
      eq(tag + ' budget', wt.rows.map(x => x.Btxt).join(' '), w.B);
      eq(tag + ' premise', wt.rows.map(x => x.Ptxt).join(' '), w.P);
      eq(tag + ' milestone', wt.rows.map(x => x.Mtxt).join(' '), w.M);
      const news = {}; wt.rows.forEach(x => { if (x.news) news[x.t] = x.news.genuine ? 'GENUINE' : x.news.text; });
      eq(tag + ' news', news, w.news);
      const pf = wt.rows.filter(x => x.pout).map(x => x.t), mf = wt.rows.filter(x => x.mout).map(x => x.t);
      eq(tag + ' premise flags', pf.length ? pf[0] + '-' + pf[pf.length - 1] : undefined, w.pflag);
      eq(tag + ' milestone flags', mf.length ? wt.rows[mf[0] - 1].mside.charAt(0) + mf[0] + '-' + mf[mf.length - 1] : undefined, w.mflag);
      eq(tag + ' outcome and points', [sc3.outcome, sc3.points], [w.outcome, w.points]);
    });
    eq('solo shift ' + sh.n + ' total', tot, sh.total);
  });
  eq('solo record after two shifts', rec, Q.record);
  eq('solo carry code', EW.carryCode(Q.code, Q.next, rec), Q.carry);
}

console.log(`\n${pass} passed, ${fail} failed${packPath ? ' (with the facilitator file)' : ' (public checks only; pass the facilitator file for the class scenario)'}`);
process.exit(fail ? 1 : 0);
