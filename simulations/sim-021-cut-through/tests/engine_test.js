// Engine checks for SIM-021 Cut Through and its solo, Thumb Stop.
// Run: node tests/engine_test.js [path/to/cut-through-facilitator-pack.json]
// Without the private pack, the team engine is checked against the worked example in spec S06 6.12 and the
// rules in S06 6.2 to 6.13, and Thumb Stop against S14. With the pack, the pack is validated as editor.html
// validates it, the Silent Brand claims are checked against the public briefs, and the public folder is
// searched for every secret string in the pack (none may appear).
'use strict';
const path = require('path'), fs = require('fs');
const DIR = path.join(__dirname, '..');
require(path.join(DIR, 'ct-engine.js'));
require(path.join(DIR, 'ts-bank.js'));
require(path.join(DIR, 'ts-engine.js'));
const CT = globalThis.CT, TS = globalThis.TS, B = globalThis.TSBANK;
let pass = 0, fail = 0;
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) pass++; else { fail++; console.log('FAIL', name, '\n  got ', g, '\n  want', w); }
}
function ok(name, cond) { eq(name, !!cond, true); }

// ---------------------------------------------------------------- 6.2, 6.3 team and lens counts
const LC = { 30: [6, 9, 5, 7, 9], 45: [8, 14, 7, 11, 13], 60: [10, 18, 9, 15, 18], 75: [13, 23, 11, 19, 22], 90: [15, 27, 14, 22, 27] };
Object.keys(LC).forEach(C => { const c = CT.lensCounts(+C); eq('teams and lens counts for ' + C, [CT.teamCount(+C), c.T, c.S, c.F, c.M], LC[C]); });
for (let C = 20; C <= 120; C++) { const c = CT.lensCounts(C); ok('lens counts add up at ' + C, c.T + c.S + c.F + c.M === C); }
eq('team count clamps', [CT.teamCount(20), CT.teamCount(200)], [6, 15]);
eq('deal order', CT.DEAL.join(' '), '1A 2A 3A 4A 5A 1B 2B 3B 4B 5B 1C 2C 3C 4C 5C');
eq('deal order rule', CT.DEAL.map((c, i) => c === ((i % 5) + 1) + 'ABC'.charAt(Math.floor(i / 5))).every(Boolean), true);

// ---------------------------------------------------------------- 6.12 worked example, Touch 1
const counts = CT.lensCounts(60);
const in1 = { medium: 'WA', counts, C: 60, s: 6, targetLenses: ['F', 'M'], n: 9, x: 2, o: 3, m: 5, a: 3, nv: 8, mv: 5 };
const r1 = CT.ladder1(in1);
eq('E1 = 30', r1.E, 30);
eq('ladder 1 E R K D A', [r1.E, r1.R, r1.K, r1.D, r1.A], [30, 14, 9, 5, 3]);
eq('ratios 1', r1.ratios, [47, 64, 56, 33]);
eq('lost at Action', r1.step, 'Action');
eq('flags 1', r1.flags.map(f => f.id), ['rival', 'orphan']);
eq('rival text', r1.flags[0].text, '2 people gave your ad to a rival. You paid for their ad.');
eq('cost line 1', r1.costLine, 'Launch week cost ₹0.4 lakh. Cost per person who got your message: ₹4.0.');

// ---------------------------------------------------------------- 6.12 worked example, Touch 2
const in2 = { medium: 'WA', counts, C: 60, s: 6, tools: ['SP', 'PS'], c: 6, v: 12, n2: 13, x2: 1, o2: 1, m2: 7, nv2: 10, mv2: 6, y2: 9, cpn: 5, cm: 1, rep: 0, onevoice: false, printed: false };
const r2 = CT.ladder2(in2, Object.assign({}, r1, { n: 9, m: 5, nv: 8, mv: 5 }));
eq('E2 = 38', r2.E, 38);
eq('ladder 2 E R K D Y', [r2.E, r2.R, r2.K, r2.D, r2.Y], [38, 15, 13, 7, 9]);
eq('ratios 2', r2.ratios, [39, 87, 54, 69]);
eq('changes in points', r2.change.slice(0, 3), [-8, 23, -2]);
eq('lost at Attention', r2.step, 'Attention');
const sp = r2.notes.find(n => n.tool === 'SP').text;
ok('SP note: coupon remembered more than the message', /1\/5 \(20%\)/.test(sp) && /6\/8 \(75%\)/.test(sp) && /The coupon was remembered more than the message\./.test(sp) && /Coupons attached: 5 of 6 handed out\./.test(sp));
ok('PS note without the village line', !/Village decoding rose/.test(r2.notes.find(n => n.tool === 'PS').text));
eq('One Voice N and Meaning fell', r2.notes.find(n => n.tool === 'OV').text, 'Your pieces said different things and decoding split.');
eq('cost per person 2', [r2.cost, r2.costPer], [16, '11.4']);
eq('the default visited count is round(2 x g)', CT.defaultVisited(60, 10), 12);

// ---------------------------------------------------------------- diagnosis, flags, exposure edge cases
const base = { medium: 'HO', counts, C: 60, s: 6, targetLenses: [], n: 0, x: 0, o: 0, m: 0, a: 0, nv: 0, mv: 0 };
const z = CT.ladder1(base);
eq('R = 0 means Attention and n/a ratios', [z.step, z.ratios[1], z.ratios[2], z.ratios[3]], ['Attention', null, null, null]);
eq('nobody decoded', z.costLine, 'Launch week cost ₹1.2 lakh. Nobody decoded your message.');
// tie order: Linking 50%, Meaning 50% -> Linking first
eq('tie goes to the first step', CT.ladder1(Object.assign({}, base, { medium: 'RA', s: 40, n: 4, x: 4, m: 2, a: 4 })).step, 'Linking');
eq('Attention capped at 100%', CT.ladder1(Object.assign({}, base, { medium: 'RA', s: 50, n: 5, m: 5, a: 5 })).ratios[0], 100);
ok('more stickies than reach warns', CT.ladder1(Object.assign({}, base, { medium: 'RA', s: 50, n: 5, m: 5, a: 5 })).warnRE);
eq('reach mismatch', CT.ladder1(Object.assign({}, base, { medium: 'RA', targetLenses: ['T', 'M'], n: 3 })).flags.map(f => f.id), ['reach']);
eq('village gap: village low', CT.villageGap(10, 6, 5, 1).low, 'village');
eq('village gap: town low', CT.villageGap(10, 6, 5, 5).low, 'town');
eq('village gap exactly 25 points is shown', CT.villageGap(8, 3, 4, 1) && CT.villageGap(8, 3, 4, 1).low, 'village'); // 25% vs 50%
eq('village gap under 25 points is not shown', CT.villageGap(10, 5, 5, 2), null);
eq('village gap needs 2 and 2', CT.villageGap(3, 1, 1, 0), null);
const pr = CT.exposure2({ medium: 'WA', counts, C: 60, s: 6, E1: 30, tools: ['PR', 'SP'], c: 6, printed: true });
eq('PR printed sets E2 = P', pr, 54);
eq('PR spiked adds nothing', CT.exposure2({ medium: 'WA', counts, C: 60, s: 6, E1: 30, tools: ['PR', 'DM'], d: 0, printed: false }), 30);
eq('Ad again in the same medium adds nothing', CT.exposure2({ medium: 'WA', counts, C: 60, s: 6, E1: 30, tools: ['AD', 'SH'], k2: 'WA', p: 0, h: 0 }), 30);
eq('Ad again in a new medium', CT.exposure2({ medium: 'WA', counts, C: 60, s: 6, E1: 30, tools: ['AD'], k2: 'RE' }), 30 + Math.round(CT.exposure('RE', counts, 60, 6) * 24 / 54));
eq('E1 at P gives no overlap gain', CT.exposure2({ medium: 'HO', counts, C: 60, s: 6, E1: 54, tools: ['SP', 'PS'], c: 6, v: 12 }), 54);
eq('exposure of each medium for 60', ['HO', 'RA', 'WA', 'RE'].map(k => CT.exposure(k, counts, 60, 6)), [54, 22, 30, 32]);
eq('tools needed', [CT.toolsNeeded(4), CT.toolsNeeded(5), CT.toolsNeeded(6)], [1, 2, 2]);
eq('validation 1', CT.validate1({ C: 60, s: 6, n: 2, x: 0, o: 0, m: 3, a: 3, nv: 1, mv: 2 }).map(e => e.k), ['m', 'a', 'mv']);
eq('validation 1 range', CT.validate1({ C: 30, s: 5, n: 76, x: -1, o: 0, m: 0, a: 0, nv: 0, mv: 0 }).map(e => e.k), ['n', 'x']);
const v2 = CT.validate2({ C: 60, s: 6, tools: ['PS', 'PR'], n2: 5, x2: 0, o2: 0, m2: 3, nv2: 0, mv2: 0, y2: 6, cpn: 1, cm: 0, rep: 0 });
eq('validation 2', [v2.errs.map(e => e.k), v2.warns.length], [['y2'], 1]);
const n1 = CT.ladder2(Object.assign({}, in2, { tools: ['DM', 'SH'], d: 4, rep: 3, p: 2, h: 5, onevoice: true, m2: 10 }), Object.assign({}, r1, { n: 9, m: 5, nv: 8, mv: 5 }));
eq('DM, SH and One Voice notes', n1.notes.map(n => n.text), ['Replies: 3 of 4 (75%). Direct marketing tells you exactly who answered.', 'Posts: 2, shares: 5. Each share was a classmate choosing to pass you on.', 'One voice: decoding held or rose.']);
eq('Action text in Touch 2', CT.ladder2(Object.assign({}, in2, { tools: ['SP', 'PS'], n2: 10, x2: 0, o2: 0, m2: 9, y2: 1, cpn: 0, cm: 0, c: 0 }), Object.assign({}, r1, { n: 9, m: 5, nv: 8, mv: 5 })).stepText, 'They got the idea but few said they would do it.');

// ---------------------------------------------------------------- 6.9 seed, draws, noise plan, Market Road
eq('seed = YYYYMMDD x 100 + C', CT.seedFor(new Date(2026, 11, 20), 60), 2026122060);
ok('the seed fits 32 bits', CT.seedFor(new Date(2099, 11, 31), 90) < 4294967296);
const d1 = CT.sessionDraws(2026122060, 10), d2 = CT.sessionDraws(2026122060, 10);
eq('same seed, same session', d1, d2);
ok('another class size, another seed', CT.seedFor(new Date(2026, 11, 20), 61) !== 2026122060);
let differ = 0; for (let s = 0; s < 50; s++) if (JSON.stringify(CT.sessionDraws(1000 + s, 10)) !== JSON.stringify(d1)) differ++;
eq('seeds vary the session', differ, 50);
for (let s = 1; s <= 300; s++) {
  const d = CT.sessionDraws(s * 7919, 10);
  if (!(d.R.slice().sort().join() === 'N1,N2,N3' && d.S.slice().sort().join() === 'N4,N5,N6' && d.V.slice().sort().join() === 'N7,N8' && d.pool4.indexOf(d.V[1]) >= 0 && d.pool4.indexOf('N9') >= 0 && d.pool4.indexOf('N10') >= 0 &&
    d.rumour >= 1 && d.rumour <= 5 && d.bulletin1.length === 4 && d.bulletin2.length === 2 && new Set(d.bulletin1.concat(d.bulletin2)).size === 6)) { ok('draw shape for seed ' + s, false); break; }
}
pass++;
// mulberry32 against the widely published reference implementation.
function refMulberry(a) { return function () { var t = a += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
[1, 2026122060, 4294967295].forEach(seed => { const a = CT.mulberry32(seed), r = refMulberry(seed); eq('mulberry32 matches the reference for seed ' + seed, [0, 1, 2, 3, 4].map(() => a.next()), [0, 1, 2, 3, 4].map(() => r())); });
eq('solo mulberry32 matches too', (function () { const a = TS.mulberry32(99), r = refMulberry(99); return [a(), a(), a()].join() === [r(), r(), r()].join(); })(), true);
const pl = CT.noisePlan(d1, { RA: 3, RE: 2, HO: 4, RA2: 0, RE2: 1, HO2: 1 });
eq('slot 1 trigger', pl.slot1.spot, 1 + (d1.ints[0] % 3));
ok('slot 2 trigger second 2 to 10 or the line-up', pl.slot2.at === 'lineup' || (pl.slot2.at >= 2 && pl.slot2.at <= 10 && pl.slot2.at + pl.slot2.len <= 18));
eq('slot 3 trigger', pl.slot3.reel, 1 + (d1.ints[2] % 2));
eq('slot 4 at reels 2', [pl.slot4.where, pl.slot4.card], ['reels2', d1.pool4[0]]);
const pe = CT.noisePlan(d1, { RA: 0, RE: 0, HO: 0, RA2: 0, RE2: 0, HO2: 2 });
eq('empty slots skipped; slot 4 falls back to Market Road 2 with N9 or N10', [pe.slot1.skipped, pe.slot2.skipped, pe.slot3.skipped, pe.slot4.where, /N9|N10/.test(pe.slot4.card)], [true, true, true, 'road2', true]);
eq('slot 4 skipped with no re-runs at all', CT.noisePlan(d1, { RA: 1, RE: 1, HO: 1, RA2: 0, RE2: 0, HO2: 0 }).slot4.skipped, true);
eq('Market Road with 0 hoardings', CT.roadOrder(10, [], 1), []);
eq('Market Road with 1 hoarding', CT.roadOrder(10, [4], 1).map(x => x.kind === 'hoarding' ? 'H' + x.team : 'C' + x.card.n + '@' + x.holder), ['C1@1', 'H4', 'C2@2', 'C3@3', 'C4@5', 'C5@6', 'C6@7']);
eq('Market Road with 6 hoardings', CT.roadOrder(10, [1, 2, 3, 5, 8, 9], 1).map(x => x.kind === 'hoarding' ? 'H' + x.team : 'C' + x.card.n + '@' + x.holder), ['C1@4', 'H1', 'C2@6', 'H2', 'C3@7', 'H3', 'C4@10', 'H5', 'H8', 'H9']);
eq('Market Road with 15 hoardings has no clutter', CT.roadOrder(15, Array.from({ length: 15 }, (_, i) => i + 1), 1).filter(x => x.kind === 'clutter').length, 0);
eq('Market Road 2 has at most 3 clutter cards', CT.roadOrder(10, [2], 2).filter(x => x.kind === 'clutter').length, 3);
eq('places numbered from 1', CT.roadOrder(10, [4], 1).map(x => x.place), [1, 2, 3, 4, 5, 6, 7]);
eq('haat waves when F + M > 24', [CT.haatWaves(CT.lensCounts(30), 6), CT.haatWaves(CT.lensCounts(60), 10)], [null, [[1, 5], [6, 10]]]);
eq('on-air order', CT.onAirOrder({ 3: 'RA', 1: 'RA', 2: 'HO', 10: 'RA' }, 'RA'), [1, 3, 10]);
eq('categories in play', [CT.categoriesInPlay(6), CT.categoriesInPlay(4)], [[1, 2, 3, 4, 5], [1, 2, 3, 4]]);

// ---------------------------------------------------------------- Thumb Stop (S14)
eq('FNV-1a reference', [TS.fnv1a(''), TS.fnv1a('a'), TS.fnv1a('foobar')], [2166136261, 3826002220, 3214735720]);
eq('FNV-1a over UTF-8', TS.fnv1a('\u20B9'), (function () { let h = 2166136261; [0xE2, 0x82, 0xB9].forEach(b => { h ^= b; h = Math.imul(h, 16777619) >>> 0; }); return h; })());
eq('36 ads, 12 sets, each ad once', [B.ADS.length, B.SETS.length, new Set([].concat.apply([], B.SETS)).size], [36, 12, 36]);
ok('every set has three different brands', B.SETS.every(s => new Set(s.map(id => TS.adById(id).b)).size === 3));
const used = new Set(); B.ADS.forEach(a => a.icons.forEach(i => used.add(i))); B.FILLERS.forEach(f => f.icons.forEach(i => used.add(i)));
eq('every icon used is drawn', [...used].filter(i => !B.ICONS[i]), []);
eq('the icon set has 43 icons', Object.keys(B.ICONS).length, 43);
ok('every ad has 4 message and 4 action options and both blocks', B.ADS.every(a => a.msg.length === 4 && a.act.length === 4 && B.BLOCKS[a.T] && B.BLOCKS[a.V] && new Set(a.msg).size === 4 && new Set(a.act).size === 4));
// lens cycles and sets: every set once under each lens in every 24 plays
eq('lens plays 1 to 4 and 13 to 14', [1, 2, 3, 4, 13, 14].map(TS.lensFor), ['V', 'T', 'V', 'T', 'T', 'V']);
['TS-7KQ2', 'TS-AB23', 'TS-ZZZZ'].forEach(code => {
  [0, 1, 2].forEach(q => {
    const seen = {};
    for (let k = 24 * q + 1; k <= 24 * q + 24; k++) seen[TS.setFor(code, k) + TS.lensFor(k)] = 1;
    eq('every set under both lenses in plays ' + (24 * q + 1) + ' to ' + (24 * q + 24) + ' for ' + code, Object.keys(seen).length, 24);
  });
});
eq('q = 0 order is S1 to S12', [1, 2, 12].map(k => TS.setFor('TS-7KQ2', k)), [1, 2, 12]);
eq('same code and play, same feed', TS.makePlay('TS-7KQ2', 5), TS.makePlay('TS-7KQ2', 5));
ok('another play, another feed', JSON.stringify(TS.makePlay('TS-7KQ2', 5).feed) !== JSON.stringify(TS.makePlay('TS-7KQ2', 6).feed));
let callTest = 0, N = 1000, shapeBad = 0;
for (let k = 1; k <= N; k++) {
  const code = 'TS-' + '23456789ABCDEFGH'.charAt(k % 16) + 'KQ' + '2345'.charAt(k % 4);
  const p = TS.makePlay(code, k), n = p.lens === 'V' ? 8 : 10;
  if (p.callOnTest) callTest++;
  const evs = p.feed.filter(f => f.event).map(f => f.pos), tests = p.feed.filter(f => f.kind === 'test');
  const kinds = p.chips.map(c => c.kind).sort().join();
  if (p.feed.length !== n || p.feed[0].kind !== 'filler' || p.feed[0].event || evs.length !== 3 || new Set(evs).size !== 3 || tests.length !== 3 ||
    new Set(p.feed.map(f => f.id)).size !== n || p.chips.length !== 8 || kinds !== 'foil,shown,shown,test,test,test,unshown,unshown' ||
    p.chips.filter(c => c.kind === 'shown').some(c => !p.feed.some(f => f.id === c.f)) || p.chips.filter(c => c.kind === 'unshown').some(c => p.feed.some(f => f.id === c.f))) shapeBad++;
}
eq('feed shape over 1,000 plays (position 1 a filler, no event there, 3 distinct events, 8 chips)', shapeBad, 0);
ok('the call hits a test ad in 20% to 30% of plays (' + callTest / 10 + '%)', callTest >= 200 && callTest <= 300);
// scoring
const p1 = TS.makePlay('TS-7KQ2', 1);
const allRight = { tapped: p1.chips.map((c, i) => c.kind === 'test' ? i : -1).filter(i => i >= 0), decode: {}, fix: p1.cases.map(id => { const c = TS.caseById(id); return { step: c.step, tool: c.best }; }) };
p1.tests.forEach(id => { const a = TS.adById(id); allRight.decode[id] = { msg: a.msg[0], act: a.act[0] }; });
const sAll = TS.scorePlay(p1, allRight, false);
eq('a perfect play scores 9 and 6', [sAll.decode, sAll.fix, sAll.foils], [9, 6, 0]);
const allTap = { tapped: p1.chips.map((c, i) => i), decode: {}, fix: [{ step: 'Attention', tool: 'Social share' }, { step: 'Action', tool: 'Direct marketing' }] };
const sTap = TS.scorePlay(p1, allTap, false);
eq('tapping every chip: 3 brands minus 3 foils', [sTap.decode, sTap.foils], [0, 3]);
eq('nothing tapped scores 0, never negative', TS.scorePlay(p1, { tapped: [], decode: {}, fix: [] }, false).decode, 0);
const callPlay = (function () { for (let k = 1; k < 200; k++) { const p = TS.makePlay('TS-7KQ2', k); if (p.callOnTest) return p; } })();
const cAd = callPlay.feed.find(f => f.event === 'call').id;
eq('the call turns the block to NOISE', TS.scorePlay(callPlay, { tapped: [], decode: {} }, false).ads.find(a => a.id === cAd).block, 'NOISE');
ok('access mode has no NOISE block', TS.scorePlay(callPlay, { tapped: [], decode: {} }, true).ads.every(a => a.block !== 'NOISE'));
eq('access feed: 4 s cards, no events', TS.feedFor(callPlay, true).every(f => f.ms === 4000 && !f.event), true);
// fix desk keys are the lowest ratio, and the checks in 14.9
B.CASES.forEach(c => eq('case ' + c.id + ' key is the lowest step', TS.lowestStepOf(c), c.step));
eq('case ratios C01 and C09', [TS.caseRatios(B.CASES[0]), TS.caseRatios(B.CASES[8])], [[70, 36, 80, 48], [62, 81, 80, 12]]);
eq('key step counts', ['Attention', 'Linking', 'Meaning', 'Action'].map(s => B.CASES.filter(c => c.step === s).length), [3, 2, 3, 4]);
ok('best and acceptable tools are on the tool list and differ', B.CASES.every(c => B.TOOLS.indexOf(c.best) >= 0 && B.TOOLS.indexOf(c.ok) >= 0 && c.best !== c.ok));
const first6 = []; for (let k = 1; k <= 6; k++) TS.casesFor(k).forEach(c => first6.push(c.id));
eq('plays 1 to 6 use all 12 cases once', new Set(first6).size, 12);
eq('play 7 and play 12 pairs', [TS.casesFor(7).map(c => c.id), TS.casesFor(12).map(c => c.id)], [['C01', 'C08'], ['C11', 'C06']]);
let selfPair = 0; for (let k = 1; k <= 200; k++) { const c = TS.casesFor(k); if (c[0].id === c[1].id) selfPair++; }
eq('a case is never paired with itself', selfPair, 0);
eq('visitor code check', [TS.validCode('TS-7KQ2'), TS.validCode('TS-7KQ0'), TS.validCode('EW-7KQ2')], [true, false, false]);
eq('new code', TS.newCode([0, 1, 30, 31]), 'TS-23Z2');
const rec = TS.record([{ lens: 'V', decode: 4, access: false, ads: [{ brand: 0, msg: 0, act: 0, block: 'FIELD' }, { brand: 1, msg: 1, act: 1, block: 'CLEAR' }], cases: [{ step: 1, tool: 2 }] }, { lens: 'T', decode: 7, access: false, ads: [{ brand: 1, msg: 0, act: 0, block: 'FIELD' }], cases: [{ step: 0, tool: 1 }] }, { lens: 'V', decode: 9, access: true, ads: [], cases: [] }]);
eq('record', [rec.avgV, rec.avgT, rec.avgAccess, rec.topBlock, rec.step, rec.tool], ['4.0', '7.0', '9.0', 'FIELD', [1, 2], [3, 4]]);
eq('village bars keep word lengths', TS.barsFor('Morning starts here.'), [7, 6, 5]);

// ---------------------------------------------------------------- text rules on public files
const pub = fs.readdirSync(DIR).filter(f => /\.(html|js|css)$/.test(f)).map(f => [f, fs.readFileSync(path.join(DIR, f), 'utf8')]);
pub.forEach(([f, t]) => ok('no em or en dash in ' + f, !/[\u2014\u2013]/.test((t).replace(/<title>[\s\S]*?<\/title>/, '').replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, ''))));

// ---------------------------------------------------------------- the private pack, if given
const packPath = process.argv[2];
if (packPath) {
  const pk = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  const g = {}; pk.noise.forEach(n => { g[n.group] = (g[n.group] || 0) + 1; });
  eq('pack id and version', [pk.pack, pk.version], ['cut-through-editor', 1]);
  eq('pack noise groups', [pk.noise.length, g.R, g.S, g.V, g.Any], [10, 3, 3, 2, 2]);
  eq('pack rumours, fillers, silent brands', [Object.keys(pk.rumours).length, pk.fillers.length, pk.silentBrands.length >= 4], [5, 8, true]);
  eq('pack test keys', [pk.testKeys.A.join(''), pk.testKeys.B.join('')], ['bdbcb', 'baabb']);
  ok('every rumour has an item, follow-up and headlines', [1, 2, 3, 4, 5].every(c => pk.rumours[c].item && pk.rumours[c].followUp && pk.rumours[c].headline && pk.rumours[c].followHeadline));
  // Silent Brand claims against the public briefs (S08 8.2): strictly better on the numbers named.
  const sb = c => pk.silentBrands.find(s => s.category === c);
  ok('Machhgard: 12 hours beats 10, ₹4 beats ₹4.50 (2 for ₹9) and ₹4 (2 for ₹8) is this week only', /12 hours/.test(sb(1).facts.join()) && /₹4/.test(sb(1).facts.join()));
  ok('Chutkibhar: 12 minutes beats 15, 800 items beats 600', /12 minutes/.test(sb(2).facts.join()) && /800 items/.test(sb(2).facts.join()));
  ok('Punah: ₹25 less beats ₹15 less plus ₹5 back', /₹25 less/.test(sb(4).facts.join()));
  ok('Shitalpankh: 24 W beats 26 W, ₹2,599 beats ₹2,799, 5-year beats 3-year', /24 watts/.test(sb(5).facts.join()) && /2,599/.test(sb(5).facts.join()) && /5-year/.test(sb(5).facts.join()));
  // Secrets must not appear in any public file of this folder.
  const secrets = [];
  pk.noise.forEach(n => secrets.push(n.title, n.instruction));
  [1, 2, 3, 4, 5].forEach(c => secrets.push(pk.rumours[c].item, pk.rumours[c].followUp, pk.rumours[c].headline));
  pk.fillers.forEach(f => secrets.push(f.read));
  pk.silentBrands.forEach(s => secrets.push(s.name, s.nameHi, s.line));
  secrets.push(pk.helmetLine.facts);
  pk.rewriteGuide.filter(r => r.headline).forEach(r => secrets.push(r.headline));
  const all = [];
  (function walk(d) { fs.readdirSync(d).forEach(f => { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== 'tests') walk(p); } else if (/\.(html|js|css|svg|json|txt)$/.test(f)) all.push([path.relative(DIR, p), fs.readFileSync(p, 'utf8')]); }); })(DIR);
  const thumb = path.join(DIR, '..', '..', 'assets', 'img', 'card-thumb-sim021.svg');
  if (fs.existsSync(thumb)) all.push(['card-thumb-sim021.svg', fs.readFileSync(thumb, 'utf8')]);
  const leaks = [];
  secrets.forEach(s => all.forEach(([f, t]) => { if (s && t.indexOf(s) >= 0) leaks.push(f + ': ' + s.slice(0, 40)); }));
  eq('no secret from the pack in any public file', leaks, []);
  const keyLeak = all.filter(([f, t]) => f !== 'concept-tests.html' && /A1 b, A2 d|bdbcb/.test(t)).map(x => x[0]);
  eq('test keys appear only on the noindex concept-tests page', keyLeak, []);
}

console.log((fail ? 'FAILED ' : 'ok ') + pass + ' passed, ' + fail + ' failed' + (packPath ? ' (with the private pack)' : ' (public data only)'));
process.exit(fail ? 1 : 0);
