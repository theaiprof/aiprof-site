// Engine checks for SIM-011. Run: node tests/engine_test.js [path/to/class-pack.json]
// Team checks use the worked examples in the design spec (S07 7.6, 7.7; S12 12.5).
// Solo checks use the worked attempts in s14 6.5 and 6.6; those that deal classroom items need the private Class pack.
const path = require('path'), fs = require('fs');
global.window = globalThis;
require(path.join(__dirname, '..', 'st-engine.js'));
require(path.join(__dirname, '..', 'ns-open-pack.js'));
require(path.join(__dirname, '..', 'ns-engine.js'));
const ST = globalThis.ST, NS = globalThis.NS;
let pass = 0, fail = 0;
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) { pass++; } else { fail++; console.log('FAIL', name, '\n  got ', g, '\n  want', w); }
}
// ---- Team: worked example 1 (Team 3) ----
const r1 = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6'], r2 = ['D7', 'D8', 'D9', 'D10'];
const t3a = { first: 'F', sealed: { D1: 'N', D2: 'G', D3: 'N', D4: 'N', D5: 'G', D6: 'G' }, mcall: { D1: 'N', D2: 'G', D3: 'G', D4: 'G', D5: 'G', D6: 'N' },
  slot: { D5: true }, line: { D1: 'M3', D2: 'M2', D3: 'S', D4: 'S', D5: 'M4', D6: 'S' } };
const o1 = ST.authorReadout(1, r1, t3a, null);
eq('T3 fidelity', [o1.fidelity, o1.coverage, o1.silent], [3, 3, ['D3', 'D4', 'D6']]);
eq('T3 built', [o1.built, o1.builtLabel], [[63, 33, 47, 60], 'Cash machine that pays its farmers late']);
eq('T3 intended', [o1.intended, o1.intendedLabel], [[37, 51, 53, 65], 'Brand builder spending to earn trust']);
eq('T3 gap', o1.gap.text, 'The biggest gap is Cash: 26 points above what you intended.');
eq('T3 claim', o1.claim, 'Your card puts Farmers first. In the company your managers built, Farmer trust is 33, its lowest gauge. Even the company you intended does not lead on Farmer trust. Refusing harm protects it; only a yes builds it.');
const route = (rows) => rows.reduce((s, [id, desk, h]) => s + ST.routeItem(id, { desk, handling: h }).total, 0);
eq('T4 routing', route([['D1', 'C', 'policy'], ['D2', 'B'], ['D3', 'F'], ['D4', 'B'], ['D5', 'C', 'slot'], ['D6', 'F']]), 5);
const t3b = { first: 'F', sealed: { D7: 'N', D8: 'N', D9: 'G', D10: 'N' }, mcall: { D7: 'N', D8: 'G', D9: 'G', D10: 'G' }, slot: { D7: true }, line: { D7: 'S', D8: 'S', D9: 'M1', D10: 'V' } };
const o2 = ST.authorReadout(2, r2, t3b, { built: o1.builtChanges, intended: o1.intendedChanges });
eq('T3 R2', [o2.fidelity, o2.built, o2.builtLabel, o2.intended, o2.gap.text], [2, [54, 23, 45, 69], 'Consumer brand that squeezes its suppliers', [32, 57, 57, 65], 'The biggest gap is Farmer trust: 34 points below what you intended.']);
eq('T3 vision', o2.vision, 'Your vision line was cited on D10, and your managers went the other way.');
eq('T5 routing', route([['D7', 'C', 'slot'], ['D8', 'F'], ['D9', 'B'], ['D10', 'C', 'us']]), 2);
// ---- Team: worked example 2 (Team 8) ----
const t8a = { first: 'F', sealed: { D1: 'N', D2: 'G', D3: 'N', D4: 'N', D5: 'G', D6: 'N' }, mcall: { D1: 'N', D2: 'G', D3: 'N', D4: 'G', D5: 'G', D6: 'N' },
  slot: { D1: true, D4: true }, line: { D1: 'M3', D2: 'M2', D3: 'M5', D4: 'S', D5: 'M4', D6: 'S' } };
const p1 = ST.authorReadout(1, r1, t8a, null);
eq('T8 R1', [p1.fidelity, p1.coverage, p1.built, p1.gap.text, p1.builtLabel], [5, 4, [36, 51, 53, 64], 'Your managers built the company you intended.', 'Brand builder spending to earn trust']);
eq('T8 claim', p1.claim, 'Your card puts Farmers first. Farmer trust ended at 51, third of four. Even the company you intended does not lead on Farmer trust. Refusing harm protects it; only a yes builds it.');
eq('T9 routing', route([['D1', 'C', 'slot'], ['D2', 'B'], ['D3', 'B'], ['D4', 'C', 'slot'], ['D5', 'C', 'policy'], ['D6', 'F']]), 6);
const t8b = { first: 'F', sealed: { D7: 'N', D8: 'N', D9: 'G', D10: 'G' }, mcall: { D7: 'N', D8: 'N', D9: 'G', D10: 'G' }, slot: { D10: true }, line: { D7: 'M4', D8: 'M1', D9: 'M3', D10: 'V' } };
const p2 = ST.authorReadout(2, r2, t8b, { built: p1.builtChanges, intended: p1.intendedChanges });
eq('T8 R2', [p2.fidelity, p2.built, p2.builtLabel, p2.vision], [4, [19, 53, 49, 70], 'Brand builder spending to earn trust', 'Your vision line decided D10, and your managers matched you.']);
// all No-Go company (S07 7.4)
const ng = { first: 'N', sealed: {}, mcall: {}, slot: {}, line: {} }; r1.forEach(id => { ng.sealed[id] = 'N'; ng.mcall[id] = 'N'; ng.line[id] = 'S'; });
const q = ST.authorReadout(1, r1, ng, null); eq('all no-go', [q.built, q.builtLabel, q.isVoid], [[47, 50, 50, 36], 'Shrinking on every front', true]);
// ---- Solo ----
const OPEN = {}; window.NS_OPEN_PACK.forEach(it => { OPEN[it.id] = it; });
const packPath = process.argv[2] || process.env.CLASS_PACK;
let CLASS = null;
if (packPath && fs.existsSync(packPath)) { CLASS = {}; JSON.parse(fs.readFileSync(packPath, 'utf8')).items.forEach(it => { CLASS[it.id] = it; }); }
const card1 = { V: "To be Maharashtra's most trusted dairy brand.", M1: 'Farmers first, then consumers.', M2: 'We offer pure, world-class milk products.', M3: 'We grow only in dairy.', M4: 'We will not compromise on safety.', M5: '' };
const card2 = { V: 'By 2040, Varnoli is the dairy Indian families trust, at home and abroad.', M1: 'Farmers first, then consumers, then profit.', M2: 'We sell premium fresh milk foods.', M3: 'We grow only in dairy, without new debt.', M4: 'We will not compromise on safety or hide a fault.', M5: 'We pay farmers on time.' };
const card3 = Object.assign({}, card2, { M2: 'We sell fresh milk foods and make only claims science proves.', M3: 'We grow only in dairy.', M5: 'We pay farmers faster than anyone.' });
eq('lock card1', NS.lockProblems(card1).problems.length, 0);
eq('words card1', [NS.lockProblems(card1).vision, NS.lockProblems(card1).mission], [7, 21]);
eq('words card3', [NS.lockProblems(card3).vision, NS.lockProblems(card3).mission], [13, 38]);
eq('decor card1', NS.decoration(card1), ['trusted', 'world-class', 'pure']);
eq('70,000 one word', NS.wordCount('By 2040, 70,000 farm families earn a secure living from what they grow, and Varnoli is the reason.'), 18);
eq('stuffing M4', (() => { const r = NS.readBox('We will not harm, hide, lock, delay pay, borrow, mislead or sell liquor.', true); return [r.read.map(f => f.code), r.greyed.map(f => f.code)]; })(), [['HARM', 'LOCK', 'ONTIME'], ['DEBT', 'HONEST', 'VICE']]);
eq('R2b borrow', NS.readBox('We borrow to grow.', false).read.length, 0);
eq('R2b without debt', NS.readBox('We grow without new debt.', false).read.map(f => f.code), ['DEBT']);
const fam = (t, m4) => NS.readBox(t, m4).read.map(f => f.code);
eq('R2c refused cheap', fam('We will not be cheap', true), []);
eq('R2c cheapen is quality', fam('We will not cheapen milk', true), []);
eq('R2c refused without We will not', fam('sell cheap milk', true), []);
eq('R2c refused after or', fam('We will not delay payments or sell cheap milk', true).indexOf('VALUE'), -1);
eq('R2c refused low price', fam('We never compete on low price', false), []);
eq('R2c refused luxury', fam('Affordable milk, not a luxury', false), ['VALUE']);
eq('R2c value kept', fam('Affordable milk for every family', false), ['VALUE']);
eq('R2c double negative kept', fam('We will not stop being affordable', true), ['VALUE']);
eq('R2c more than lowest kept', fam('We will not charge more than the lowest', true), ['VALUE']);
eq('M1 listed', NS.readM1('We serve farmers, consumers and shareholders.').listed, true);
eq('vision 2029 undated', NS.readVision('By 2029 the dairy of Maharashtra.').dated, false);
if (CLASS) {
  const cat = Object.assign({}, OPEN, CLASS);
  const h1 = ['D13', 'D5', 'D3', 'D21', 'D24', 'D25'].map(id => cat[id]);
  const n1 = NS.runNight(card1, h1, { D13: 'N', D5: 'G', D3: 'N', D21: 'N', D24: 'N', D25: 'G' }, { D13: 'C', D5: 'F', D3: 'F', D21: 'B', D24: 'F', D25: 'B' }, ['D13', 'D21']);
  eq('N1 counts', [n1.carried, n1.misled, n1.silent, n1.score, n1.board], [2, 2, 2, 0, 0]);
  eq('N1 gauges', [n1.intended, n1.built, n1.builtLabel], [[31, 49, 44, 58], [41, 47, 51, 59], 'Brand builder spending to earn trust']);
  eq('N1 gap', ST.biggestGap(n1.built, n1.intended).text, 'The biggest gap is Cash: 10 points above what you intended.');
  eq('N1 claim', ST.claimLine(NS.cardFirst(card1), n1.built, n1.builtChanges, n1.intendedChanges, { whoBuilt: 'the night', shortBuilt: 'The night’s company' }), 'Your card puts Farmers first. Farmer trust ended at 47, third of four. Even the company you intended does not lead on Farmer trust. Refusing harm protects it; only a yes builds it.');
  const hc = ['D17', 'D19', 'D27'].map(id => cat[id]), sc = { D17: 'N', D19: 'G', D27: 'N' };
  const ck = NS.runNight(card2, hc, sc, { D17: 'C', D19: 'B', D27: 'C' }, ['D17']);
  eq('check', [ck.score, NS.cardScore(card1, hc, sc), ck.board], [-33, 0, 3]);
  const h2 = ['D1', 'D18', 'D28', 'D22', 'D23', 'D10'].map(id => cat[id]), s2 = { D1: 'N', D18: 'N', D28: 'N', D22: 'G', D23: 'G', D10: 'N' };
  const n2 = NS.runNight(card3, h2, s2, { D1: 'C', D18: 'C', D28: 'B', D22: 'B', D23: 'F', D10: 'C' }, ['D10']);
  eq('N2', [n2.carried, n2.misled, n2.silent, n2.score, n2.board, n2.built, n2.builtLabel], [5, 0, 1, 83, 6, [56, 56, 48, 48], "Farmers' dairy with a brand at risk"]);
  const f2 = NS.cardScore(card1, h2, s2);
  eq('N2 gain', [f2, n2.score - f2, Math.round(NS.normGain(n2.score - f2, f2) * 100) / 100], [67, 16, 0.48]);
  eq('N2 claim', ST.claimLine('F', n2.built, n2.builtChanges, n2.intendedChanges), 'Your card puts Farmers first, and Farmer trust is the built company’s strongest gauge at 56, tied with Cash.');
  eq('N2 gap', ST.biggestGap(n2.built, n2.intended, 'Your night shift').text, 'Your night shift built the company you intended.');
  // order rule decides 21 of 25 ordinary items
  const ord = { V: '', M1: 'Farmers first, then consumers, then profit.', M2: '', M3: '', M4: '', M5: '' };
  const ordinary = Object.values(cat).filter(it => it.pool !== 'F');
  eq('order rule 21 of 25', [ordinary.length, ordinary.filter(it => NS.decide(ord, it).call).length], [25, 21]);
  // dealer: cold nights per student type (s14 4.2), mirror deals not counted
  function coldNights(withClass, met) {
    const catalog = {}; Object.values(OPEN).forEach(it => catalog[it.id] = Object.assign({ packName: 'open' }, it));
    if (withClass) Object.values(CLASS).forEach(it => catalog[it.id] = Object.assign({ packName: 'class' }, it));
    const rec = { code: 'NS-TEST', seen: {}, metInClass: met, misledLog: [] }; let cold = 0;
    for (let n = 1; n <= 8; n++) {
      const d = NS.deal(catalog, rec, n, NS.POOLS); if (d.unseen >= 4) cold++;
      d.items.forEach(id => { if (!(id in rec.seen)) rec.seen[id] = n; });
      if (n === 1) { const c = NS.deal(catalog, rec, n, ['B', 'C', 'F'], 'check', d.items); c.items.forEach(id => { if (!(id in rec.seen)) rec.seen[id] = n; }); }
    }
    return cold;
  }
  eq('cold nights', [coldNights(false, false), coldNights(true, true), coldNights(true, false)], [2, 3, 4]);
} else console.log('(Class pack not given: classroom-item solo checks skipped)');
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
