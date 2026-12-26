/* Eight Quarters: the solo mode of SIM-013 Tint War. Items, true lines, dealing, scoring, Shape book and backup.
   All businesses and figures are invented and illustrative. The keys are in this file by design: the solo shares
   no business, move, country or figure with the classroom game. Content CC BY-NC-SA 4.0, code MIT. */
(function (root) {
  'use strict';

  // ---------- arithmetic that matches the reference scripts ----------
  function pyRound(x, n) {
    n = n || 0;
    var a = Math.abs(x), t = a.toFixed(Math.min(n + 30, 100)), dot = t.indexOf('.'), tail = t.slice(dot + 1 + n);
    if (/^50*$/.test(tail)) {
      var head = t.slice(0, dot + 1 + n), lastDigit = +head.replace('.', '').slice(-1);
      var down = Number(head.replace(/\.$/, '')), up = Number((a + Math.pow(10, -n) / 2).toFixed(n));
      var r = lastDigit % 2 === 0 ? down : up;
      return x < 0 ? -r : r;
    }
    var v = Number(x.toFixed(n));
    return v === 0 ? 0 : v;
  }
  function pySum(arr) {
    var f = 0, c = 0;
    for (var i = 0; i < arr.length; i++) {
      var x = arr[i], t = f + x;
      if (Math.abs(f) >= Math.abs(x)) c += (f - t) + x; else c += (x - t) + f;
      f = t;
    }
    if (c && isFinite(c)) f += c;
    return f;
  }
  function r1(x) { return pyRound(x + 1e-9, 1); }
  function fnv1a(s) {
    var h = 0x811c9dc5, b = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(s) : s.split('').map(function (c) { return c.charCodeAt(0) & 255; });
    for (var i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }

  // ---------- the eight families ----------
  function line(q0, d, j) { return { q0: r1(q0), t: d.map(function (x) { return r1(q0 + j * x); }) }; }
  function F1(v, j) {
    var V0 = 4.0 * j, m = 1800, F = 40.0, q0 = V0 * m / 100 - F, out = [];
    for (var t = 1; t <= 8; t++) {
      var p;
      if (v === 'A') p = V0 * 1.02 * (m - 800) / 100 - F;
      else if (v === 'B') p = V0 * Math.pow(0.96, Math.min(t, 4)) * m / 100 - F;
      else {
        var vol = V0 * Math.pow(0.96, Math.min(t, 2)); p = vol * m / 100 - F;
        if (t === 2) p += 0.6 * j * 700 / 100 * 0.5 - 6;
        if (t >= 3) p += 0.6 * j * 700 / 100;
      }
      out.push(p);
    }
    return { q0: r1(q0), t: out.map(r1) };
  }
  var D2 = { A: [3.0, 1.5, 0.6, 0.4, 0.3, 0.3, 0.2, 0.2], B: [0.8, 1.6, 2.4, 3.2, 4.0, 4.3, 4.6, 4.9], C: [0.1, 0.3, 1.5, 2.7, 3.9, 5.1, 6.3, 7.5] };
  var D3 = { A: [-0.5, -1.5, -2.5, -4.0, -5.0, -6.0, -6.5, -7.0], B: [-2.0, -3.0, -2.5, -1.5, -1.0, -0.5, -0.5, -0.5], C: [0.5, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0] };
  var K5 = { A: [-0.15, -0.10, 0.05, 0.12, 0.18, 0.22, 0.24, 0.25], B: [-0.05, -0.02, 0.02, 0.05, 0.07, 0.08, 0.09, 0.10], C: [0.0, -0.02, -0.06, -0.10, -0.14, -0.17, -0.19, -0.20] };
  var D7 = { A: [5, 5.5, 4.5, 3.5, 2.5, 1.5, 0.5, -0.5], B: [-3, -2, 1, 3, 5, 7, 8, 9], C: [-1, -2, -3, -4, -5, -6, -7, -8] };
  var K8 = { A: [-0.10, -0.05, 0.05, 0.12, 0.18, 0.20, 0.20, 0.20], B: [-0.15, -0.20, -0.15, -0.08, -0.02, 0.03, 0.05, 0.06], C: [-0.12, -0.12, -0.10, -0.08, -0.07, -0.06, -0.06, -0.06] };
  function F2(v, j) { return line(6.0, D2[v], j); }
  function F3(v, j) { return line(16.0, D3[v], j); }
  function F4(v, j) {
    if (v === 'A' || v === 'B') {
      var c0 = 12.0, f = v === 'A' ? 0.85 : 1.05, d = [0, 0];
      for (var i = 0; i < 6; i++) d.push(c0 * (f - 1));
      return line(c0, d, j);
    }
    return line(0.0, [0, 0, 1.8, 1.8, -0.6, -0.6, -0.6, -0.6], j);
  }
  function F5(v, j) { return line(20.0, K5[v].map(function (x) { return 20.0 * x; }), j); }
  var CAGEF = { BAN: 1.0, KEN: 0.7, GER: 0.4 };
  function F6(v, j, c) {
    var f = CAGEF[c], base = v === 'LIC' ? [0, 1, 1, 1, 1, 1, 1, 1] : v === 'JV' ? [-2, -1, 1, 2, 3, 3.5, 4, 4] : [-6, -5, -3, -1, 1, 3, 5, 6];
    var out = base.map(function (x) { return (x < 0 ? x : x * f) * j; });
    if (v === 'SUB' && f < 0.7) out = out.map(function (x, i) { return i >= 2 ? x - 1.5 * j : x; });
    return { q0: 0.0, t: out.map(r1) };
  }
  function F7(v, j) { return line(5.0, D7[v], j); }
  function F8(v, j) { return line(30.0, K8[v].map(function (x) { return 30.0 * x; }), j); }
  var FAM = { F1: F1, F2: F2, F3: F3, F4: F4, F5: F5, F7: F7, F8: F8 };
  var AXIS = { F1: [-10, 40], F2: [0, 16], F3: [0, 20], F4: [8, 14], F4C: [-3, 3], F5: [10, 30], F6: [-8, 8], F7: [-5, 15], F8: [20, 40] };
  var EXTREME = {
    'F1-A': 'low', 'F1-B': 'low', 'F1-C': 'low', 'F2-A': 'high', 'F2-B': 'high', 'F2-C': 'high',
    'F3-A': 'low', 'F3-B': 'low', 'F3-C': 'high', 'F4-A': 'low', 'F4-B': 'high', 'F4-C': 'high',
    'F5-A': 'cross', 'F5-B': 'low', 'F5-C': 'low', 'F6-LIC': 'high', 'F6-JV': 'cross', 'F6-SUB': 'cross',
    'F7-A': 'high', 'F7-B': 'cross', 'F7-C': 'low', 'F8-A': 'cross', 'F8-B': 'cross', 'F8-C': 'low'
  };
  var LOWER_BETTER = { 'F4-A': true, 'F4-B': true };

  // ---------- words (S14 14.4, word for word) ----------
  function oneDec(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  var COUNTRY = { BAN: 'Bangladesh', KEN: 'Kenya', GER: 'Germany' };
  var MODE = { LIC: 'licence', JV: 'joint venture', SUB: 'own subsidiary' };
  var MODE_T = { LIC: 'Licence', JV: 'Joint venture', SUB: 'Own subsidiary' };
  var TEXT = {
    F1: { biz: 'Kosala Tyres', topic: 'Defensive moves', fig: 'Profit', unit: 'Rs crore a quarter',
      caseFn: function (j, q0) { return 'Kosala Tyres leads the market for truck tyres. It sells ' + oneDec(4.0 * j) + ' lakh tyres a quarter at a margin of Rs 1,800 a tyre, with fixed costs of Rs 40 crore a quarter. Profit now: Rs ' + q0.toFixed(1) + ' crore. A challenger has just cut its price by Rs 800 a tyre (8% of the Rs 10,000 price).'; },
      v: {
        A: { move: 'Kosala matches the cut at once and keeps its price there.', why: ['Matching keeps nearly every tyre but gives up Rs 800 on every one of them, on the whole base, from the first quarter.', 'Matching protects share, so profit dips for a quarter and then recovers as the rival gives up.', 'Matching costs only the tyres the rival would have taken.'], note: 'A leader that matches pays the cut on its whole base. The line drops at once and stays down.', shape: 'the matched price cut' },
        B: { move: 'Kosala holds its price.', why: ['Kosala keeps its full margin and loses a slice of volume each quarter until the challenger’s capacity is full; then the loss stops.', 'Holding loses half the market in the first quarter.', 'Holding costs nothing, because loyal fleets never switch.'], note: 'Holding leaks volume, not margin. The leak stops when the attacker runs out of capacity.', shape: 'holding price: the volume leak' },
        C: { move: 'Kosala keeps its main brand’s price and launches a cheaper fighting brand from Quarter 2 for price-hunting fleets (launch cost Rs 6 crore in Quarter 2).', why: ['The fighting brand catches the price-hunting fleets at a lower margin, so the main brand keeps its margin and the leak stops after the launch dip.', 'The fighting brand takes buyers from the main brand, so profit falls as much as a full match.', 'A second brand doubles sales.'], note: 'A fighting brand fights only where the attack is. One bad quarter, then most of the profit is back.', shape: 'the fighting brand' }
      } },
    F2: { biz: 'Zephra Mattresses', topic: 'Offensive moves', fig: 'Market share', unit: '%',
      caseFn: function () { return 'Zephra is a small mattress brand with 6.0% of the market. The leader has 45% and strong showrooms in the big cities.'; },
      v: {
        A: { move: 'Zephra cuts its prices 15% across its range, in the big-city showrooms where the leader is strongest.', why: ['The leader can afford to match in its core market, so the jump lasts one quarter and fades.', 'Price buyers stay with whoever cut first.', 'The leader will not notice a small rival.'], note: 'A frontal attack on the leader’s strongest ground: it matches, and the gain melts.', shape: 'the frontal attack that fades' },
        B: { move: 'Zephra puts its mattresses into 2,000 furniture shops in small towns and onto two online marketplaces, where the leader has little presence.', why: ['The leader has little to defend in small towns and online, so Zephra grows steadily until the leader responds, around Quarter 6.', 'A flank is a bigger frontal attack; the leader matches at once.', 'Small towns are too small to move share.'], note: 'A flank grows where the leader is absent, and slows only when the leader finally notices.', shape: 'the flank' },
        C: { move: 'Zephra stops selling through shops and sells direct, with a 100-night home trial and home delivery.', why: ['A new way to buy takes time to catch on, then grows fast, because the leader cannot copy it without hurting its own showroom dealers.', 'Direct selling jumps at once because it is cheaper.', 'Without shops, share falls.'], note: 'A bypass starts slowly and is hard to answer. Its line bends upward.', shape: 'the bypass curve' }
      } },
    F3: { biz: 'Bhoomi Biscuits', topic: 'Generic strategies', fig: 'Operating margin', unit: '%',
      caseFn: function () { return 'Bhoomi Biscuits is a premium brand (butter cookies, a millet range) with an operating margin of 16%.'; },
      v: {
        A: { move: 'Bhoomi adds a cheap glucose biscuit under the same brand, made in the same plants, sold at half the price.', why: ['The same plants and brand now serve two positions: the cheap range costs more to make than its rivals, and the premium image weakens, so margin falls quarter after quarter.', 'More volume spreads fixed cost, so margin rises.', 'The cheap range takes sales only from rivals.'], note: 'Stuck in the middle is not a moment; it is a slow slide.', shape: 'stuck in the middle' },
        B: { move: 'Bhoomi launches a separate value brand, Kanak, with its own plant and its own distributors.', why: ['Keeping the two positions apart costs money up front but keeps each one clear, so margin recovers close to where it was.', 'A separate brand means double costs for ever.', 'Margin jumps at once because the new brand sells more.'], note: 'Separate the positions and you pay once, not every quarter.', shape: 'the separate value brand' },
        C: { move: 'Bhoomi stays premium only, and cuts overheads by half a point of sales a quarter for two quarters.', why: ['A focused differentiator sharpens its position: margin edges up as overheads fall, then holds.', 'Staying narrow means margin falls as rivals grow.', 'Cutting overheads raises margin every quarter for ever.'], note: 'Focus, done cleanly, holds its margin.', shape: 'clean focus' }
      } },
    F4: { biz: 'Devdaru Furniture', topic: 'Integration', fig: 'Cost per wardrobe', unit: 'Rs thousand',
      caseFn: function (j, q0, v) {
        return v === 'C' ? 'Devdaru Furniture makes wardrobes from engineered board. It has decided to make its own board. Figure: Devdaru’s cost advantage per wardrobe over a rival who buys board, Rs thousand (positive means Devdaru is cheaper). Today it is 0.'
          : 'Devdaru Furniture makes wardrobes from engineered board, which it buys from suppliers. Board is most of its cost. Cost per wardrobe now: Rs 12,000. Figure: cost per wardrobe, Rs thousand.';
      },
      v: {
        A: { move: 'Devdaru builds its own board plant, ready in two quarters. It sells enough wardrobes to run the plant full.', why: ['Backward integration removes the supplier’s margin, but only once the plant runs, and only if it runs full.', 'Costs fall from the first quarter, because the decision is made.', 'Owning the plant always costs more than buying.'], note: 'Two quarters of nothing, then the saving, every quarter.', shape: 'the plant that pays after two quarters' },
        B: { move: 'Devdaru builds the same plant, but its sales fall and the plant runs half empty.', why: ['The plant’s fixed costs are spread over fewer wardrobes; at half load, owning costs more than buying.', 'Owning the plant always lowers cost.', 'Cost falls a little, just less than planned.'], note: 'Integration is a bet on volume. Lose the volume and you pay more than before.', shape: 'the half-empty plant' },
        C: { move: 'Devdaru’s plant runs full from Quarter 3. In Quarter 5 the market price of board falls 25% as new capacity opens in the industry; rivals who buy board get the lower price.', why: ['Integration locks in your own cost; when the market price falls, rivals who buy get the saving and you do not, so the advantage turns into a handicap.', 'Once you own the plant, you are cheaper for ever.', 'The advantage grows as the plant gets older.'], note: 'Owning the supply removes the supplier’s margin and also your freedom to buy cheaper.', shape: 'the locked-in cost', fig: 'Cost advantage per wardrobe' }
      } },
    F5: { biz: 'Chandni Cinemas', topic: 'Growth strategies', fig: 'Core cinema profit', unit: 'Rs crore a quarter',
      caseFn: function () { return 'Chandni Cinemas runs 60 screens in three cities. Core cinema profit: Rs 20 crore a quarter.'; },
      v: {
        A: { move: 'Concentrated growth: Chandni opens 10 more screens in the same three cities.', why: ['More of the same in markets it knows: opening costs come first, then the new screens earn like the old ones.', 'New screens earn from the first day.', 'New screens in the same cities only take audiences from its own screens, so profit falls.'], note: 'Concentrated growth: a short dip, then the most reliable climb.', shape: 'concentrated growth' },
        B: { move: 'Related diversification: Chandni launches its own snack brand, sold in its cinemas and in malls.', why: ['It uses what Chandni already has (footfall, kitchens, mall contacts), so the gain is modest but real after a short dip.', 'A new business always loses money for years.', 'Related diversification doubles profit.'], note: 'Related diversification earns from shared assets: small, steady.', shape: 'related diversification' },
        C: { move: 'Unrelated diversification: Chandni buys a trucking company.', why: ['Nothing is shared with cinemas and managers’ attention moves to trucks, so the core business drifts down.', 'Two unrelated businesses smooth profit, so the core is unaffected.', 'Trucking profits lift the cinemas.'], note: 'The core pays for unrelated diversification with attention.', shape: 'the unrelated drift' }
      } },
    F6: { biz: 'Jalvahan Pumps', topic: 'International entry and CAGE', fig: 'Profit from the new country', unit: 'Rs crore a quarter',
      country: {
        BAN: 'Bangladesh shares a long land border with India, a language with West Bengal, similar crops and similar farm incomes, and pumps can go by road. Distance: close on all four.',
        KEN: 'In Kenya, English is an official language and small farms use similar pumps, but it is far by sea and incomes and dealer networks differ. Distance: middling.',
        GER: 'Germany is rich, far away, sets strict EU product and certification rules, and its farms use larger, different equipment. Distance: large.'
      },
      mode: {
        LIC: 'A licence lets a local maker build Jalvahan’s pumps for a fee. In a close market a licence earned 0, then 1 a quarter from Quarter 2.',
        JV: 'A joint venture shares the setup with a local partner. In a close market a joint venture earned −2, −1, 1, 2, 3, 3.5, 4, 4.',
        SUB: 'An own subsidiary means Jalvahan’s own depot and sales team. In a close market one earned −6, −5, −3, −1, 1, 3, 5, 6.'
      },
      why: {
        LIC: ['A licence costs nothing up front and earns a small fee from the start, shrunk by distance.', 'A licence loses money at first, like a subsidiary.', 'A licence earns the same anywhere.'],
        JV: ['The partner shares the setup and opens doors; distance shrinks the profits but not the early losses.', 'A joint venture earns full profit from Quarter 1.', 'Distance makes the early losses bigger and leaves the profits the same.'],
        SUB: ['The early losses are the same anywhere; distance shrinks the profits that follow and, when large, adds running cost, so payback comes later the farther the market.', 'Distance shrinks the losses too, so the line is just a smaller copy.', 'A subsidiary earns from Quarter 1 because it controls everything.']
      },
      note: 'Distance cut the profit, not the setup. The farther the market, the later the line crosses zero.',
      noteGerSub: 'Eight quarters and still barely above zero: in a distant market, license instead.' },
    F7: { biz: 'Kanchan Luggage', topic: 'Retrenchment and turnaround', fig: 'Profit', unit: 'Rs crore a quarter',
      caseFn: function () { return 'Kanchan Luggage sells mid-priced suitcases in 120 stores. Profit has fallen to Rs 5 crore a quarter as cheaper online brands take its buyers. Business travellers, a growing group, find nothing for them in its range.'; },
      v: {
        A: { move: 'Retrenchment: Kanchan closes 30 weak stores and cuts costs by Rs 6 crore a quarter. Nothing else changes.', why: ['Cutting costs lifts profit at once, but the cause of decline is still there, so profit slides again.', 'Cost cuts fix the problem for good.', 'Closing stores always lowers profit.'], note: 'Retrenchment buys time. The slope of decline is unchanged.', shape: 'retrenchment: up, then the slide' },
        B: { move: 'Turnaround: Kanchan closes the same 30 stores and cuts costs, and spends on a new business-travel range and a new brand position.', why: ['Repositioning costs money before it earns; once the new range sells, profit climbs well above the old level.', 'A turnaround lifts profit at once because costs are cut too.', 'Spending during a decline only deepens the loss.'], note: 'A turnaround is a J-curve: worse first, then better than before.', shape: 'the turnaround J-curve' },
        C: { move: 'Kanchan changes nothing.', why: ['The cause of decline keeps working, taking about Rs 1 crore of profit each quarter.', 'Decline stops by itself as the market settles.', 'Profit collapses to a loss in the first quarter.'], note: 'Doing nothing is a choice with a slope.', shape: 'decline with a slope' }
      } },
    F8: { biz: 'Ojasvi Pharmacies', topic: 'Introduction to M&A', fig: 'Combined profit', unit: 'Rs crore a quarter',
      caseFn: function () { return 'Ojasvi Pharmacies, with 200 stores, has bought a rival chain of 120 stores in the same cities. Combined profit now: Rs 30 crore a quarter.'; },
      v: {
        A: { move: 'Many stores overlap. Ojasvi closes the 40 duplicates, keeps the rival’s pharmacists and buys medicines for both chains together.', why: ['Integration costs come first; savings from closing duplicates and buying together arrive later: synergy, after a dip.', 'Synergy shows from the first quarter.', 'Closing stores loses customers, so profit stays down.'], note: 'Synergy is real, but it is paid for first.', shape: 'synergy after a dip' },
        B: { move: 'Ojasvi merges fast, but many of the rival’s pharmacists leave, and their regular customers follow them.', why: ['Much of a chain’s value walks out with its people; when they leave, customers follow, so the dip is deeper and the gain small.', 'Stores, not staff, hold the customers.', 'Profit recovers fully in two quarters.'], note: 'In a takeover, the people are the asset that can leave.', shape: 'the people who walked out' },
        C: { move: 'Ojasvi paid a high price with borrowed money; interest is about Rs 3.6 crore a quarter and the synergies are small.', why: ['The interest on an overpriced deal is larger than the synergy, so profit stays below where it started: the winner’s curse.', 'A bigger chain always earns more.', 'The interest stops once the stores are merged.'], note: 'Pay too much and the deal never catches up with its own price.', shape: 'the winner’s curse' }
      } }
  };
  var F6_INTRO = 'Distance shrinks what a foreign business earns, not what it costs to set up: a market at middling distance keeps about 70% of the profit a close market would give; a market at large distance keeps about 40%, and an own subsidiary there costs about Rs 1.5 crore a quarter more to run from Quarter 3.';
  var TELL_WORD = { low: 'the lowest quarter', high: 'the highest quarter', cross: 'the first quarter clearly above today' };

  // ---------- the 30 shapes ----------
  var SHAPES = [];
  ['F1', 'F2', 'F3', 'F4', 'F5'].forEach(function (f) { ['A', 'B', 'C'].forEach(function (v) { SHAPES.push(f + '-' + v); }); });
  ['BAN', 'KEN', 'GER'].forEach(function (c) { ['LIC', 'JV', 'SUB'].forEach(function (m) { SHAPES.push(c + '-' + m); }); });
  ['F7', 'F8'].forEach(function (f) { ['A', 'B', 'C'].forEach(function (v) { SHAPES.push(f + '-' + v); }); });

  // ---------- dealing (S14 14.6) ----------
  var ALPH = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  var PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  function newCode(rand) {
    var b = new Uint8Array(6);
    if (rand) rand(b); else (root.crypto || root.msCrypto).getRandomValues(b);
    var s = 'EQ-'; for (var i = 0; i < 6; i++) s += ALPH.charAt(b[i] % 32);
    return s;
  }
  function jit(code, n, s) { return pyRound(0.90 + 0.01 * (fnv1a(code + '|' + n + '|' + s) % 21), 2); }
  function sheetKeys(code, n) {
    var o = fnv1a(code), V = 'ABC';
    return [
      { fam: ['F1', 'F2', 'F3'][(o + n - 1) % 3], v: V.charAt(((o >>> 2) + Math.floor((n - 1) / 3)) % 3) },
      { fam: ['F4', 'F5'][((o >>> 4) + n - 1) % 2], v: V.charAt(((o >>> 6) + Math.floor((n - 1) / 2)) % 3) },
      { fam: 'F6', country: ['BAN', 'KEN', 'GER'][((o >>> 8) + n - 1) % 3], v: ['LIC', 'JV', 'SUB'][((o >>> 10) + Math.floor((n - 1) / 3)) % 3] },
      { fam: ['F7', 'F8'][((o >>> 12) + n - 1) % 2], v: V.charAt(((o >>> 14) + Math.floor((n - 1) / 2)) % 3) }
    ];
  }
  function shapeKey(it) { return it.fam === 'F6' ? it.country + '-' + it.v : it.fam + '-' + it.v; }
  function trueLine(fam, v, j, country) { return fam === 'F6' ? F6(v, j, country) : FAM[fam](v, j); }
  function axis(fam, v) { return fam === 'F4' && v === 'C' ? AXIS.F4C : AXIS[fam]; }

  function item(code, n, s) {
    var k = sheetKeys(code, n)[s], j = jit(code, n, s), T = TEXT[k.fam], L = trueLine(k.fam, k.v, j, k.country), ax = axis(k.fam, k.v);
    var it = { n: n, slot: s, fam: k.fam, v: k.v, country: k.country || null, j: j, q0: L.q0, truth: L.t, lo: ax[0], hi: ax[1], span: ax[1] - ax[0],
      ext: EXTREME[k.fam + '-' + k.v], lowerBetter: !!LOWER_BETTER[k.fam + '-' + k.v], biz: T.biz, topic: T.topic, unit: T.unit, key: null };
    it.key = shapeKey(it);
    var whys;
    if (k.fam === 'F6') {
      it.fig = T.fig;
      it.caseText = 'Jalvahan Pumps makes farm water pumps in India. It enters ' + COUNTRY[k.country] + ' by ' + (k.v === 'SUB' ? 'its own subsidiary' : 'a ' + MODE[k.v]) + '.';
      it.caseLines = [T.country[k.country], T.mode[k.v], F6_INTRO];
      it.move = 'Enter ' + COUNTRY[k.country] + ' by ' + MODE[k.v] + '.';
      whys = T.why[k.v];
      it.note = k.country === 'GER' && k.v === 'SUB' ? T.noteGerSub : T.note;
      it.shape = COUNTRY[k.country] + ' by ' + MODE[k.v];
      it.label = 'F6 ' + COUNTRY[k.country] + ', ' + MODE[k.v];
    } else {
      var V = T.v[k.v];
      it.fig = V.fig || T.fig;
      it.caseText = T.caseFn(j, L.q0, k.v);
      it.caseLines = [];
      it.move = V.move;
      whys = V.why;
      it.note = V.note;
      it.shape = V.shape;
      it.label = k.fam + ' ' + k.v + ', ' + T.biz;
    }
    if (k.fam === 'F4' && k.v === 'C') it.unit = 'Rs thousand';
    var p = PERMS[fnv1a(code + '|' + n + '|' + s + '|w') % 6];
    it.whyOrder = p;                       // screen position i shows line p[i]; line 0 is right
    it.whyLines = p.map(function (i) { return whys[i]; });
    it.whyRight = p.indexOf(0);
    it.repeat = n >= 7 && seenBefore(code, n, s, it.key);
    return it;
  }
  function seenBefore(code, n, s, key) {
    for (var m = 1; m < n; m++) if (shapeKey(sheetKeys(code, m)[s]) === key) return true;
    return false;
  }
  function sheet(code, n) { return [0, 1, 2, 3].map(function (s) { return item(code, n, s); }); }

  // ---------- scoring (S14 14.5, 14.7) ----------
  function score(it, drawn, whyPos) {
    var q0 = it.q0, t = it.truth, span = it.span;
    var mae = pySum(t.map(function (a, i) { return Math.abs(a - drawn[i]); })) / 8;
    var level = pyRound(5 * Math.max(0.0, 1 - mae / (0.20 * span)) + 1e-9, 0);
    var tol = 0.02 * span;
    function dirn(x) { return Math.abs(x - q0) <= tol ? 0 : (x > q0 ? 1 : -1); }
    function tell(L) {
      if (it.ext === 'cross') { for (var i = 0; i < 8; i++) if (L[i] > q0 + tol) return i + 1; return 9; }
      var best = it.ext === 'low' ? Math.min.apply(null, L) : Math.max.apply(null, L);
      return L.indexOf(best) + 1;
    }
    var tq = tell(t), dq = tell(drawn);
    var parts = { level: level, first: dirn(t[0]) === dirn(drawn[0]) ? 1 : 0, tell: Math.abs(tq - dq) <= 1 ? 1 : 0, end: dirn(t[7]) === dirn(drawn[7]) ? 1 : 0, why: whyPos === it.whyRight ? 2 : 0 };
    var sign = it.lowerBetter ? -1 : 1;
    var hope = pyRound(100 * sign * pySum(t.map(function (a, i) { return drawn[i] - a; })) / 8 / span, 1);
    return { mae: pyRound(mae, 2), parts: parts, total: parts.level + parts.first + parts.tell + parts.end + parts.why, tq: tq, dq: dq, hope: hope,
      earns: level >= 4 && parts.tell === 1 };
  }
  function hopeLine(h) { return 'Your lines run ' + (h > 5 ? 'above' : h < -5 ? 'below' : 'close to') + ' what happened.'; }
  function snap(it, x) {
    var v = Math.round(x * 10) / 10;
    if (v < it.lo) v = it.lo; if (v > it.hi) v = it.hi;
    v = Math.round(v * 10) / 10;
    return v === 0 ? 0 : v;
  }

  // ---------- the record (S14 14.9) ----------
  function today() { var d = new Date(), p = function (n) { return ('0' + n).slice(-2); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function emptyRecord(code, date) { return { v: 1, code: code, created: date || today(), next: 1, open: null, sheets: [], shapes: {} }; }
  function newOpen(rec) {
    var it = item(rec.code, rec.next, 0);
    return { n: rec.next, slot: 0, stage: 'case', drawn: blank(it), moved: [false, false, false, false, false, false, false, false], why: null, items: [] };
  }
  function blank(it) { return [0, 1, 2, 3, 4, 5, 6, 7].map(function () { return it.q0; }); }
  function itemRecord(it, drawn, why) {
    var sc = score(it, drawn, why);
    var r = { fam: it.fam, var: it.v, j: it.j, drawn: drawn.slice(), why: why, parts: sc.parts, total: sc.total, hope: sc.hope };
    if (it.fam === 'F6') r.country = it.country;
    return r;
  }
  function finishSheet(rec) {
    var o = rec.open, its = sheet(rec.code, o.n);
    var total = 0, hopes = [];
    o.items.forEach(function (x) { total += x.total; hopes.push(x.hope); });
    var s = { n: o.n, date: today(), items: o.items, total: total, hope: pyRound(pySum(hopes) / 4, 1), repeat: its.map(function (i) { return i.repeat; }) };
    var before = Object.keys(rec.shapes).length;
    rec.sheets.push(s); rec.next = o.n + 1; rec.open = null;
    rebuildShapes(rec);
    var added = Object.keys(rec.shapes).filter(function (k) { return rec.shapes[k].n === s.n; });
    return { sheet: s, added: added, before: before };
  }
  // Recompute every completed item from code, sheet number, drawing and pick; rebuild the Shape book from that.
  function rebuildShapes(rec) {
    var book = {};
    rec.sheets.slice().sort(function (a, b) { return a.n - b.n; }).forEach(function (s) {
      var its = sheet(rec.code, s.n);
      s.items.forEach(function (x, i) {
        var it = its[i];
        if (!it || !Array.isArray(x.drawn) || x.drawn.length !== 8) return;
        var sc = score(it, x.drawn, x.why);
        x.fam = it.fam; x['var'] = it.v; x.j = it.j; if (it.fam === 'F6') x.country = it.country; else delete x.country;
        x.parts = sc.parts; x.total = sc.total; x.hope = sc.hope;
        if (sc.earns && !book[it.key]) book[it.key] = { n: s.n, slot: i };
      });
      s.total = s.items.reduce(function (a, x) { return a + x.total; }, 0);
      s.hope = pyRound(pySum(s.items.map(function (x) { return x.hope; })) / 4, 1);
    });
    rec.shapes = book;
    return rec;
  }
  var DAMAGED = 'This block could not be read; nothing was changed.';
  function validate(obj) {
    if (!obj || typeof obj !== 'object' || obj.v !== 1 || typeof obj.code !== 'string' || !/^EQ-[23456789A-HJ-NP-Z]{6}$/.test(obj.code) || !Array.isArray(obj.sheets)) return { ok: false, msg: DAMAGED };
    var okS = obj.sheets.every(function (s) {
      return s && typeof s.n === 'number' && s.n >= 1 && Array.isArray(s.items) && s.items.length === 4 && s.items.every(function (x) {
        return x && Array.isArray(x.drawn) && x.drawn.length === 8 && x.drawn.every(function (d) { return typeof d === 'number' && isFinite(d); }) && (x.why === null || (x.why >= 0 && x.why <= 2));
      });
    });
    if (!okS) return { ok: false, msg: DAMAGED };
    var maxN = obj.sheets.reduce(function (m, s) { return Math.max(m, s.n); }, 0);
    if (typeof obj.next !== 'number' || obj.next <= maxN) obj.next = maxN + 1;
    if (obj.open && (typeof obj.open !== 'object' || obj.open.n !== obj.next || !Array.isArray(obj.open.drawn) || obj.open.drawn.length !== 8 || !Array.isArray(obj.open.items))) obj.open = null;
    if (obj.open && !/^(case|draw|why|reveal)$/.test(obj.open.stage)) obj.open.stage = 'case';
    if (!obj.created) obj.created = today();
    rebuildShapes(obj);
    return { ok: true, rec: obj };
  }
  function b64uEncode(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64uDecode(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function check9973(s) { var n = 0; for (var i = 0; i < s.length; i++) n += s.charCodeAt(i); return n % 9973; }
  function backupLine(rec) { var b = b64uEncode(JSON.stringify(rec)); return 'EQR1:' + b + '.' + check9973(b); }
  function readBackup(text) {
    text = String(text || '').trim();
    var obj = null;
    if (/^EQR1:/.test(text)) {
      var body = text.slice(5).replace(/\s+/g, ''), dot = body.lastIndexOf('.');
      if (dot < 0) return { ok: false, msg: DAMAGED };
      var b = body.slice(0, dot), ck = body.slice(dot + 1);
      if (!/^\d+$/.test(ck) || check9973(b) !== +ck) return { ok: false, msg: DAMAGED };
      try { obj = JSON.parse(b64uDecode(b)); } catch (e) { return { ok: false, msg: DAMAGED }; }
    } else if (text.charAt(0) === '{') {
      try { obj = JSON.parse(text); } catch (e) { return { ok: false, msg: DAMAGED }; }
    } else return { ok: false, msg: DAMAGED };
    return validate(obj);
  }

  root.EQ = {
    pyRound: pyRound, pySum: pySum, r1: r1, fnv1a: fnv1a, F6: F6, FAM: FAM, AXIS: AXIS, EXTREME: EXTREME, TEXT: TEXT, SHAPES: SHAPES,
    COUNTRY: COUNTRY, MODE: MODE, MODE_T: MODE_T, TELL_WORD: TELL_WORD, ALPH: ALPH, PERMS: PERMS,
    newCode: newCode, jit: jit, sheetKeys: sheetKeys, shapeKey: shapeKey, trueLine: trueLine, axis: axis, item: item, sheet: sheet,
    score: score, hopeLine: hopeLine, snap: snap, today: today, emptyRecord: emptyRecord, newOpen: newOpen, blank: blank,
    itemRecord: itemRecord, finishSheet: finishSheet, rebuildShapes: rebuildShapes, validate: validate,
    backupLine: backupLine, readBackup: readBackup, b64uEncode: b64uEncode, check9973: check9973, DAMAGED: DAMAGED
  };
})(typeof window !== 'undefined' ? window : globalThis);
