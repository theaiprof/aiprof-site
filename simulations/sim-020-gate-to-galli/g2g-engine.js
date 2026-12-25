/* SIM-020 Gate to Galli: class-game engine (spec S06). Public constants and formulas only.
   Holds no copies threshold, no board targets, no envelope text and no buyer cards: those come from the facilitator's
   private pack, loaded into console.html with a file picker. Every number is invented and illustrative. MIT licence. */
(function (G) {
  'use strict';
  var WAVES = [1, 2, 3, 4];
  var WAVE_NAME = { 1: 'Launch', 2: 'Spread', 3: 'Mass', 4: 'Festival' };
  var LOCS = ['C', 'T', 'V'];
  var LOC_NAME = { C: 'City', T: 'Town', V: 'Village' };
  var BRAND = { DY: 'Diyora', KD: 'Kandeel', TB: 'Tezbatti' };
  var ZONES = ['FACTORY', 'GODOWN', 'CITY', 'TOWN', 'VILLAGE'];
  var FARES = { // R3: Rs per ticket, one way, up to 10 lamps
    FACTORY: { GODOWN: 100, CITY: 150, TOWN: 200, VILLAGE: 250 },
    GODOWN: { CITY: 50, TOWN: 150, VILLAGE: 200 },
    CITY: { GODOWN: 50, TOWN: 150, VILLAGE: 200 },
    TOWN: { GODOWN: 150, CITY: 150, VILLAGE: 100 }
  };
  var C = {
    caseSize: 5, ticketCapacity: 10, trips: { maker: 2, wholesaler: 3, retailer: 1 }, villageLead: 1,
    courier: { C: 100, T: 150 }, salvage: 100, fine: 300, rent: { GD: 100, TW: 50 },
    caps: { SM: 15, CK: 6, TK: 8, HS: 4, OS: 10, BA: 6, GD: 40, TW: 20 },
    startCash: { DY: 3000, KD: 5000, TB: 3000, GD: 2500, TW: 1500, SM: 1500, CK: 500, OS: 1000, TK: 500, BA: 500, HS: 300, SC: 0, SC1: 0, SC2: 0, ST: 0, SV: 0, PB: 0 },
    unitCost: { DY: 250, TB: 150 },
    tieRule: '12-hour lamp first; between two 8-hour lamps, Kandeel'
  };
  var TEAMS = { // code: name, kind, zone
    DY: { name: 'Diyora Lamps', kind: 'Maker', zone: 'FACTORY' },
    KD: { name: 'Kandeel Lamps', kind: 'Maker', zone: 'FACTORY' },
    TB: { name: 'Tezbatti Lamps', kind: 'Maker', zone: 'FACTORY' },
    GD: { name: 'City Godown', kind: 'Wholesaler', zone: 'GODOWN' },
    TW: { name: 'Town Wholesale', kind: 'Wholesaler', zone: 'TOWN' },
    SM: { name: 'City Supermart', kind: 'Retailer', zone: 'CITY', note: 'modern store' },
    CK: { name: 'Corner Kirana', kind: 'Retailer', zone: 'CITY', note: 'kirana' },
    OS: { name: 'Online Seller', kind: 'Retailer', zone: 'CITY', note: 'non-store' },
    TK: { name: 'Town Kirana', kind: 'Retailer', zone: 'TOWN', note: 'kirana' },
    BA: { name: 'Bus Adda Stores', kind: 'Retailer', zone: 'TOWN' },
    HS: { name: 'Haat Stall', kind: 'Retailer', zone: 'VILLAGE', note: 'periodic market' },
    SC: { name: 'City Households', kind: 'Shoppers', zone: 'CITY' },
    SC1: { name: 'City Households 1', kind: 'Shoppers', zone: 'CITY' },
    SC2: { name: 'City Households 2', kind: 'Shoppers', zone: 'CITY' },
    ST: { name: 'Town Households', kind: 'Shoppers', zone: 'TOWN' },
    SV: { name: 'Village Households', kind: 'Shoppers', zone: 'VILLAGE' },
    PB: { name: 'Pahiya Transport and Bank', kind: 'Logistics and bank', zone: 'BANK AND TRANSPORT' }
  };
  var SIZES = { // public part of the class-size table (S04, S06 6.1)
    30: { teams: ['DY', 'KD', 'GD', 'SM', 'TK', 'SC'], makers: ['DY', 'KD'], retailers: ['SM', 'TK'], wholesalers: ['GD'],
      dyStart: 8, dyMake: 6, kdMake: 15, tbMake: 0, copiesOn: true, shopperZones: { SC: ['C', 'T', 'V'] } },
    60: { teams: ['DY', 'KD', 'GD', 'TW', 'SM', 'CK', 'TK', 'HS', 'SC', 'ST', 'SV', 'PB'], makers: ['DY', 'KD'], retailers: ['SM', 'CK', 'TK', 'HS'], wholesalers: ['GD', 'TW'],
      dyStart: 10, dyMake: 8, kdMake: 25, tbMake: 0, copiesOn: true, shopperZones: { SC: ['C'], ST: ['T'], SV: ['V'] } },
    90: { teams: ['DY', 'KD', 'TB', 'GD', 'TW', 'SM', 'CK', 'OS', 'TK', 'BA', 'HS', 'SC1', 'SC2', 'ST', 'SV', 'PB'], makers: ['DY', 'KD', 'TB'], retailers: ['SM', 'CK', 'OS', 'TK', 'BA', 'HS'], wholesalers: ['GD', 'TW'],
      dyStart: 12, dyMake: 10, kdMake: 30, tbMake: 15, copiesOn: false, shopperZones: { SC1: ['C'], SC2: ['C'], ST: ['T'], SV: ['V'] } }
  };
  var RETAIL_ZONE = { SM: 'CITY', CK: 'CITY', OS: 'CITY', TK: 'TOWN', BA: 'TOWN', HS: 'VILLAGE' };
  var FUNCTIONS = ['Bulk breaking', 'Assortment (both brands in one place)', 'Transport', 'Storage between Waves', 'Credit', 'Risk bearing (stock bought before a price cut; salvage)', 'Market information (told makers what sold)', 'Contact efficiency'];

  function fare(from, to) { if (from === to) return 0; return (FARES[from] && FARES[from][to]) || null; }
  function kdCost(j) { return j <= 10 ? 250 : j <= 20 ? 200 : j <= 35 ? 150 : 100; }
  function makeCost(maker, from, q) { // cost of q lamps when 'from' have already been made
    if (maker !== 'KD') return q * C.unitCost[maker];
    var t = 0; for (var j = from + 1; j <= from + q; j++) t += kdCost(j); return t;
  }
  function avgCost(maker, n) { if (maker !== 'KD') return C.unitCost[maker]; return n ? Math.round(makeCost('KD', 0, n) / n) : 250; }
  function runningMade(state, maker, w) {
    var n = 0; for (var i = 1; i <= w; i++) { var x = state.wave[i] && state.wave[i].maker && state.wave[i].maker[maker]; n += (x && +x.made) || 0; }
    return n;
  }
  function nextCostLine(state, w) {
    var n = runningMade(state, 'KD', w);
    return 'Kandeel lamps made so far: ' + n + ' (next lamp costs Rs ' + kdCost(n + 1) + ')';
  }

  /* ---- dealing (S06 6.2) ---- */
  function soldIn(state, w, L) {
    var x = state.wave[w] && state.wave[w].loc && state.wave[w].loc[L]; if (!x) return 0;
    var s = 0; for (var m in x.sold) s += (+x.sold[m] || 0); return s;
  }
  function neighbours(cap, S) { return Math.min(cap, Math.floor(S / 2)); }
  function deal(pack, size, state, w) { // cards to deal in Wave w for each locality
    var sz = pack.sizes[String(size)], out = {};
    LOCS.forEach(function (L, i) {
      var b = sz.base[String(w)][i], n = 0;
      if (w > 1) n = neighbours(sz.neighbourCap[i], soldIn(state, w - 1, L));
      var waiting = w > 1 ? ((state.wave[w - 1] && state.wave[w - 1].loc && +state.wave[w - 1].loc[L].tdw) || 0) : 0;
      out[L] = { base: b, neigh: n, deal: b + n, waiting: waiting, cap: sz.neighbourCap[i] };
    });
    return out;
  }
  function bookkeeping(pack, size, state, w) { // returns list of localities whose counts do not add up
    var d = deal(pack, size, state, w), bad = [];
    LOCS.forEach(function (L) {
      var x = state.wave[w] && state.wave[w].loc && state.wave[w].loc[L]; if (!x) return;
      var lhs = d[L].deal + d[L].waiting, rhs = soldIn(state, w, L) + (+x.tdw || 0) + (+x.tdg || 0) + (+x.ns || 0);
      if (lhs !== rhs) bad.push({ L: L, cardsIn: lhs, counted: rhs });
    });
    return bad;
  }
  function copiesTriggered(pack, size, pmin2, noneSold) {
    if (!SIZES[size].copiesOn || !pack.sizes[String(size)].copiesOn) return false;
    if (noneSold) return true;
    return +pmin2 >= pack.copies.threshold;
  }

  /* ---- per-maker figures ---- */
  function makersOf(size) { return SIZES[size].makers; }
  function units(state, m, w) { var u = 0; LOCS.forEach(function (L) { var x = state.wave[w] && state.wave[w].loc && state.wave[w].loc[L]; if (x) u += (+x.sold[m] || 0); }); return u; }
  function unitsTotal(state, m) { var u = 0; WAVES.forEach(function (w) { u += units(state, m, w); }); return u; }

  /* ---- D1 trays (S06 6.6) ---- */
  function trays(state, size) {
    var cells = [], tot = { bought: 0, lostPrice: 0, lostPlace: 0, waiting: 0 }, vil = { homes: 0, bought: 0, tdg: 0, ns: 0 };
    var best = null;
    WAVES.forEach(function (w) {
      LOCS.forEach(function (L) {
        var x = state.wave[w] && state.wave[w].loc && state.wave[w].loc[L];
        var c = { w: w, L: L, bought: soldIn(state, w, L), tdw: x ? (+x.tdw || 0) : 0, tdg: x ? (+x.tdg || 0) : 0, ns: x ? (+x.ns || 0) : 0 };
        cells.push(c);
        tot.bought += c.bought; tot.lostPrice += c.tdg; tot.lostPlace += c.ns; tot.waiting += c.tdw;
        if (L === 'V') { vil.bought += c.bought; vil.tdg += c.tdg; vil.ns += c.ns; }
        [['tdg', c.tdg], ['ns', c.ns]].forEach(function (p) { if (p[1] > 0 && (!best || p[1] > best.n)) best = { w: w, L: L, cat: p[0], n: p[1] }; });
      });
    });
    var ties = [];
    if (best) cells.forEach(function (c) { ['tdg', 'ns'].forEach(function (k) { if (c[k] === best.n && !(c.w === best.w && c.L === best.L && k === best.cat)) ties.push({ w: c.w, L: c.L, cat: k, n: c[k] }); }); });
    vil.homes = vil.bought + vil.tdg + vil.ns;
    tot.buyers = tot.bought + tot.lostPrice + tot.lostPlace;
    var vline = 'Village: ' + vil.homes + ' homes, ' + vil.bought + ' bought, ' + vil.tdg + ' found every lamp too dear in the end, ' + vil.ns + ' found an empty shelf.';
    return { cells: cells, tot: tot, best: best, ties: ties, village: vil, villageLine: vline };
  }

  /* ---- D2 launch roads (S06 6.7) ---- */
  function launchRoads(state, size) {
    return makersOf(size).map(function (m) {
      var rows = WAVES.map(function (w) {
        var u = units(state, m, w), rup = state.wave[w] && state.wave[w].rupees ? (+state.wave[w].rupees[m] || 0) : 0;
        var mk = state.wave[w] && state.wave[w].maker && state.wave[w].maker[m];
        return { w: w, units: u, avgShelf: u ? Math.round(rup / u) : null, mrp: mk && mk.mrp !== '' && mk.mrp != null ? +mk.mrp : null };
      });
      return { m: m, rows: rows };
    });
  }
  function soldToShoppers(state, m) {
    var f = state.final && state.final.soldToShoppers;
    if (f && f[m] !== undefined && f[m] !== '' && f[m] !== null) return +f[m];
    return unitsTotal(state, m);
  }
  function endValue(state, m) { var p = state.final && state.final.profit ? +state.final.profit[m] : NaN; return C.startCash[m] + (isNaN(p) ? 0 : p); }
  function yn(b) { return b ? 'yes' : 'no'; }
  function inr(n) {
    var neg = n < 0; n = Math.abs(Math.round(n));
    var s = String(n), last3 = s.slice(-3), rest = s.slice(0, -3);
    if (rest) last3 = ',' + last3;
    return (neg ? 'minus ' : '') + rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + last3;
  }
  function objectiveLine(pack, size, state, m) { // S06 6.8; targets come from the private pack
    var o = pack.objectives[m]; if (!o) return null;
    var ev = endValue(state, m), u = soldToShoppers(state, m), sz = String(size), res, txt;
    if (m === 'DY') {
      var t = o.target[sz], half = o.start + (t - o.start) / 2;
      res = ev >= t ? 'Met' : ev >= half ? 'Partly met' : 'Not met';
      txt = o.short + ': ended with Rs ' + inr(ev) + ' against a target of Rs ' + inr(t) + ': ' + res + '.';
    } else if (m === 'KD') {
      var tk = o.target[sz], others = makersOf(size).filter(function (x) { return x !== 'KD'; });
      var lead = others.every(function (x) { return u > soldToShoppers(state, x); });
      var c1 = u >= tk, c3 = ev >= o.minEndValue, n = (c1 ? 1 : 0) + (lead ? 1 : 0) + (c3 ? 1 : 0);
      res = n === 3 ? 'Met' : n === 2 ? 'Partly met' : 'Not met';
      var names = others.map(function (x) { return BRAND[x]; }).join(' and ');
      txt = o.short + ': ' + u + ' lamps against a target of ' + tk + ' (more than ' + names + ': ' + yn(lead) + '; ended with Rs ' + inr(ev) + ', at least Rs ' + inr(o.minEndValue) + ': ' + yn(c3) + '): ' + res + '.';
    } else {
      var a = ev >= o.minEndValue, b = u >= o.minUnits, k = (a ? 1 : 0) + (b ? 1 : 0);
      res = k === 2 ? 'Met' : k === 1 ? 'Partly met' : 'Not met';
      txt = o.short + ': ended with Rs ' + inr(ev) + ' (at least Rs ' + inr(o.minEndValue) + ': ' + yn(a) + ') and ' + u + ' lamps sold to households (at least ' + o.minUnits + ': ' + yn(b) + '): ' + res + '.';
    }
    return { m: m, result: res, text: txt, endValue: ev, units: u };
  }

  /* ---- D3 price trail (S06 6.9) ---- */
  function madeBy(state, b, w) { return runningMade(state, b, w); }
  function trailRow(state, ch) {
    var b = ch.brand, w = +ch.wave, V = +ch.value, M = +ch.mrp, Gp = +ch.g, S = +ch.s;
    var W1 = ch.w1 === '' || ch.w1 == null ? null : +ch.w1, W2 = ch.w2 === '' || ch.w2 == null ? null : +ch.w2;
    var c = b === 'KD' ? avgCost('KD', madeBy(state, 'KD', w)) : C.unitCost[b];
    var makerM = Gp - c, whole = W1 === null ? 0 : (W1 - Gp) + (W2 === null ? 0 : W2 - W1);
    var last = W2 !== null ? W2 : W1 !== null ? W1 : Gp, retail = S - last, kept = Math.max(0, V - S);
    return { brand: b, wave: w, value: V, mrp: M, cost: c, maker: makerM, wholesale: whole, retail: retail, kept: kept, shelf: S, aboveMrp: S > M,
      shares: { cost: c / S, maker: makerM / S, wholesale: whole / S, retail: retail / S } };
  }
  function priceTrail(state) {
    var chits = (state.chits || []).filter(function (c) { return c && c.brand && +c.s > 0; });
    var rows = chits.map(function (c) { return trailRow(state, c); });
    var avg = { cost: 0, maker: 0, wholesale: 0, retail: 0 };
    rows.forEach(function (r) { for (var k in avg) avg[k] += r.shares[k]; });
    for (var k in avg) avg[k] = rows.length ? avg[k] / rows.length : 0;
    var bought = 0; WAVES.forEach(function (w) { LOCS.forEach(function (L) { bought += soldIn(state, w, L); }); });
    var fares = state.final ? +state.final.fares || 0 : 0;
    return { rows: rows, avg: avg, lpl: bought ? Math.round(fares / bought) : 0 };
  }
  function pct1(x) { return (Math.round(x * 1000 + 1e-9) / 10).toFixed(1) + '%'; }

  /* ---- D4 cut the godown (S06 6.10) ---- */
  function cutGodown(size) {
    var sz = SIZES[size], M = sz.makers.length, R = sz.retailers.length, H = sz.wholesalers.length;
    var sumF = 0; sz.retailers.forEach(function (r) { sumF += FARES.FACTORY[RETAIL_ZONE[r]]; });
    var cases = sz.retailers.filter(function (r) { return C.caps[r] < 10; }).map(function (r) {
      var cap = C.caps[r];
      return TEAMS[r].name + ' holds ' + cap + ': ' + (cap < 5 ? 'cannot take a case.' : 'one case of one brand at most.');
    });
    return { M: M, R: R, H: H, directContacts: M * R, withWholesalers: M * H + H * R, directTrips: M * R, allowedTrips: 2 * M,
      directFares: 4 * M * sumF, cases: cases };
  }

  /* ---- D5 envelope lines (S06 6.11; templates from the pack) ---- */
  function envelopeLines(pack, size, state) {
    var env = (state.final && state.final.envelopes) || {}, L = pack.envelopes, out = [];
    var e1d = env.E1_DY, e1k = env.E1_KD, line;
    if (e1d === 'accept' && e1k === 'accept') {
      var gates = [2, 3, 4].map(function (w) { var x = state.wave[w] && state.wave[w].maker && state.wave[w].maker.KD; return x && x.gate !== '' && x.gate != null ? 'Rs ' + inr(+x.gate) : 'none'; }).join(', ');
      line = L.E1.lines.both.replace('(list)', gates).replace('(yes/no)', state.wave[2] && state.wave[2].copies ? 'yes' : 'no');
    } else if (e1d === 'accept' || e1k === 'accept') {
      var acc = e1d === 'accept' ? 'Diyora' : 'Kandeel', oth = e1d === 'accept' ? 'Kandeel' : 'Diyora';
      line = L.E1.lines.one.replace('(accepting maker)', acc).replace('(other)', oth);
    } else if (e1d === 'decline' && e1k === 'decline') line = L.E1.lines.none;
    else line = 'Not recorded.';
    out.push({ id: 'E1', title: L.E1.title, to: 'Diyora and Kandeel', offer: L.E1.offer, choice: (e1d || '?') + ' / ' + (e1k || '?'), line: line });
    var comp = 0, shop = size === 30 ? 'TK' : 'HS';
    WAVES.forEach(function (w) { comp += complaintsOf(state, w, shop); });
    var e2to = size === 30 ? 'Town Kirana' : 'Haat Stall';
    line = env.E2 === 'accept' ? L.E2.lines.accept.replace(/The Haat Stall/g, 'The ' + e2to).replace('n;', comp + ';').replace('300 x n', '300 x ' + comp + ' = Rs ' + inr(300 * comp)) :
      env.E2 === 'decline' ? L.E2.lines.decline.replace(/The Haat Stall/g, 'The ' + e2to) : 'Not recorded.';
    out.push({ id: 'E2', title: L.E2.title, to: e2to, offer: L.E2.offer, choice: env.E2 || '?', line: line });
    line = env.E3 === 'accept' ? L.E3.lines.accept : env.E3 === 'decline' ? L.E3.lines.decline : 'Not recorded.';
    out.push({ id: 'E3', title: L.E3.title, to: 'Diyora', offer: L.E3.offer, choice: env.E3 || '?', line: line });
    if (size === 90) {
      line = env.E4 === 'accept' ? L.E4.lines.accept : env.E4 === 'decline' ? L.E4.lines.decline : 'Not recorded.';
      out.push({ id: 'E4', title: L.E4.title, to: 'Town Wholesale', offer: L.E4.offer, choice: env.E4 || '?', line: line });
    }
    var order = ['E3', 'E1', 'E2', 'E4'];
    return out.sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });
  }

  function complaintsOf(state, w, shop) { // complaints are stored per shop code for each Wave
    var x = state.wave[w] && state.wave[w].complaints; if (!x || Array.isArray(x)) return 0;
    if (shop) return +x[shop] || 0;
    var t = 0; for (var k in x) t += (+x[k] || 0); return t;
  }
  function complaintsTotal(state) { var t = 0; WAVES.forEach(function (w) { t += complaintsOf(state, w); }); return t; }

  /* ---- P-4 entry checks (S05 P-4) ---- */
  function closeChecks(state, size, w) {
    var msgs = [], x = state.wave[w] || {};
    LOCS.forEach(function (L) {
      var l = x.loc && x.loc[L]; if (!l) return;
      var vals = []; for (var m in l.sold) vals.push(['sold ' + BRAND[m], l.sold[m]]);
      vals.push(['Too dear waiting', l.tdw], ['Too dear gone', l.tdg], ['Not on the shelf', l.ns]);
      vals.forEach(function (p) { var v = p[1]; if (v === '' || v == null) return; if (!/^\d+$/.test(String(v)) || +v > 60) msgs.push(LOC_NAME[L] + ', ' + p[0] + ': type a whole number from 0 to 60.'); });
    });
    makersOf(size).forEach(function (m) {
      var r = x.rupees ? x.rupees[m] : ''; if (r === '' || r == null) return;
      if (!/^\d+$/.test(String(r)) || +r % 50 !== 0) { msgs.push(BRAND[m] + ' rupees: should be a multiple of 50.'); return; }
      var u = units(state, m, w);
      if (u > 0) { var a = +r / u; if (a < 100 || a > 1600) msgs.push(BRAND[m] + ' rupees divided by ' + BRAND[m] + ' lamps sold is Rs ' + inr(a) + ': check this.'); }
      else if (+r > 0) msgs.push(BRAND[m] + ' has rupees but no lamps sold: check this.');
    });
    return msgs;
  }

  function validatePack(p) { // console.html load checks (private.md P6); returns '' when the pack is fine
    if (!p || typeof p !== 'object') return 'The file is not a facilitator pack.';
    if (!p.version || String(p.version).indexOf('g2g-') !== 0) return 'Check failed: version should start with "g2g-".';
    if (!p.sizes || !p.sizes['30'] || !p.sizes['60'] || !p.sizes['90']) return 'Check failed: the pack needs three class sizes (30, 60, 90).';
    for (var k in p.sizes) {
      var b = p.sizes[k].base;
      for (var w = 1; w <= 4; w++) if (!b || !b[String(w)] || b[String(w)].length !== 3) return 'Check failed: the deal table for ' + k + ' students needs 4 Waves of 3 numbers.';
      if (!p.sizes[k].neighbourCap || p.sizes[k].neighbourCap.length !== 3) return 'Check failed: neighbour caps for ' + k + ' students.';
    }
    if (!p.copies || typeof p.copies.threshold !== 'number' || typeof p.copies.cut !== 'number') return 'Check failed: the copies key is missing.';
    if (!Array.isArray(p.deck) || p.deck.length !== 106) return 'Check failed: the deck should hold 106 cards (it holds ' + (p.deck ? p.deck.length : 0) + ').';
    var nb = p.deck.filter(function (c) { return c.part === 'base'; }).length;
    if (nb !== 61 || p.deck.length - nb !== 45) return 'Check failed: the deck should have 61 base and 45 neighbour cards.';
    for (var i = 0; i < p.deck.length; i++) {
      var c = p.deck[i];
      if (!(c.dy >= c.kd)) return 'Check failed: card ' + c.id + ' values the 8-hour lamp above the 12-hour lamp.';
      if (c.tb !== c.kd - 50) return 'Check failed: card ' + c.id + ' has a Tezbatti value that is not the Kandeel value minus 50.';
    }
    if (!p.testKeys || !p.testKeys.A || p.testKeys.A.length !== 5 || !p.testKeys.B || p.testKeys.B.length !== 5) return 'Check failed: test keys need 5 letters for each form.';
    if (!p.objectives || !p.objectives.DY || !p.objectives.KD) return 'Check failed: board objectives are missing.';
    if (!p.envelopes || !p.envelopes.E1 || !p.envelopes.E2 || !p.envelopes.E3) return 'Check failed: envelope text is missing.';
    return '';
  }

  /* ---- phone ledger (S06 6.12) ---- */
  function ledger(team, size, entries) {
    var start = C.startCash[team] || 0, cash = start, held = { DY: 0, KD: 0, TB: 0 }, made = { DY: 0, KD: 0, TB: 0 };
    if (team === 'DY') held.DY = SIZES[size].dyStart;
    var buyQ = { DY: 0, KD: 0, TB: 0 }, buyV = { DY: 0, KD: 0, TB: 0 }, sellQ = { DY: 0, KD: 0, TB: 0 }, sellV = { DY: 0, KD: 0, TB: 0 };
    var owedToUs = 0, weOwe = 0, toHouseholds = 0, toTrade = 0, fares = 0, makeSpend = 0;
    entries.forEach(function (e) {
      var q = +e.q || 0, p = +e.p || 0, b = e.brand;
      if (e.type === 'buy') { held[b] += q; buyQ[b] += q; buyV[b] += q * p; if (e.mode === 'credit') weOwe += q * p; else cash -= q * p; }
      else if (e.type === 'sell') {
        held[b] -= q; sellQ[b] += q; sellV[b] += q * p;
        if (e.mode === 'credit') owedToUs += q * p; else cash += q * p;
        if (e.to === 'household') toHouseholds += q; else toTrade += q;
      } else if (e.type === 'make') { var c = makeCost(team, made[team], q); made[team] += q; held[team] += q; cash -= c; makeSpend += c; }
      else if (e.type === 'ticket') { cash -= p; fares += p; }
      else if (e.type === 'rent' || e.type === 'fine') cash -= p;
      else if (e.type === 'creditIn') { cash += p; owedToUs -= p; }
      else if (e.type === 'creditOut') { cash -= p; weOwe -= p; }
      else if (e.type === 'salvage') { held[b] -= q; cash += q * C.salvage; }
    });
    var avg = {};
    ['DY', 'KD', 'TB'].forEach(function (b) {
      var ab = buyQ[b] ? buyV[b] / buyQ[b] : null, as = sellQ[b] ? sellV[b] / sellQ[b] : null;
      if (team === b) ab = avgCost(b, made[b]);
      avg[b] = { buy: ab, sell: as, margin: (ab !== null && as !== null) ? as - ab : null };
    });
    return { start: start, cash: cash, held: held, made: made, avg: avg, owedToUs: owedToUs, weOwe: weOwe, toHouseholds: toHouseholds, toTrade: toTrade, fares: fares, makeSpend: makeSpend };
  }
  function finalResult(team, size, entries, counted, unsoldNotInCash) {
    var L = ledger(team, size, entries);
    var salvage = C.salvage * (+unsoldNotInCash || 0);
    var profit = (+counted) + salvage - L.start;
    return { start: L.start, endCash: +counted, salvage: salvage, profit: profit, endValue: L.start + profit, toHouseholds: L.toHouseholds };
  }
  function surplus(cards, size) { // T-6
    var sum = 0, n = 0, none = 0;
    cards.forEach(function (c) {
      if (c.outcome === 'bought') {
        var v = +c.value || 0;
        if (c.copies) v -= 50; if (c.bus) v -= 50; if (c.deal) v += 50;
        sum += v - (+c.price || 0); n++;
      } else if (c.outcome === 'tdg' || c.outcome === 'ns') none++;
    });
    return { sum: sum, n: n, avg: n ? sum / n : 0, none: none };
  }

  var API = { WAVES: WAVES, WAVE_NAME: WAVE_NAME, LOCS: LOCS, LOC_NAME: LOC_NAME, BRAND: BRAND, ZONES: ZONES, FARES: FARES, C: C, TEAMS: TEAMS, SIZES: SIZES,
    RETAIL_ZONE: RETAIL_ZONE, FUNCTIONS: FUNCTIONS,
    fare: fare, kdCost: kdCost, makeCost: makeCost, avgCost: avgCost, runningMade: runningMade, nextCostLine: nextCostLine,
    soldIn: soldIn, neighbours: neighbours, deal: deal, bookkeeping: bookkeeping, copiesTriggered: copiesTriggered,
    units: units, unitsTotal: unitsTotal, trays: trays, launchRoads: launchRoads, soldToShoppers: soldToShoppers, endValue: endValue,
    objectiveLine: objectiveLine, trailRow: trailRow, priceTrail: priceTrail, pct1: pct1, cutGodown: cutGodown, envelopeLines: envelopeLines,
    closeChecks: closeChecks, validatePack: validatePack, complaintsOf: complaintsOf, complaintsTotal: complaintsTotal, ledger: ledger, finalResult: finalResult, surplus: surplus, inr: inr };
  G.G2G = API;
  if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
