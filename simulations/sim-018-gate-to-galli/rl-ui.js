/* SIM-018 Gate to Galli: Rate List solo, screens R-0 to R-10 (spec S14 14.2). Uses rl-engine.js and rl-bank.js.
   Your code, shifts and record are kept on this phone only (localStorage key ratelist.v1). Nothing is sent. MIT licence. */
(function () {
  'use strict';
  var RL = window.RL, BANK = window.RL_BANK, KEY = 'ratelist.v1';
  var NOJ = /nojitter/.test(location.hash || '');
  var view, ctx, live, S = load(), scr = 'R-0', pressT = null, pressI = null;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function load() {
    var x = null; try { x = JSON.parse(localStorage.getItem(KEY)); } catch (e) { x = null; }
    if (!x || !x.code) x = { code: RL.makeCode(), shifts: [], blind: { priceForPlace: 0, placeForPrice: 0, missedLoss: 0, falseAlarm: 0 }, cur: null };
    if (!x.blind) x.blind = { priceForPlace: 0, placeForPrice: 0, missedLoss: 0, falseAlarm: 0 };
    return x;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked: play continues */ } }
  function esc(t) { return String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function say(t) { if (live) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 30); } }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var AN = RL.AREA_NAME;

  /* ---------- current shift helpers ---------- */
  function C() { return S.cur; }
  function F() { var c = C(); return c ? c.files[c.i] : null; }
  function bankFile(id) { return RL.getFile(BANK, id); }
  function prep(fi) { fi = fi || F(); return RL.prepare(bankFile(fi.id), fi.market, fi.groups); }
  function m$(u, P) { return RL.money(u, (P || prep()).s); }
  function n$(n) { return RL.inr(n); }
  function startShift() {
    var k = S.shifts.length, files = RL.dealShift(S.code, k, BANK, NOJ);
    S.cur = { k: k, i: 0, step: 'R-2', files: files.map(function (f) {
      var bf = bankFile(f.id), s = RL.scaleOf(bf), mid = Math.round(((bf.mrpMin + bf.mrpMax) / 2) / bf.mrpStep) * bf.mrpStep;
      return { id: f.id, market: f.market, groups: f.groups, routes: [], mrp: [RL.toU(mid, s), RL.toU(mid, s), RL.toU(mid, s)], tab: 1, forecast: [null, null], revealed: 0, done: false, points: null };
    }) };
    save();
  }
  function go(s) { scr = s; if (C()) { C().step = s; save(); } render(true); }

  /* ---------- R-0 ---------- */
  function blindLines() {
    var b = S.blind, o = '<p>When buyers were really lost to place, you said price: <b>' + b.priceForPlace + '</b> ' + (b.priceForPlace === 1 ? 'time' : 'times') + '. When they were lost to price, you said place: <b>' + b.placeForPrice + '</b> ' + (b.placeForPrice === 1 ? 'time' : 'times') + '.</p>';
    if (b.missedLoss) o += '<p>You said hardly any would be lost, but buyers were lost: <b>' + b.missedLoss + '</b>.</p>';
    if (b.falseAlarm) o += '<p>You named a tray when hardly any were lost: <b>' + b.falseAlarm + '</b>.</p>';
    return o;
  }
  function R0() {
    var n = S.shifts.length + 1;
    return '<p class="eyebrow">R-0 · Rate List</p><div class="sheet copper"><h1>Rate List</h1><p class="lede">Every price is shared along a channel. Every lost buyer has a cause.</p>' +
      '<p>You are a new area sales officer. Each shift deals three launch files. For each one you switch channel routes on, set an MRP for three Waves, read the rate list, say where buyers will be lost, and watch the launch play out.</p>' +
      '<dl class="kv"><dt>Your code</dt><dd>' + esc(S.code) + '</dd><dt>Shifts done</dt><dd>' + S.shifts.length + '</dd></dl></div>' +
      '<div class="sheet"><h2>Your forecast record</h2>' + blindLines() + '</div>' +
      '<div class="stack"><button type="button" class="primary" data-a="start">' + (C() ? 'Resume shift ' + (C().k + 1) : 'Start shift ' + n) + '</button>' +
      '<button type="button" data-a="go" data-s="R-1">How it works</button><button type="button" data-a="go" data-s="R-10">Record</button></div>' +
      '<p class="note">No timer, no best score, no ranking. Everything here is invented and every number is illustrative. Nothing leaves this phone.</p>';
  }
  /* ---------- R-1 ---------- */
  function R1() {
    var cards = [
      ['A route is a chain', 'Maker to (super-stockist, distributor) to shop to buyer. Each level keeps a margin out of the MRP.', '<div class="chain" aria-hidden="true"><span>Maker</span><i>&rarr;</i><span>Distributor</span><i>&rarr;</i><span>Shop</span><i>&rarr;</i><span>Buyer</span></div>'],
      ['MRP is the most a shopper pays', 'In India it includes all taxes. Every margin and every delivery cost has to fit inside it. You can keep it or lower it each Wave. You cannot raise it.', ''],
      ['Why buyers are lost', 'A buyer buys if the MRP is at or below what they would pay, and the rival does not leave them more. Too dear: they wait one Wave, then leave. Nothing on the shelf: they leave at once.', ''],
      ['Your board judges you on its objective', 'Not only on profit. Share, village reach, return, units, cash and a quality premium are all objectives here.', '']];
    return '<p class="eyebrow">R-1 · How it works</p><h1>How it works</h1>' + cards.map(function (c, i) { return '<div class="sheet"><h2>' + (i + 1) + '. ' + esc(c[0]) + '</h2>' + c[2] + '<p>' + esc(c[1]) + '</p></div>'; }).join('') +
      '<div class="stack"><button type="button" data-a="go" data-s="R-0">Back</button></div>';
  }
  /* ---------- R-2 ---------- */
  function R2() {
    var c = C();
    return '<p class="eyebrow">R-2 · Shift card</p><div class="sheet copper"><h1>Shift ' + (c.k + 1) + '. Three launch files.</h1><ol>' + c.files.map(function (f) {
      var b = bankFile(f.id); return '<li><b>' + esc(b.product) + '</b>, ' + esc(b.brand) + ', ' + esc(b.objective) + (f.done ? ' (done)' : '') + '</li>'; }).join('') + '</ol><p>File ' + (c.i + 1) + ' of 3.</p></div>' +
      '<div class="stack"><button type="button" class="primary" data-a="go" data-s="R-3">Open file ' + (c.i + 1) + '</button><button type="button" class="quiet" data-a="go" data-s="R-0">Home</button></div>';
  }
  /* ---------- R-3 ---------- */
  function areasText(list) { var n = list.map(function (a) { return AN[a]; }); return n.length === 1 ? 'the ' + n[0] : 'the ' + n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; }
  function rivalLine(P) {
    var r = P.rival; if (!r) return '';
    var gap = r.gap === 0 ? 'Buyers value it the same as yours.' : 'Buyers value it ' + m$(Math.abs(r.gap), P) + (r.gap > 0 ? ' less' : ' more') + ' than yours.';
    return (r.from === 1 ? 'From the start' : 'From Wave ' + r.from) + ' a rival sells at ' + m$(r.price, P) + ' in ' + areasText(r.areas) + '. ' + gap;
  }
  function costTable(P, b) {
    var lo = 0;
    return '<table><thead><tr><th>Units made (running total)</th><th class="n">Cost each</th></tr></thead><tbody>' + P.steps.map(function (st) {
      var t = st.upTo === null ? (lo === 0 ? 'All units' : 'Unit ' + n$(lo + 1) + ' and over') : 'Units ' + n$(lo + 1) + ' to ' + n$(st.upTo); lo = st.upTo || lo;
      return '<tr><td>' + t + '</td><td class="n">' + m$(st.cost, P) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function R3() {
    var f = F(), b = bankFile(f.id), P = prep();
    var o = '<p class="eyebrow">R-3 · Launch file ' + (C().i + 1) + ' of 3</p><div class="sheet copper"><h1>' + esc(b.brand) + ': ' + esc(b.product) + '</h1><p class="lede">' + esc(b.markets[f.market].brief) + '</p>' +
      '<p class="lbl">Making cost</p>' + costTable(P, b) + '<p>Capacity: ' + n$(P.cap) + ' a Wave. Cost floor (cost of the last unit if you sell all ' + n$(3 * P.cap) + '): <b>' + m$(RL.costFloor(P), P) + '</b>.</p>' +
      '<p class="lbl">Board objective</p><p><b>' + esc(b.objective) + '.</b> ' + esc(cap1(b.targetText[f.market])) + '.</p><p><b>Must serve:</b> ' + b.mustServe.map(function (a) { return AN[a]; }).join(', ') + '.</p>' +
      (P.rival ? '<p class="lbl">Rival</p><p>' + esc(rivalLine(P)) + '</p>' : '<p class="lbl">Rival</p><p>No rival in this market.</p>') + '</div>';
    o += '<div class="sheet"><h2>Buyer research</h2><div class="scrollx"><table class="stick"><thead><tr><th scope="col">Group</th><th scope="col">Area</th><th scope="col" class="n">Arrives in Wave</th><th scope="col" class="n">Buyers</th><th scope="col" class="n">Would pay up to</th></tr></thead><tbody>';
    RL.AREAS.forEach(function (a) { P.groups.forEach(function (g) { if (g.area === a) o += '<tr><td>' + g.id + '</td><td>' + AN[a] + '</td><td class="n">' + g.wave + '</td><td class="n">' + n$(g.n) + '</td><td class="n">' + m$(g.v, P) + '</td></tr>'; }); });
    o += '</tbody></table></div><p class="note">"Would pay up to" is what each buyer in the group puts on one unit.</p></div>';
    return o + '<div class="stack"><button type="button" class="primary" data-a="go" data-s="R-4">Choose routes</button><button type="button" class="quiet" data-a="go" data-s="R-2">Shift card</button></div>';
  }
  function cap1(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  /* ---------- R-4 ---------- */
  function chainOf(r) {
    var lv = r.margins.slice().reverse().map(function (m) { return m.name.replace(/ (fee|margin)$/i, ''); });
    return '<div class="chain" aria-hidden="true"><span>Maker</span>' + lv.map(function (x) { return '<i>&rarr;</i><span>' + esc(x) + '</span>'; }).join('') + '<i>&rarr;</i><span>Buyer</span></div>';
  }
  function R4() {
    var f = F(), P = prep();
    var o = '<p class="eyebrow">R-4 · Routes</p><h1>Choose routes</h1><p>Switch on every route you want. Each one reaches different areas and keeps a different share of the MRP.</p>';
    RL.ROUTES.forEach(function (c) {
      var r = P.routes[c], on = f.routes.indexOf(c) >= 0;
      if (!r.available) {
        o += '<div class="route off-na"><div class="top"><div><b>' + esc(RL.ROUTE_KIND[c]) + '</b> <span class="note">(' + c + ', ' + RL.LEVEL[c] + ')</span></div>' +
          '<span class="switch"><span>Not here</span></span></div><p class="note" id="why-' + c + '">' + esc(r.reason) + '</p><button type="button" role="switch" aria-checked="false" disabled aria-describedby="why-' + c + '" class="sr">' + esc(RL.ROUTE_KIND[c]) + ' unavailable</button></div>';
        return;
      }
      var reach = r.reach.map(function (a) { return AN[a] + (a === 'V' && r.villageLead ? ' from Wave 2' : ''); }).join(', ');
      o += '<div class="route' + (on ? ' on' : '') + '" data-a="route" data-c="' + c + '"><div class="top"><div><b>' + esc(r.name) + '</b><br><span class="note">' + esc(RL.ROUTE_KIND[c]) + ' (' + c + '), ' + RL.LEVEL[c] + '</span></div>' +
        '<button type="button" class="switch" role="switch" aria-checked="' + on + '" data-a="route" data-c="' + c + '" aria-label="' + esc(r.name) + '" style="border:none;background:none;padding:0;color:inherit"><span>' + (on ? 'On' : 'Off') + '</span><span class="tr" aria-hidden="true"></span></button></div>' +
        chainOf(r) + '<ul class="facts"><li>Reaches: ' + reach + '</li><li>Margins: ' + (r.margins.length ? r.margins.map(function (m) { return esc(m.name) + ' ' + m.pct + '%'; }).join('; ') : 'none') + '</li>' +
        '<li>Logistics per unit (you pay): ' + m$(r.L, P) + '</li><li>Setup: ' + (r.setup ? m$(r.setup, P) : 'none') + '</li><li>Cap a Wave: ' + (r.capW === null ? 'no cap' : n$(r.capW)) + '</li><li>' + (r.pays ? 'Pays one Wave late' : 'Pays now') + '</li></ul></div>';
    });
    var on = f.routes, rc = {};
    RL.AREAS.forEach(function (a) { rc[a] = 'no'; on.forEach(function (c) { if (RL.reaches(P, c, a, 1)) rc[a] = 'yes'; else if (rc[a] === 'no' && (RL.reaches(P, c, a, 2))) rc[a] = 'from Wave 2'; }); });
    var setup = 0; on.forEach(function (c) { setup += P.routes[c].setup; });
    o += '<div class="stickyfoot" aria-live="polite"><p>Reaches: City ' + rc.C + ', Town ' + rc.T + ', Village ' + rc.V + '. Setup: ' + m$(setup, P) + '.</p>' +
      (on.length ? '' : '<p class="warnline">Switch on at least one route.</p>') +
      '<div class="row"><button type="button" class="quiet" data-a="go" data-s="R-3">Back to file</button><button type="button" class="primary" data-a="go" data-s="R-5"' + (on.length ? '' : ' disabled') + '>Set MRP</button></div></div>';
    return o;
  }
  /* ---------- R-5 ---------- */
  function R5() {
    var f = F(), b = bankFile(f.id), P = prep(), s = P.s, floor = RL.costFloor(P);
    var o = '<p class="eyebrow">R-5 · Rate list</p><h1>Set the MRP for each Wave</h1><p class="note">From ' + m$(RL.toU(b.mrpMin, s), P) + ' to ' + m$(RL.toU(b.mrpMax, s), P) + ' in steps of ' + m$(RL.toU(b.mrpStep, s), P) + '. A printed MRP cannot go up.</p>';
    [0, 1, 2].forEach(function (i) {
      var atTop = i > 0 && f.mrp[i] >= f.mrp[i - 1];
      o += '<p class="lbl" id="ml' + i + '">Wave ' + (i + 1) + ' MRP</p><div class="stepper" role="group" aria-labelledby="ml' + i + '"><button type="button" data-a="step" data-i="' + i + '" data-d="-1" aria-label="Lower Wave ' + (i + 1) + ' MRP">&minus;</button>' +
        '<output id="mo' + i + '">' + m$(f.mrp[i], P) + '</output><button type="button" data-a="step" data-i="' + i + '" data-d="1" aria-label="Raise Wave ' + (i + 1) + ' MRP">+</button></div>' +
        (atTop && f.flash === i ? '<p class="note" role="status">A printed MRP cannot go up.</p>' : '');
    });
    o += '<div class="wave-tabs" role="tablist" aria-label="Rate list for Wave">' + [1, 2, 3].map(function (w) { return '<button type="button" role="tab" data-a="tab" data-w="' + w + '" aria-selected="' + (f.tab === w) + '" aria-pressed="' + (f.tab === w) + '">Wave ' + w + '</button>'; }).join('') + '</div>';
    o += '<div id="rlt">' + rateTables() + '</div>';
    return o + '<div class="stack"><button type="button" class="primary" data-a="go" data-s="R-6">Forecast</button><button type="button" class="quiet" data-a="go" data-s="R-4">Back to routes</button></div>';
  }
  function rateTables() {
    var f = F(), P = prep(), floor = RL.costFloor(P), o = '';
    var M = f.mrp[f.tab - 1];
    f.routes.forEach(function (c) {
      var r = P.routes[c], rl = RL.rateList(P, c, M), below = rl.net < floor;
      o += '<div class="panel"><h2>' + esc(r.name) + ' <span class="note">(' + c + ')</span></h2><div class="scrollx"><table class="stick"><tbody>' +
        '<tr><th scope="row">Shopper pays (MRP)</th><td class="n">' + m$(M, P) + '</td></tr>' +
        rl.levels.map(function (lv) { return '<tr><th scope="row">' + esc(lv.name.replace(/ fee$/, '')) + ' buys at</th><td class="n">' + m$(lv.buysAt, P) + '</td></tr><tr><th scope="row">' + esc(lv.name.replace(/ fee$/, '')) + ' keeps</th><td class="n">' + m$(lv.keeps, P) + ' (' + lv.pct + '%)</td></tr>'; }).join('') +
        '<tr><th scope="row">Maker\'s logistics</th><td class="n">' + m$(rl.logistics, P) + '</td></tr>' +
        '<tr><th scope="row"><b>Maker\'s net</b></th><td class="n"><span class="netbig">' + m$(rl.net, P) + '</span>' + (below ? '<br><span class="warnline">Below the cost floor</span>' : '') + '</td></tr>' +
        '<tr><th scope="row">Making cost of unit 1</th><td class="n">' + m$(RL.costOf(P, 1), P) + '</td></tr><tr><th scope="row">Cost floor</th><td class="n">' + m$(floor, P) + '</td></tr>' +
        '<tr><th scope="row">Margin per unit at the floor</th><td class="n">' + m$(rl.net - floor, P) + '</td></tr></tbody></table></div></div>';
    });
    return o;
  }
  function step(i, d) {
    var f = F(), b = bankFile(f.id), s = RL.scaleOf(b), stp = RL.toU(b.mrpStep, s), lo = RL.toU(b.mrpMin, s), hi = RL.toU(b.mrpMax, s);
    var v = f.mrp[i] + d * stp; f.flash = null;
    if (v < lo || v > hi) return false;
    if (d > 0 && i > 0 && v > f.mrp[i - 1]) { f.flash = i; render(); return false; }
    f.mrp[i] = v;
    for (var j = i + 1; j < 3; j++) if (f.mrp[j] > f.mrp[j - 1]) f.mrp[j] = f.mrp[j - 1];
    save();
    var P = prep();
    [0, 1, 2].forEach(function (k) { var el = document.getElementById('mo' + k); if (el) el.textContent = m$(f.mrp[k], P); });
    var t = document.getElementById('rlt'); if (t) t.innerHTML = rateTables();
    say('Wave ' + (i + 1) + ' MRP, ' + m$(f.mrp[i], P));
    return true;
  }
  /* ---------- R-6 ---------- */
  function R6() {
    var f = F(), fc = f.forecast;
    var o = '<p class="eyebrow">R-6 · Forecast</p><div class="sheet copper"><h1>Before you launch: where will most buyers be lost?</h1><p class="lbl">Which tray</p><div class="tiles">' +
      [['TD', 'Too dear (price)'], ['NS', 'Not on the shelf (place)'], ['HA', 'Hardly any lost (under 5%)']].map(function (p) { return '<button type="button" class="tile" data-a="fc" data-q="0" data-v="' + p[0] + '" aria-pressed="' + (fc[0] === p[0]) + '">' + p[1] + '</button>'; }).join('') + '</div>';
    if (fc[0] && fc[0] !== 'HA') o += '<p class="lbl">Which area</p><div class="seg" role="group" aria-label="Which area">' + RL.AREAS.map(function (a) { return '<button type="button" data-a="fc" data-q="1" data-v="' + a + '" aria-pressed="' + (fc[1] === a) + '">' + AN[a] + '</button>'; }).join('') + '</div>';
    var ready = fc[0] === 'HA' || (fc[0] && fc[1]);
    return o + '</div><div class="stack"><button type="button" class="primary" data-a="launch"' + (ready ? '' : ' disabled') + '>Launch</button><button type="button" class="quiet" data-a="go" data-s="R-5">Back to the rate list</button></div>';
  }
  /* ---------- R-7 ---------- */
  function result() { var f = F(), P = prep(); return { P: P, res: RL.play(P, f.routes, f.mrp) }; }
  function eventText(e, P) {
    var b = bankFile(F().id);
    if (e.k === 'rs') return 'Village shelves are stocked from this Wave through the super-stockist chain.';
    if (e.k === 'rival') return 'A rival arrives: ' + rivalLine(P);
    if (e.k === 'copies') return 'Copies have arrived: every buyer values the ' + b.unit + ' ' + m$(P.copies.cut, P) + ' less.';
    if (e.k === 'ranout') return 'You ran out: ' + n$(e.n) + ' buyers found an empty shelf.';
    return '';
  }
  function wavePanel(W, P, fill) {
    var o = '<div class="panel"><h2>Wave ' + W.w + ' · MRP ' + m$(W.mrp, P) + '</h2>' + W.events.map(function (e) { return '<p class="alert">' + esc(eventText(e, P)) + '</p>'; }).join('');
    o += '<div class="scrollx"><table class="stick ledgert stack-sm"><thead><tr><th scope="col">Area</th><th scope="col" class="n">Arrived</th><th scope="col" class="n">Bought yours</th><th scope="col" class="n">Chose the rival</th><th scope="col" class="n">Waiting</th><th scope="col" class="n">Too dear (gone)</th><th scope="col" class="n">Not on the shelf</th></tr></thead><tbody>';
    RL.AREAS.forEach(function (a, i) {
      var r = W.rows[a];
      o += '<tr' + (fill ? ' class="fillrow" style="animation-delay:' + (i * 300) + 'ms;animation-fill-mode:both"' : '') + '><th scope="row" data-l="Area">' + AN[a] + '</th><td class="n" data-l="Arrived">' + n$(r.arrived) + '</td><td class="n" data-l="Bought yours">' + n$(r.bought) + '</td><td class="n" data-l="Chose the rival">' + n$(r.rival) +
        '</td><td class="n" data-l="Waiting">' + n$(r.wait) + '</td><td class="n" data-l="Too dear (gone)">' + n$(r.tdg) + '</td><td class="n" data-l="Not on the shelf">' + n$(r.ns) + '</td></tr>';
    });
    o += '</tbody></table></div>';
    var sold = Object.keys(W.sold).filter(function (c) { return W.sold[c]; }).map(function (c) { return P.routes[c].name + ' (' + c + ') ' + n$(W.sold[c]); });
    o += '<p>Sold through: ' + (sold.length ? sold.join(', ') : 'nothing') + '.</p>' + (W.nsRival ? '<p class="note">Not on the shelf includes ' + n$(W.nsRival) + ' buyers who then bought the rival.</p>' : '') +
      '<p>Cash in this Wave: <b>' + m$(W.cash, P) + '</b></p></div>';
    return o;
  }
  function R7() {
    var f = F(), x = result(), n = Math.max(1, f.revealed);
    var o = '<p class="eyebrow">R-7 · Playout</p><h1>The launch plays out</h1>';
    for (var w = 0; w < n; w++) o += wavePanel(x.res.waves[w], x.P, !reduced && w === n - 1 && f.justRevealed);
    f.justRevealed = false;
    return o + '<div class="stack">' + (n < 3 ? '<button type="button" class="primary" data-a="nextwave">Next Wave</button>' : '<button type="button" class="primary" data-a="go" data-s="R-8">See result</button>') + '</div>';
  }
  /* ---------- R-8 ---------- */
  var TRAY = { TD: 'Too dear', NS: 'Not on the shelf', HA: 'Hardly any lost' };
  function splitBar(P, res) {
    var best = null; Object.keys(res.tot.byRoute).forEach(function (c) { if (res.tot.byRoute[c] > 0 && (!best || res.tot.byRoute[c] > res.tot.byRoute[best])) best = c; });
    if (!best) return '<p>Nothing sold, so there is no rupee split to show.</p>';
    var w = 0; for (var i = 0; i < 3; i++) if (res.waves[i].sold[best] > 0) { w = i; break; }
    var M = res.mrp[w], rl = RL.rateList(P, best, M), floor = RL.costFloor(P);
    var segs = [['p-floor', 'Cost floor', Math.min(floor, Math.max(0, rl.net))], ['p-maker', 'Maker\'s margin', rl.net - floor], ['p-log', 'Logistics', rl.logistics]];
    var cls = ['p-l1', 'p-l2', 'p-l3'];
    rl.levels.forEach(function (lv, j) { segs.push([cls[j] || 'p-l1', lv.name.replace(/ fee$/, ''), lv.keeps]); });
    var bar = segs.filter(function (s) { return s[2] > 0; }).map(function (s) { return '<div class="' + s[0] + '" style="width:' + (s[2] / M * 100).toFixed(2) + '%"></div>'; }).join('');
    return '<p>One unit sold through ' + esc(P.routes[best].name) + ' in Wave ' + (w + 1) + ', MRP ' + m$(M, P) + ':</p><div class="splitbar" role="img" aria-label="Rupee split of the MRP">' + bar + '</div><ul class="legend">' +
      segs.map(function (s) { return '<li><b class="' + s[0] + '"></b>' + esc(s[1]) + ': ' + m$(s[2], P) + ' (' + RL.round1(s[2] / M * 100) + '%)' + (s[2] < 0 ? ', below the cost floor' : '') + '</li>'; }).join('') + '</ul>';
  }
  function R8() {
    var f = F(), b = bankFile(f.id), x = result(), P = x.P, res = x.res, sc = RL.score(P, f.routes, f.mrp, res, f.forecast), t = res.tot, o = sc.obj;
    var meas = o.type === 'Quality premium' ? 'average shelf price ' + m$(RL.toU(o.measure, P.s), P) + ' with ' + n$(o.units) + ' sold, against ' + m$(RL.toU(o.target.avg, P.s), P) + ' with ' + n$(o.target.min) :
      o.unit === '%' ? o.measure.toFixed(1) + '% against a target of ' + o.target + '%' : o.unit === 'Rs' ? m$(t.profit, P) + ' against a target of ' + m$(RL.toU(o.target, P.s), P) : n$(o.measure) + ' against a target of ' + n$(o.target);
    var h = '<p class="eyebrow">R-8 · File result</p><div class="sheet copper"><h1>' + esc(b.brand) + '</h1><p class="totbig">' + esc(o.type) + ': ' + meas + ': ' + o.result + '</p>';
    h += '<dl class="kv"><dt>Sold</dt><dd>' + n$(t.U) + '</dd><dt>Chose the rival</dt><dd>' + n$(t.R) + '</dd><dt>Too dear (gone)</dt><dd>' + n$(t.TDG) + '</dd><dt>Not on the shelf</dt><dd>' + n$(t.NS) + '</dd>' +
      '<dt>Profit</dt><dd>' + m$(t.profit, P) + '</dd><dt>Cash received</dt><dd>' + m$(t.cashReceived, P) + '</dd><dt>Still owed to you</dt><dd>' + m$(t.receivable, P) + '</dd></dl>' +
      (t.NSrival ? '<p class="note">Not on the shelf includes ' + n$(t.NSrival) + ' buyers who then bought the rival.</p>' : '') + '</div>';
    var k = sc.key, saidT = TRAY[f.forecast[0]] + (f.forecast[0] !== 'HA' ? ', ' + AN[f.forecast[1]] : '');
    var areaMax = k.areas.map(function (a) { return AN[a]; }), amt = t.TDGarea[k.areas[0]] + t.NSarea[k.areas[0]];
    var it = k.tray[0] === 'HA' ? 'Hardly any lost (' + n$(k.lost) + ' of ' + n$(t.buyers) + ')' :
      (k.tray.length === 2 ? 'Too dear and Not on the shelf tied (' + n$(t.TDG) + ' each)' : TRAY[k.tray[0]] + ' (' + n$(k.tray[0] === 'TD' ? t.TDG : t.NS) + ' against ' + n$(k.tray[0] === 'TD' ? t.NS : t.TDG) + ')') +
      '; ' + (areaMax.length > 1 ? areaMax.join(' and ') + ' tied at ' + n$(amt) : areaMax[0] + ' (' + n$(amt) + ')');
    h += '<div class="sheet"><h2>Your forecast</h2><p>You said: ' + esc(saidT) + '. It was: ' + esc(it) + '.</p><p><b>' + (sc.forecast === 2 ? 'Right' : sc.forecast === 1 ? 'Half right' : 'Not this time') + '</b> (' + sc.forecast + ' of 2).</p></div>';
    var floorTxt;
    if (sc.floor) floorTxt = 'Floor: every route nets at least the cost floor of ' + m$(sc.floorU, P) + ' in every Wave.';
    else { var worst = null; f.routes.forEach(function (c) { [0, 1, 2].forEach(function (w) { var nn = RL.net(P, c, f.mrp[w]); if (!worst || nn < worst.n) worst = { c: c, w: w, n: nn }; }); });
      floorTxt = 'Floor: ' + P.routes[worst.c].name + ' in Wave ' + (worst.w + 1) + ' nets ' + m$(worst.n, P) + ', below the cost floor of ' + m$(sc.floorU, P) + '.'; }
    var ceilTxt = sc.highestW1 === null ? 'Ceiling: no Wave 1 buyer is in reach of your routes.' : (sc.ceiling ? 'Ceiling: your Wave 1 MRP ' + m$(f.mrp[0], P) + ' is at or below the highest Wave 1 value you reach (' + m$(sc.highestW1, P) + '), so someone can buy at launch.' :
      'Ceiling: your Wave 1 MRP ' + m$(f.mrp[0], P) + ' is above every Wave 1 value you reach (highest ' + m$(sc.highestW1, P) + '), so nobody could buy at launch.');
    var miss = b.mustServe.filter(function (a) { return !f.routes.some(function (c) { return RL.reaches(P, c, a, 1) || RL.reaches(P, c, a, 2) || RL.reaches(P, c, a, 3); }); });
    var routeTxt = miss.length ? 'Route fit: no route you switched on reaches ' + miss.map(function (a) { return AN[a]; }).join(' or ') + ', which the brief says you must serve.' : 'Route fit: every area you must serve (' + b.mustServe.map(function (a) { return AN[a]; }).join(', ') + ') is reached.';
    h += '<div class="sheet"><h2>Rate list and routes</h2><p>' + (sc.floor ? 'Right: ' : 'Not this time: ') + esc(floorTxt) + '</p><p>' + (sc.ceiling ? 'Right: ' : 'Not this time: ') + esc(ceilTxt) + '</p><p>' + (sc.routes ? 'Right: ' : 'Not this time: ') + esc(routeTxt) + '</p></div>';
    h += '<div class="sheet"><h2>Where the MRP went</h2>' + splitBar(P, res) + '</div>';
    var lessons = ['<p><b>Objective.</b> ' + esc(b.lesson.objective) + '</p>'];
    if (k.tray[0] !== 'HA') lessons.push(t.TDG >= t.NS ? '<p><b>Price.</b> ' + esc(b.lesson.price) + '</p>' : '<p><b>Place.</b> ' + esc(b.lesson.place) + '</p>');
    h += '<div class="sheet"><h2>The lesson</h2>' + lessons.join('') + '</div>';
    var last = C().i === 2;
    return h + '<div class="stack"><button type="button" class="primary" data-a="nextfile">' + (last ? 'Shift summary' : 'Next file') + '</button></div>';
  }
  /* ---------- R-9 ---------- */
  function counts(files) { var c = { rate: 0, routes: 0, forecast: 0, objective: 0 }; files.forEach(function (f) { if (f.points) { c.rate += f.points.rate; c.routes += f.points.routes; c.forecast += f.points.forecast; c.objective += f.points.objective; } }); return c; }
  function R9() {
    var sh = S.shifts[S.shifts.length - 1], c = sh.counts;
    return '<p class="eyebrow">R-9 · Shift summary</p><div class="sheet copper"><h1>Shift ' + (sh.k + 1) + '</h1><dl class="kv">' +
      '<dt>Rate list</dt><dd>' + c.rate + ' of 6</dd><dt>Routes</dt><dd>' + c.routes + ' of 3</dd><dt>Forecast</dt><dd>' + c.forecast + ' of 6</dd><dt>Objectives</dt><dd>' + c.objective + ' of 6</dd></dl>' +
      '<ul><li><b>Rate list:</b> every route netted above the cost floor, and someone could buy at your launch MRP.</li><li><b>Routes:</b> you reached every area the brief said to serve.</li>' +
      '<li><b>Forecast:</b> you named the tray and the area where most buyers were lost.</li><li><b>Objectives:</b> Met counts 2, Partly met 1, judged against each board\'s own objective.</li></ul>' +
      '<p class="note">These four counts are kept apart on purpose. They are not added into one score.</p></div><div class="sheet"><h2>Your forecast record</h2>' + blindLines() + '</div>' +
      '<div class="stack"><button type="button" class="primary" data-a="start">Next shift</button><button type="button" class="quiet" data-a="go" data-s="R-0">Home</button></div>';
  }
  /* ---------- R-10 ---------- */
  function R10() {
    var o = '<p class="eyebrow">R-10 · Record</p><h1>Record</h1>';
    if (!S.shifts.length) o += '<p>No shifts finished yet.</p>';
    else o += '<div class="scrollx"><table class="stack-sm"><thead><tr><th>Shift</th><th>Date</th><th>Files</th><th class="n">Rate list</th><th class="n">Routes</th><th class="n">Forecast</th><th class="n">Objectives</th></tr></thead><tbody>' +
      S.shifts.map(function (s) { return '<tr><td data-l="Shift">' + (s.k + 1) + '</td><td data-l="Date">' + esc(s.date) + '</td><td data-l="Files">' + s.files.map(function (f) { return esc(bankFile(f.id).brand) + ' (' + f.market + ')'; }).join(', ') +
        '</td><td class="n" data-l="Rate list">' + s.counts.rate + '/6</td><td class="n" data-l="Routes">' + s.counts.routes + '/3</td><td class="n" data-l="Forecast">' + s.counts.forecast + '/6</td><td class="n" data-l="Objectives">' + s.counts.objective + '/6</td></tr>'; }).join('') + '</tbody></table></div>';
    return o + '<div class="stack"><button type="button" data-a="go" data-s="R-0">Back</button>' + (S.shifts.length || S.cur ? '<button type="button" class="quiet" data-a="clear">Clear record</button>' : '') + '</div>';
  }

  /* ---------- finishing a file ---------- */
  function finishFile() {
    var f = F(), x = result(), sc = RL.score(x.P, f.routes, f.mrp, x.res, f.forecast);
    if (!f.done) {
      f.done = true;
      f.points = { rate: sc.rate, routes: sc.routes, forecast: sc.forecast, objective: sc.objective };
      f.key = [sc.key.tray[0], sc.key.areas]; f.measure = sc.obj.measure;
      var said = f.forecast[0], key = sc.key.tray;
      if (said === 'TD' && key.indexOf('TD') < 0 && key[0] === 'NS') S.blind.priceForPlace++; // blamed price for a place loss
      if (said === 'NS' && key.indexOf('NS') < 0 && key[0] === 'TD') S.blind.placeForPrice++; // blamed place for a price loss
      if (said === 'HA' && key[0] !== 'HA') S.blind.missedLoss++;
      if (said !== 'HA' && key[0] === 'HA') S.blind.falseAlarm++;
    }
    var c = C();
    if (c.i < 2) { c.i++; save(); return go('R-3'); }
    S.shifts.push({ k: c.k, date: today(), files: c.files.map(function (ff) {
      var bf = bankFile(ff.id), sc2 = RL.scaleOf(bf);
      return { id: ff.id, market: ff.market, routes: ff.routes.slice(), mrp: ff.mrp.map(function (u) { return u / sc2; }), forecast: ff.forecast.slice(), key: ff.key, points: ff.points, measure: ff.measure };
    }), counts: counts(c.files) });
    S.cur = null; save(); scr = 'R-9'; render(true);
  }

  /* ---------- render & events ---------- */
  var SCR = { 'R-0': R0, 'R-1': R1, 'R-2': R2, 'R-3': R3, 'R-4': R4, 'R-5': R5, 'R-6': R6, 'R-7': R7, 'R-8': R8, 'R-9': R9, 'R-10': R10 };
  function render(top) {
    var needCur = ['R-2', 'R-3', 'R-4', 'R-5', 'R-6', 'R-7', 'R-8'].indexOf(scr) >= 0;
    if (needCur && !C()) scr = 'R-0';
    if (scr === 'R-9' && !S.shifts.length) scr = 'R-0';
    view.innerHTML = SCR[scr]();
    ctx.textContent = C() && needCur ? 'Shift ' + (C().k + 1) + ' · file ' + (C().i + 1) + ' of 3' : S.code;
    if (top) { window.scrollTo(0, 0); var h = view.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } }
  }
  function stopPress() { if (pressT) clearTimeout(pressT); if (pressI) clearInterval(pressI); pressT = pressI = null; }
  function onClick(ev) {
    var b = ev.target.closest ? ev.target.closest('[data-a]') : null; if (!b || b.disabled) return;
    var a = b.getAttribute('data-a'), f = F();
    if (a === 'start') { if (!C()) startShift(); scr = C().step || 'R-2'; if (scr === 'R-7' && !F().revealed) scr = 'R-6'; return render(true); }
    if (a === 'go') return go(b.getAttribute('data-s'));
    if (a === 'route') {
      var c = b.getAttribute('data-c'), i = f.routes.indexOf(c);
      if (i >= 0) f.routes.splice(i, 1); else f.routes.push(c);
      f.routes.sort(function (x, y) { return RL.ROUTES.indexOf(x) - RL.ROUTES.indexOf(y); });
      save(); render(); var sw = view.querySelector('button.switch[data-c="' + c + '"]'); if (sw) sw.focus();
      say((i >= 0 ? 'Off: ' : 'On: ') + prep().routes[c].name); return;
    }
    if (a === 'step') { if (ev.detail === 0 || !window.PointerEvent) step(+b.getAttribute('data-i'), +b.getAttribute('data-d')); return; }
    if (a === 'tab') { f.tab = +b.getAttribute('data-w'); save(); render(); var tb = view.querySelector('[data-a="tab"][data-w="' + f.tab + '"]'); if (tb) tb.focus(); return; }
    if (a === 'fc') { var q = +b.getAttribute('data-q'); f.forecast[q] = b.getAttribute('data-v'); if (q === 0 && f.forecast[0] === 'HA') f.forecast[1] = null; save(); return render(); }
    if (a === 'launch') { f.revealed = 1; f.justRevealed = true; save(); say('Wave 1 of 3'); return go('R-7'); }
    if (a === 'nextwave') { f.revealed = Math.min(3, f.revealed + 1); f.justRevealed = true; save(); say('Wave ' + f.revealed + ' of 3'); render(); var ps = view.querySelectorAll('.panel'); if (ps.length && ps[ps.length - 1].scrollIntoView) ps[ps.length - 1].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); return; }
    if (a === 'nextfile') return finishFile();
    if (a === 'clear') { if (window.confirm('Clear your Rate List record and any shift in progress on this phone?')) { var code = S.code; try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } S = load(); S.code = code; save(); scr = 'R-0'; render(true); } return; }
  }
  function onDown(ev) {
    var b = ev.target.closest ? ev.target.closest('[data-a="step"]') : null; if (!b || b.disabled) return;
    ev.preventDefault();
    var i = +b.getAttribute('data-i'), d = +b.getAttribute('data-d');
    step(i, d); stopPress();
    pressT = setTimeout(function () { pressI = setInterval(function () { if (!step(i, d)) stopPress(); }, 150); }, 400);
  }
  function onUp() { stopPress(); }
  function init() {
    view = document.getElementById('view'); ctx = document.getElementById('ctx'); live = document.getElementById('live');
    save();
    if (C()) { scr = 'R-0'; }
    document.addEventListener('click', onClick);
    if (window.PointerEvent) { document.addEventListener('pointerdown', onDown); document.addEventListener('pointerup', onUp); document.addEventListener('pointercancel', onUp); document.addEventListener('pointerleave', onUp); }
    render();
  }
  window.__rl = { state: function () { return S; }, scr: function () { return scr; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
