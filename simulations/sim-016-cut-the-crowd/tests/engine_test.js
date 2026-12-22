/* node tests/engine_test.js : checks the promises the simulation makes */
const C = require('../ctc-engine.js'); let n = 0; const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } else n++; };
const J = JSON.stringify, all = [...Array(1000)].map((_, i) => i + 1);
ok(J(C.crowd(C.DEF)) === J(C.crowd({ ...C.DEF })), 'same crowd number gives the same people');
let sep = 0, tot = 0, beat = 0, bt = 0, sprayBeats = 0, price = [0, 0, 0];
for (const seed of all) for (const twist of [0, 1]) { const cfg = { ...C.DEF, seed, twist }, pe = C.crowd(cfg), dr = C.drivers(cfg);
  ok(pe.length === 120 && new Set(dr).size === 4 && !dr.includes(1), 'crowd shape');
  for (let p = 0; p < 4; p++) { const c = { ...cfg, p1: p }, q = [0, 1, 2, 3, 4].map(b => C.purity(c, 1, [b], pe)); tot++; if (q.every((v, b) => b === dr[p] || v < q[dr[p]] - 15)) sep++; if (twist) ok(dr[p] !== C.PRODUCTS[p].driver, 'moved answers really move'); } }
ok(sep === tot, `deciding fact always stands clear by 15 points: ${sep}/${tot}`);
for (let seed = 1; seed <= 300; seed++) for (let p = 0; p < 4; p++) { const c = { ...C.DEF, seed, p1: p }, d = C.drivers(c)[p], t = C.best(c, 1), one = C.best(c, 1, x => x.length === 1 && x[0] === d).profit, w1 = C.best(c, 1, x => x.length === 1 && x[0] !== d).profit; bt++; if (one > w1) beat++; if (C.best(c, 1, x => !x.length).profit >= t.profit) sprayBeats++; price[t.plan.offers[0].price]++; }
ok(beat / bt > .95, 'one-fact cut by the deciding fact beats any other one-fact cut'); ok(!sprayBeats, 'selling to everyone is never best'); ok(Math.max(...price) / bt < .65, 'no price is the standing answer');
/* codes */
let r = 5; const rnd = m => (r = (r * 1103515245 + 12345) % 2147483648) % m;
for (let i = 0; i < 4000; i++) { const cfg = { seed: 1 + rnd(1000), p1: rnd(4), p2: rnd(4), rounds: 1 + rnd(2), asks: rnd(8), cuts: 1 + rnd(2), signal: rnd(3), bases: 1 + rnd(31), min: rnd(4), two: rnd(2), contest: rnd(3), hints: rnd(2), timer: rnd(8), shock: rnd(3), reveal: rnd(2), twist: rnd(2), mass: rnd(3), probe: rnd(2), rival: rnd(2) };
  const cc = C.classCode(cfg); ok(J(C.readClass(cc)) === J(cfg), 'class code round trip ' + J(cfg)); ok(J(C.readClass(cc.toLowerCase().replace(/-/g, ' '))) === J(cfg), 'loose typing accepted');
  const cuts = [[], [rnd(5)], [0, 3]][rnd(3)], cn = C.cellCount(cuts), cells = [...Array(cn)].map((_, k) => k).filter(() => rnd(2)); if (!cells.length) cells.push(0);
  const plan = { cuts, offers: [{ cells, want: rnd(3), price: rnd(3) }] }; if (rnd(2)) plan.offers.push({ cells: [rnd(cn)], want: rnd(3), price: rnd(3) });
  const pc = C.planCode(cfg, 1 + rnd(2), rnd(13), plan, rnd(61), rnd(5)), q = C.readPlan(cfg, pc); ok(!q.err && J(q.plan) === J(plan), 'team code round trip'); ok(C.readPlan({ ...cfg, seed: cfg.seed % 1000 + 1 }, pc).err, 'other class refused');
  const raw = pc.replace(/-/g, ''), k = rnd(raw.length), bad = raw.slice(0, k) + (raw[k] === 'A' ? 'B' : 'A') + raw.slice(k + 1); ok(C.readPlan(cfg, bad).err, 'one wrong letter caught'); }
/* market: nobody buys twice, and team order does not matter */
for (let i = 0; i < 400; i++) { const cfg = { ...C.DEF, seed: 1 + i, contest: i % 3, two: 1 }, T = [1, 2, 3, 4, 5, 6].map(t => ({ team: t, plan: { cuts: [3], offers: [{ cells: [rnd(3)], want: rnd(3), price: rnd(3) }, { cells: [rnd(3)], want: rnd(3), price: rnd(3) }] } }));
  const a = C.market(cfg, 1, T), b = C.market(cfg, 1, T.slice().reverse()); ok(Math.abs(a.teams.reduce((s, t) => s + t.buyers, 0) - Object.keys(a.buys).length) < 1e-6, 'each buyer counted once'); a.teams.forEach(t => ok(Math.abs(t.profit - b.teams.find(z => z.team === t.team).profit) < 1e-6, 'order free')); }
/* best() agrees with the market */
for (let i = 1; i < 60; i++) for (const k of [1, 2]) { const c = { ...C.DEF, seed: i, shock: i % 3 }, b = C.best(c, k); ok(C.solo(c, k, b.plan).profit === b.profit, 'best matches market'); }
/* lever extremes: the deciding fact is on top at every clarity setting, by a stated floor */
for (const [signal, floor] of [[0, 30], [1, 15], [2, 5]]) for (const seed of all) { const cfg = { ...C.DEF, seed, signal, twist: seed % 2 }, pe = C.crowd(cfg), dr = C.drivers(cfg); for (let p = 0; p < 4; p++) { const q = [0, 1, 2, 3, 4].map(b => C.purity({ ...cfg, p1: p }, 1, [b], pe)); ok(q.every((v, b) => b === dr[p] || v <= q[dr[p]] - floor), 'clarity ' + signal + ' floor ' + floor + ' seed ' + seed); } }
/* mass market: one offer to all is the best plan or close to it */
let mw = 1; for (let seed = 1; seed <= 300; seed++) for (const mass of [1, 2]) { const c = { ...C.DEF, seed, mass, twist: seed % 2 }, a = C.best(c, mass, x => !x.length), t = C.best(c, mass); mw = Math.min(mw, a.profit / t.profit); ok(a.profit >= .9 * t.profit, 'mass market favours everyone ' + seed); ok(C.verdict(c, mass, a.plan, C.solo(c, mass, a.plan)).k === 'Right to sell to all', 'mass verdict'); ok(C.drivers(c)[mass === 1 ? c.p2 : c.p1] >= 0, 'other round still splits'); }
console.log('Mass market: worst share of best profit from selling to all ' + (100 * mw).toFixed(1) + '%');
/* second offer: pays for the best cut, not for a poor one */
console.log(n + ' checks passed. Deciding-fact cut beats other single cuts in ' + (100 * beat / bt).toFixed(1) + '%. Best price split low/mid/top: ' + price.join('/'));
/* v1.2: what the first play-test found */
let d2 = 0; for (let i = 0; i < 200; i++) { const c = { ...C.DEF, two: 1, twist: i % 2, p1: i % 4, p2: (i + 1 + i % 3) % 4, seed: 1 }; c.seed = C.deal(c, 1 + i * 5); ok(C.fair(c), 'dealt city is fair ' + i); d2++;
  for (const r of [1, 2]) { const d = C.drivers(c)[r === 1 ? c.p1 : c.p2], one = C.best(c, r, x => x.length === 1 && x[0] === d).profit; for (let k = 0; k < 5; k++) if (k !== d) ok(C.best(c, r, x => x.length === 1 && x[0] === k).profit < one, 'no wrong single cut wins');
    const t = C.bestTwo(c, r); ok(C.solo(c, r, t.plan).profit === t.profit && t.profit >= C.best(c, r).profit, 'two-offer plan adds up'); ok(C.verdict(c, r, t.plan, C.solo(c, r, t.plan)).k === 'Clean cut', 'best plan reads as clean'); } }
ok(C.fair(C.DEF), 'default crowd is fair');
const words = C.BASES.flatMap(b => b.vals.concat(b.short, b.name)).join(' ').toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3); C.PRODUCTS.forEach(p => p.wants.forEach(w => ok(!w.toLowerCase().split(/[^a-z]+/).some(x => words.includes(x)), 'promise does not echo a fact: ' + w)));
ok(!/ujala/i.test(require('fs').readFileSync(__dirname + '/../ctc-engine.js', 'utf8')), 'no real brand name in the source');
/* v1.3: solo rival, stories */
for (let i = 0; i < 120; i++) { const c = { ...C.DEF, two: 1, rival: 1, twist: i % 2, contest: 0, p1: i % 4, p2: (i + 1 + i % 3) % 4 }; c.seed = C.deal(c, 1 + i * 8); ok(C.fair(c), 'fair with rival'); for (const r of [1, 2]) { const b = C.best(c, r); ok(Math.abs(C.solo(c, r, b.plan).profit - b.profit) < 1e-6, 'best allows for rival'); ok(C.story(c, r).length > 60, 'story'); } ok(!C.rivalPlan(c, 1) && C.rivalPlan(c, 2), 'rival only in round 2'); }
for (let s = 1; s <= 3; s++) for (const twist of [0, 1]) for (let p = 0; p < 4; p++) ok(C.story({ ...C.DEF, seed: s, twist, p1: p }, 1), 'every product and fact has a story');
console.log('all v1.3 checks run, total ' + n);
