/* SIM-020 Gate to Galli: Rate List solo engine (spec S14 14.4 to 14.7).
   Pure functions, no DOM. Money is worked in whole units: rupees, or paise for files whose MRP maximum is under Rs 50,
   so every rate list and profit is exact. Every firm and number is invented and illustrative. MIT licence. */
(function (G) {
  'use strict';
  var ROUTES = ['DR', 'MP', 'MT', 'DS', 'RS', 'RA'];
  var AREAS = ['C', 'T', 'V'];
  var AREA_NAME = { C: 'City', T: 'Town', V: 'Village' };
  var LEVEL = { DR: 'Zero level', MP: 'One level (non-store)', MT: 'One level', DS: 'Two level', RS: 'Three level', RA: 'One level (direct selling)' };
  var ROUTE_KIND = { DR: 'Direct', MP: 'Online marketplace', MT: 'Modern trade', DS: 'Distributor and shops', RS: 'Super-stockist chain', RA: 'Rural agents' };
  var FACTORS = [90, 95, 100, 105, 110];
  var CODE_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

  /* ---------- small helpers ---------- */
  function scaleOf(file) { return file.mrpMax < 50 ? 100 : 1; }
  function toU(x, s) { return Math.round(x * s); }
  // round half up of a / b for non-negative integers, b > 0
  function divRound(a, b) { return Math.floor((2 * a + b) / (2 * b)); }
  function round1(x) { // half up to one decimal, robust to float noise
    return Math.floor(x * 10 + 0.5 + 1e-9) / 10;
  }
  function fnv1a(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }
  function mulberry32(a) {
    a = a >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function twoSig(x100) { // x100 = buyers x factor (factor in percent); returns buyers rounded half up to 2 significant figures
    if (x100 <= 0) return 0;
    var x = x100 / 100, d = Math.floor(Math.log10(x) + 1e-12) + 1, m = Math.pow(10, Math.max(0, d - 2));
    return Math.floor((2 * x100 + m * 100) / (m * 200)) * m;
  }

  /* ---------- the file, scaled ---------- */
  function prepare(file, marketKey, groups) {
    var s = scaleOf(file), mk = file.markets[marketKey];
    var P = {
      file: file, market: marketKey, s: s, cap: file.cap,
      steps: file.costSteps.map(function (st) { return { upTo: st.upTo, cost: toU(st.cost, s) }; }),
      routes: {}, groups: (groups || mk.groups).map(function (g) { return { id: g.id, area: g.area, wave: g.wave, n: g.n, v: toU(g.v, s) }; }),
      rival: mk.rival ? { from: mk.rival.from, price: toU(mk.rival.price, s), areas: mk.rival.areas, gap: toU(mk.rival.gap, s) } : null,
      copies: mk.copies ? { threshold: toU(mk.copies.threshold, s), cut: toU(mk.copies.cut, s) } : null,
      target: file.target[marketKey], objective: file.objective, mustServe: file.mustServe
    };
    ROUTES.forEach(function (c) {
      var r = file.routes[c];
      if (!r.available) { P.routes[c] = { available: false, reason: r.reason }; return; }
      P.routes[c] = { available: true, name: r.name, reach: r.reach, villageLead: r.villageLead, margins: r.margins,
        L: toU(r.logistics, s), setup: toU(r.setup, s), capW: r.capW, pays: r.pays };
    });
    return P;
  }
  function costOf(P, n) { // cost of the n-th unit made (1-based)
    for (var i = 0; i < P.steps.length; i++) if (P.steps[i].upTo === null || n <= P.steps[i].upTo) return P.steps[i].cost;
    return P.steps[P.steps.length - 1].cost;
  }
  function costRange(P, from, q) { // total cost of units from+1 .. from+q
    var total = 0, n = from, left = q;
    while (left > 0) {
      var c = costOf(P, n + 1), lim = null;
      for (var i = 0; i < P.steps.length; i++) if (P.steps[i].upTo === null || n + 1 <= P.steps[i].upTo) { lim = P.steps[i].upTo; break; }
      var take = lim === null ? left : Math.min(left, lim - n);
      total += take * c; n += take; left -= take;
    }
    return total;
  }
  function costFloor(P) { return costOf(P, 3 * P.cap); }

  /* ---------- rate list (S14 14.4) ---------- */
  function rateList(P, code, M) { // M in units
    var r = P.routes[code], p = M, levels = [];
    r.margins.forEach(function (m) {
      var buy = divRound(p * (100 - m.pct), 100);
      levels.push({ name: m.name, pct: m.pct, sellsAt: p, buysAt: buy, keeps: p - buy });
      p = buy;
    });
    return { mrp: M, levels: levels, gross: p, logistics: r.L, net: p - r.L };
  }
  function net(P, code, M) { return rateList(P, code, M).net; }
  function reaches(P, code, area, w) {
    var r = P.routes[code];
    if (!r || !r.available) return false;
    if (r.reach.indexOf(area) < 0) return false;
    if (area === 'V' && r.villageLead === 1 && w === 1) return false;
    return true;
  }

  /* ---------- playout ---------- */
  function play(P, on, mrpU) {
    // on: array of route codes; mrpU: [w1, w2, w3] in units
    var routesOn = ROUTES.filter(function (c) { return on.indexOf(c) >= 0 && P.routes[c].available; });
    var made = 0, waiting = [], waves = [], copies = false;
    var tot = { U: 0, Uarea: { C: 0, T: 0, V: 0 }, R: 0, TDG: 0, NS: 0, NSrival: 0, TDGarea: { C: 0, T: 0, V: 0 }, NSarea: { C: 0, T: 0, V: 0 },
      revenue: 0, making: 0, setup: 0, cashIn: [0, 0, 0, 0], receivable: 0, byRoute: {}, shelfSum: 0, buyers: 0 };
    routesOn.forEach(function (c) { tot.setup += P.routes[c].setup; tot.byRoute[c] = 0; });
    P.groups.forEach(function (g) { tot.buyers += g.n; });
    for (var w = 1; w <= 3; w++) {
      if (w === 3 && P.copies && mrpU[1] >= P.copies.threshold) copies = true;
      var cut = (w === 3 && copies) ? P.copies.cut : 0;
      var S = mrpU[w - 1];
      var pool = [];
      P.groups.forEach(function (g, idx) { if (g.wave === w) pool.push({ g: g, n: g.n, v: g.v - cut, waiting: false, order: pool.length }); });
      waiting.forEach(function (e) { pool.push({ g: e.g, n: e.n, v: e.g.v - cut, waiting: true, order: pool.length }); });
      waiting = [];
      var W = { w: w, mrp: S, rows: {}, sold: {}, events: [], cash: 0, revenue: 0, nsRival: 0 };
      AREAS.forEach(function (a) { W.rows[a] = { arrived: 0, bought: 0, rival: 0, wait: 0, tdg: 0, ns: 0 }; });
      routesOn.forEach(function (c) { W.sold[c] = 0; });
      var capLeftR = {}; routesOn.forEach(function (c) { capLeftR[c] = P.routes[c].capW === null ? Infinity : P.routes[c].capW; });
      var wants = [];
      pool.forEach(function (e) {
        var a = e.g.area, row = W.rows[a];
        row.arrived += e.n;
        var rivalOn = P.rival && w >= P.rival.from && P.rival.areas.indexOf(a) >= 0;
        e.rs = rivalOn ? e.v - P.rival.gap - P.rival.price : null;
        e.reach = routesOn.filter(function (c) { return reaches(P, c, a, w); });
        if (!e.reach.length) {
          row.ns += e.n; tot.NS += e.n; tot.NSarea[a] += e.n;
          if (e.rs !== null && e.rs >= 0) { row.rival += e.n; tot.R += e.n; tot.NSrival += e.n; W.nsRival += e.n; }
          return;
        }
        var os = e.v - S;
        if (os >= 0 && (e.rs === null || os >= e.rs)) { wants.push(e); return; }
        if (e.rs !== null && e.rs >= 0) { row.rival += e.n; tot.R += e.n; return; }
        if (!e.waiting && w < 3) { row.wait += e.n; waiting.push({ g: e.g, n: e.n }); }
        else { row.tdg += e.n; tot.TDG += e.n; tot.TDGarea[a] += e.n; }
      });
      wants.sort(function (x, y) {
        return (y.v - x.v) || (AREAS.indexOf(x.g.area) - AREAS.indexOf(y.g.area)) || (x.order - y.order);
      });
      var capLeft = P.cap, ranOut = 0;
      wants.forEach(function (e) {
        var a = e.g.area, row = W.rows[a];
        var q = Math.min(e.n, capLeft), unplaced = e.n - q;
        if (unplaced > 0) ranOut += unplaced;
        var k = e.reach.length, base = Math.floor(q / k), extra = q % k, excess = 0, got = {};
        e.reach.forEach(function (c, i) {
          var want = base + (i < extra ? 1 : 0), take = Math.min(want, capLeftR[c]);
          got[c] = take; capLeftR[c] -= take; excess += want - take;
        });
        e.reach.forEach(function (c) {
          if (excess <= 0) return;
          var take = Math.min(excess, capLeftR[c]);
          got[c] += take; capLeftR[c] -= take; excess -= take;
        });
        unplaced += excess;
        var placed = q - excess;
        capLeft -= placed;
        if (unplaced > 0) {
          row.ns += unplaced; tot.NS += unplaced; tot.NSarea[a] += unplaced;
          if (e.rs !== null && e.rs >= 0) { row.rival += unplaced; tot.R += unplaced; tot.NSrival += unplaced; W.nsRival += unplaced; }
        }
        row.bought += placed; tot.U += placed; tot.Uarea[a] += placed; tot.shelfSum += placed * S;
        e.reach.forEach(function (c) {
          var u = got[c]; if (!u) return;
          W.sold[c] += u; tot.byRoute[c] += u;
          var rev = u * net(P, c, S);
          W.revenue += rev; tot.revenue += rev;
          if (P.routes[c].pays === 0) W.cash += rev;
          if (P.routes[c].pays === 1) W.lateRev = (W.lateRev || 0) + rev;
          tot.making += costRange(P, made, u); made += u;
        });
      });
      // cash: revenue that pays now lands this Wave; late payers' revenue from the Wave before lands now
      W.cash += (w > 1 ? (waves[w - 2].lateRev || 0) : 0);
      tot.cashIn[w] = W.cash;
      if (w === 2 && routesOn.some(function (c) { return c === 'RS'; })) W.events.push({ k: 'rs' });
      if (P.rival && w === P.rival.from) W.events.push({ k: 'rival' });
      if (w === 3 && copies) W.events.push({ k: 'copies' });
      if (ranOut > 0) W.events.push({ k: 'ranout', n: ranOut });
      waves.push(W);
    }
    tot.receivable = waves[2].lateRev || 0;
    tot.cashReceived = tot.cashIn[1] + tot.cashIn[2] + tot.cashIn[3];
    tot.spend = tot.making + tot.setup;
    tot.profit = tot.revenue - tot.spend;
    tot.avgShelf = tot.U ? tot.shelfSum / tot.U : 0;
    tot.copies = copies;
    return { waves: waves, tot: tot, on: routesOn, mrp: mrpU.slice() };
  }

  /* ---------- objective (S14 14.4) ---------- */
  function objective(P, res) {
    var t = res.tot, type = P.objective, tg = P.target, s = P.s, vb = 0;
    P.groups.forEach(function (g) { if (g.area === 'V') vb += g.n; });
    var o = { type: type, target: tg };
    function lvl(m, target) { return m >= target ? 'Met' : (m >= round1(0.8 * target) ? 'Partly met' : 'Not met'); }
    if (type === 'Market share') { o.measure = (t.U + t.R) ? round1(t.U / (t.U + t.R) * 100) : 0; o.unit = '%'; o.result = lvl(o.measure, tg); }
    else if (type === 'Village reach') { o.measure = vb ? round1(t.Uarea.V / vb * 100) : 0; o.unit = '%'; o.result = lvl(o.measure, tg); }
    else if (type === 'Return on spend') { o.measure = t.spend ? round1(t.profit / t.spend * 100) : 0; o.unit = '%'; o.result = lvl(o.measure, tg); }
    else if (type === 'Profit') { o.measure = t.profit / s; o.unit = 'Rs'; o.result = t.profit >= toU(tg, s) ? 'Met' : (t.profit >= 0.8 * toU(tg, s) ? 'Partly met' : 'Not met'); }
    else if (type === 'Units') { o.measure = t.U; o.unit = 'units'; o.result = lvl(t.U, tg); }
    else if (type === 'Cash recovery') { o.measure = t.spend ? round1(t.cashReceived / t.spend * 100) : 0; o.unit = '%'; o.result = lvl(o.measure, tg); }
    else if (type === 'Quality premium') {
      var avg = round1(t.avgShelf / s);
      o.measure = avg; o.units = t.U; o.unit = 'Rs';
      if (avg >= tg.avg && t.U >= tg.min) o.result = 'Met';
      else if ((avg >= tg.avg && t.U >= 0.6 * tg.min) || (t.U >= tg.min && avg >= round1(0.9 * tg.avg))) o.result = 'Partly met';
      else o.result = 'Not met';
    }
    o.points = o.result === 'Met' ? 2 : o.result === 'Partly met' ? 1 : 0;
    return o;
  }

  /* ---------- scoring (S14 14.5) ---------- */
  function forecastKey(res) {
    var t = res.tot, lost = t.TDG + t.NS;
    var tray;
    if (lost * 100 < 5 * t.buyers) tray = ['HA'];
    else if (t.TDG > t.NS) tray = ['TD']; else if (t.NS > t.TDG) tray = ['NS']; else tray = ['TD', 'NS'];
    var best = -1, areas = [];
    AREAS.forEach(function (a) {
      var x = t.TDGarea[a] + t.NSarea[a];
      if (x > best) { best = x; areas = [a]; } else if (x === best) areas.push(a);
    });
    return { tray: tray, areas: areas, lost: lost };
  }
  function score(P, on, mrpU, res, forecast) {
    var floor = costFloor(P), floorOk = true;
    var routesOn = res.on;
    routesOn.forEach(function (c) { for (var w = 0; w < 3; w++) if (net(P, c, mrpU[w]) < floor) floorOk = false; });
    var hi = -Infinity;
    P.groups.forEach(function (g) { if (g.wave === 1 && routesOn.some(function (c) { return reaches(P, c, g.area, 1); })) hi = Math.max(hi, g.v); });
    var ceilOk = mrpU[0] <= hi;
    var routesOk = P.mustServe.every(function (a) { return routesOn.some(function (c) { return reaches(P, c, a, 1) || reaches(P, c, a, 2) || reaches(P, c, a, 3); }); });
    var key = forecastKey(res), fp = 0;
    if (forecast) {
      if (key.tray[0] === 'HA') fp = forecast[0] === 'HA' ? 2 : 0;
      else if (forecast[0] === 'HA') fp = 0;
      else fp = (key.tray.indexOf(forecast[0]) >= 0 ? 1 : 0) + (key.areas.indexOf(forecast[1]) >= 0 ? 1 : 0);
    }
    var obj = objective(P, res);
    return { floor: floorOk ? 1 : 0, ceiling: ceilOk ? 1 : 0, rate: (floorOk ? 1 : 0) + (ceilOk ? 1 : 0), routes: routesOk ? 1 : 0,
      forecast: fp, objective: obj.points, obj: obj, key: key, floorU: floor, highestW1: hi === -Infinity ? null : hi };
  }

  /* ---------- dealing and replay (S14 14.6) ---------- */
  function makeCode(rnd) {
    rnd = rnd || Math.random; var s = 'RL-';
    for (var i = 0; i < 4; i++) s += CODE_CHARS[Math.floor(rnd() * CODE_CHARS.length)];
    return s;
  }
  function shiftFiles(code, k, bank) {
    var ids = bank.files.map(function (f) { return f.id; }).sort();
    var h = fnv1a(code), j = Math.floor(k / 8);
    var perm = shuffle(ids, mulberry32((h + 104729 * j) >>> 0));
    var market = Math.floor(k / 4) % 2 === 0 ? 'A' : 'B';
    var out = [];
    for (var i = 0; i < 3; i++) out.push({ id: perm[(3 * k + i) % 12], market: market });
    return out;
  }
  function jitterGroups(code, k, i, groups, noJitter) {
    var rng = mulberry32((fnv1a(code) + 7919 * k + 31 * i) >>> 0);
    return groups.map(function (g) {
      var f = FACTORS[Math.floor(rng() * 5)];
      if (noJitter) f = 100;
      return { id: g.id, area: g.area, wave: g.wave, n: twoSig(g.n * f), v: g.v, factor: f };
    });
  }
  function getFile(bank, id) { for (var i = 0; i < bank.files.length; i++) if (bank.files[i].id === id) return bank.files[i]; return null; }
  function dealShift(code, k, bank, noJitter) {
    return shiftFiles(code, k, bank).map(function (d, i) {
      var f = getFile(bank, d.id);
      return { id: d.id, market: d.market, groups: jitterGroups(code, k, i, f.markets[d.market].groups, noJitter) };
    });
  }

  /* ---------- formatting ---------- */
  function inr(n) { // Indian digit grouping, integer part
    var neg = n < 0; n = Math.abs(n);
    var s = String(Math.floor(n)), last3 = s.slice(-3), rest = s.slice(0, -3);
    if (rest) last3 = ',' + last3;
    rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return (neg ? 'minus ' : '') + rest + last3;
  }
  function money(u, s) { // units to "Rs 1,23,456" or "Rs 2.50"
    var neg = u < 0, a = Math.abs(u), txt;
    if (s === 100) { var r = Math.floor(a / 100), p = a % 100; txt = inr(r) + (p === 0 && r >= 1000 ? '' : '.' + (p < 10 ? '0' : '') + p); } // no ".00" on sums of Rs 1,000 and more
    else txt = inr(a);
    return (neg ? 'minus ' : '') + 'Rs ' + txt;
  }

  var API = { ROUTES: ROUTES, AREAS: AREAS, AREA_NAME: AREA_NAME, LEVEL: LEVEL, ROUTE_KIND: ROUTE_KIND, CODE_CHARS: CODE_CHARS,
    scaleOf: scaleOf, toU: toU, fnv1a: fnv1a, mulberry32: mulberry32, twoSig: twoSig, round1: round1,
    prepare: prepare, costOf: costOf, costRange: costRange, costFloor: costFloor, rateList: rateList, net: net, reaches: reaches,
    play: play, objective: objective, forecastKey: forecastKey, score: score,
    makeCode: makeCode, shiftFiles: shiftFiles, jitterGroups: jitterGroups, dealShift: dealShift, getFile: getFile,
    inr: inr, money: money };
  G.RL = API;
  if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
