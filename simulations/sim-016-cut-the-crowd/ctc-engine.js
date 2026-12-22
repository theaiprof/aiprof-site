/* Cut the Crowd: engine. No DOM, no network, no randomness except the crowd number (seed).
   Same crowd number + same choices = same result on every device. Works in the browser (window.CTC) and in Node. */
(function (root) {
  'use strict';
  var BASES = [
    { k: 'life',  type: 'Demographic',   name: 'Life stage',   vals: ['Aged 18 to 24', 'Aged 25 to 39', 'Aged 40 plus'], short: ['18 to 24', '25 to 39', '40 plus'] },
    { k: 'inc',   type: 'Demographic',   name: 'Income',       vals: ['Tight budget', 'Middle budget', 'Easy budget'], short: ['Tight budget', 'Middle budget', 'Easy budget'] },
    { k: 'area',  type: 'Geographic',    name: 'Area',         vals: ['Old City', 'Metro Belt', 'New Town'], short: ['Old City', 'Metro Belt', 'New Town'] },
    { k: 'look',  type: 'Psychographic', name: 'Outlook',      vals: ['Always rushing', 'Health first', 'Home-loving'], short: ['Rushing', 'Health', 'Home'] },
    { k: 'habit', type: 'Behavioural',   name: 'Buying habit', vals: ['Buys daily, small', 'Stocks up monthly', 'Waits for offers'], short: ['Daily', 'Monthly', 'Offers'] }
  ];
  /* driver = index in BASES of the fact that really splits what people want; decoy = a weaker look-alike */
  var PRODUCTS = [
    { name: 'Breakfast box', unit: 'box', brand: 'Subah', driver: 3, decoy: 0, prices: ['₹40', '₹70', '₹110'],
      wants: ['Ready in one minute', 'Keeps me full till lunch', 'Hot, not packed'] },
    { name: 'Water filter', unit: 'month', brand: 'Nirmal', driver: 2, decoy: 1, prices: ['₹150 a month', '₹250 a month', '₹400 a month'],
      wants: ['Safe without boiling', 'No white marks on vessels', 'Fits a narrow kitchen'] },
    { name: 'Rented furniture', unit: 'month', brand: 'Baithak', driver: 0, decoy: 2, prices: ['₹900 a month', '₹1,800 a month', '₹3,000 a month'],
      wants: ['Light enough to shift', 'All set up in one day', 'Does not wobble or creak'] },
    { name: 'Washing powder', unit: 'pack', brand: 'Safedi', driver: 4, decoy: 3, prices: ['₹10 a wash pack', '₹18 a wash pack', '₹30 a wash pack'],
      wants: ['Rinses out fast', 'Strong on stains', 'Smells fresh for days'] }
  ];
  var N = 120, MARGIN = [6, 10, 14], REACH = [2.5, 3, 4], SETUP = 30, SETUP2 = 90;
  /* who can pay: share of people whose limit is at least the middle price, and at least the top price */
  var PURSE = [{ name: 'Tight', mid: 0.36, top: 0.10 }, { name: 'Middling', mid: 0.72, top: 0.30 }, { name: 'Generous', mid: 0.88, top: 0.70 }];
  function purse(cfg, p) { return [1, 0, 2, 1, 2, 0][(cfg.seed + p * (1 + cfg.seed % 2)) % 6]; }
  var SIGNAL = [0.90, 0.78, 0.68];            /* clear, normal, messy */
  var ASKS = [6, 10, 14, 18, 24, 30, 40, 60];
  var MINS = [0, 12, 20, 30];
  var TIMERS = [0, 5, 8, 10, 12, 15, 20, 25];
  var DEF = { seed: 1, p1: 0, p2: 1, rounds: 2, asks: 3, cuts: 2, signal: 1, bases: 31, min: 1, two: 0, contest: 0, hints: 1, timer: 0, shock: 0, reveal: 1, twist: 0, mass: 0, probe: 0, rival: 0 };

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(arr, r) { for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
  /* a facts column with fixed totals, so no crowd is lopsided by luck */
  function column(shares, r) { var out = []; for (var v = 0; v < 3; v++) for (var i = 0; i < shares[v]; i++) out.push(v); return shuffle(out, r); }

  /* in a twisted city every product's usual driver moves; two products never share one */
  function massOf(cfg) { return cfg.mass === 1 ? cfg.p1 : cfg.mass === 2 && cfg.rounds === 2 ? cfg.p2 : -1; }
  /* -1 = a mass market: almost everyone wants the same thing, so no fact is worth cutting by */
  function drivers(cfg) { var m = massOf(cfg); return base(cfg).map(function (d, p) { return p === m ? -1 : d; }); }
  function base(cfg) {
    if (!cfg.twist) return PRODUCTS.map(function (p) { return p.driver; });
    var order = [[2, 3, 4, 0], [4, 0, 3, 2], [0, 4, 2, 3]][cfg.seed % 3];
    return order;
  }
  function crowd(cfg) {
    var r = rng(cfg.seed * 7919 + 13), dr = drivers(cfg), sig = SIGNAL[cfg.signal];
    var mix = [[45, 45, 30], [36, 48, 36], [30, 45, 45], [54, 39, 27]][cfg.seed % 4];
    var cols = [column([40, 40, 40], r), column(mix, r), column([40, 40, 40], r), column([40, 40, 40], r), column([40, 40, 40], r)];
    var people = [], i, p;
    for (i = 0; i < N; i++) people.push({ id: i, f: cols.map(function (c) { return c[i]; }), want: [], wtp: [], order: 0 });
    for (p = 0; p < 4; p++) {
      if (dr[p] < 0) {
        shuffle(people.slice(), r).forEach(function (x, j) { x.want[p] = (cfg.seed + (j < 0.88 * N ? 0 : 1 + j % 2)) % 3; });
        shuffle(people.slice(), r).forEach(function (x, j) { x.wtp[p] = j < 0.25 * N ? 2 : j < 0.8 * N ? 1 : 0; });
        continue;
      }
      var d = dr[p], decoy = PRODUCTS[p].decoy === d ? PRODUCTS[p].driver : PRODUCTS[p].decoy;
      [0, 1, 2].forEach(function (v) {
        var g = shuffle(people.filter(function (x) { return x.f[d] === v; }), r), keep = Math.round(g.length * sig);
        g.forEach(function (x, j) {
          if (j < keep) x.want[p] = v;
          else { var alt = x.f[decoy]; x.want[p] = alt !== v ? alt : (v + 1 + Math.floor(r() * 2)) % 3; }
        });
      });
      var pu = PURSE[purse(cfg, p)], ranked = people.map(function (x) { return { x: x, s: x.f[1] + r() * 1.5 }; }).sort(function (m, n) { return n.s - m.s || m.x.id - n.x.id; });
      ranked.forEach(function (q, j) { q.x.wtp[p] = j < pu.top * N ? 2 : j < pu.mid * N ? 1 : 0; });
    }
    shuffle(people.slice(), r).forEach(function (x, j) { x.order = j; });
    return people;
  }
  function wtpOf(x, p, cfg, round) { return cfg.shock && round === 2 ? Math.max(cfg.shock === 2 ? -1 : 0, x.wtp[p] - 1) : x.wtp[p]; }

  /* cell index: cut a gives the column (0 to 2), cut b gives the row; no cut = one cell */
  function cellOf(x, cuts) { return cuts.length === 0 ? 0 : cuts.length === 1 ? x.f[cuts[0]] : x.f[cuts[1]] * 3 + x.f[cuts[0]]; }
  function cellCount(cuts) { return [1, 3, 9][cuts.length]; }
  function cellName(cuts, c, long) {
    var L = long ? 'vals' : 'short';
    if (!cuts.length) return 'Everyone';
    if (cuts.length === 1) return BASES[cuts[0]][L][c];
    return BASES[cuts[0]][L][c % 3] + ', ' + BASES[cuts[1]][L][Math.floor(c / 3)].replace(/^Aged/, 'aged');
  }
  function reached(people, plan, o) { return people.filter(function (x) { return plan.offers[o].cells.indexOf(cellOf(x, plan.cuts)) >= 0; }); }

  /* plan = {cuts:[baseIdx..], offers:[{cells:[..], want, price}]}. teams = [{team, plan}] all in one market. */
  function market(cfg, round, teams) {
    var people = crowd(cfg), p = round === 2 ? cfg.p2 : cfg.p1;
    var res = teams.map(function (t) {
      return { team: t.team, plan: t.plan, offers: t.plan.offers.map(function (o, i) {
        var who = reached(people, t.plan, i), ok = who.length >= MINS[cfg.min];
        return { reach: who.length, ok: ok, buyers: 0, fit: who.filter(function (x) { return x.want[p] === o.want; }).length,
          canPay: who.filter(function (x) { return x.want[p] === o.want && wtpOf(x, p, cfg, round) >= o.price; }).length, ids: {} };
      }) };
    });
    var buys = {};
    people.forEach(function (x) {
      var c = [];
      teams.forEach(function (t, ti) { t.plan.offers.forEach(function (o, oi) {
        if (!res[ti].offers[oi].ok) return;
        if (o.want !== x.want[p] || o.price > wtpOf(x, p, cfg, round)) return;
        if (o.cells.indexOf(cellOf(x, t.plan.cuts)) < 0) return;
        c.push({ ti: ti, oi: oi, reach: res[ti].offers[oi].reach, price: o.price });
      }); });
      if (!c.length) return;
      function best(key) { var m = Math.min.apply(null, c.map(function (y) { return y[key]; })); c = c.filter(function (y) { return y[key] === m; }); }
      if (cfg.contest === 0) { best('reach'); best('price'); } else if (cfg.contest === 1) { best('price'); best('reach'); }
      buys[x.id] = c.map(function (y) { return y.ti; });
      c.forEach(function (y) { var o = res[y.ti].offers[y.oi]; o.buyers += 1 / c.length; o.ids[x.id] = 1; });
    });
    res.forEach(function (t) {
      t.sales = 0; t.cost = 0; t.buyers = 0;
      t.offers.forEach(function (o, i) {
        o.sales = o.buyers * MARGIN[t.plan.offers[i].price]; o.cost = o.reach * REACH[t.plan.cuts.length] + (i ? SETUP2 : SETUP);
        t.sales += o.sales; t.cost += o.cost; t.buyers += o.buyers;
      });
      t.profit = Math.round((t.sales - t.cost) * 10) / 10;
    });
    return { teams: res, buys: buys, people: people, product: p };
  }
  /* solo round 2 can hold a rival brand that already serves the best group. It sits still; the player moves. */
  var RC = {};
  function rivalPlan(cfg, round) {
    if (!cfg.rival || round !== 2 || cfg.rounds !== 2) return null;
    var c = {}, k, d = drivers(cfg)[cfg.p2]; for (k in cfg) c[k] = cfg[k]; c.rival = 0; if (d < 0) return null;
    k = JSON.stringify(c); if (RC[k]) return RC[k];
    var top = null; [0, 1, 2].forEach(function (w) { [0, 1, 2].forEach(function (pr) {
      var pl = { cuts: [d], offers: [{ cells: [w], want: w, price: pr }] }, r = market(c, 2, [{ team: 99, plan: pl }]).teams[0]; if (!top || r.profit > top.profit) top = { profit: r.profit, plan: pl, reach: r.offers[0].reach }; }); });
    RC = {}; return RC[k] = top;
  }
  function soloMarket(cfg, round, plan) { var rv = rivalPlan(cfg, round); return market(cfg, round, [{ team: 0, plan: plan }].concat(rv ? [{ team: 99, plan: rv.plan }] : [])); }
  function solo(cfg, round, plan) { return soloMarket(cfg, round, plan).teams[0]; }

  /* how one-coloured the groups of a cut are: share of people who want what most of their own group wants */
  function purity(cfg, round, cuts, people) {
    people = people || crowd(cfg); var p = round === 2 ? cfg.p2 : cfg.p1, n = cellCount(cuts), t = [], i;
    for (i = 0; i < n; i++) t.push([0, 0, 0]);
    people.forEach(function (x) { t[cellOf(x, cuts)][x.want[p]]++; });
    return Math.round(100 * t.reduce(function (s, a) { return s + Math.max.apply(null, a); }, 0) / N);
  }
  function allowed(cfg) { return [0, 1, 2, 3, 4].filter(function (b) { return cfg.bases >> b & 1; }); }
  /* best single-offer plan open to someone who could see every want */
  function best(cfg, round, filter, track) {
    var A = allowed(cfg), sets = [[]], top = null, i, j;
    for (i = 0; i < A.length; i++) { sets.push([A[i]]); if (cfg.cuts === 2) for (j = i + 1; j < A.length; j++) sets.push([A[i], A[j]]); }
    sets.sort(function (a, b) { return a.length - b.length; });  /* on a tie the simpler cut is named */
    var people = crowd(cfg), p = round === 2 ? cfg.p2 : cfg.p1, rv = rivalPlan(cfg, round), ro = rv && rv.plan.offers[0];
    function taken(x) { return ro && ro.want === x.want[p] && wtpOf(x, p, cfg, round) >= ro.price && ro.cells.indexOf(cellOf(x, rv.plan.cuts)) >= 0; }
    function share(r, pr) { if (!ro) return 1; if (cfg.contest === 2) return .5; var a = [r, rv.reach], b = [pr, ro.price], q = cfg.contest === 0 ? [a, b] : [b, a]; return q[0][0] !== q[0][1] ? +(q[0][0] < q[0][1]) : q[1][0] !== q[1][1] ? +(q[1][0] < q[1][1]) : .5; }
    sets.forEach(function (cuts) {
      if (filter && !filter(cuts)) return;
      var n = cellCount(cuts), T = [], c, w, pr, m;
      for (c = 0; c < n; c++) T.push({ n: 0, k: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], t: [[0, 0, 0], [0, 0, 0], [0, 0, 0]] });
      people.forEach(function (x) { var cell = T[cellOf(x, cuts)]; cell.n++; for (var q = 0; q <= wtpOf(x, p, cfg, round); q++) (taken(x) ? cell.t : cell.k)[x.want[p]][q]++; });
      for (w = 0; w < 3; w++) for (pr = 0; pr < 3; pr++) for (m = 1; m < 1 << n; m++) {
        var r = 0, b = 0, tk = 0, cells = [];
        for (c = 0; c < n; c++) if (m >> c & 1) { r += T[c].n; b += T[c].k[w][pr]; tk += T[c].t[w][pr]; cells.push(c); }
        if (r < MINS[cfg.min]) continue; if (tk) b += tk * share(r, pr);
        var pf = b * MARGIN[pr] - r * REACH[cuts.length] - SETUP;
        if (track && (!track[w] || pf > track[w].profit)) track[w] = { profit: pf, offer: { cells: cells, want: w, price: pr } };
        if (!top || pf > top.profit) top = { profit: pf, plan: { cuts: cuts, offers: [{ cells: cells, want: w, price: pr }] }, buyers: b, reach: r };
      }
    });
    return top;
  }
  /* best plan when a second offer is allowed: under one cut, the two best offers for two different wants */
  function bestTwo(cfg, round) {
    var one = best(cfg, round), A = allowed(cfg), top = one, i, j, sets = [];
    for (i = 0; i < A.length; i++) { sets.push([A[i]]); if (cfg.cuts === 2) for (j = i + 1; j < A.length; j++) sets.push([A[i], A[j]]); }
    sets.forEach(function (cuts) {
      var t = [], k = cuts.join(); best(cfg, round, function (x) { return x.join() === k; }, t);
      t = t.filter(Boolean).sort(function (a, b) { return b.profit - a.profit; });
      if (t.length < 2) return; var pf = t[0].profit + t[1].profit + SETUP - SETUP2;
      if (pf > top.profit) top = { profit: pf, plan: { cuts: cuts, offers: [t[0].offer, t[1].offer] } };
    });
    return top;
  }
  /* is this crowd fair to the lesson? in every round that splits, the deciding fact must beat every other single fact by a clear margin,
     be part of the best plan, and selling to all must lose money */
  function fair(cfg) {
    return (cfg.rounds === 2 ? [1, 2] : [1]).every(function (r) {
      var d = drivers(cfg)[r === 2 ? cfg.p2 : cfg.p1]; if (d < 0) return true;
      if (allowed(cfg).indexOf(d) < 0) return true;
      var one = best(cfg, r, function (x) { return x.length === 1 && x[0] === d; }), oth = best(cfg, r, function (x) { return x.length === 1 && x[0] !== d; }), all = best(cfg, r, function (x) { return !x.length; });
      return one.profit >= (cfg.signal === 2 ? 10 : 30) && one.profit >= (oth ? oth.profit : 0) + (cfg.signal === 2 ? 5 : 20) && all.profit < 0 && best(cfg, r).plan.cuts.indexOf(d) >= 0;
    });
  }
  /* deal a fair crowd: start anywhere and walk to the next one that passes */
  function deal(cfg, start) { for (var i = 0, s; i < 400; i++) { s = (start + i - 1) % 1000 + 1; var c = {}; for (var k in cfg) c[k] = cfg[k]; c.seed = s; if (fair(c)) return s; } return start; }
  /* tiered verdict with a stated reason, not a score */
  function verdict(cfg, round, plan, res) {
    var p = round === 2 ? cfg.p2 : cfg.p1, d = drivers(cfg)[p], cutRight = d >= 0 && plan.cuts.indexOf(d) >= 0, o = res.offers[0], pl = plan.offers[0];
    var add = function (k) { return res.offers.reduce(function (s, x) { return s + x[k]; }, 0); };
    var fit = add('reach') ? add('fit') / add('reach') : 0, pay = add('fit') ? add('canPay') / add('fit') : 0, top = cfg.two ? bestTwo(cfg, round) : best(cfg, round),
        small = res.offers.filter(function (x) { return !x.ok; })[0], all = pl.cells.length === cellCount(plan.cuts);
    var v = { cutRight: cutRight, driver: d, fit: Math.round(fit * 100), pay: Math.round(pay * 100), best: top };
    if (small) { v.k = 'Too small to serve'; v.why = (res.offers.length > 1 ? 'One of your targets had ' : 'Your target had ') + small.reach + ' people. No shop will stock a product for fewer than ' + MINS[cfg.min] + ', so nothing reached a shelf.'; }
    else if (d < 0 && fit < 0.5) { v.k = 'Wrong promise'; v.why = 'Almost everyone in this crowd wanted the same thing, and it was not this. Only ' + v.fit + '% of your target wanted your promise.'; }
    else if (d < 0 && all && res.profit >= 0.7 * top.profit) { v.k = 'Right to sell to all'; v.why = v.fit + '% of the whole crowd wanted this one promise. No cut could have done much better. This is when undifferentiated marketing makes sense.'; }
    else if (d < 0 && !all) { v.k = 'Cut for nothing'; v.why = 'Your target wanted your promise, and so did almost everyone you left out. You reached ' + o.reach + ' of ' + N + ' people when one offer suited nearly all of them.'; }
    else if (d >= 0 && all) { v.k = 'Sprayed'; v.why = 'You paid to speak to all ' + N + ' people with one promise. ' + o.fit + ' of them wanted it. The other ' + (o.reach - o.fit) + ' cost you money and heard nothing for them.'; }
    else if (fit < 0.5) { v.k = 'Wrong crowd'; v.why = 'Only ' + v.fit + '% of the people you targeted wanted this promise. ' + (cutRight ? 'Your cut was a useful one, but the promise did not match the group you chose.' : 'Your cut put people together who look alike but want different things.'); }
    else if (add('buyers') < 0.6 * add('canPay') && res.profit < 0.7 * top.profit) { v.k = 'Right people, already taken'; v.why = add('canPay') + ' people in your target wanted your promise and could pay, but the rival kept ' + Math.round(add('canPay') - add('buyers')) + ' of them. You met it head on. A different group, a sharper target or a lower price would have given them a reason to move.'; }
    else if (res.profit <= 0 || pay < 0.45) { v.k = 'Right people, wrong price'; v.why = v.fit + '% of your target wanted the promise, but only ' + v.pay + '% of those could pay the price you set.' + (pl.price === 0 ? ' At the lowest price each sale earned very little.' : ''); }
    else if (res.profit >= 0.7 * top.profit) { v.k = 'Clean cut'; v.why = v.fit + '% of your target wanted exactly this promise and ' + v.pay + '% of those could pay. Few rupees were spent on people who would never buy.'; }
    else { v.k = 'Rough cut'; v.why = 'You made money. ' + v.fit + '% of your target wanted the promise and ' + v.pay + '% of those could pay, so part of your spending went to people who would not buy, or money was left with people who would have paid more.'; }
    return v;
  }

  /* ---- codes ---- */
  var A32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  function pack(parts) { var x = 1n; parts.forEach(function (q) { x = x << BigInt(q[1]) | BigInt(q[0]); }); return x; }
  function enc(x) { var s = ''; while (x > 0n) { s = A32[Number(x & 31n)] + s; x >>= 5n; } return s; }
  function chk(s, k) { var h = 17 + k; for (var i = 0; i < s.length; i++) h = (h * 33 + A32.indexOf(s[i]) + 1) % 1021; return A32[h >> 5 & 31] + A32[h & 31]; }
  function show(s) { return s.replace(/(.{4})(?=.)/g, '$1-'); }
  function dec(s, widths, k) {
    s = String(s || '').toUpperCase().replace(/[^2-9A-Z]/g, '');
    if (s.length < 4) return null; var body = s.slice(0, -2);
    for (var i = 0; i < body.length; i++) if (A32.indexOf(body[i]) < 0) return null;
    if (chk(body, k) !== s.slice(-2)) return null;
    var x = 0n; for (i = 0; i < body.length; i++) x = x << 5n | BigInt(A32.indexOf(body[i]));
    var out = []; for (i = widths.length - 1; i >= 0; i--) { out.unshift(Number(x & (1n << BigInt(widths[i])) - 1n)); x >>= BigInt(widths[i]); }
    return x === 1n ? out : null;
  }
  var CK = ['seed', 'p1', 'p2', 'rounds', 'asks', 'cuts', 'signal', 'bases', 'min', 'two', 'contest', 'hints', 'timer', 'shock', 'reveal', 'twist', 'mass', 'probe', 'rival'];
  var CW = [10, 2, 2, 1, 3, 1, 2, 5, 2, 1, 2, 1, 3, 2, 1, 1, 2, 1, 1];
  function classCode(cfg) { var b = enc(pack(CK.map(function (k, i) { return [k === 'rounds' || k === 'cuts' ? cfg[k] - 1 : cfg[k], CW[i]]; }))); return show(b + chk(b, 0)); }
  function readClass(code) {
    var a = dec(code, CW, 0); if (!a) return null; var c = {}; CK.forEach(function (k, i) { c[k] = k === 'rounds' || k === 'cuts' ? a[i] + 1 : a[i]; });
    return c.signal > 2 || c.contest > 2 || c.shock > 2 || c.mass > 2 || !c.seed || !c.bases ? null : c;
  }
  function stamp(cfg) { var s = classCode(cfg), h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1009; return h; }
  var PW = [10, 1, 4, 6, 3, 3, 3, 9, 2, 2, 1, 9, 2, 2];
  function planCode(cfg, round, team, plan, asked, guess) {
    function mask(o) { return o ? o.cells.reduce(function (m, c) { return m | 1 << c; }, 0) : 0; }
    var a = plan.offers[0], b = plan.offers[1], v = [stamp(cfg), round - 1, team, asked, guess, plan.cuts.length > 0 ? plan.cuts[0] : 7, plan.cuts.length > 1 ? plan.cuts[1] : 7, mask(a), a.want, a.price, b ? 1 : 0, mask(b), b ? b.want : 0, b ? b.price : 0];
    var s = enc(pack(v.map(function (x, i) { return [x, PW[i]]; }))); return show(s + chk(s, 1));
  }
  function readPlan(cfg, code) {
    var a = dec(code, PW, 1); if (!a) return { err: 'That code has a typing mistake. Check it letter by letter.' };
    if (a[0] !== stamp(cfg)) return { err: 'That code was made with a different class code, so it belongs to another crowd.' };
    function cells(m) { var o = []; for (var i = 0; i < 9; i++) if (m >> i & 1) o.push(i); return o; }
    var plan = { cuts: [a[5], a[6]].filter(function (x) { return x < 5; }), offers: [{ cells: cells(a[7]), want: a[8], price: a[9] }] };
    if (a[10]) plan.offers.push({ cells: cells(a[11]), want: a[12], price: a[13] });
    var bad = plan.offers.some(function (o) { return !o.cells.length || o.want > 2 || o.price > 2 || o.cells.some(function (c) { return c >= cellCount(plan.cuts); }); });
    return bad ? { err: 'That code does not hold a complete plan.' } : { round: a[1] + 1, team: a[2], asked: a[3], guess: a[4], plan: plan };
  }
  /* one line of city life for every product and deciding fact: why the three groups want A, B and C */
  var STORY = {
    '0,3': 'People always rushing eat on the way out. The health-first skip snacks, so breakfast must hold till lunch. The home-loving want it hot, as at home.',
    '0,2': 'Old City shops open at dawn, so breakfast is a one-minute stop. Metro Belt people travel far and must last till lunch. New Town has hardly any food stalls yet, so people miss a hot breakfast.',
    '0,4': 'Daily buyers pick breakfast up each morning and hate the queue. Monthly planners choose food that keeps them going. Offer hunters already have cheap packets at home, so only hot food gets them to pay.',
    '0,0': 'The youngest wake late and leave at once. Those aged 25 to 39 work long shifts with no morning break. Those over 40 grew up with a hot breakfast and still expect one.',
    '1,2': 'Old City pipes are old, so people boil every pot. Metro Belt depends on hard tanker water that leaves white marks. New Town flats have narrow kitchens.',
    '1,3': 'People always rushing have no time to boil water. The health-first see white marks and worry about what they are drinking. The home-loving cook a lot, so their kitchens are already full.',
    '1,0': 'The youngest live in rooms with no stove to boil water. Those aged 25 to 39 have just bought new vessels and hate marks on them. Those over 40 have kitchens packed with years of things.',
    '1,4': 'Daily buyers were paying for a can of safe water every day. Monthly planners store water in big vessels, where marks build up. Offer hunters have kitchens crowded with bargains.',
    '2,0': 'The youngest change rooms every year and carry their things. Those aged 25 to 39 move in on a Sunday and work on Monday. Those over 40 have settled and use the same table every day.',
    '2,4': 'Daily buyers commit to little and may move soon. Monthly planners want everything done in one visit. Offer hunters have been let down by cheap, shaky bargains.',
    '2,3': 'People always rushing change jobs and rooms often. The health-first keep a fixed daily routine and will not lose a week to fitting. The home-loving mean to stay, so it must stand firm.',
    '2,2': 'Old City stairs are narrow, so everything goes up by hand. Metro Belt tenants arrive at the weekend and work on Monday. New Town floors are newly laid and uneven, so furniture rocks.',
    '3,4': 'Daily buyers wash a few clothes each day and want it over quickly. Monthly planners do one big wash, when stains have set. Offer hunters try a new pack each time and judge it by smell.',
    '3,0': 'The youngest wash by hand with one bucket. Those aged 25 to 39 wash work clothes and children’s clothes. Those over 40 keep clothes folded in cupboards for weeks.',
    '3,2': 'Old City gets water for one hour a day, so rinsing must be quick. Metro Belt clothes pick up dust and grease on the way to work. New Town flats dry clothes indoors, where they turn musty.',
    '3,3': 'People always rushing wash late at night and want it done. The health-first exercise daily and fight sweat stains. The home-loving want bedsheets that still smell fresh when guests come.'
  };
  function story(cfg, round) { var p = round === 2 ? cfg.p2 : cfg.p1, d = drivers(cfg)[p]; return d < 0 ? 'In this city nearly everyone lives the same way when it comes to this product, so nearly everyone wants the same thing.' : STORY[p + ',' + d]; }
  /* how often a careful player who asks at random, then keeps the single cut whose groups look most alike, lands on the deciding fact. From 4,000 simulated players per cell (models/ctc_levers.js) */
  var ODDS = [[78, 95, 99, 99, 99, 99, 99, 99], [55, 75, 87, 94, 98, 99, 99, 99], [40, 54, 68, 77, 88, 93, 98, 99]];
  root.CTC = { ODDS: ODDS, BASES: BASES, PRODUCTS: PRODUCTS, N: N, MARGIN: MARGIN, REACH: REACH, SETUP: SETUP, SETUP2: SETUP2, ASKS: ASKS, MINS: MINS, TIMERS: TIMERS, SIGNAL: SIGNAL, DEF: DEF,
    PURSE: PURSE, purse: purse, crowd: crowd, drivers: drivers, cellOf: cellOf, cellCount: cellCount, cellName: cellName, wtpOf: wtpOf, bestTwo: bestTwo, fair: fair, deal: deal, market: market, soloMarket: soloMarket, rivalPlan: rivalPlan, story: story, solo: solo, purity: purity, best: best, allowed: allowed, verdict: verdict,
    classCode: classCode, readClass: readClass, planCode: planCode, readPlan: readPlan };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.CTC;
})(typeof window !== 'undefined' ? window : globalThis);
