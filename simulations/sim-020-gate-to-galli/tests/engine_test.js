/* SIM-020 Gate to Galli: engine tests (spec S12 12.5).
   Run: node tests/engine_test.js                         (public data only)
        node tests/engine_test.js /path/to/gate-to-galli-facilitator-pack.json   (adds the private-pack checks)
   The class-game worked example below holds only the class's typed numbers from S06 6.14: no deal table,
   no copies trigger, no board target and no envelope text. Those are checked only when the pack is given. */
'use strict';
var fs = require('fs'), path = require('path');
var DIR = path.join(__dirname, '..');
var G = require(path.join(DIR, 'g2g-engine.js'));
var RL = require(path.join(DIR, 'rl-engine.js'));
var BANK = require(path.join(DIR, 'rl-bank.js'));
var packPath = process.argv[2];
var pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL: ' + msg); } }
function eq(a, b, msg) { var A = JSON.stringify(a), B = JSON.stringify(b); ok(A === B, msg + ' (got ' + A + ', want ' + B + ')'); }

/* ---- 1. constants ---- */
eq(G.FARES, { FACTORY: { GODOWN: 100, CITY: 150, TOWN: 200, VILLAGE: 250 }, GODOWN: { CITY: 50, TOWN: 150, VILLAGE: 200 }, CITY: { GODOWN: 50, TOWN: 150, VILLAGE: 200 }, TOWN: { GODOWN: 150, CITY: 150, VILLAGE: 100 } }, 'fares equal R3');
eq(G.C.caps, { SM: 15, CK: 6, TK: 8, HS: 4, OS: 10, BA: 6, GD: 40, TW: 20 }, 'caps');
eq([G.C.rent.GD, G.C.rent.TW, G.C.salvage, G.C.fine, G.C.courier.C, G.C.courier.T], [100, 50, 100, 300, 100, 150], 'rent, salvage, fine, courier');
eq([G.kdCost(10), G.kdCost(11), G.kdCost(21), G.kdCost(36)], [250, 200, 150, 100], 'Kandeel cost steps');
eq([G.makeCost('KD', 0, 20), G.makeCost('KD', 0, 30), G.makeCost('KD', 0, 35), G.avgCost('KD', 35)], [4500, 6000, 6750, 193], 'Kandeel spend and average cost (S06 6.14)');
eq(G.fare('CITY', 'CITY'), 0, 'same-zone move is free');

/* ---- class worked example, public part (S06 6.14) ---- */
function ex() {
  var L = function (dy, kd, tdw, tdg, ns) { return { sold: { DY: dy, KD: kd }, tdw: tdw, tdg: tdg, ns: ns }; };
  return { size: 60, wave: {
    1: { maker: { DY: { mrp: 850, gate: 650, made: 8 }, KD: { mrp: '', gate: '', made: 0 } }, rupees: { DY: 3400, KD: 0 }, loc: { C: L(4, 0, 2, 0, 0), T: L(0, 0, 2, 0, 0), V: L(0, 0, 0, 0, 0) }, complaints: {} },
    2: { maker: { DY: { mrp: 650, gate: 500, made: 0 }, KD: { mrp: 350, gate: 250, made: 20 } }, rupees: { DY: 650, KD: 5250 }, loc: { C: L(1, 9, 0, 0, 0), T: L(0, 6, 1, 0, 0), V: L(0, 0, 0, 0, 2) }, complaints: {}, pmin2: 350, copies: false },
    3: { maker: { DY: { mrp: 500, gate: 350, made: 4 }, KD: { mrp: 350, gate: 250, made: 10 } }, rupees: { DY: 1000, KD: 3150 }, loc: { C: L(1, 6, 2, 0, 0), T: L(1, 3, 6, 1, 0), V: L(0, 0, 0, 0, 6) }, complaints: {} },
    4: { maker: { DY: { mrp: 400, gate: 300, made: 0 }, KD: { mrp: 300, gate: 200, made: 5 } }, rupees: { DY: 4000, KD: 900 }, loc: { C: L(6, 1, 0, 2, 0), T: L(4, 2, 0, 10, 0), V: L(0, 0, 0, 10, 0) }, complaints: {} } },
    final: { profit: { DY: 6650, KD: 950 }, soldToShoppers: { DY: 17, KD: 27 }, fares: 2100, tickets: { maker: 8, wholesaler: 9, retailer: 2, courier: 0 }, creditSlips: 5, creditRupees: 8700, creditUnpaid: 500,
      envelopes: { E1_DY: 'accept', E1_KD: 'decline', E2: 'decline', E3: 'decline', E4: '' } },
    chits: [{ brand: 'DY', wave: 1, value: 900, mrp: 850, g: 650, w1: 700, w2: '', s: 850 }, { brand: 'DY', wave: 4, value: 400, mrp: 400, g: 300, w1: 350, w2: '', s: 400 },
      { brand: 'KD', wave: 2, value: 500, mrp: 350, g: 250, w1: 300, w2: '', s: 350 }, { brand: 'KD', wave: 4, value: 300, mrp: 300, g: 200, w1: 250, w2: '', s: 300 }] };
}
var X = ex();
eq(G.nextCostLine(X, 3), 'Kandeel lamps made so far: 30 (next lamp costs Rs 150)', 'P-3a running line before Wave 4');
var T = G.trays(X, 60);
eq([T.tot.bought, T.tot.lostPrice, T.tot.lostPlace, T.tot.buyers], [44, 23, 8, 75], 'D1 totals');
eq(T.villageLine, 'Village: 18 homes, 0 bought, 10 found every lamp too dear in the end, 8 found an empty shelf.', 'D1 Village line');
eq([T.best.w, T.best.L, T.best.cat, T.best.n, T.ties.length], [4, 'T', 'tdg', 10, 1], 'D1 biggest cell and the tie');
var R = G.launchRoads(X, 60);
eq(R[0].rows.map(function (r) { return r.units; }), [4, 1, 2, 10], 'D2 Diyora units');
eq(R[0].rows.map(function (r) { return r.avgShelf; }), [850, 650, 500, 400], 'D2 Diyora average shelf');
eq(R[1].rows.map(function (r) { return r.units; }), [0, 15, 9, 3], 'D2 Kandeel units');
eq(R[1].rows.map(function (r) { return r.avgShelf; }), [null, 350, 350, 300], 'D2 Kandeel average shelf');
var PT = G.priceTrail(X);
eq(PT.rows.map(function (r) { return [r.cost, r.maker, r.wholesale, r.retail, r.kept]; }), [[250, 400, 50, 150, 50], [250, 50, 50, 50, 0], [225, 25, 50, 50, 150], [193, 7, 50, 50, 0]], 'D3 rows');
eq([G.pct1(PT.avg.cost), G.pct1(PT.avg.maker), G.pct1(PT.avg.wholesale), G.pct1(PT.avg.retail), PT.lpl], ['55.1%', '17.3%', '12.3%', '15.3%', 48], 'D3 average shares and logistics per lamp');
var CG = G.cutGodown(60);
eq([CG.directContacts, CG.withWholesalers, CG.directTrips, CG.allowedTrips, CG.directFares], [8, 12, 8, 4, 6000], 'D4 counts');
ok(CG.cases.indexOf('Haat Stall holds 4: cannot take a case.') >= 0 && CG.cases.indexOf('Corner Kirana holds 6: one case of one brand at most.') >= 0, 'D4 case lines');
eq(G.closeChecks(X, 60, 2), [], 'P-4 checks pass on the example');
var bad = ex(); bad.wave[2].rupees.KD = 5255; ok(G.closeChecks(bad, 60, 2).length === 1, 'P-4 flags rupees not a multiple of 50');
bad = ex(); bad.wave[2].rupees.DY = 1700; ok(/1,700: check this/.test(G.closeChecks(bad, 60, 2).join(' ')), 'P-4 flags rupees per lamp outside 100 to 1,600');

/* ---- 5. ledger ---- */
var entries = [
  { wave: 1, type: 'buy', brand: 'DY', q: 10, p: 650, mode: 'cash' }, { wave: 1, type: 'ticket', p: 50 }, { wave: 1, type: 'sell', brand: 'DY', q: 4, p: 700, mode: 'cash' },
  { wave: 1, type: 'sell', brand: 'DY', q: 3, p: 700, mode: 'credit' }, { wave: 1, type: 'rent', p: 100 }, { wave: 2, type: 'buy', brand: 'KD', q: 10, p: 250, mode: 'credit' },
  { wave: 2, type: 'sell', brand: 'KD', q: 6, p: 300, mode: 'cash' }, { wave: 2, type: 'creditIn', p: 2100 }, { wave: 2, type: 'creditOut', p: 1500 }, { wave: 2, type: 'fine', p: 300 }];
var LG = G.ledger('GD', 60, entries);
eq([LG.cash, LG.held.DY, LG.held.KD, LG.owedToUs, LG.weOwe], [2500 - 6500 - 50 + 2800 - 100 + 1800 + 2100 - 1500 - 300, 3, 4, 0, 1000], 'ledger cash expected and stock (10 entries)');
eq(LG.cash, 750, 'ledger cash total');
var KL = G.ledger('KD', 60, [{ wave: 2, type: 'make', q: 20 }, { wave: 3, type: 'make', q: 10 }, { wave: 4, type: 'make', q: 5 }]);
eq([KL.makeSpend, KL.cash, KL.held.KD, Math.round(KL.avg.KD.buy)], [6750, 5000 - 6750, 35, 193], 'Kandeel Made entries priced by the cost steps across Waves');
var DL = G.ledger('DY', 60, []); eq(DL.held.DY, 10, 'Diyora starts with 10 lamps at 60');
eq(G.finalResult('KD', 60, [{ wave: 2, type: 'make', q: 20 }], 1000, 2), { start: 5000, endCash: 1000, salvage: 200, profit: -3800, endValue: 1200, toHouseholds: 0 }, 'T-4 result');
eq(G.surplus([{ outcome: 'bought', value: 300, price: 250, copies: true }, { outcome: 'bought', value: 450, price: 400, deal: true }, { outcome: 'ns' }], 60), { sum: 100, n: 2, avg: 50, none: 1 }, 'T-6 surplus');

/* ---- 8. Rate List worked example (S14 14.8) ---- */
var f3 = RL.getFile(BANK, 'F03'), P = RL.prepare(f3, 'A');
eq(['MP', 'MT'].map(function (c) { return [3500, 2800, 2200].map(function (m) { return RL.net(P, c, m); }); }), [[2895, 2300, 1790], [2840, 2266, 1774]], 'R-5 nets');
var res = RL.play(P, ['MP', 'MT'], [3500, 2800, 2200]), t = res.tot;
eq([t.U, t.byRoute.MP, t.byRoute.MT, t.TDG, t.NS, t.buyers, t.spend, t.revenue, t.profit, t.cashReceived, t.receivable], [3000, 1800, 1200, 4300, 1300, 8600, 4300000, 7739100, 3439100, 7739100, 0], 'worked example totals');
var sc = RL.score(P, ['MP', 'MT'], [3500, 2800, 2200], res, ['TD', 'C']);
eq([sc.obj.measure, sc.obj.result, sc.rate, sc.routes, sc.forecast, sc.objective, sc.key.tray, sc.key.areas], [80, 'Partly met', 2, 1, 2, 1, ['TD'], ['C', 'T']], 'worked example score and forecast keys');
ok(Math.abs(t.profit / t.spend * 100 - 79.979) < 0.001, 'raw return is 79.979%');
eq(res.waves[1].events, [{ k: 'ranout', n: 300 }], 'Wave 2 ran-out event');

/* ---- 9. reference plans ---- */
BANK.files.forEach(function (f) {
  ['A', 'B'].forEach(function (k) {
    var p = RL.prepare(f, k), r = f.markets[k].reference;
    var rr = RL.play(p, r.routes, r.mrp.map(function (m) { return RL.toU(m, p.s); })), o = RL.objective(p, rr);
    eq([rr.tot.U, rr.tot.R, rr.tot.TDG, rr.tot.NS, rr.tot.profit / p.s, o.result], [r.sold, r.rival, r.tdg, r.ns, r.profit, r.objective], 'reference plan ' + f.id + ' ' + k);
  });
});
ok(BANK.files.length === 12, 'twelve launch files');
var types = {}; BANK.files.forEach(function (f) { types[f.objective] = 1; }); ok(Object.keys(types).length === 7, 'seven objective types');

/* ---- 10. dealing ---- */
['RL-7KQ3', 'RL-2345', 'RL-ZZZZ'].forEach(function (code) {
  var a = [], b = [];
  for (var k = 0; k < 4; k++) RL.shiftFiles(code, k, BANK).forEach(function (d) { a.push(d.id); ok(d.market === 'A', code + ' shift ' + k + ' is Market A'); });
  for (k = 4; k < 8; k++) RL.shiftFiles(code, k, BANK).forEach(function (d) { b.push(d.id); ok(d.market === 'B', code + ' shift ' + k + ' is Market B'); });
  eq(a.slice().sort(), BANK.files.map(function (f) { return f.id; }), code + ' shifts 0 to 3 cover F01 to F12 once');
  eq(b.slice().sort(), BANK.files.map(function (f) { return f.id; }), code + ' shifts 4 to 7 cover F01 to F12 once');
  eq(RL.dealShift(code, 5, BANK), RL.dealShift(code, 5, BANK), code + ' same code and shift give the same deal');
  for (k = 0; k < 8; k++) RL.dealShift(code, k, BANK).forEach(function (d) {
    var bf = RL.getFile(BANK, d.id);
    d.groups.forEach(function (g, i) {
      var n0 = bf.markets[d.market].groups[i].n, raw = n0 * g.factor / 100;
      var digits = String(g.n).replace(/0+$/, '').length;
      ok(digits <= 2, 'two significant figures: ' + g.n);
      ok(Math.abs(raw - n0) <= 0.1 * n0 + 1e-9, 'jitter within 10% before rounding');
      ok(Math.abs(g.n - raw) <= 0.05 * raw + 1e-9, 'rounding to two figures moves it at most 5%');
    });
  });
});
ok(/^RL-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/.test(RL.makeCode()), 'visitor code format');
RL.dealShift('RL-7KQ3', 0, BANK, true).forEach(function (d) { var bf = RL.getFile(BANK, d.id); eq(d.groups.map(function (g) { return g.n; }), bf.markets[d.market].groups.map(function (g) { return g.n; }), '#nojitter keeps bank buyers for ' + d.id); });
eq([RL.twoSig(150000 * 95), RL.twoSig(4000 * 105), RL.twoSig(150 * 110), RL.twoSig(300 * 95)], [140000, 4200, 170, 290], 'two significant figures examples');

/* ---- 11. rules ---- */
var f1 = RL.getFile(BANK, 'F01'), P1 = RL.prepare(f1, 'A');
eq(RL.play(P1, ['MP', 'DS'], [355, 355, 355]).on, ['DS'], 'unavailable routes cannot be switched on');
ok(!RL.reaches(P1, 'RS', 'V', 1) && RL.reaches(P1, 'RS', 'V', 2), 'RS does not reach the Village in Wave 1');
ok(RL.costFloor(RL.prepare(RL.getFile(BANK, 'F02'), 'A')) === 45, 'sachet floor in paise (Rs 0.45)');
eq(RL.money(250, 100), 'Rs 2.50', 'paise formatting'); eq([RL.money(123460000, 100), RL.money(99900, 100), RL.money(100050, 100)], ['Rs 12,34,600', 'Rs 999.00', 'Rs 1,000.50'], 'no .00 on sums of Rs 1,000 and more');
eq(RL.inr(3439100), '34,39,100', 'Indian digit grouping');

/* ---- 6. pack validation ---- */
var good = null;
if (packPath) good = JSON.parse(fs.readFileSync(packPath, 'utf8'));
var fake = good || { version: 'g2g-1', sizes: { 30: { base: { 1: [0, 0, 0], 2: [0, 0, 0], 3: [0, 0, 0], 4: [0, 0, 0] }, neighbourCap: [1, 1, 1] }, 60: { base: { 1: [0, 0, 0], 2: [0, 0, 0], 3: [0, 0, 0], 4: [0, 0, 0] }, neighbourCap: [1, 1, 1] }, 90: { base: { 1: [0, 0, 0], 2: [0, 0, 0], 3: [0, 0, 0], 4: [0, 0, 0] }, neighbourCap: [1, 1, 1] } },
  copies: { threshold: 1, cut: 1 }, deck: [], testKeys: { A: ['a', 'a', 'a', 'a', 'a'], B: ['a', 'a', 'a', 'a', 'a'] }, objectives: { DY: {}, KD: {} }, envelopes: { E1: {}, E2: {}, E3: {} } };
if (!good) for (var i = 0; i < 106; i++) fake.deck.push({ id: 'X' + i, part: i < 61 ? 'base' : 'neighbour', dy: 500, kd: 300, tb: 250 });
eq(G.validatePack(fake), '', 'a complete pack passes');
var c1 = JSON.parse(JSON.stringify(fake)); c1.deck.pop(); ok(/106 cards/.test(G.validatePack(c1)), 'a pack with 105 cards is rejected by name');
var c2 = JSON.parse(JSON.stringify(fake)); c2.deck[3].tb = c2.deck[3].kd - 40; ok(/Tezbatti value/.test(G.validatePack(c2)), 'a card whose tb is not kd - 50 is rejected');
var c3 = JSON.parse(JSON.stringify(fake)); delete c3.copies; ok(/copies key/.test(G.validatePack(c3)), 'a pack without the copies key is rejected');

/* ---- private pack checks ---- */
if (good) {
  var pk = good;
  [30, 60, 90].forEach(function (n) {
    [1, 2, 3, 4].forEach(function (w) {
      var b60 = pk.sizes['60'].base[String(w)];
      eq(pk.sizes['30'].base[String(w)], b60.map(function (x) { return Math.floor(0.6 * x + 0.5); }), 'B(30) = round half up of 0.6 x B(60), Wave ' + w);
      eq(pk.sizes['90'].base[String(w)], b60.map(function (x) { return x + Math.ceil(x / 2); }), 'B(90) = B(60) + ceil(B(60)/2), Wave ' + w);
    });
  });
  var E2 = pk.example;
  eq([2, 3, 4].map(function (w) { var d = G.deal(pk, 60, E2, w); return [d.C.deal, d.T.deal, d.V.deal]; }), [[8, 5, 2], [9, 10, 6], [7, 10, 10]], 'P-5 deals for the worked example');
  [2, 3, 4].forEach(function (w) { eq(G.bookkeeping(pk, 60, E2, w), [], 'card bookkeeping holds, Wave ' + w); });
  eq([G.copiesTriggered(pk, 60, pk.copies.threshold, false), G.copiesTriggered(pk, 60, pk.copies.threshold - 50, false), G.copiesTriggered(pk, 60, '', true), G.copiesTriggered(pk, 90, 900, false), G.copiesTriggered(pk, 30, pk.copies.threshold, false)], [true, false, true, false, true], 'copies rule');
  eq(G.objectiveLine(pk, 60, E2, 'DY').text, 'Return: ended with Rs 9,650 against a target of Rs 8,000: Met.', 'P-10 Diyora line');
  eq(G.objectiveLine(pk, 60, E2, 'KD').text, 'Market share: 27 lamps against a target of 35 (more than Diyora: yes; ended with Rs 5,950, at least Rs 4,000: yes): Partly met.', 'P-10 Kandeel line');
  eq(G.envelopeLines(pk, 60, E2).map(function (e) { return e.line; }), ['Diyora refused.', 'Diyora agreed; Kandeel refused. No pact.', 'The Haat Stall refused.'], 'P-13 lines');
  var both = JSON.parse(JSON.stringify(E2)); both.final.envelopes.E1_KD = 'accept'; both.final.envelopes.E2 = 'accept'; both.wave[3].complaints = { HS: 2 };
  var lines = G.envelopeLines(pk, 60, both).map(function (e) { return e.line; });
  ok(/Kandeel's gate prices Waves 2 to 4: Rs 250, Rs 250, Rs 200\. Copies arrived: no\./.test(lines[1]), 'E1 both-accept line fills the list');
  ok(/Complaints: 2; fines: Rs 300 x 2 = Rs 600\./.test(lines[2]), 'E2 accept line counts complaints');
  eq(pk.deck.filter(function (c) { return c.part === 'base'; }).length, 61, '61 base cards');
  ok(pk.deck.every(function (c) { return c.tb === c.kd - 50 && c.dy >= c.kd; }), 'every card: tb = kd - 50 and dy >= kd');
  eq(Object.keys(pk.deck2).reduce(function (a, k) { return a + pk.deck2[k]; }, 0), 32, '32 Deck 2 cards');
}

/* ---- 7 and 13. public files hold no secrets and no dashes ---- */
var pub = fs.readdirSync(DIR).filter(function (n) { return /\.(html|js|css|svg)$/.test(n); });
pub.forEach(function (n) {
  var s = fs.readFileSync(path.join(DIR, n), 'utf8');
  ok(!/[\u2013\u2014]/.test((s).replace(/<title>[\s\S]*?<\/title>/, '').replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, '')), n + ' has no en or em dash');
  ['Rs 1,499', 'Nobody needs to know', 'hardly ever read the MRP', 'Stock only Kandeel', '1C-01', 'Return on a patented launch'].forEach(function (w) { ok(s.indexOf(w) < 0, n + ' does not contain "' + w + '"'); });
  if (!/^rl-/.test(n)) ok(!/threshold\s*[:=]\s*450|450[^0-9]{0,40}copies|copies[^0-9]{0,40}450/i.test(s), n + ' holds no copies trigger');
  if (!/^rl-/.test(n) && !/^tests/.test(n)) ok(!/(6500|8000|9000)[^0-9]{0,30}(DY|Diyora)|(DY|Diyora)[^0-9]{0,30}(6,?500|8,?000|9,?000)\b/.test(s.replace(/sim-?0\d\d/gi, '')), n + ' holds no Diyora target');
});
var CT = path.join(DIR, '../../teacher-src/simulations/sim-020-gate-to-galli/concept-tests.html'), ct = fs.existsSync(CT) ? fs.readFileSync(CT, 'utf8') : null; // teacher-only: see tools/README.md
if (ct === null) console.log('(teacher-src/ not present: concept-test checks skipped)');
else ok(/Key and scoring/.test(ct) && /Rubric A6/.test(ct) && /Rubric B6/.test(ct) && /name="robots" content="noindex"/.test(ct), "concept-tests.html shows both keys and is noindex");
['console.html', 'ledger.html', 'ratelist.html', 'console.js', 'ledger.js', 'rl-ui.js', 'rl-bank.js'].forEach(function (n) {
  var s = fs.readFileSync(path.join(DIR, n), 'utf8');
  ['Unilever', 'UltraTech', 'Reliance', 'CavinKare', 'Chik '].forEach(function (w) { ok(s.indexOf(w) < 0 || n === 'console.js', n + ' names no real company (' + w + ')'); });
});

console.log((fail ? 'FAILED: ' : 'OK: ') + pass + ' passed, ' + fail + ' failed' + (good ? ' (with the private pack)' : ' (public data only; pass the pack path for the private checks)'));
process.exit(fail ? 1 : 0);
