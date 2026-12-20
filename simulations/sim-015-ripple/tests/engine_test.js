// Engine checks for SIM-015 Ripple (class game, Day book) and its solo, Trace.
// Run: node tests/engine_test.js [path/to/ripple-facilitator-pack.json]
// Without the private facilitator file, the decoding is checked on a synthetic pack below whose philosophy codes,
// truths and fit values are invented for testing and share nothing with the class pack.
// With the facilitator file, the worked example of the spec (S06 6.11: Payonidhi and Shwetrang) is replayed from the
// file, clip by clip, using the file's quick stance key, and every figure is checked.
'use strict';
const path = require('path'), fs = require('fs');
const DIR = path.join(__dirname, '..');
require(path.join(DIR, 'ripple-engine.js'));
require(path.join(DIR, 'daybook.js'));
require(path.join(DIR, 'trace-bank.js'));
require(path.join(DIR, 'trace-engine.js'));
const R = globalThis.RIPPLE, DB = globalThis.DAYBOOK, BANK = globalThis.TRACE_BANK, TR = globalThis.TRACE;
let pass = 0, fail = 0;
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) pass++; else { fail++; console.log('FAIL', name, '\n  got ', g, '\n  want', w); }
}
function ok(name, cond) { eq(name, !!cond, true); }

// ---------------------------------------------------------------- 1, 2: public card table
eq('25 cards with the right ids', R.CARDS.map(c => c.id), ['S1-1','S1-2','S1-3','S1-4','S1-5','S1-6','S1-7','S1-8','S2-1','S2-2','S2-3','S2-4','S2-5','S2-6','S2-7','S2-8','S3-1','S3-2','S3-3','S3-4','S3-5','S3-6','S3-7','S3-8','S3-9']);
eq('hand sizes 8, 8, 9', [1, 2, 3].map(s => R.hand(s).length), [8, 8, 9]);
R.CARDS.forEach(c => {
  ok(c.id + ' has title, text, mix, line, target', c.title && c.text && c.mix && c.line && c.to && c.tgt.length);
  ok(c.id + ' text is 30 words or fewer (' + c.text.split(/\s+/).length + ')', c.text.split(/\s+/).length <= 30);
  ok(c.id + ' line is Goods, Service or Firm-wide', ['Goods', 'Service', 'Firm-wide'].includes(c.line));
  ok(c.id + ' has no philosophy field', !('phil' in c));
});
[1, 2, 3].forEach(s => ok('hand ' + s + ' has at least four cards with no icon', R.hand(s).filter(c => !c.icons.length).length >= 4));
eq('[MILK] cards', R.CARDS.filter(c => c.icons.includes('MILK')).map(c => c.id), ['S1-1','S1-3','S2-2','S3-1','S3-2','S3-3','S3-6','S3-7']);
eq('[SHELF] cards', R.CARDS.filter(c => c.icons.includes('SHELF')).map(c => c.id), ['S1-3','S1-5','S2-3','S2-6','S3-3']);
eq('service-line cards', R.CARDS.filter(c => c.line === 'Service').map(c => c.id), ['S1-7','S2-7','S2-8','S3-7','S3-8']);

// ---------------------------------------------------------------- 11: phase timings
[30, 60, 90].forEach(L => eq('season totals in the ' + L + ' layout', [1, 2, 3].map(s => R.seasonTotal(s, L)), [780, 660, 720]));
eq('90 layout clips', [1, 2, 3].map(s => R.timings(s, 90).clips), [90, 90, 90]);
eq('90 layout truth', [1, 2, 3].map(s => R.timings(s, 90).truth), [90, 60, 60]);
eq('60 layout phases Summer', R.timings(1, 60), { open: 150, ripples: 90, answer: 240, callout: 120, breaking: 0, clips: 60, truth: 120 });
eq('BREAKING only in Winter', [1, 2, 3].map(s => R.timings(s, 60).breaking), [0, 0, 60]);
eq('firms per layout', [30, 60, 90].map(L => R.LAYOUTS[L].firms), [3, 4, 5]);
eq('actor teams per layout', [30, 60, 90].map(L => R.LAYOUTS[L].teams.length), [4, 8, 11]);

// ---------------------------------------------------------------- company rule and limits (S06 6.5, 6.6)
eq('Summer company rule', [['S1-1', 'S1-3'], ['S1-1', 'S1-2'], ['S1-3', 'S1-7'], ['S1-3']].map(k => R.companyRule(1, k)), [-1, 1, 0, 0]);
eq('Monsoon company rule', [['S2-1', 'S2-6'], ['S2-4', 'S2-1'], ['S2-3', 'S2-8'], ['S2-4']].map(k => R.companyRule(2, k)), [-2, 0, 0, 1]);
eq('Winter company rule', [['S3-6', 'S3-9'], ['S3-5', 'S3-9'], ['S3-3']].map(k => R.companyRule(3, k)), [0, -1, 0]);
eq('limits into Monsoon', R.limitsFor(2, { CO: -2, SU: -2, IN: -2, CU: 0, PU: 0 }), { noMilk: true, milkLifted: false, noShelf: true, oneCard: true });
eq('milk limit lifted in Winter', R.limitsFor(3, { CO: 0, SU: -3, IN: -1, CU: 0, PU: 0 }), { noMilk: false, milkLifted: true, noShelf: false, oneCard: false });

// ---------------------------------------------------------------- call-out entry mechanics (S06 6.9)
let e = R.blankEntry();
['N', 'D', 'E'].forEach(x => R.tapForce(e, x));
eq('a third force tap replaces the oldest', e.F, ['D', 'E']);
R.tapForce(e, 'E'); eq('tapping a chosen force removes it', e.F, ['D']);
['S1-1', 'S1-3', 'S1-7'].forEach(id => R.tapCard(e, id));
eq('cards capped at 2', e.K, ['S1-3', 'S1-7']);
R.setFlag(e, 'oneCard', true); eq('1 card flag keeps the newest card', e.K, ['S1-7']);
R.tapCard(e, 'S1-2'); eq('1 card flag: a new tap replaces', e.K, ['S1-2']);
e = R.blankEntry(); R.setFlag(e, 'noMilk', true); R.tapCard(e, 'S1-3');
eq('warning, not a block, for a barred [MILK] card', [e.K, R.warnings(1, e).length], [['S1-3'], 1]);
e = R.blankEntry(); R.setFlag(e, 'noMilk', true); R.tapCard(e, 'S3-6');
eq('no [MILK] warning in Winter', R.warnings(3, e), []);
eq('market news', R.marketNews({ 1: { 4: { F: [], K: ['S1-3', 'S1-7'], flags: {} } } }, 2, 4)[3], { firm: 'Gorasvi', titles: ['Small packs', 'Early rounds'] });

// ---------------------------------------------------------------- synthetic pack (invented codes, not the class pack)
function synthPack() {
  const ph = ['M', 'S', 'P', 'W', 'Q', 'M', 'S', 'P', 'W'];
  return {
    format: 'ripple-facilitator-pack', schemaVersion: 1,
    seasons: [1, 2, 3].map(s => ({ id: s, name: 'X', truth: s === 1 ? ['E', 'T'] : s === 2 ? ['D', 'C'] : ['N', 'L'],
      cards: R.hand(s).map((c, i) => ({ id: c.id, phil: ph[i] })), fit: { P: 0, Q: 1, S: -1, M: 1, W: -1 }, diagram: [] })),
    rumour: { season: 3, shieldPU: 2, shieldCard: 'S3-1', cuLoss: -2, headline: 'TEST HEADLINE' }
  };
}
const SP = synthPack();
eq('synthetic pack passes the check', R.validatePack(SP), '');
const bad = JSON.parse(JSON.stringify(SP)); bad.seasons[2].cards.pop();
ok('a pack with 8 Winter cards is refused', /9 cards/.test(R.validatePack(bad)));
const bad2 = JSON.parse(JSON.stringify(SP)); bad2.seasons[0].truth = ['E', 'E'];
ok('a pack with a repeated truth is refused', /two different/.test(R.validatePack(bad2)));
const bad3 = JSON.parse(JSON.stringify(SP)); bad3.seasons[1].cards[0].phil = 'Z';
ok('a pack with a bad code is refused', /philosophy/.test(R.validatePack(bad3)));
ok('a non-pack is refused', R.validatePack({ a: 1 }) !== '');
const SE = { 1: { 1: { F: ['E', 'N'], K: ['S1-1', 'S1-2'], flags: {} }, 2: { F: ['E', 'T'], K: ['S1-3'], flags: {} } },
             2: { 1: { F: ['D', 'C'], K: ['S2-5', 'S2-6'], flags: {} } }, 3: { 1: { F: [], K: ['S3-9'], flags: {} } } };
const sd = R.decodeYear(SP, SE, 1);
eq('synthetic decode: chips', sd.chips.map(c => c.phil), ['M', 'S', 'Q', 'M', 'W']);
eq('synthetic decode: counts and label', [sd.counts, sd.label], [{ P: 0, Q: 1, S: 1, M: 2, W: 1 }, 'Ran mostly: Marketing']);
eq('synthetic decode: fits', sd.fits.map(f => [f.sum, f.word]), [[0, 'neutral'], [2, 'fitted'], [-1, 'against the season']]);
eq('synthetic decode: hits', sd.hits, 3);
eq('synthetic tally', R.forceTally(SE, 1, 4), { D: 0, E: 2, N: 1, T: 1, L: 0, C: 0 });
eq('synthetic season plays', R.seasonPlays(SP, SE, 1, 4), { P: 1, Q: 0, S: 1, M: 1, W: 0 });
const tie = R.decodeYear(SP, { 1: { 1: { F: [], K: ['S1-1', 'S1-2'], flags: {} } } }, 1);
eq('tie gives Mixed in the order P, Q, S, M, W', [tie.label, tie.dominant], ['Mixed: Selling, Marketing', ['S', 'M']]);
eq('self-label check', [R.selfLabelCheck(['M'], 'M'), R.selfLabelCheck(['S', 'M'], 'S'), R.selfLabelCheck(['M'], 'W')], ['Matches', 'Matches', 'Differs']);
eq('no cards gives a plain label', R.decodeYear(SP, {}, 3).label, 'No cards entered');

// ---------------------------------------------------------------- 5, 6: Day book (S06 6.10, 6.11)
const d1 = DB.compute(1, { CO: 0, SU: -1, IN: 2, CU: 2, PU: 0 });
const d2 = DB.compute(2, { CO: 0, SU: -2, IN: 4, CU: 2, PU: 1 });
const d3 = DB.compute(3, { CO: 0, SU: -1, IN: 6, CU: 1, PU: 2 });
eq('Day book Summer', [d1.L, d1.m, d1.C], [16200, 3.5, 68.0]);
eq('Day book Monsoon', [d2.L, d2.m, d2.C], [13770, 3.7, 61.1]);
eq('Day book Winter', [d3.L, d3.m, d3.C], [15600, 4.5, 84.2]);
eq('Day book year total', DB.yearTotal([d1, d2, d3]), 213.3);
eq('Day book clamps to -6 and +6', DB.compute(1, { CO: -9, SU: 8, IN: 0, CU: 0, PU: 0 }).mat, { CO: -6, SU: 6, IN: 0, CU: 0, PU: 0 });
eq('Day book limit text: SU -2 in Summer', DB.compute(1, { CO: 0, SU: -2, IN: 0, CU: 0, PU: 0 }).limits, ['Monsoon: no [MILK] cards (Suppliers at -2 or lower).']);
eq('Day book limit text: SU -2 after Monsoon', d2.limits, ['Winter: the [MILK] limit is lifted (flush season), so [MILK] cards are allowed.']);
eq('Day book no limits', d1.limits, ['Monsoon: no limits.']);
eq('Day book no limits after Winter', d3.limits, []);
eq('Day book goodwill lines', [d1.goodwill, d3.goodwill, DB.compute(1, { CO: 0, SU: 0, IN: 0, CU: 0, PU: -2 }).goodwill], ['Publics are watching', 'Publics trust you: shielded', 'Publics are hostile: exposed']);
const dc = DB.compute(2, { CO: -2, SU: 0, IN: -2, CU: -1, PU: 0 });
eq('Day book shelf and company penalties', [dc.L, dc.m], [12960, 3.2]);

// ---------------------------------------------------------------- 7, 8: Trace
const pairs = [];
for (let k = 0; k < 16; k++) { const p = TR.pairFor(k); pairs.push(p.goods + p.service); }
eq('plays 0 to 15 use 16 distinct pairs', new Set(pairs).size, 16);
eq('plays 0 to 5 never repeat a pair', new Set(pairs.slice(0, 6)).size, 6);
eq('play 16 repeats the cycle', TR.pairFor(16), TR.pairFor(0));
for (let k = 0; k < 20; k++) {
  const d = TR.deal('RT-7KQ3', k);
  [d.goods, d.service].forEach(fid => {
    const s = d.sets[fid];
    ok('play ' + k + ' ' + fid + ': 6 distinct signals', s.signals.length === 6 && new Set(s.signals).size === 6 && s.signals.every(i => i >= 0 && i < 8));
    ok('play ' + k + ' ' + fid + ': 4 replies, each once', s.replies.slice().sort().join() === '0,1,2,3');
  });
  eq('play ' + k + ' firm order', d.order[0], k % 2 === 0 ? d.goods : d.service);
}
eq('same code and play give the same draw', TR.deal('RT-7KQ3', 5), TR.deal('RT-7KQ3', 5));
ok('another code gives another draw', JSON.stringify(TR.deal('RT-7KQ3', 5).sets) !== JSON.stringify(TR.deal('RT-ABCD', 5).sets));
eq('seed uses the whole code with prefix', TR.seedFor('RT-7KQ3', 2), ('RT-7KQ3'.split('').reduce((a, c) => a + c.charCodeAt(0), 0) * 1000 + 2) % 4294967296);
eq('mulberry32 first value for seed 1', Math.round(TR.mulberry32(1)() * 1e9), 627073941);
ok('visitor codes look right', TR.validCode(TR.makeCode()) && !TR.validCode('RT-0OI1') && !TR.validCode('EW-ABCD'));
eq('spread: none with none', TR.scoreSpread('none', 'none'), 1);
eq('spread: none with an actor', TR.scoreSpread('none', ['CU']), 0);
eq('spread: {CP, CU} with {CP}', TR.scoreSpread(['CP', 'CU'], ['CP']), 1);
eq('spread: {CP, CU} with {CP, IN}', TR.scoreSpread(['CP', 'CU'], ['CP', 'IN']), 0);
eq('spread: {CP, CU} with nothing', TR.scoreSpread(['CP', 'CU'], []), 0);
eq('spread: {CP, CU} with none', TR.scoreSpread(['CP', 'CU'], 'none'), 0);

// Bank coverage (S14 14.8) and key sanity
const cc = {}, rc = {};
Object.values(BANK.FIRMS).forEach(f => {
  eq(f.id + ' has 8 signals and 4 replies', [f.signals.length, f.replies.length], [8, 4]);
  const keys = f.replies.map(r => r.key);
  ok(f.id + ' replies have 4 different keys and the unused one is the fifth', new Set(keys).size === 4 && !keys.includes(f.unused.key) && TR.PHILS.includes(f.unused.key));
  f.signals.forEach((s, i) => {
    cc[s.c] = (cc[s.c] || 0) + 1; rc[s.r] = (rc[s.r] || 0) + 1;
    ok(f.id + ' #' + (i + 1) + ' codes are valid', TR.CARRIERS.includes(s.c) && TR.ROOTS.includes(s.r) && (s.sp === 'none' || (s.sp.length >= 1 && s.sp.length <= 2 && s.sp.every(x => TR.MICRO.includes(x)))));
    ok(f.id + ' #' + (i + 1) + ' spread key never holds the carrier', s.sp === 'none' || !s.sp.includes(s.c));
    ok(f.id + ' #' + (i + 1) + ' has a reason', s.why && s.from && s.msg);
  });
  f.replies.forEach((r, i) => ok(f.id + ' reply ' + (i + 1) + ' has a reason', r.why && r.text));
});
eq('carrier counts across the bank', TR.CARRIERS.map(c => cc[c] || 0), [4, 11, 14, 7, 7, 13, 8]);
eq('root counts across the bank', TR.ROOTS.map(r => rc[r] || 0), [6, 9, 7, 12, 8, 11, 11]);
ok('carrier floor 4 and root floor 6 hold', TR.CARRIERS.every(c => cc[c] >= 4) && TR.ROOTS.every(r => rc[r] >= 6));

// A full play with every answer right, then one with known mistakes
function playAll(code, k, wrong) {
  const d = TR.deal(code, k), cur = { deal: d, answers: {}, labels: {} };
  d.order.forEach(fid => {
    const f = BANK.FIRMS[fid];
    cur.answers[fid] = d.sets[fid].signals.map(si => { const s = f.signals[si]; return { c: s.c, r: s.r, sp: s.sp === 'none' ? 'none' : [s.sp[0]] }; });
    cur.labels[fid] = d.sets[fid].replies.map(ri => f.replies[ri].key);
  });
  if (wrong) {
    const fid = d.order[0], f = BANK.FIRMS[fid], s0 = f.signals[d.sets[fid].signals[0]];
    cur.answers[fid][0] = { c: s0.c === 'NW' ? 'CO' : 'NW', r: s0.r === 'X' ? 'D' : 'X', sp: s0.sp === 'none' ? ['CO'] : 'none' };
    const l = cur.labels[fid]; const t = l[0]; l[0] = l[1]; l[1] = t;
  }
  return TR.summarise(cur);
}
const allRight = playAll('RT-7KQ3', 0, false);
eq('all-right play scores 12, 12, 12, 8', [allRight.carrier, allRight.root, allRight.spread, allRight.labels], [12, 12, 12, 8]);
const someWrong = playAll('RT-7KQ3', 3, true);
eq('one wrong signal and two swapped labels', [someWrong.carrier, someWrong.root, someWrong.spread, someWrong.labels], [11, 11, 11, 6]);
eq('mix-ups recorded', [Object.keys(someWrong.rootMix).length, Object.keys(someWrong.carrierMix).length, someWrong.wrongRoots.length], [1, 1, 1]);
const rec = TR.record({ plays: [allRight, someWrong] });
eq('record totals', [rec.plays, rec.carrier, rec.signals, rec.labels, rec.replies], [2, 23, 24, 14, 16]);
eq('top mixes', rec.top.length, 2);
const mx = TR.topMixes({ 'C>D': 3, 'E>N': 1 }, { 'PU>IN': 2 }, 2);
eq('top mix phrases', mx.map(m => m.text), ['You chose Demographic when it was Socio-cultural (3)', 'You chose Intermediaries when it was Publics (2)']);
// storage
const mem = { s: {}, getItem(k) { return this.s[k] || null; }, setItem(k, v) { this.s[k] = String(v); } };
const st = TR.load(mem); ok('first visit makes an RT- code', TR.validCode(st.code) && st.plays.length === 0);
st.plays.push(allRight); TR.save(mem, st);
eq('record survives a reload', TR.load(mem).plays.length, 1);
mem.s[TR.KEY] = '{broken'; ok('a broken record starts fresh', TR.load(mem).plays.length === 0);

// ---------------------------------------------------------------- 3, 10: public files carry no secrets, no dashes
function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? (x.name === 'tests' ? [] : walk(path.join(d, x.name))) : [path.join(d, x.name)]); }
const files = walk(DIR).filter(f => /\.(html|js|css|svg|json|txt)$/.test(f));
ok('public folder has files', files.length > 8);
const privKeys = ['phil', 'truth', 'truthNames', 'fit', 'fitWhy', 'diagram', 'rumour', 'testKeys', 'stanceKey'].map(k => '"' + k + '":');
const codeNext = /S[1-3]-[1-9]['"]?\s*[,:=]?\s*['"]?[PQSMW]['"]?(?![A-Za-z0-9-])/;
files.forEach(f => {
  const t = fs.readFileSync(f, 'utf8'), n = path.relative(DIR, f);
  privKeys.forEach(k => ok(n + ' has no private key ' + k, t.indexOf(k) < 0));
  ok(n + ' has no philosophy code next to a card id', !codeNext.test(t));
  ok(n + ' has no em-dash or en-dash', !/[\u2014\u2013]/.test(t));
});
ok('no facilitator pack in the public folder', !files.some(f => /facilitator-pack|print-pack/.test(f)));
const gamePages = ['season.html', 'daybook.html', 'trace.html', 'ripple-engine.js', 'daybook.js', 'trace-engine.js', 'trace-bank.js'];
gamePages.forEach(g => {
  const t = fs.readFileSync(path.join(DIR, g), 'utf8');
  ok(g + ' names no real company', !/\b(Amul|Blinkit|Zepto|Swiggy|Mother Dairy|Hindustan Unilever|Lifebuoy|Godrej|Nestle)\b/.test(t));
});

// ---------------------------------------------------------------- concept tests (S09): keyed option not the longest more than twice
(function () {
  const t = fs.readFileSync(path.join(DIR, 'concept-tests.html'), 'utf8');
  const items = [...t.matchAll(/<li class="q" data-key="([a-d])">[\s\S]*?<ol class="opts" type="a">([\s\S]*?)<\/ol>/g)];
  eq('ten MCQ items on the concept-test page', items.length, 10);
  let longest = [0, 0];
  items.forEach((m, i) => {
    const opts = [...m[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => x[1].replace(/<[^>]+>/g, '').trim());
    eq('item ' + (i + 1) + ' has four options', opts.length, 4);
    const k = 'abcd'.indexOf(m[1]), L = opts.map(o => o.length), mx = Math.max.apply(null, L);
    if (L[k] === mx) longest[i < 5 ? 0 : 1]++;
  });
  ok('Form A: keyed option longest at most twice (' + longest[0] + ')', longest[0] <= 2);
  ok('Form B: keyed option longest at most twice (' + longest[1] + ')', longest[1] <= 2);
  eq('keys on the page match S09', items.map(m => m[1]).join(''), 'cadbcbdaca');
})();

// ---------------------------------------------------------------- with the private pack: replay S06 6.11
const packPath = process.argv[2];
if (packPath) {
  const P = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  eq('private pack passes the check', R.validatePack(P), '');
  const headline = P.rumour.headline.replace(/^BREAKING:\s*/, '');
  files.forEach(f => ok(path.relative(DIR, f) + ' does not hold the BREAKING headline', fs.readFileSync(f, 'utf8').indexOf(headline) < 0));
  const truthNames = [].concat(...P.seasons.map(s => Object.values(s.truthNames)));
  ['season.html', 'ripple-engine.js', 'index.html', 'facilitator.html', 'printables.html'].forEach(g => {
    const t = fs.readFileSync(path.join(DIR, g), 'utf8');
    truthNames.forEach(tn => ok(g + ' does not hold the truth name "' + tn.slice(0, 24) + '"', t.indexOf(tn) < 0));
  });
  eq('truths', P.seasons.map(s => s.truth), [['N', 'D'], ['T', 'E'], ['C', 'L']]);

  // Clip engine for the replay: the quick stance key, the company rule and the Winter rumour (S06 6.6 to 6.8).
  const SK = P.stanceKey, ACT = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'];
  function move(actor, s, played, earlier) {
    const k = SK[actor][String(s)];
    const helps = k.helps.some(id => played.includes(id)) || (k.helpsIfPlayedBefore && earlier.includes(k.helpsIfPlayedBefore));
    const hurts = k.hurts.some(h => typeof h === 'string' ? played.includes(h) : (played.includes(h.id) && !h.unless.some(u => played.includes(u))));
    if (helps && hurts) return 0; // the Speaker decides; the worked examples never need it
    if (helps) return 1;
    if (hurts || k.urgent) return -1;
    return 0;
  }
  function replay(plays) { // plays: [[ids s1], [ids s2], [ids s3]]
    const mat = { CO: 0, SU: 0, IN: 0, CU: 0, PU: 0 }, out = [], earlier = [];
    for (let s = 1; s <= 3; s++) {
      const played = plays[s - 1], lim = R.limitsFor(s, mat);
      played.forEach(id => {
        const c = R.card(id);
        ok('season ' + s + ' card ' + id + ' is legal', !(lim.noMilk && c.icons.includes('MILK')) && !(lim.noShelf && c.icons.includes('SHELF')));
      });
      ok('season ' + s + ' card count is legal', played.length === (lim.oneCard ? 1 : 2));
      const rumourHit = s === P.rumour.season && mat.PU < P.rumour.shieldPU && !played.includes(P.rumour.shieldCard);
      const d = { CO: R.companyRule(s, played), SU: 0, IN: 0, CU: 0, PU: 0 };
      ACT.forEach(a => { d[R.ACTORS[a].track] += move(a, s, played, earlier); });
      if (rumourHit) d.CU += P.rumour.cuLoss;
      Object.keys(mat).forEach(t => { mat[t] = R.clamp(mat[t] + d[t]); });
      out.push(Object.assign({}, mat)); earlier.push(...played);
    }
    return out;
  }
  const pay = replay([['S1-3', 'S1-7'], ['S2-3', 'S2-8'], ['S3-6', 'S3-9']]);
  eq('Payonidhi mat after Summer', pay[0], { CO: 0, SU: -1, IN: 2, CU: 2, PU: 0 });
  eq('Payonidhi mat after Monsoon', pay[1], { CO: 0, SU: -2, IN: 4, CU: 2, PU: 1 });
  eq('Payonidhi mat after Winter', pay[2], { CO: 0, SU: -1, IN: 6, CU: 1, PU: 2 });
  const pr = pay.map((m, i) => DB.compute(i + 1, m));
  eq('Payonidhi Day book', pr.map(r => [r.L, r.m, r.C]), [[16200, 3.5, 68.0], [13770, 3.7, 61.1], [15600, 4.5, 84.2]]);
  eq('Payonidhi year total', DB.yearTotal(pr), 213.3);
  const ENT = {
    1: { 2: { F: ['N', 'C'], K: ['S1-3', 'S1-7'], flags: {} }, 3: { F: ['N', 'D'], K: ['S1-5', 'S1-6'], flags: {} } },
    2: { 2: { F: ['T', 'E'], K: ['S2-3', 'S2-8'], flags: {} }, 3: { F: ['E', 'L'], K: ['S2-1', 'S2-6'], flags: {} } },
    3: { 2: { F: ['C', 'E'], K: ['S3-6', 'S3-9'], flags: {} }, 3: { F: ['C', 'L'], K: ['S3-3'], flags: { oneCard: true } } }
  };
  const p8 = R.decodeYear(P, ENT, 2);
  eq('P-8 Payonidhi chips', p8.chips.map(c => c.phil), ['M', 'M', 'M', 'W', 'M', 'M']);
  eq('P-8 Payonidhi counts', p8.counts, { P: 0, Q: 0, S: 0, M: 5, W: 1 });
  eq('P-8 Payonidhi label and fits', [p8.label, p8.fits.map(f => f.sum), p8.fits.map(f => f.word)], ['Ran mostly: Marketing', [2, 1, 2], ['fitted', 'fitted', 'fitted']]);
  eq('P-8 Payonidhi forces named right', p8.hits, 4);
  eq('P-8 Payonidhi self-label Marketing', R.selfLabelCheck(p8.dominant, 'M'), 'Matches');
  const sh = replay([['S1-5', 'S1-6'], ['S2-1', 'S2-6'], ['S3-3']]);
  eq('Shwetrang Company clip after Monsoon is -2', sh[1].CO, -2);
  ok('Shwetrang Intermediaries stay above -2, so S3-3 is legal', sh[1].IN > -2);
  const p8s = R.decodeYear(P, ENT, 3);
  eq('P-8 Shwetrang', [p8s.chips.length, p8s.counts.S, p8s.label, p8s.fits.map(f => f.sum)], [5, 5, 'Ran mostly: Selling', [-2, -2, -1]]);
  eq('P-9 Summer plays for the two firms', R.seasonPlays(P, ENT, 1, 4), { P: 0, Q: 0, S: 2, M: 2, W: 0 });
  eq('rumour: S3-7 shields', replay([['S1-3', 'S1-7'], ['S2-3', 'S2-8'], ['S3-7', 'S3-9']])[2].CU, 3);
  eq('test keys in the pack', P.testKeys, { A: ['c', 'a', 'd', 'b', 'c'], B: ['b', 'd', 'a', 'c', 'a'] });
} else {
  console.log('(No facilitator file given: the worked example with the real codes was not replayed. Pass its path to check it.)');
}

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
