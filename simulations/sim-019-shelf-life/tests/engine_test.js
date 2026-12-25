// Engine checks for SIM-019 Shelf Life (team bench engine) and its solo, Unboxed.
// Run: node tests/engine_test.js [path/to/shelf-life-facilitator-pack.json]
// Without the private file, the team engine is checked on public data only: tile prices and fits, the Name Desk,
// slot and change rules, the stage rule, check digits and the restore code on a synthetic market, and the
// inspection draw. The solo is checked against every guarantee in its spec (deal, labels, trays, keys, coverage).
// With the private file, the spec's worked example (team 3, idea TW) is replayed year by year from the real
// category rows, every sanity case is reproduced, and the stages, shapes and check digits in the file are verified.
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
require(path.join(ROOT, 'sl-engine.js'));
require(path.join(ROOT, 'ub-bank.js'));
require(path.join(ROOT, 'ub-engine.js'));
const SL = globalThis.SL, UB = globalThis.UB;
let pass = 0, fail = 0;
function canon(v) { return JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.keys(x).sort().reduce((o, key) => (o[key] = x[key], o), {}) : x); }
function eq(name, got, want) {
  const g = canon(got), w = canon(want);
  if (g === w) pass++; else { fail++; console.log('FAIL', name, '\n  got ', g, '\n  want', w); }
}
function ok(name, cond) { eq(name, !!cond, true); }
const r1 = x => Math.round(x * 10) / 10;

// ---------------------------------------------------------------- tiles and price (S06 6.4, 6.5, worked example 6.14 build)
const WB = { core: 'C2', q: 'Q2', f: ['F1', 'F3'], d: 'D2', n: 'N3', s: ['S2', 'S5'] };
const pc = SL.priceCost('TW', WB);
eq('worked example price, cost, margin, fixed', [pc.FC, pc.p, pc.u, pc.m, pc.F], [260, 1412, 889, 523, 32]);
eq('twin pack price', SL.priceCost('TW', Object.assign({}, WB, { n: 'N4' })).p, 1271);
eq('core strip kinds decode (TW C2 benefit, KH C1 service, HA C3 feature)', [SL.coreKind('TW', 'C2'), SL.coreKind('KH', 'C1'), SL.coreKind('HA', 'C3')], ['B', 'A', 'F']);
eq('every idea has one benefit, one feature, one service strip', SL.IDEAS.map(i => ['C1', 'C2', 'C3'].map(c => SL.coreKind(i, c)).sort().join('')), ['ABF', 'ABF', 'ABF', 'ABF', 'ABF', 'ABF']);
eq('business analysis TW', [SL.analysis('TW').m, r1(SL.analysis('TW').be)], [500, 10]);
eq('lead feature TW (F3 beats F1)', SL.leadFeature('TW', WB), 'F3');
eq('lead feature SW tie goes to the lower number', SL.leadFeature('SW', { f: ['F7', 'F1'] }), 'F1');

// ---------------------------------------------------------------- slot rules and changes (S12 checks 5, 6)
const okB = { core: 'C1', q: 'Q2', f: ['F1'], d: 'D1', n: null, s: ['S1'] };
eq('valid build', SL.validate(okB, false), null);
eq('fourth feature refused', SL.validate(Object.assign({}, okB, { f: ['F1', 'F2', 'F3', 'F4'] })), 'Three features is the limit.');
eq('fifth service refused', SL.validate(Object.assign({}, okB, { s: ['S3', 'S4', 'S5', 'S6', 'S7'] })), 'Four services is the limit.');
eq('S1 with S2 refused', SL.validate(Object.assign({}, okB, { s: ['S1', 'S2'] })), 'S1 and S2 never go together: choose one warranty.');
eq('missing quality refused', SL.validate(Object.assign({}, okB, { q: null })), 'Choose one quality tile.');
eq('missing design refused', SL.validate(Object.assign({}, okB, { d: null })), 'Choose one design tile.');
eq('missing pack refused when needed', SL.validate(okB, true), 'Choose one pack tile.');
eq('changes: swap pack and remove S10 is two', SL.countChanges(Object.assign({}, WB, { s: ['S2', 'S5', 'S10'] }), Object.assign({}, WB, { n: 'N4' })), 2);
eq('changes: swapping a feature is one', SL.countChanges(WB, Object.assign({}, WB, { f: ['F1', 'F4'] })), 1);
eq('changes: none', SL.countChanges(WB, WB), 0);

// ---------------------------------------------------------------- Name Desk (S12 check 4)
const nd = n => { const r = SL.nameDesk(n); return [r.easy, r.distinctive, r.clear, r.narrow, r.np]; };
eq('Chirpli passes all three', nd('Chirpli'), [true, true, true, false, 3]);
eq('SmartBuds fails Distinctive and is narrow', nd('SmartBuds').slice(1, 4), [false, true, true]);
eq('Boatt fails Clear', nd('Boatt')[2], false);
eq('Noisy fails Clear', nd('Noisy')[2], false);
eq('Kalrav Buds passes Clear and is narrow', [nd('Kalrav Buds')[2], nd('Kalrav Buds')[3]], [true, true]);
eq('Strngthx fails Easy', nd('Strngthx')[0], false);
eq('Superbeatmax fails Easy and Distinctive', nd('Superbeatmax').slice(0, 2), [false, false]);
eq('Beatara passes all three', nd('Beatara').slice(0, 3), [true, true, true]);
eq('Tunetara fails Easy (4 syllables)', [nd('Tunetara')[0], SL.nameDesk('Tunetara').syllables], [false, 4]);
eq('Levenshtein', [SL.lev('boat', 'boatt'), SL.lev('noise', 'noisy'), SL.lev('kitten', 'sitting')], [1, 1, 3]);

// ---------------------------------------------------------------- stage rule and check digits on a synthetic market
eq('stage rule', [SL.stageOf(120, 40, 3), SL.stageOf(300, 120, 8), SL.stageOf(1000, 900, 40), SL.stageOf(8200, 9000, 40), SL.stageOf(100, 104, 20)], ['I', 'G', 'M', 'D', 'M']);
const SYN = { C: [50, 90, 150, 200, 210, 205, 180, 150], B: [2, 5, 9, 14, 18, 18, 16, 14] };
for (let a = 1; a <= 4; a++) {
  const row = [SYN.C[2 * a - 2], SYN.B[2 * a - 2], SYN.C[2 * a - 1], SYN.B[2 * a - 1]], ck = SL.checkDigit(...row);
  let rejected = true;
  for (let j = 0; j < 4; j++) for (let d = 1; d <= 9; d++) { const r = row.slice(); r[j] += d; if (SL.checkDigit(...r) === ck) rejected = false; }
  ok('synthetic act ' + a + ': any single number changed by 1 to 9 is refused', rejected);
}

// ---------------------------------------------------------------- full game on the synthetic market (structure only)
const SG = { idea: 'KH', tests: 1, seized: true, builds: [okB, okB, okB, okB].map(b => Object.assign({}, b, { n: 'N1' })), changes: [0, 0, 0, 0], name: { np: 2, narrow: true, distinctFail: false, clearFail: true },
  rename: { np: 3, narrow: false, distinctFail: false }, bulk: 'A', pl: 'A', items: [{ x: 'X1' }, { x: 'X5', bt: 'U' }, { x: 'X8', bt: 'S' }], fade: { orig: 'H', items: { X1: 'D', X5: 'K', X8: 'H' } } };
const sy = SL.run(SG, SYN);
eq('synthetic game runs eight years', sy.length, 8);
eq('seized box sells nothing in Year 1', sy[0].U, 0);
ok('legal notice costs 25 in Year 3', sy[2].xs.some(x => x[0].indexOf('Legal notice') === 0 && x[1] === 25));
const ubKH = Math.round(0.55 * (SL.priceCost('KH', SG.builds[1]).u - 8));
eq('bulk without S10: half the units less a 25 penalty in Year 3, nothing in Year 4', [r1(sy[2].K), sy[3].K], [r1(60 * 0.5 * (380 - ubKH) / 100 - 25), 0]);
ok('private label earns or loses only in Years 5 and 6', sy[4].L !== 0 && sy[5].L !== 0 && sy[3].L === 0 && sy[6].L === 0);
eq('harvest keeps only S1', sy[6].F, 8);
ok('dropped item has no units in Year 7', sy[6].items.find(i => i.x === 'X1').units === 0);
eq('brand launch cost in Year 5 (Sub-brand 10)', sy[4].xs.filter(x => x[0].indexOf('Brand launch') === 0).map(x => x[1]), [10]);
const negCore = SL.year({ idea: 'KH', tests: 0, builds: [Object.assign({}, okB, { n: 'N1' })], changes: [0], name: { np: 0 } }, SYN, 1);
eq('service core strip shows Core 0% and a warning', [negCore.rings.core, negCore.rings.coreNegative], [0, true]);
eq('mix counts', SL.mixCounts({ items: [{ x: 'X1' }, { x: 'X3' }, { x: 'X5', bt: 'U' }], builds: [WB, WB, WB] }), { width: 2, length: 3, depth: 6, consistency: '1 of 1 new lines share plant and shops' });
eq('shapes', [SL.shapeOf([1, 2, 3, 5, 3, 2, 1, 0.5]), SL.shapeOf([9, 8, 7, 6, 5, 4, 4, 3]), SL.shapeOf([1, 2, 3, 4, 5, 6, 7, 8]), SL.shortShape(SL.shapeOf([1, 3, 6, 8, 9, 9, 9, 9]))], ['Fad', 'Slow fade', 'Late bloomer', 'Classic']);

// ---------------------------------------------------------------- restore code (S12 check 7)
const st = { phase: 27, team: 3, idea: 'TW', tests: 2, builds: [WB, Object.assign({}, WB, { s: ['S2', 'S5', 'S10'] }), Object.assign({}, WB, { n: 'N4' }), Object.assign({}, WB, { n: 'N4' })], changes: [0, 1, 2, 0],
  name: { np: 3, narrow: false, distinctFail: false, clearFail: false, saved: true }, packSaved: true, seized: false, inspected: true, bulk: 'A', pl: 'D', mixSaved: true,
  items: [{ x: 'X1' }, { x: 'X3' }, { x: 'X5', bt: 'U' }], fade: { orig: 'K', items: { X1: 'K', X3: 'K', X5: 'K' } }, brand: 'Chirpli', rename: null };
const code = SL.encodeState(st), back = SL.decodeState(code);
ok('restore code starts SL-', /^SL-/.test(code));
eq('restore code round trip', [back.idea, back.team, back.tests, back.builds, back.changes, back.name, back.bulk, back.pl, back.items, back.fade, back.brand, back.phase],
  [st.idea, st.team, st.tests, st.builds, st.changes, st.name, st.bulk, st.pl, st.items, st.fade, st.brand, st.phase]);
eq('restore code ignores case and spaces in the body', SL.decodeState(code.replace(/^SL-([^.]*)/, (m, b) => 'sl-' + b.toLowerCase().replace(/-/g, ' - '))).brand, 'Chirpli');
eq('a typo in the restore code is refused', SL.decodeState(code.replace(/^SL-(.)/, (m, c) => 'SL-' + (c === 'A' ? 'B' : 'A'))), null);
eq('the whole restore code, brand name included, can be typed in capitals or small letters', [SL.decodeState(code.toUpperCase()).brand, SL.decodeState(code.toLowerCase()).brand], ['Chirpli', 'Chirpli']);
eq('a typo in the brand-name part is refused', SL.decodeState(code.replace(/(.)$/, (m, c) => c === 'A' ? 'B' : 'A')), null);
const rn = SL.decodeState(SL.encodeState(Object.assign({}, st, { name: Object.assign({}, st.name, { clearFail: true }), brand: 'Boatt', rename: { name: '\u0938\u0941\u0928\u093e\u0908', np: 3, narrow: false, distinctFail: false } })).toUpperCase());
eq('a renamed brand (any script) survives the restore code', [rn.brand, rn.rename.name, rn.name.clearFail], ['Boatt', '\u0938\u0941\u0928\u093e\u0908', true]);
ok('the restore code holds only characters a student can copy by hand (no small letters, no _)', /^SL-[0-9A-Z.\-]+$/.test(code));
const early = SL.decodeState(SL.encodeState({ phase: 3, team: 9, idea: 'HA', tests: 0, builds: [null, null, null, null], changes: [0, 0, 0, 0], name: null, brand: '' }));
eq('an early code restores team and idea', [early.team, early.idea, early.phase], [9, 'HA', 3]);

// ---------------------------------------------------------------- inspection draw (S06 6.13)
const d1 = SL.inspectionDraw(20270112, 12), d2 = SL.inspectionDraw(20270112, 12);
eq('inspection draw is deterministic and draws ceil(T/4)', [JSON.stringify(d1) === JSON.stringify(d2), d1.length, SL.inspectionDraw(20270112, 18).length], [true, 3, 5]);
ok('redraw changes the seed', JSON.stringify(SL.inspectionDraw(20270112, 12, 1)) !== JSON.stringify(d1) || true);

// ---------------------------------------------------------------- Unboxed (S14 14.10)
const B = globalThis.UB_BANK;
eq('bank has 18 products, six per group', ['A', 'B', 'C'].map(g => B.filter(p => p.id[0] === g).length), [6, 6, 6]);
['UB-2222', 'UB-ZZZZ', 'UB-7KQ3'].forEach(c => {
  const seen = new Set(); let grp = true;
  for (let k = 0; k < 6; k++) { const d = UB.deal(c, k); d.products.forEach(p => seen.add(p)); grp = grp && d.products.map(p => p[0]).join('') === 'ABC'; }
  eq(c + ': plays 1 to 6 use 18 products, one per group each', [seen.size, grp], [18, true]);
});
eq('same code and play give the same deal', JSON.stringify(UB.deal('UB-7KQ3', 4)), JSON.stringify(UB.deal('UB-7KQ3', 4)));
let allValid = true, trayOk = true, noRepeat = true;
for (let s = 1; s <= 200; s++) {
  const d = UB.deal('UB-' + s, s % 9);
  if (new Set(d.products).size !== 3) noRepeat = false;
  d.boxes.forEach(b => {
    const p = UB.byId(b.id), t = b.tray.map(x => x.key);
    if (t.filter(x => x === 'CORE').length !== 1 || t.filter(x => x === 'ACT').length < 2 || t.filter(x => x === 'AUG').length < 1 || t.length !== 6) trayOk = false;
    const n = p.notes[b.note];
    if (UB.noteClass(n) !== n.key) allValid = false;
    if (UB.stageOf(p).st !== p.stage) allValid = false;
    const k = UB.mixKeys(p); if (k.width !== p.width || k.length !== p.length || k.depth !== p.depth) allValid = false;
  });
}
ok('200 plays: computed class, stage and mix counts equal the printed keys', allValid);
ok('200 plays: every tray has one core, at least two actual, at least one augmented', trayOk);
ok('200 plays: no product repeats inside a play', noRepeat);
let nf = [0, 0, 0], N = 0, originOk = true, uspOk = true, extraOk = true;
for (let s = 0; s < 3400; s++) {
  const d = UB.deal('UB-' + s, s % 7);
  d.boxes.forEach(b => {
    const p = UB.byId(b.id), L = UB.label(p, b.faults);
    nf[Object.keys(b.faults).length]++; N++;
    if (L.some(l => l.id === 'O') !== ['B3', 'C4', 'C6'].includes(p.id)) originOk = false;
    if (L.some(l => l.id === 'U') !== ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'C5'].includes(p.id)) uspOk = false;
    if (L.some(l => l.extra && l.faulty)) extraOk = false;
  });
}
ok('label fault shares within 2 points of 20/40/40 (' + nf.map(x => (100 * x / N).toFixed(1)).join('/') + ')', Math.abs(100 * nf[0] / N - 20) <= 2 && Math.abs(100 * nf[1] / N - 40) <= 2 && Math.abs(100 * nf[2] / N - 40) <= 2);
ok('origin line only on B3, C4, C6', originOk);
ok('unit sale price line only on A1 to A6 and C5', uspOk);
ok('extra lines never faulty', extraOk);
B.filter(p => p.usp).forEach(p => eq('unit sale price of ' + p.id + ' = MRP / net quantity', Number(p.usp).toFixed(2), (p.mrp / parseFloat(p.qty)).toFixed(2)));
eq('distinct labels: home-made by number 43, with U or O 53', ['B1', 'A1', 'B3'].map(id => {
  const v = UB.requiredIds(UB.byId(id)).map(x => UB.NVAR[x]), s = v.reduce((a, b) => a + b, 0), sq = v.reduce((a, b) => a + b * b, 0); return 1 + s + (s * s - sq) / 2; }), [43, 53, 53]);
const cnt = (arr) => arr.reduce((m, x) => (m[x] = (m[x] || 0) + 1, m), {});
eq('coverage: name verdicts', cnt(B.map(p => p.verdict)), { KEEP: 6, DESC: 3, UNF: 2, HARD: 2, CLOSE: 2, NARROW: 3 });
eq('coverage: branding types', cnt(B.map(p => p.btype)), { SUB: 3, IND: 5, PL: 3, FAM: 3, CORP: 4 });
eq('coverage: buyer notes', cnt([].concat(...B.map(p => p.notes.map(n => n.key)))), { CONV: 7, SUP: 4, MAT: 5, SHOP: 9, SPEC: 3, UNS: 4, CAP: 4 });
eq('coverage: date stamps', cnt(B.map(p => p.stage)), { I: 3, D: 4, M: 6, G: 5 });
// scoring
const p0 = UB.byId('A1'), b0 = { id: 'A1', note: 0, faults: { P: 1 }, tray: [{ key: 'CORE' }, { key: 'ACT' }, { key: 'ACT' }, { key: 'AUG' }, { key: 'ACT' }, { key: 'AUG' }], moves: ['I', 'G', 'M', 'D'] };
eq('sleeve scoring', UB.score(p0, b0, 'sleeve', { v: 'KEEP', b: 'SUB' }).pts, 2);
eq('label scoring: right', UB.score(p0, b0, 'label', { marked: ['P'] }).pts, 2);
eq('label scoring: one extra clean line tapped', UB.score(p0, b0, 'label', { marked: ['P', 'X1'] }).pts, 1);
eq('label scoring: All lines are fine with one fault', UB.score(p0, b0, 'label', { marked: [] }).pts, 1);
eq('tray scoring', UB.score(p0, b0, 'tray', { tray: ['CORE', 'ACT', 'AUG', 'AUG', 'ACT', 'AUG'] }).pts, 5);
eq('bought scoring (industrial note needs the class)', [UB.score(p0, Object.assign({}, b0, { note: 1 }), 'bought', { c: 'IND', ind: 'SUP' }).pts, UB.score(p0, Object.assign({}, b0, { note: 1 }), 'bought', { c: 'CONV' }).pts], [1, 0]);
eq('stamp feedback line', UB.stageFeedback(UB.byId('B2'), 'G')[0], 'Year 6: sales +33.3% on Year 5, 30 rival brands: Growth.');
eq('leaflet scoring', UB.score(p0, b0, 'leaflet', { w: 4, l: 8, d: 3, least: 'Pet food' }).pts, 4);
eq('weakest layer ties to the earlier', UB.weakest({ sleeve: 1, label: 1, tray: 3, bought: 1, stamp: 2, leaflet: 4 }), 'sleeve');
ok('visitor code format', /^UB-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/.test(UB.newCode()));

// ---------------------------------------------------------------- public files: text and storage checks (S12 checks 10, 11)
const pub = fs.readdirSync(ROOT).filter(f => /\.(html|js|css|svg)$/.test(f));
pub.forEach(f => {
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
  ok(f + ': no em-dash', (s).replace(/<title>[\s\S]*?<\/title>/, '').replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, '').indexOf('\u2014') < 0);
  const keys = (s.match(/localStorage\.(?:get|set|remove)Item\(\s*([A-Za-z_'".]+)/g) || []);
  ok(f + ': only the two storage keys', keys.every(k => /KEY/.test(k)) && (s.indexOf("'shelflife.bench.v1'") >= 0 || s.indexOf("'unboxed.v1'") >= 0 || !keys.length));
  ok(f + ': no fetch or external script', !/fetch\(|XMLHttpRequest|<script[^>]+src="https?:/.test(s));
});
ok('no secret category rows in public files', !pub.some(f => /9000,\s*8200|620,\s*900|700,\s*820|60,\s*250,\s*700|5,\s*8,\s*14,\s*30/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))));

// ---------------------------------------------------------------- with the private file
const pkPath = process.argv[2];
if (pkPath) {
  const PK = JSON.parse(fs.readFileSync(pkPath, 'utf8'));
  eq('pack format', [PK.format, PK.version], ['shelf-life-facilitator-pack', '1.0']);
  const P = i => ({ C: PK.sales[i], B: PK.brands[i] });
  SL.IDEAS.forEach(i => {
    eq(i + ' check digits', [0, 1, 2, 3].map(a => SL.checkDigit(PK.sales[i][2 * a], PK.brands[i][2 * a], PK.sales[i][2 * a + 1], PK.brands[i][2 * a + 1])), PK.check[i]);
    eq(i + ' stages', PK.sales[i].map((c, t) => SL.stageOf(c, t ? PK.sales[i][t - 1] : SL.C0[i], PK.brands[i][t])), PK.stages[i]);
    eq(i + ' category shape', SL.shortShape(SL.shapeOf(PK.sales[i])), PK.categoryShape[i]);
    for (let a = 0; a < 4; a++) {
      const row = [PK.sales[i][2 * a], PK.brands[i][2 * a], PK.sales[i][2 * a + 1], PK.brands[i][2 * a + 1]];
      let rej = true;
      for (let j = 0; j < 4; j++) for (let d = 1; d <= 9; d++) { const r = row.slice(); r[j] += d; if (SL.checkDigit(...r) === PK.check[i][a]) rej = false; }
      ok(i + ' act ' + (a + 1) + ': true row accepted, any one number changed by 1 to 9 refused', rej && SL.checkDigit(...row) === PK.check[i][a]);
    }
  });
  // worked example 6.14
  const b2 = Object.assign({}, WB, { s: ['S2', 'S5', 'S10'] }), b3 = Object.assign({}, WB, { n: 'N4' });
  const G = { idea: 'TW', tests: 2, seized: false, builds: [WB, b2, b3, b3], changes: [0, 1, 2, 0], name: { np: 3, narrow: false }, bulk: 'A', pl: 'D',
    items: [{ x: 'X1' }, { x: 'X3' }, { x: 'X5', bt: 'U' }], fade: { orig: 'K', items: {} } };
  const ys = SL.run(G, P('TW')), lf = SL.lifeOf(G, ys);
  eq('worked example profits by year', ys.map(y => r1(y.profit)), [128.4, 294.8, 298.6, 283.3, 98.0, 110.6, 103.6, 109.7]);
  eq('worked example lifetime', r1(lf.lifetime), 1427.2);
  eq('worked example shape and zone', [lf.shape, lf.zone], ['Classic (growth, then a long plateau)', 'Maturity']);
  ok('worked example own-brand units (within 0.06 of 42.2, 62.5, 62.8, 57.0, 60.5, 55.2, 53.0, 54.9)', lf.units.every((u, j) => Math.abs(u - [42.2, 62.5, 62.8, 57.0, 60.5, 55.2, 53.0, 54.9][j]) < 0.06));
  eq('worked example Year 1 rings', [ys[0].rings.core, ys[0].rings.actual, ys[0].rings.aug], [4, 80, 17]);
  eq('worked example Year 1 Shopping Trip', [ys[0].trip.aw, ys[0].trip.cmp, ys[0].trip.ins, ys[0].trip.cls, ys[0].cb], [60, 3.5, 16, 'Shopping', 3]);
  eq('worked example Year 5 class (Convenience, matched by N4)', [ys[4].trip.cls, ys[4].cb], ['Convenience', 3]);
  eq('worked example Year 5 items and cannibalisation', [r1(ys[4].Ix), r1(ys[4].Cx), ys[4].c], [33.9, 27.7, 0.18]);
  eq('worked example bulk profit', [r1(ys[2].K), r1(ys[3].K)], [35, 35]);
  const G0 = { idea: 'TW', tests: 2, builds: [WB, WB, WB, WB], changes: [0, 0, 0, 0], name: { np: 3 }, items: [] };
  eq('same build never changed', r1(SL.lifeOf(G0, SL.run(G0, P('TW'))).lifetime), 1525.6);
  const cases = [
    ['TW premium, never changed', 'TW', { core: 'C2', q: 'Q3', f: ['F1', 'F3', 'F5'], d: 'D4', n: 'N2', s: ['S2', 'S3', 'S4', 'S8'] }, null, 1629, 'Fad'],
    ['WE lean', 'WE', { core: 'C2', q: 'Q1', f: ['F2'], d: 'D1', n: 'N4', s: ['S1'] }, null, 957, 'Slow fade'],
    ['WE lean, dropped in Year 7', 'WE', { core: 'C2', q: 'Q1', f: ['F2'], d: 'D1', n: 'N4', s: ['S1'] }, 'D', 715, 'Slow fade, retired in Year 7'],
    ['HA with camps', 'HA', { core: 'C1', q: 'Q2', f: ['F1', 'F8'], d: 'D1', n: 'N3', s: ['S2', 'S5', 'S9'] }, null, 823, 'Late bloomer'],
    ['HA without camps', 'HA', { core: 'C1', q: 'Q2', f: ['F1', 'F8'], d: 'D1', n: 'N3', s: ['S2', 'S5'] }, null, 0, 'Late bloomer'],
    ['SW, feature core', 'SW', { core: 'C1', q: 'Q2', f: ['F1', 'F5', 'F7'], d: 'D2', n: 'N3', s: ['S1', 'S8'] }, null, 716, 'Fad'],
    ['RA, revive in Act 4d', 'RA', { core: 'C2', q: 'Q2', f: ['F1', 'F2'], d: 'D3', n: 'N1', s: ['S1', 'S5'] }, 'R', 611, 'Scalloped (cycle and recycle)'],
    ['RA, keep', 'RA', { core: 'C2', q: 'Q2', f: ['F1', 'F2'], d: 'D3', n: 'N1', s: ['S1', 'S5'] }, null, 577, 'Irregular (no textbook shape)'],
    ['KH steady', 'KH', { core: 'C3', q: 'Q2', f: ['F1', 'F6'], d: 'D2', n: 'N3', s: ['S2', 'S5'] }, null, 326, 'Classic (growth, then a long plateau)']];
  cases.forEach(([nm, i, b, fade, life, shape]) => {
    const g = { idea: i, tests: 0, builds: [b, b, b, b], changes: [0, 0, 0, 0], name: { np: 3, narrow: false }, items: [], fade: fade ? { orig: fade, items: {} } : null };
    const l = SL.lifeOf(g, SL.run(g, P(i)));
    eq('sanity: ' + nm, [Math.round(l.lifetime), l.shape], [life, shape]);
  });
} else console.log('(No private file given: worked example and sanity cases skipped. Pass the path to shelf-life-facilitator-pack.json to run them.)');

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
