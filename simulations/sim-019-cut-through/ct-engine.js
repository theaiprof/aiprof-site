/* SIM-019 Cut Through: shared engine for the projector (editor.html) and the team phone (team.html).
   Pure functions, no DOM, no network. Every rule follows spec S06. All money and audience figures are
   illustrative. Nothing secret lives here: noise card texts, rumours, bulletins and the Silent Brands
   are in the Editor's private pack, which only editor.html reads, from the laptop, by file picker.
   MIT licence. */
(function (G) {
  'use strict';

  // ---------------------------------------------------------------- identifiers (S06 6.1)
  var CATS = {
    1: { name: 'Mosquito cream', long: 'Mosquito repellent cream, ₹5 sachet', dev: 'Rural' },
    2: { name: 'Delivery app', long: '20-minute delivery app in Bhoomipur town', dev: 'Digital' },
    3: { name: 'Helmet', long: 'Helmet for pillion riders (behaviour campaign)', dev: 'Social marketing' },
    4: { name: 'Refill', long: 'Detergent and dish-liquid refill station at kiranas', dev: 'Sustainable' },
    5: { name: 'Fan', long: 'Power-saving (BLDC) ceiling fan', dev: 'High-involvement durable' }
  };
  var BRANDS = {
    '1A': { name: 'Chainneend', hi: 'चैन नींद', tr: 'chain neend' },
    '1B': { name: 'Raatpehra', hi: 'रात पहरा', tr: 'raat pehra' },
    '1C': { name: 'Mithiraat', hi: 'मीठी रात', tr: 'meethi raat' },
    '2A': { name: 'Lapakk', hi: 'लपक्क', tr: 'lapakk' },
    '2B': { name: 'Minutwala', hi: 'मिनटवाला', tr: 'minutwala' },
    '2C': { name: 'Pallbhar', hi: 'पलभर', tr: 'pal bhar' },
    '3A': { name: 'Bhoomipur Traffic Police', hi: '', tr: '' },
    '3B': { name: 'NSS Unit, Bhoomipur Degree College', hi: '', tr: '' },
    '3C': { name: 'Sirkavach Helmets', hi: 'सिरकवच', tr: 'sir kavach' },
    '4A': { name: 'Dobaara', hi: 'दोबारा', tr: 'dobaara' },
    '4B': { name: 'Lautao', hi: 'लौटाओ', tr: 'lautao' },
    '4C': { name: 'Phirbharo', hi: 'फिर भरो', tr: 'phir bharo' },
    '5A': { name: 'Hawaam', hi: 'हवाम', tr: 'hawaam' },
    '5B': { name: 'Sarsar', hi: 'सरसर', tr: 'sarsar' },
    '5C': { name: 'Murmur', hi: 'मर्मर', tr: 'murmur' }
  };
  var DEAL = ['1A', '2A', '3A', '4A', '5A', '1B', '2B', '3B', '4B', '5B', '1C', '2C', '3C', '4C', '5C'];
  var LENSES = ['T', 'S', 'F', 'M'];
  var LENS_NAME = { T: 'Town student', S: 'Town shopkeeper', F: 'Village farmer', M: 'Village young mother' };
  var SHARE = { T: 30, S: 15, F: 25, M: 30 }; // per cent
  var MEDIA = {
    HO: { name: 'Hoarding', slot: '11 am Market Road', lenses: ['T', 'S', 'F', 'M'], cost: 12 },
    RA: { name: 'Radio', slot: '6 am', lenses: ['S', 'F'], cost: 8 },
    WA: { name: 'Wall painting', slot: '4 pm Haat', lenses: ['F', 'M'], cost: 4 },
    RE: { name: 'Reel', slot: '8 pm', lenses: ['T', 'M'], cost: 6 }
  };
  var MEDIA_ORDER = ['RA', 'HO', 'WA', 'RE']; // the order Launch Day plays them
  var TOOLS = {
    AD: { name: 'Ad again', cost: null },
    PS: { name: 'Personal selling', cost: 5 },
    SP: { name: 'Sales promotion', cost: 7 },
    PR: { name: 'Public relations', cost: 1 },
    DM: { name: 'Direct marketing', cost: 3 },
    SH: { name: 'Social share', cost: 2 }
  };
  var TOOL_ORDER = ['AD', 'PS', 'SP', 'PR', 'DM', 'SH'];
  // Costs are held in tenths of a lakh so that sums are exact (12 = ₹1.2 lakh).

  function brandAt(i) { return DEAL[i]; }
  function catOf(code) { return +String(code).charAt(0); }
  function validBrand(code) { return Object.prototype.hasOwnProperty.call(BRANDS, String(code).toUpperCase()); }

  // ---------------------------------------------------------------- arithmetic helpers
  // Round half up of a non-negative rational num/den, exactly.
  function rhu(num, den) { return Math.floor((2 * num + den) / (2 * den)); }
  // Whole percentage, rounded half up. null when the denominator is 0.
  function pct(num, den) { return den > 0 ? rhu(100 * num, den) : null; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function lakh(tenths) { return (tenths / 10).toFixed(1); }

  // ---------------------------------------------------------------- 6.2 team count, 6.3 lens counts
  function teamCount(C) { return clamp(rhu(C, 6), 6, 15); }
  function lensCounts(C) {
    var out = {}, sum = 0, fr = [];
    LENSES.forEach(function (l, i) { out[l] = Math.floor(SHARE[l] * C / 100); sum += out[l]; fr.push({ l: l, f: (SHARE[l] * C) % 100, i: i }); });
    var r = C - sum;
    fr.sort(function (a, b) { return b.f - a.f || a.i - b.i; });
    for (var k = 0; k < r; k++) out[fr[k].l]++;
    return out;
  }
  function reachSum(counts, lensSet) { return lensSet.reduce(function (s, l) { return s + (+counts[l] || 0); }, 0); }

  // ---------------------------------------------------------------- 6.5 exposure
  function exposure(medium, counts, C, s) {
    var P = C - s, sum = reachSum(counts, MEDIA[medium].lenses);
    if (P <= 0 || C <= 0) return 0;
    return rhu(sum * P, C);
  }

  // ---------------------------------------------------------------- 6.6 diagnosis and flags
  var STEPS = ['Attention', 'Linking', 'Meaning', 'Action'];
  var STEP_TEXT = {
    Attention: 'Most of the people your medium reached did not notice or remember you. Clutter and noise beat you, or your medium reached lenses you were not talking to.',
    Linking: 'People remembered your ad but not whose it was. Some gave the credit to a rival.',
    Meaning: 'They knew it was you but took away a different idea. Look for words they could not read and pictures that meant something else to them.',
    Action: 'They got the idea but not what to do next.',
    Action2: 'They got the idea but few said they would do it.'
  };
  // ratios: [num, den] pairs; Attention is capped at 1.
  function lowestStep(pairs, R) {
    if (R === 0) return 'Attention';
    var best = null;
    pairs.forEach(function (p, i) {
      if (p[1] <= 0) return; // n/a: skipped
      var den = p[1], num = i === 0 ? Math.min(p[0], den) : p[0]; // Attention above 100% counts as 100%
      if (best === null || num * best.den < best.num * den) best = { i: i, num: num, den: den };
    });
    return best === null ? 'Attention' : STEPS[best.i];
  }

  function villageGap(n, m, nv, mv) {
    if (!(nv >= 2 && n - nv >= 2)) return null;
    var tn = n - nv, tm = m - mv;
    // vr = mv/nv, tr = tm/tn. vr <= tr - 0.25  <=>  4(mv*tn - tm*nv) <= -nv*tn
    var d = 4 * (mv * tn - tm * nv), q = nv * tn;
    var vr = pct(mv, nv), tr = pct(tm, tn);
    if (d <= -q) return { low: 'village', vr: vr, tr: tr, text: 'Village lenses decoded you at ' + vr + '%, town lenses at ' + tr + '%. Field of experience: what did your ad assume they could read or recognise?' };
    if (d >= q) return { low: 'town', vr: vr, tr: tr, text: 'Town lenses decoded you at ' + tr + '%, village lenses at ' + vr + '%. Field of experience: what did your ad assume they could read or recognise?' };
    return null;
  }

  function costPerPerson(tenths, D) { return D > 0 ? (Math.floor(tenths * 50 / D + 0.5) / 10).toFixed(1) : null; }

  function ladder1(o) {
    // o: { medium, counts, C, s, targetLenses, n, x, o, m, a, nv, mv }
    var E = exposure(o.medium, o.counts, o.C, o.s);
    var R = o.n + o.x + o.o, K = o.n, D = o.m, A = o.a;
    var pairs = [[R, E], [K, R], [D, K], [A, K]];
    var ratios = pairs.map(function (p, i) { var v = pct(p[0], p[1]); return v === null ? null : (i === 0 ? Math.min(100, v) : v); });
    var step = lowestStep(pairs, R);
    var flags = [];
    if (o.x >= 2) flags.push({ id: 'rival', text: o.x + ' people gave your ad to a rival. You paid for their ad.' });
    if (o.o >= 2) flags.push({ id: 'orphan', text: o.o + ' people remembered your ad but not your name.' });
    var vg = villageGap(o.n, o.m, o.nv, o.mv);
    if (vg) flags.push({ id: 'village', text: vg.text });
    var tl = o.targetLenses || [];
    if (tl.length && !tl.some(function (l) { return MEDIA[o.medium].lenses.indexOf(l) >= 0; })) flags.push({ id: 'reach', text: 'Your medium did not reach the lenses you were talking to.' });
    var cost = MEDIA[o.medium].cost, cpp = costPerPerson(cost, D);
    return {
      E: E, R: R, K: K, D: D, A: A, ratios: ratios, step: step, stepText: STEP_TEXT[step], flags: flags,
      warnRE: R > E, cost: cost,
      costLine: 'Launch week cost ₹' + lakh(cost) + ' lakh. ' + (cpp === null ? 'Nobody decoded your message.' : 'Cost per person who got your message: ₹' + cpp + '.'),
      costPer: cpp
    };
  }

  // ---------------------------------------------------------------- 6.7 Touch 2 exposure
  function exposure2(o) {
    // o: { medium (Touch 1), counts, C, s, E1, tools [..], k2, v, c, d, p, h, printed }
    var P = o.C - o.s, E1 = o.E1;
    if (o.tools.indexOf('PR') >= 0 && o.printed) return P;
    var base = 0; // sum of the base reach of every addition; each is multiplied by u = (P - E1)/P
    o.tools.forEach(function (t) {
      if (t === 'AD') { if (o.k2 && o.k2 !== o.medium) base += exposure(o.k2, o.counts, o.C, o.s); }
      else if (t === 'PS') base += +o.v || 0;
      else if (t === 'SP') base += +o.c || 0;
      else if (t === 'DM') base += +o.d || 0;
      else if (t === 'SH') base += (+o.p || 0) + (+o.h || 0);
    });
    if (P <= 0) return 0;
    var uNum = E1 >= P ? 0 : P - E1;
    // E2 = min(P, round_half_up(E1 + base * uNum / P))
    return Math.min(P, rhu(E1 * P + base * uNum, P));
  }
  function defaultVisited(C, N) { return rhu(2 * C, N); } // round(2 x g), g = C / N

  // ---------------------------------------------------------------- 6.8 Touch 2 ladder and tool notes
  function ladder2(o, t1) {
    // o: Touch 2 inputs; t1: the result of ladder1 plus its inputs { n, m, nv, mv }
    var E = exposure2({ medium: o.medium, counts: o.counts, C: o.C, s: o.s, E1: t1.E, tools: o.tools, k2: o.k2, v: o.v, c: o.c, d: o.d, p: o.p, h: o.h, printed: o.printed });
    var R = o.n2 + o.x2 + o.o2, K = o.n2, D = o.m2, Y = o.y2;
    var pairs = [[R, E], [K, R], [D, K], [Y, K]];
    var ratios = pairs.map(function (p, i) { var v = pct(p[0], p[1]); return v === null ? null : (i === 0 ? Math.min(100, v) : v); });
    var step = lowestStep(pairs, R);
    var flags = [];
    if (o.x2 >= 2) flags.push({ id: 'rival', text: o.x2 + ' people gave your ad to a rival. You paid for their ad.' });
    if (o.o2 >= 2) flags.push({ id: 'orphan', text: o.o2 + ' people remembered your ad but not your name.' });
    var vg = villageGap(o.n2, o.m2, o.nv2, o.mv2);
    if (vg) flags.push({ id: 'village', text: vg.text });
    var change = ratios.map(function (v, i) { return v === null || t1.ratios[i] === null ? null : v - t1.ratios[i]; });

    var notes = [];
    o.tools.forEach(function (t) {
      if (t === 'AD') {
        var s = 'Linking moved from ' + t1.K + '/' + t1.R + ' to ' + K + '/' + R + '; Meaning from ' + t1.D + '/' + t1.K + ' to ' + D + '/' + K + '.';
        if (o.k2 && o.k2 !== o.medium) {
          var nl = MEDIA[o.k2].lenses.filter(function (l) { return MEDIA[o.medium].lenses.indexOf(l) < 0; });
          s += ' New medium reached lenses: ' + (nl.length ? nl.map(function (l) { return l + ' ' + LENS_NAME[l]; }).join(', ') : 'none you did not already reach') + '.';
        }
        notes.push({ tool: 'AD', text: s });
      } else if (t === 'PS') {
        var s2 = 'You talked with about ' + (+o.v || 0) + ' people and answered a real objection. Compare Meaning before and after.';
        if (t1.nv >= 2 && o.nv2 >= 2 && (100 * o.mv2 * t1.nv - 100 * t1.mv * o.nv2) >= 15 * o.nv2 * t1.nv) s2 += ' Village decoding rose after face-to-face selling.';
        notes.push({ tool: 'PS', text: s2 });
      } else if (t === 'SP') {
        var s3 = '';
        if (o.cpn >= 2 && o.n2 - o.cpn >= 2) {
          var cr = pct(o.cm, o.cpn), orr = pct(o.m2 - o.cm, o.n2 - o.cpn);
          s3 = 'Coupon stickies got your message right ' + o.cm + '/' + o.cpn + ' (' + cr + '%); stickies without a coupon ' + (o.m2 - o.cm) + '/' + (o.n2 - o.cpn) + ' (' + orr + '%). ';
          // cr < or - 0.2, exactly: cm/cpn < (m2-cm)/(n2-cpn) - 0.2
          var a = o.cpn, b = o.n2 - o.cpn;
          if (5 * o.cm * b < 5 * (o.m2 - o.cm) * a - a * b) s3 += 'The coupon was remembered more than the message. ';
        }
        s3 += 'Coupons attached: ' + o.cpn + ' of ' + (+o.c || 0) + ' handed out.';
        notes.push({ tool: 'SP', text: s3 });
      } else if (t === 'PR') {
        notes.push({ tool: 'PR', text: o.printed ? 'The Editor printed your story in their own words. Everyone heard it, and nobody paid you to say it.' : 'Spiked. No news, no free reach.' });
      } else if (t === 'DM') {
        var d = +o.d || 0;
        notes.push({ tool: 'DM', text: 'Replies: ' + o.rep + ' of ' + d + (d > 0 ? ' (' + pct(o.rep, d) + '%)' : '') + '. Direct marketing tells you exactly who answered.' });
      } else if (t === 'SH') {
        notes.push({ tool: 'SH', text: 'Posts: ' + (+o.p || 0) + ', shares: ' + (+o.h || 0) + '. Each share was a classmate choosing to pass you on.' });
      }
    });
    // One Voice: compare D2/K2 with D1/K1 exactly.
    var held = K > 0 && t1.K > 0 ? D * t1.K >= t1.D * K : null;
    var ov;
    if (o.onevoice && held === true) ov = 'One voice: decoding held or rose.';
    else if (!o.onevoice && held === false) ov = 'Your pieces said different things and decoding split.';
    else ov = 'One voice: ' + (o.onevoice ? 'Y' : 'N') + '. Look at how many different messages your blue stickies carry.';
    notes.push({ tool: 'OV', text: ov });

    var cost = MEDIA[o.medium].cost;
    o.tools.forEach(function (t) { cost += t === 'AD' ? (o.k2 ? MEDIA[o.k2].cost : 0) : TOOLS[t].cost; });
    var cpp = costPerPerson(cost, D);
    return {
      E: E, R: R, K: K, D: D, Y: Y, ratios: ratios, change: change, step: step, stepText: STEP_TEXT[step === 'Action' ? 'Action2' : step],
      flags: flags, notes: notes, warnRE: R > E, cost: cost, costPer: cpp,
      costLine: 'Launch week cost with Touch 2: ₹' + lakh(cost) + ' lakh. ' + (cpp === null ? 'Nobody decoded your message.' : 'Cost per person who got your message: ₹' + cpp + '.')
    };
  }

  // ---------------------------------------------------------------- 6.13 validation
  function validate1(o) {
    var errs = [], max = 3 * (o.C - o.s);
    ['n', 'x', 'o', 'm', 'a', 'nv', 'mv'].forEach(function (k) {
      var v = o[k];
      if (!(Number.isInteger(v) && v >= 0 && v <= max)) errs.push({ k: k, text: 'Use a whole number from 0 to ' + max + '.' });
    });
    if (o.m > o.n) errs.push({ k: 'm', text: 'Message right cannot be more than the stickies naming you.' });
    if (o.a > o.n) errs.push({ k: 'a', text: 'Action right cannot be more than the stickies naming you.' });
    if (o.nv > o.n) errs.push({ k: 'nv', text: 'Village stickies cannot be more than the stickies naming you.' });
    if (o.mv > Math.min(o.m, o.nv)) errs.push({ k: 'mv', text: 'Village message right cannot be more than message right or village stickies.' });
    return errs;
  }
  function validate2(o) {
    var errs = [], max = 3 * (o.C - o.s);
    ['n2', 'x2', 'o2', 'm2', 'nv2', 'mv2', 'y2', 'cpn', 'cm', 'rep'].forEach(function (k) {
      var v = o[k];
      if (!(Number.isInteger(v) && v >= 0 && v <= max)) errs.push({ k: k, text: 'Use a whole number from 0 to ' + max + '.' });
    });
    if (o.m2 > o.n2) errs.push({ k: 'm2', text: 'Message right cannot be more than the stickies naming you.' });
    if (o.nv2 > o.n2) errs.push({ k: 'nv2', text: 'Village stickies cannot be more than the stickies naming you.' });
    if (o.y2 > o.n2) errs.push({ k: 'y2', text: 'Will do cannot be more than the stickies naming you.' });
    if (o.mv2 > Math.min(o.m2, o.nv2)) errs.push({ k: 'mv2', text: 'Village message right cannot be more than message right or village stickies.' });
    if (o.cm > Math.min(o.cpn, o.m2)) errs.push({ k: 'cm', text: 'Coupon stickies with message right cannot be more than coupons attached or message right.' });
    var sp = o.tools.indexOf('SP') >= 0;
    if (sp && o.cpn > (+o.c || 0)) errs.push({ k: 'cpn', text: 'More coupons attached than you handed out.' });
    if (o.tools.indexOf('DM') >= 0 && o.rep > (+o.d || 0)) errs.push({ k: 'rep', text: 'More replies than chits sent.' });
    var warns = [];
    if (!sp && o.cpn > 0) warns.push('You did not choose sales promotion, so no coupon of yours should be on your pile. Coupons from other teams do not count.');
    return { errs: errs, warns: warns };
  }
  function toolsNeeded(s) { return s <= 4 ? 1 : 2; }
  var RE_WARN = 'More stickies than people your medium reached. Each receiver writes at most one sticky per ad: check for doubles, or for a teammate who wrote about your own brand.';

  // ---------------------------------------------------------------- 6.9 seed, PRNG, draws
  function mulberry32(a) {
    var st = a >>> 0;
    function nextInt() {
      st = (st + 0x6D2B79F5) >>> 0;
      var t = st;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return (t ^ (t >>> 14)) >>> 0;
    }
    return { nextInt: nextInt, next: function () { return nextInt() / 4294967296; } };
  }
  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng.next() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function seedFor(date, C) {
    var d = date instanceof Date ? date : new Date(date);
    return (d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()) * 100 + C;
  }
  function categoriesInPlay(N) {
    var s = {};
    for (var i = 0; i < N; i++) s[catOf(DEAL[i])] = 1;
    return Object.keys(s).map(Number).sort(function (a, b) { return a - b; });
  }
  // The draws that a seed fixes, in the order S06 6.9 lists them. They do not depend on the on-air grid,
  // so P-0 can list today's cards before class; triggers are applied once the grid is known.
  function sessionDraws(seed, N) {
    var r = mulberry32(seed);
    var R = shuffle(['N1', 'N2', 'N3'], r);            // (1)
    var S = shuffle(['N4', 'N5', 'N6'], r);            // (2)
    var V = shuffle(['N7', 'N8'], r);                  // (3)
    // (4) the Any group: the V card slot 3 did not use, shuffled together with N9 and N10.
    var pool4 = shuffle([V[1], 'N9', 'N10'], r);
    var cats = categoriesInPlay(N);
    var rumour = cats[r.nextInt() % cats.length];      // (5)
    var fill = shuffle(['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8'], r); // (6) and (7)
    var t = [r.nextInt(), r.nextInt(), r.nextInt()];   // (8) slot 1, slot 2, slot 3
    return { seed: seed, R: R, S: S, V: V, pool4: pool4, rumour: rumour, bulletin1: fill.slice(0, 4), bulletin2: fill.slice(4, 6), ints: t };
  }
  // Apply the draws to today's grid. counts: { RA, RE, HO } in Touch 1, and { RA2, RE2, HO2 } for the re-runs.
  function noisePlan(dr, g) {
    var plan = {};
    plan.slot1 = g.RA > 0 ? { card: dr.R[0], where: 'radio', spot: 1 + (dr.ints[0] % g.RA) } : { card: dr.R[0], skipped: true, why: 'No radio teams' };
    if (g.HO > 0) {
      var c2 = dr.S[0], sec = 2 + (dr.ints[1] % 9);
      plan.slot2 = c2 === 'N5' ? { card: c2, where: 'road', at: 'lineup' } : { card: c2, where: 'road', at: sec, len: c2 === 'N4' ? 6 : 8 };
    } else plan.slot2 = { card: dr.S[0], skipped: true, why: 'No hoardings' };
    var c3 = dr.V[0];
    if (g.RE > 0) plan.slot3 = { card: c3, where: 'reels', reel: 1 + (dr.ints[2] % g.RE) };
    else if (c3 === 'N9' || c3 === 'N10') plan.slot3 = { card: c3, where: 'haat' };
    else plan.slot3 = { card: c3, skipped: true, why: 'No reels' };
    if ((g.RE2 || 0) > 0) plan.slot4 = { card: dr.pool4[0], where: 'reels2', reel: 1 };
    else {
      var anyC = dr.pool4.filter(function (c) { return c === 'N9' || c === 'N10'; })[0];
      plan.slot4 = (g.HO2 || 0) > 0 ? { card: anyC, where: 'road2', at: 'start' } : { card: anyC, skipped: true, why: 'No reel or hoarding re-runs' };
    }
    return plan;
  }

  // ---------------------------------------------------------------- Market Road order (6.9)
  var CLUTTER = [
    { n: 1, name: 'Rangoti Sarees', line: 'Shaadi season sale. 30% off.', pic: 'a folded saree' },
    { n: 2, name: 'Ghumakkad Tyres', line: 'Chalte raho. 2-year guarantee.', pic: 'a tyre' },
    { n: 3, name: 'Padhaku Coaching Point', line: 'Class 12 Board, 95% guaranteed batch.', pic: 'a book and a star' },
    { n: 4, name: 'Khastaghar Namkeen', line: 'Har chai ke saath.', pic: 'a cup and a packet' },
    { n: 5, name: 'Shubhlagan Tent House', line: 'Weddings, birthdays, jagran.', pic: 'a tent' },
    { n: 6, name: 'Chamakdhan Jewellers', line: 'Dhanteras offer: no making charge.', pic: 'a ring' }
  ];
  function roadOrder(N, hTeams, touch) {
    var h = hTeams.slice().sort(function (a, b) { return a - b; });
    if (!h.length) return [];
    var others = [];
    for (var t = 1; t <= N; t++) if (h.indexOf(t) < 0) others.push(t);
    var k = Math.min(touch === 2 ? 3 : 6, others.length);
    var q = [];
    for (var i = 0; i < k; i++) q.push({ kind: 'clutter', card: CLUTTER[i], holder: others[i] });
    var hh = h.map(function (t) { return { kind: 'hoarding', team: t }; });
    var out = [], a = 0, b = 0;
    while (a < q.length && b < hh.length) { out.push(q[a++]); out.push(hh[b++]); }
    while (a < q.length) out.push(q[a++]);
    while (b < hh.length) out.push(hh[b++]);
    return out.map(function (x, i) { x.place = i + 1; return x; });
  }
  function haatWaves(counts, N) {
    var v = (+counts.F || 0) + (+counts.M || 0);
    if (v <= 24) return null;
    var half = Math.floor(N / 2);
    return [[1, half], [half + 1, N]];
  }
  function onAirOrder(grid, medium) {
    var out = [];
    Object.keys(grid).map(Number).sort(function (a, b) { return a - b; }).forEach(function (t) { if (grid[t] === medium) out.push(t); });
    return out;
  }

  G.CT = {
    CATS: CATS, BRANDS: BRANDS, DEAL: DEAL, LENSES: LENSES, LENS_NAME: LENS_NAME, MEDIA: MEDIA, MEDIA_ORDER: MEDIA_ORDER,
    TOOLS: TOOLS, TOOL_ORDER: TOOL_ORDER, STEPS: STEPS, STEP_TEXT: STEP_TEXT, CLUTTER: CLUTTER, RE_WARN: RE_WARN,
    brandAt: brandAt, catOf: catOf, validBrand: validBrand, rhu: rhu, pct: pct, lakh: lakh,
    teamCount: teamCount, lensCounts: lensCounts, reachSum: reachSum, exposure: exposure, exposure2: exposure2,
    ladder1: ladder1, ladder2: ladder2, villageGap: villageGap, defaultVisited: defaultVisited,
    validate1: validate1, validate2: validate2, toolsNeeded: toolsNeeded,
    mulberry32: mulberry32, shuffle: shuffle, seedFor: seedFor, categoriesInPlay: categoriesInPlay,
    sessionDraws: sessionDraws, noisePlan: noisePlan, roadOrder: roadOrder, haatWaves: haatWaves, onAirOrder: onAirOrder
  };
})(typeof window !== 'undefined' ? window : globalThis);
