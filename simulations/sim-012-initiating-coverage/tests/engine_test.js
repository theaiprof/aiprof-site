// Engine checks for SIM-012. Run: node tests/engine_test.js [path/to/initiating-coverage-facilitator-pack.json]
// Chequebook checks use an invented price card whose structure differs from the classroom card on purpose,
// so this public file reveals nothing about the real card. With the private facilitator file, the real card
// is checked against the survival table and the worked figures in the Key Booklet.
// Solo checks use the worked attempts in the Fingerprints design (File 1 seed 4711, File 2 seed 9020).
const path = require('path'), fs = require('fs');
global.window = globalThis;
require(path.join(__dirname, '..', 'cb-engine.js'));
require(path.join(__dirname, '..', 'fp-engine.js'));
const IC = globalThis.IC, FP = globalThis.FP;
let pass = 0, fail = 0;
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) pass++; else { fail++; console.log('FAIL', name, '\n  got ', g, '\n  want', w); }
}

// ---- Chequebook engine on an invented card ----
const card = { v: 1, budget: 10000, years: 3, boxes: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'],
  S: { buy: { B1: 500, B2: 700, B3: 400, B4: 0, B5: 900, B7: 100, B8: 2000 }, give: { B2: 'L1', B3: 'L1', B7: 'L2' }, lines: { L1: 3000, L2: 11000 }, cannot: ['B6'] },
  T: { buy: { B1: 2500, B2: 2500, B3: 0, B4: 2500, B5: 800, B6: 600, B7: 300, B8: 3000 }, give: {}, lines: {}, cannot: [], needs: { B8: ['B1', 'B2'] } } };
const code = IC.encode(card);
const dec = IC.decode('#cb=' + code);
eq('round trip', dec.ok && dec.data.S.lines.L1, 3000);
eq('no fragment', IC.decode('').none, true);
const bad = JSON.parse(Buffer.from(code.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString()); bad.S.buy.B1 = 501;
eq('edited price fails checksum', IC.decode('#cb=' + Buffer.from(JSON.stringify(bad)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')).err, IC.BADCODE);
const S = IC.rival(card, 'S'), T = IC.rival(card, 'T');
eq('owned boxes', [S.owned, T.owned], [['B4'], ['B3']]);
eq('shared give-up charged once', IC.cost(S, ['B2', 'B3']), { total: 4100, lines: ['L1'] });
eq('cannot', IC.tryAdd(S, [], 'B6').reason, 'B6: cannot');
eq('give-up over budget', IC.tryAdd(S, [], 'B7').reason, 'B7: needs L2, Rs 11,000 crore, more than your budget');
eq('prerequisite', IC.tryAdd(T, [], 'B8').reason, 'B8: buy B1 and B2 first');
let set = [];
['B1', 'B2', 'B8'].forEach(b => { const r = IC.tryAdd(T, set, b); if (r.ok) set = r.set; });
eq('T buys B1, B2, B8', [set.slice().sort(), IC.cost(T, set).total], [['B1', 'B2', 'B3', 'B8'], 8000]);
eq('over budget', IC.tryAdd(T, set, 'B4').reason, 'Over budget by Rs 500 crore');
eq('remove prerequisite', IC.tryRemove(T, set, 'B1').reason, 'B1: release B8 first');
eq('remove owned', IC.tryRemove(T, set, 'B3').reason, 'B3: you already have it');
eq('terms', [IC.terms(S, 'B3'), IC.terms(S, 'B4'), IC.terms(S, 'B6'), IC.terms(S, 'B7'), IC.terms(T, 'B8')],
  ['Give up L1 (Rs 3,000 crore), then Rs 400 crore.', 'You already have it: Rs 0.', 'CANNOT within 3 years.',
   'Give up L2 (Rs 11,000 crore), then Rs 100 crore. (L2 alone is more than your budget: CANNOT.)', 'Buy: Rs 3,000 crore. Needs B1 and B2 first.']);
eq('canCut', [IC.canCut(S, 'B1', 'B2'), IC.canCut(S, 'B4', 'B6'), IC.canCut(S, 'B5', 'B7'), IC.canCut(T, 'B8', 'B4')], [true, false, false, false]);
const strands = [['B1', 'B2'], ['B2', 'B3'], ['B4', 'B5'], ['B5', 'B6'], ['B6', 'B7'], ['B8', 'B1']];
eq('bestCut', [IC.bestCut(S, strands).n, IC.bestCut(T, strands).n], [4, 5]);
eq('sum check', IC.checksum({ a: 9973, b: [1, 2], c: 'x' }), 3);

// ---- Room arithmetic ----
eq('ring even', IC.ring(8).audits[1], 3);
eq('ring odd', [IC.ring(7).step, IC.ring(7).audits[7]], [3, 3]);
eq('regroup for 3 and 5', [IC.ring(3), IC.ring(5)], [null, null]);
for (let n = 4; n <= 24; n++) if (n !== 5 && !IC.ring(n)) { fail++; console.log('FAIL no ring for', n); }
const du = IC.duel(9, 1234);
eq('duel covers every desk once as attacker', du.map(x => x.att).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
eq('pair rivals differ', du.filter(x => x.att <= 6).every(x => du.find(y => y.att === x.def).rival !== x.rival), true);
eq('duel repeatable', JSON.stringify(IC.duel(9, 1234)) === JSON.stringify(du), true);
const dr = IC.draw(20, 8, 77);
eq('draw 8 distinct', [dr.length, new Set(dr).size, dr.every(x => x >= 1 && x <= 20)], [8, 8, true]);

// ---- Private facilitator file (optional) ----
const packPath = process.argv[2];
if (packPath) {
  const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  const cbd = pack.chequebook, SS = IC.rival(cbd, 'S'), TT = IC.rival(cbd, 'T');
  eq('pack: chequebook round trip', IC.decode('#cb=' + IC.encode(cbd)).ok, true);
  const keyed = pack.strandKey.map(s => [s.a, s.b]);
  pack.survival.forEach((row, i) => {
    const [a, b] = keyed[i];
    eq('pack: survival ' + row.k, [!IC.canCut(SS, a, b), !IC.canCut(TT, a, b)], [row.S, row.T]);
    if (!row.S && row.sCost) {
      let best = Infinity; const bx = SS.boxes;
      for (let m = 0; m < 256; m++) { let s = bx.filter((_, j) => m & (1 << j)); s = Array.from(new Set(SS.owned.concat(s))); if (s.includes(a) && s.includes(b) && IC.legal(SS, s)) best = Math.min(best, IC.cost(SS, s).total); }
      eq('pack: cheapest Saptarishi cut ' + row.k, IC.rs(best), row.sCost);
    }
  });
  const ck = pack.checks || {};
  if (ck.mostCut) eq('pack: most cut', [IC.bestCut(SS, keyed).n, IC.bestCut(TT, keyed).n], [ck.mostCut.S, ck.mostCut.T]);
  if (ck.phone) {
    const rv = IC.rival(cbd, ck.phone.rival); let st = [];
    ck.phone.set.forEach(b => { st = IC.tryAdd(rv, st, b).set || st; });
    eq('pack: phone test total', [IC.cost(rv, st).total, IC.cost(rv, st).lines], [ck.phone.total, ck.phone.lines]);
  }
  (ck.refuse || []).forEach(([R, pre, b, text]) => {
    const rv = IC.rival(cbd, R); let st = [];
    pre.forEach(x => { st = IC.tryAdd(rv, st, x).set || st; });
    eq('pack: refusal ' + R + ' ' + b, IC.tryAdd(rv, st, b).reason, text);
  });
}

// ---- Fingerprints: worked attempts ----
const F1 = { d1: [['PHA', 'R8', 'Rivalry'], ['STL', 'R6', 'Supplier power'], ['SUG', 'R1', 'Supplier power'], ['GAR', 'R7', 'Buyer power'], ['PNT', 'R2', 'Entry barriers']],
  d2: [['E1', 'gm', 'Entry barriers', 'P'], ['E2', 'us', 'Buyer power', 'E']], d3: ['Marketing and sales', 0, 'Capability', 'yes'], d4: ['C3', 'Related and supporting industries'] };
const F2 = { d1: [['EPC', 'R4', 'Buyer power'], ['SUG', 'R1', 'Supplier power'], ['CIG', 'R8', 'Rivalry'], ['PNT', 'R2', 'Entry barriers'], ['AUT', 'R7', 'Buyer power']],
  d2: [['E3', 'disc', 'Rivalry', 'Industry event'], ['E4', 'promo', 'Rivalry', 'L']], d3: ['Support', 0, 'Capability', 'yes'], d4: ['C3', 'Related and supporting industries'] };
const toAns = A => ({ d1: A.d1.map((x, i) => ({ col: 'ABCDE'[i], named: x[0], row: x[1], force: x[2] })), d2: A.d2.map(x => ({ event: x[0], row: x[1], force: x[2], pestel: x[3] })),
  d3: { row: A.d3[0], fact: A.d3[1], source: A.d3[2], lasts: A.d3[3] === 'yes' }, d4: { row: A.d4[0], corner: A.d4[1] } });
const f1 = FP.build(4711, 'L1', ['E1', 'E2'], 'G2', 'D3'), f2 = FP.build(9020, 'L4', ['E3', 'E4'], 'G6', 'D1');
const s1 = FP.scoreFile(f1, toAns(F1)), s2 = FP.scoreFile(f2, toAns(F2));
eq('File 1 = 29', [s1.total, s1.d1, s1.d2, s1.d3, s1.d4], [29, 16, 8, 4, 1]);
eq('File 2 = 45', [s2.total, s2.d1, s2.d2, s2.d3, s2.d4], [45, 24, 9, 7, 5]);
eq('File 2 gap scaled', /955/.test(JSON.stringify(f2)) && /910/.test(JSON.stringify(f2)), true);
const rec = FP.emptyRecord('FP-7KM4QX', '');
[[4711, 'L1', ['E1', 'E2'], 'G2', 'D3', F1], [9020, 'L4', ['E3', 'E4'], 'G6', 'D1', F2]].forEach(([seed, l, ev, g, c, A], i) => {
  const a = FP.deal(rec, '', { seed, lineupId: l, eventIds: ev, pairId: g, caseId: c }); a.answers = toAns(A); a.status = 'signed'; rec.attempts.push(a); FP.recompute(rec);
  if (i === 0) eq('after File 1', [rec.trackRecord, rec.best, rec.accuracy], [29, 29, { d1: 64, d2: 80, d3: 40, d4: 20 }]);
});
eq('after File 2', [rec.trackRecord, rec.best, rec.accuracy], [37, 45, { d1: 80, d2: 85, d3: 55, d4: 60 }]);
eq('build repeatable', JSON.stringify(FP.build(4711, 'L1', ['E1', 'E2'], 'G2', 'D3')) === JSON.stringify(f1), true);
const keyAns = f => ({ d1: f.colOrder.map((p, i) => { const row = FP.creditedTells(f, p)[0]; return { col: 'ABCDE'[i], named: p, row, force: FP.PROFILES[p].tells[row][1] }; }),
  d2: f.eventIds.map(e => { const E = FP.EVENTS[e]; return { event: e, row: E.keyRow, force: E.keyForce, pestel: E.pestel[0] }; }),
  d3: { row: FP.PAIRS[f.pairId].keyRow, fact: 0, source: FP.PAIRS[f.pairId].source, lasts: !!FP.PAIRS[f.pairId].lasts },
  d4: { row: FP.CASES[f.caseId].keyRow, corner: FP.CASES[f.caseId].corner } });
let full = 0;
for (let seed = 1; seed <= 300; seed++) {
  const L = FP.POOLS.lineups[seed % 6], E = [FP.POOLS.events[seed % 6], FP.POOLS.events[(seed + 1) % 6]], G = FP.POOLS.pairs[seed % 6], C = FP.POOLS.cases[seed % 6];
  const f = FP.build(seed, L, E, G, C); if (FP.scoreFile(f, keyAns(f)).total === 50) full++;
}
eq('keyed answers score 50 on 300 files', full, 300);
eq('reshuffled cycle differs', JSON.stringify(FP.cycleOrder('FP-7KM4QX', 'lineups', 2)) !== JSON.stringify(FP.cycleOrder('FP-7KM4QX', 'lineups', 3)), true);
eq('file seed', FP.fileSeed('FP-7KM4QX', 7, 2), FP.fnv1a('FP-7KM4QX:7:2'));
const line = FP.backupLine(rec), back = FP.readBackup(line, 1);
eq('backup round trip', back.ok && back.rec.attempts.length, 2);
const dmg = line.replace(/\.(\d+)$/, (m, n) => '.' + ((+n + 1) % 9973));
eq('damaged backup refused', FP.readBackup(dmg, 1).ok, false);
eq('python rounding', [FP.pyRound(2.5), FP.pyRound(3.5), FP.pyRound(-0.5)], [2, 4, 0]);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
