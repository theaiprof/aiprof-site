// Engine checks for SIM-013 Tint War. Run: node tests/engine_test.js [path/to/tint-war-facilitator-pack.json]
// Without the private facilitator file, the checks use only public rules: peace, board lines, codes, settings,
// the shape of the Sale table and the Eight Quarters solo (whose true lines are public by design).
// The games below use invented moves and a retention from the public card values; no hidden value is in this file.
// With the facilitator file, the worked games in the Key Booklet are replayed from the file's own moves
// and every figure is checked against it (values, peace pair, pool change, Sale table, R1 against R2, the U).
const path = require('path'), fs = require('fs');
global.window = globalThis;
require(path.join(__dirname, '..', 'tw-engine.js'));
require(path.join(__dirname, '..', 'eq-engine.js'));
const TW = globalThis.TW, EQ = globalThis.EQ;
let pass = 0, fail = 0;
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) pass++; else { fail++; console.log('FAIL', name, '\n  got ', g, '\n  want', w); }
}
function ok(name, cond) { eq(name, !!cond, true); }

// ---- rounding helpers match Python ----
eq('pySum matches Python sum', TW.pySum([0.1, 0.2, 0.3]), 0.6);
eq('pyRound half to even', [TW.pyRound(2.5, 0), TW.pyRound(3.5, 0), TW.pyRound(0.125, 2)], [2, 4, 0.12]);
eq('rhu halves up', [TW.rhu(2.5), TW.rhu(-2.5)], [3, -2]);

// ---- settings ----
eq('full plan', TW.plan('full'), { ex: [1, 2, 3, 4], board: true });
eq('short plan has no Board Room', TW.plan('short').board, false);
eq('movers alternate, Vaikhari first', [1, 2, 3, 4, 5, 6].map(q => TW.MOVER[q]).join(''), 'CLCLCL');
eq('market letters skip I and O', TW.LETTERS, 'ABCDEFGHJKLMNPQR');

// ---- peace: until the Sale, a game of Holds is exactly the peace path ----
function holdGame(kL, sL, kC, sC, setting) {
  const P = TW.plan(setting || 'full');
  return { letter: 'A', setting: setting || 'full', pg: false, grounds: { L: { k: kL, sc: sL }, C: { k: kC, sc: sC } },
    ex: P.ex.map(q => ({ mover: TW.MOVER[q], mc: 'HD', ms: null, pred: 'HD', rc: 'HD', rs: null })),
    sale: { winner: 'X', price: null, census: null }, corp: null };
}
let r = TW.replay(holdGame(3, 'B', 3, 'B', 'noboard'));
eq('no-board hold game ends', r.need && r.need.kind, 'end');
eq('hold game: Quarters 1 to 3 equal peace', r.state.log.slice(0, 3).map(l => l.profit), r.peace.q.slice(0, 3));
eq('hold game: no shortfall, no renewal', [r.board.short, r.board.renewL, r.board.renewC], [0, false, false]);
ok('Lohvarta buying Orunil moves both firms below peace', r.end.change.L < 0 && r.end.change.C < 0);
const pv = k => TW.peaceOf({ grounds: { L: { k: k, sc: 'B' }, C: { k: 1, sc: 'B' } } }).value.L;
ok('peace values are finite', [0, 3, 6].every(k => isFinite(pv(k))));
ok('stuck in the middle: leader at notch 3 earns less than at both ends', pv(3) < pv(0) && pv(3) < pv(6));

// ---- an invented war, with a public card value as the census ----
const G = { letter: 'D', setting: 'full', pg: false, grounds: { L: { k: 1, sc: 'B' }, C: { k: 5, sc: 'B' } },
  ex: [{ mover: 'C', mc: 'FL', ms: 'T', pred: 'RT', rc: 'RT', rs: 'T' }, { mover: 'L', mc: 'SG', ms: null, pred: 'HD', rc: 'HD', rs: null },
       { mover: 'C', mc: 'FPC', ms: 'P', pred: 'HD', rc: 'HD', rs: null }, { mover: 'L', mc: 'HD', ms: null, pred: 'HD', rc: 'HD', rs: null }],
  sale: { winner: 'C', price: 500, census: 70 }, corp: { L: { code: 'G2' }, C: { code: 'G4' } } };
r = TW.replay(G);
eq('invented war reaches the end', r.need && r.need.kind, 'end');
ok('invented war: values finite', r.end && isFinite(r.end.value.L) && isFinite(r.end.value.C));
ok('board check after Quarter 3', r.board && r.board.quarters === 3 && typeof r.board.renewL === 'boolean');
eq('board lines are the public ones', [TW.LINE_L, TW.LINE_C], [200, 250]);
const sale = r.sale;
ok('Sale table: three public card rows per firm', sale && ['L', 'C'].every(f => [55, 70, 85].every(c => isFinite(sale.buy[f][c]))));
ok('Sale table rises with retention', ['L', 'C'].every(f => sale.buy[f][55] < sale.buy[f][70] && sale.buy[f][70] < sale.buy[f][85]));
ok('reserve is above standalone', sale.R > sale.S);
ok('values are rounded to one decimal', [r.end.value.L, r.end.value.C].every(v => Math.round(v * 10) === v * 10));
const code = TW.encode(G), back = TW.decode(code);
eq('market code round trip', back.ok && TW.encode(back.g), code);
eq('code replays to the same values', TW.replay(back.g).end.value, r.end.value);
const typo = code.slice(0, 5) + (code.charAt(5) === 'A' ? 'B' : 'A') + code.slice(6);
eq('a mistyped code is refused', TW.decode(typo).ok, false);

// ---- a renewal is applied by the phone, not by the team ----
const W = JSON.parse(JSON.stringify(G));
W.ex = [{ mover: 'C', mc: 'FPC', ms: 'E', pred: 'HD', rc: 'RT', rs: null }, { mover: 'L', mc: 'FPC', ms: 'E', pred: 'RT', rc: 'RT', rs: null },
        { mover: 'C', mc: 'FPC', ms: 'D', pred: 'RT', rc: 'RT', rs: null }, { mover: 'L', mc: 'HD', ms: null, pred: 'HD', rc: 'HD', rs: null }];
const wr = TW.replay(W);
ok('board result consistent with the public lines', wr.board.renewL === (wr.board.short > 200) && wr.board.renewC === (wr.board.lossC > 250));
eq('renewal limits the Board Room menu', TW.allowedCorp('C', true).indexOf('G7'), -1);

// ---- Eight Quarters: the worked attempts (true lines are public in eightquarters.html) ----
const vcode = 'EQ-3ANJ6T', rec = EQ.emptyRecord(vcode, '2026-12-01');
const D = { 1: [[5.5, 5.0, 4.8, 4.6, 4.5, 4.5, 4.5, 4.5], [11.0, 10.5, 10.2, 10.0, 10.0, 10.0, 10.0, 10.0], [1.0, 2.0, 3.0, 4.0, 5.0, 5.5, 6.0, 6.0], [8.0, 9.0, 10.0, 11.0, 12.0, 12.0, 12.0, 12.0]],
  2: [[14.5, 13.5, 13.5, 14.0, 14.5, 15.0, 15.5, 15.5], [18.0, 18.0, 20.0, 22.0, 23.0, 24.0, 24.5, 25.0], [-2.0, -1.0, 0.0, 1.0, 1.5, 2.0, 2.0, 2.0], [27.0, 28.0, 30.0, 32.0, 34.0, 35.0, 35.0, 35.0]] };
const WHY = { 1: [false, false, false, true], 2: [true, true, true, false] };
const want = { 1: { totals: [0, 5, 1, 3], total: 9, hope: 3, added: [] }, 2: { totals: [10, 9, 9, 7], total: 35, hope: -1.3, added: ['F3-B', 'F5-A', 'GER-JV', 'F8-A'] } };
for (const n of [1, 2]) {
  rec.open = EQ.newOpen(rec); const its = EQ.sheet(vcode, n);
  its.forEach((it, s) => rec.open.items.push(EQ.itemRecord(it, D[n][s], WHY[n][s] ? it.whyRight : (it.whyRight + 1) % 3)));
  eq('sheet ' + n + ' item scores', rec.open.items.map(i => i.total), want[n].totals);
  const f = EQ.finishSheet(rec);
  eq('sheet ' + n + ' total, hope, new shapes', [f.sheet.total, f.sheet.hope, f.added], [want[n].total, want[n].hope, want[n].added]);
}
eq('sheet order with repeats from sheet 7', EQ.sheet(vcode, 7).map(i => i.key + (i.repeat ? '*' : '')).join(' '), 'F2-A F4-A* KEN-LIC F7-A*');
const truthItem = EQ.sheet(vcode, 1)[0];
eq('drawing the true line scores 10', EQ.itemRecord(truthItem, truthItem.truth, truthItem.whyRight).total, 10);
eq('backup round trip', JSON.stringify(EQ.readBackup(EQ.backupLine(rec)).rec), JSON.stringify(rec));
const tampered = JSON.parse(JSON.stringify(rec)); tampered.sheets[1].items[0].drawn = [0, 0, 0, 0, 0, 0, 0, 0];
eq('a tampered sheet loses its shape', Object.keys(EQ.validate(tampered).rec.shapes), ['F5-A', 'GER-JV', 'F8-A']);
eq('a damaged block is refused', EQ.readBackup('EQR1:abc.1').ok, false);
eq('Shape book holds 30 shapes', EQ.SHAPES.length, 30);

// ---- keyed checks against the private facilitator file ----
const packPath = process.argv[2];
if (packPath) {
  const P = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  eq('facilitator file format', P.format, 'tint-war-facilitator-pack');
  const census = P.sale.trueRetention;
  function fromPack(w, price, winner) {
    return { letter: 'A', setting: 'full', pg: false, grounds: { L: { k: w.grounds.L[0], sc: w.grounds.L[1] }, C: { k: w.grounds.C[0], sc: w.grounds.C[1] } },
      ex: w.quarters.slice(0, 4).map(q => ({ mover: q.mover, mc: q.m, ms: q.mseg, pred: q.pred, rc: q.r, rs: q.rseg })),
      sale: { winner: winner, price: price, census: census },
      corp: { L: { code: w.corp.L[0], opt: w.corp.L[1] && { c: w.corp.L[1][0], mode: w.corp.L[1][1], rng: w.corp.L[1][2] } },
              C: { code: w.corp.C[0], opt: w.corp.C[1] && { c: w.corp.C[1][0], mode: w.corp.C[1][1], rng: w.corp.C[1][2] } } },
      flow: w.intl && Object.keys(w.intl).length ? w.intl : undefined };
  }
  const priceOf = t => +t.match(/(?:reserve, |paid )(\d+)/)[1];
  for (const [k, winner] of [['A', 'C'], ['B', 'L']]) {
    const w = P.worked[k], rr = TW.replay(fromPack(w, priceOf(w.saleResult), winner));
    eq('worked ' + k + ' values', rr.end.value, w.value);
    eq('worked ' + k + ' peace and pool change', [rr.end.peace, rr.end.poolChange], [w.peace, w.poolChange]);
    eq('worked ' + k + ' Sale table', { S: rr.sale.S, R: rr.sale.R, buy: rr.sale.buy, D: rr.sale.D, O: rr.sale.O }, w.sale);
    eq('worked ' + k + ' quarterly profits', rr.state.log.slice(0, 4).map(l => l.profit.L), w.quarters.slice(0, 4).map(q => q.profit.L));
  }
  const A2 = fromPack(P.worked.A, priceOf(P.worked.A.saleResult), 'C'); A2.corp.L = { code: 'R2', opt: { k: 6, sc: 'B' } };
  const r2 = TW.replay(A2);
  eq('R2 alternative value', r2.end.value, P.worked.R2alt.value);
  eq('R2 alternative path', r2.state.log.slice(3).map(l => l.profit.L), P.worked.R2alt.path);
  const flow = P.cage.countryDesk[P.worked.B.corp.C[1][0]].flows[P.worked.B.corp.C[1][1]][P.worked.B.corp.C[1][2]];
  eq('Country Desk flow used in worked B', flow, P.worked.B.intl.C);
  const lead = [0, 1, 2, 3, 4, 5, 6].map(kL => TW.pyRound(TW.pySum([0, 1, 2, 3].map(kC => TW.peaceOf({ grounds: { L: { k: kL, sc: 'B' }, C: { k: kC, sc: 'B' } } }).value.L)) / 4, 1));
  eq('the U, leader', lead, P.uCurve.leader);
  const row = P.peaceGrid.rows.find(x => x[0] === 3 && x[1] === 'B' && x[2] === 3 && x[3] === 'B');
  const pc = TW.peaceOf({ grounds: { L: { k: 3, sc: 'B' }, C: { k: 3, sc: 'B' } } }).value;
  eq('peace grid row 3B/3B', [pc.L, pc.C], [row[4], row[5]]);
}
console.log(`engine_test: ${pass} passed, ${fail} failed${packPath ? ' (with facilitator file)' : ' (public checks only)'}`);
process.exit(fail ? 1 : 0);
