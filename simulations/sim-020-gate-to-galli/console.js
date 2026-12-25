/* SIM-020 Gate to Galli: projector console, screens P-0 to P-14 (spec S05 5.5).
   The facilitator's private pack is read from the laptop's disk with a file picker and kept in memory only.
   The class's typed numbers are saved in this browser (localStorage key g2g.console.v1) after every entry.
   Nothing is sent anywhere. MIT licence. */
(function () {
  'use strict';
  var E = window.G2G, KEY = 'g2g.console.v1';
  var pack = null, packErr = '', stage, barCtx, timer = { left: 0, running: false, last: 0, def: 0, chimed: false }, overlay = null, showTable = false;
  var S = load() || fresh(60);

  /* ---------- state ---------- */
  function blankWave(size) {
    var mk = {}, rup = {}, loc = {}, comp = {};
    E.SIZES[size].makers.forEach(function (m) { mk[m] = { mrp: '', gate: '', made: '' }; rup[m] = ''; });
    E.LOCS.forEach(function (L) { var sold = {}; E.SIZES[size].makers.forEach(function (m) { sold[m] = ''; }); loc[L] = { sold: sold, tdw: '', tdg: '', ns: '' }; });
    E.SIZES[size].retailers.forEach(function (r) { comp[r] = ''; });
    return { maker: mk, rupees: rup, loc: loc, complaints: comp, pmin2: '', noneSold: false, copies: false };
  }
  function fresh(size) {
    var s = { v: 1, size: size, at: { id: 'P-0', w: 0 }, wave: {}, final: { profit: {}, soldToShoppers: {}, fares: '', tickets: { maker: '', wholesaler: '', retailer: '', courier: '' },
      creditSlips: '', creditRupees: '', creditUnpaid: '', envelopes: { E1_DY: '', E1_KD: '', E2: '', E3: '', E4: '' } }, chits: [], ticks: {}, revealed: 0, rehearsal: false, started: false, units: 'rs' };
    E.WAVES.forEach(function (w) { s.wave[w] = blankWave(size); });
    for (var i = 0; i < 4; i++) s.chits.push(blankChit());
    return s;
  }
  function blankChit() { return { brand: '', wave: '', value: '', mrp: '', g: '', w1: '', w2: '', s: '' }; }
  function load() { try { var x = JSON.parse(localStorage.getItem(KEY)); return x && x.v === 1 ? x : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked: play continues */ } }
  function D() { return S.rehearsal && pack ? pack.example : S; }
  function SZ() { return S.rehearsal && pack ? pack.example.size : S.size; }
  function makers() { return E.SIZES[SZ()].makers; }
  function esc(t) { return String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rs(n) { return 'Rs ' + E.inr(n); }

  /* ---------- pack ---------- */
  function checkPack(p) { return E.validatePack(p); }
  function loadPackText(txt) {
    var p; try { p = JSON.parse(txt); } catch (e) { packErr = 'This file is not valid JSON. Choose gate-to-galli-facilitator-pack.json.'; pack = null; render(); return false; }
    var err = checkPack(p);
    if (err) { packErr = err; pack = null; render(); return false; }
    pack = p; packErr = ''; render(); return true;
  }

  /* ---------- screens ---------- */
  function seq() {
    var a = [{ id: 'P-0', w: 0 }, { id: 'P-1', w: 0 }, { id: 'P-2', w: 0 }];
    E.WAVES.forEach(function (w) {
      a.push({ id: 'P-3a', w: w }, { id: 'P-3b', w: w }, { id: 'P-3c', w: w }, { id: 'P-4', w: w });
      if (w < 4) a.push({ id: 'P-5', w: w });
      if (w === 2 && D().wave[2] && D().wave[2].copies) a.push({ id: 'P-6', w: 2 });
    });
    ['P-7', 'P-8', 'P-9', 'P-10', 'P-11', 'P-12', 'P-13', 'P-14'].forEach(function (id) { a.push({ id: id, w: 0 }); });
    return a;
  }
  function idx() { var q = seq(); for (var i = 0; i < q.length; i++) if (q[i].id === S.at.id && q[i].w === S.at.w) return i; return 0; }
  var DUR = { 'P-2': function () { return 240; }, 'P-3a': function (w) { return w === 1 ? 90 : 60; }, 'P-3b': function () { return 150; },
    'P-3c': function (w) { return w === 1 ? 90 : 120; }, 'P-4': function (w) { return w === 4 ? 60 : 90; }, 'P-7': function () { return 210; } };
  function go(i) {
    var q = seq(); i = Math.max(0, Math.min(q.length - 1, i));
    if (i > 0 && !pack) { i = 0; }
    S.at = { id: q[i].id, w: q[i].w }; if (i > 0) S.started = true;
    overlay = null; resetTimer(); save(); render(true);
  }
  function next() {
    if (S.at.id === 'P-13') { var n = E.SIZES[SZ()].makers.length === 3 ? 4 : 3; if (S.revealed < n) { S.revealed++; save(); render(); return; } }
    if (S.at.id === 'P-0' && !pack) return;
    if (S.at.id === 'P-0' && S.resume && S.resume.id !== 'P-0') {
      var q = seq(), r = S.resume; S.resume = null;
      for (var i = 0; i < q.length; i++) if (q[i].id === r.id && q[i].w === r.w) return go(i);
    }
    go(idx() + 1);
  }
  function back() {
    if (S.at.id === 'P-13' && S.revealed > 0) { S.revealed--; save(); render(); return; }
    go(idx() - 1);
  }

  /* ---------- timer ---------- */
  function resetTimer() {
    var f = DUR[S.at.id]; timer.def = f ? f(S.at.w) : 0; timer.left = timer.def; timer.running = false; timer.chimed = false;
  }
  function fmt(t) { t = Math.max(0, Math.ceil(t)); var m = Math.floor(t / 60), s = t % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  function tick() {
    if (timer.running) {
      var now = Date.now(); timer.left -= (now - timer.last) / 1000; timer.last = now;
      if (timer.left <= 0) { timer.left = 0; timer.running = false; if (!timer.chimed) { timer.chimed = true; chime(); } }
      paintTimer();
    }
  }
  function paintTimer() {
    var t2 = document.getElementById('tmr2'); if (t2) t2.textContent = fmt(timer.left);
    var el = document.getElementById('tmr'); if (!el) return;
    el.textContent = fmt(timer.left); el.classList.toggle('low', timer.left <= 30 && timer.def > 0);
    var b = document.getElementById('tbtn'); if (b) b.textContent = timer.running ? 'Pause (Space)' : (timer.left < timer.def ? 'Resume (Space)' : 'Start timer (Space)');
  }
  function toggleTimer() { if (!timer.def) return; if (timer.left <= 0) return; timer.running = !timer.running; timer.last = Date.now(); paintTimer(); }
  function addMin() { if (!timer.def) return; timer.left += 60; timer.chimed = false; paintTimer(); }
  function chime() {
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      var ctx = new A(), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 660; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2); o.start(); o.stop(ctx.currentTime + 1.3);
    } catch (e) { /* no sound: fine */ }
  }
  function timerHTML() {
    if (!timer.def) return '';
    return '<div class="timer" id="tmr" aria-live="off">' + fmt(timer.left) + '</div>';
  }

  /* ---------- building blocks ---------- */
  function fareTable() {
    var z = ['GODOWN', 'CITY', 'TOWN', 'VILLAGE'];
    var h = '<table class="fares"><thead><tr><th>From / to</th>' + z.map(function (x) { return '<th>' + (x === 'VILLAGE' ? 'VILLAGE (arrives next Wave)' : x) + '</th>'; }).join('') + '</tr></thead><tbody>';
    ['FACTORY', 'GODOWN', 'CITY', 'TOWN'].forEach(function (f) {
      h += '<tr><th scope="row">' + f + '</th>' + z.map(function (t) { var v = E.fare(f, t); return '<td>' + (f === t ? '-' : v) + '</td>'; }).join('') + '</tr>';
    });
    return h + '</tbody></table><p class="small">Rs per ticket. One ticket carries up to 10 lamps, one way. Trips per Wave: makers 2, wholesalers 3, retailers 1. Moves inside a zone are free. No ticket: double fare.</p>';
  }
  function inp(path, val, opt) {
    opt = opt || {};
    return '<input type="' + (opt.text ? 'text' : 'number') + '" inputmode="numeric" min="0" ' + (opt.step ? 'step="' + opt.step + '"' : '') + ' data-path="' + path + '" value="' + esc(val) + '"' +
      (opt.dis || S.rehearsal ? ' disabled' : '') + ' aria-label="' + esc(opt.label || path) + '"' + (opt.ph ? ' placeholder="' + esc(opt.ph) + '"' : '') + '>';
  }
  function getPath(path) { var o = S, p = path.split('.'); for (var i = 0; i < p.length; i++) { if (o === undefined || o === null) return undefined; o = o[p[i]]; } return o; }
  function setPath(path, v) { var o = S, p = path.split('.'); for (var i = 0; i < p.length - 1; i++) { if (o[p[i]] === undefined) o[p[i]] = {}; o = o[p[i]]; } o[p[p.length - 1]] = v; }

  /* ---------- P-0 ---------- */
  function P0() {
    var h = '<h1>Gate to Galli. Load the facilitator pack.</h1>';
    h += '<div class="cols2"><div class="card copper"><label class="lbl" for="file" style="font-size:24px">Facilitator pack (gate-to-galli-facilitator-pack.json)</label>' +
      '<input type="file" id="file" accept=".json,application/json" style="font-size:22px;min-height:52px">' +
      (pack ? '<p class="okmsg">Pack loaded: ' + esc(pack.version) + ', ' + pack.deck.length + ' buyer cards.</p>' : '') +
      (packErr ? '<p class="err" role="alert">' + esc(packErr) + '</p>' : '') +
      (!pack && !packErr ? '<p class="small">The pack stays on this laptop. It is read into this page only and is never uploaded. Without it, nothing past this screen opens.</p>' : '') +
      '<p class="lbl" style="font-size:22px">Class size</p><div class="seg" role="group" aria-label="Class size">' +
      [30, 60, 90].map(function (n) { return '<button type="button" data-size="' + n + '" aria-pressed="' + (S.size === n) + '">' + n + ' students</button>'; }).join('') + '</div>' +
      '<div class="row"><button type="button" id="snd">Test the timer chime</button></div>';
    if (S.started) {
      var r = S.resume, at = r && r.id !== 'P-0' ? ' (last screen: ' + r.id + (r.w ? ', Wave ' + r.w : '') + ')' : '';
      h += '<p class="small" style="margin-top:14px">A class is saved in this browser' + esc(at) + '. Start resumes it. </p><button type="button" class="quiet" id="newclass">Clear saved numbers and start a new class</button>';
    }
    h += '</div><div class="card"><h2>Teams for ' + S.size + ' students</h2><p class="small">' + E.SIZES[S.size].teams.map(function (t) { return esc(E.TEAMS[t].name); }).join(', ') + '.</p>';
    if (pack) {
      var sz = pack.sizes[String(S.size)];
      h += '<h2>Deal plan (base cards)</h2><table><thead><tr><th>Wave</th><th>City</th><th>Town</th><th>Village</th></tr></thead><tbody>' +
        E.WAVES.map(function (w) { return '<tr><td>' + w + ' ' + E.WAVE_NAME[w] + '</td>' + sz.base[String(w)].map(function (n) { return '<td class="n">' + n + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</tbody></table><p class="small">The console adds neighbours each Wave: one extra card for every two lamps bought there the Wave before (most ' + sz.neighbourCap.join(', ') + ').</p>';
    }
    h += '</div></div>';
    return h;
  }
  /* ---------- P-1 ---------- */
  function teamsIn(zone) { return E.SIZES[SZ()].teams.filter(function (t) { return E.TEAMS[t].zone === zone; }).map(function (t) { return esc(E.TEAMS[t].name); }).join('<br>') || '<span class="small">(no team at this size)</span>'; }
  function P1() {
    return '<h1>Gate to Galli</h1><p>A new study lamp leaves the factory gate. Who sets the price a home pays, who carries the lamp, and who goes home without one?</p>' +
      '<div class="map" role="img" aria-label="Room map: Factory, Godown and Bank at the front; City on the left wall; Town on the right wall; Village in the far back corner">' +
      '<div><b>FACTORY</b>' + teamsIn('FACTORY') + '</div><div><b>GODOWN</b>' + teamsIn('GODOWN') + '</div><div><b>BANK AND TRANSPORT</b>' + teamsIn('BANK AND TRANSPORT') + (SZ() === 30 ? '<br>Facilitator and a helper' : '') + '</div>' +
      '<div><b>CITY (left wall)</b>' + teamsIn('CITY') + '</div><div style="text-align:center"><b>CHECKPOST</b>middle aisle<br>Village Road box</div><div><b>TOWN (right wall)</b>' + teamsIn('TOWN') + '</div>' +
      '<div style="border-style:dashed;color:var(--muted)"><b>FRONT IS THE PROJECTOR</b>The Village is the farthest walk from the Factory.</div><div style="border:none;background:none"></div><div><b>VILLAGE (back corner)</b>' + teamsIn('VILLAGE') + (SZ() === 30 ? '<br>No Haat at 30: Village homes buy at Town Kirana (Rs 50 bus fare).' : '') + '</div></div>' +
      '<p class="bigline" style="margin-top:14px">Everything here is invented and illustrative.</p>';
  }
  /* ---------- P-2 ---------- */
  function P2() {
    return '<h1>Launch</h1>' + timerHTML() + '<div class="cols3">' +
      '<div class="card copper"><h2>Makers</h2><p>Read your objective. Price two ways. Write MRP.</p></div>' +
      '<div class="card"><h2>Wholesalers and retailers</h2><p>Read your sheet. Price boards and tags.</p></div>' +
      '<div class="card"><h2>Shoppers and Pahiya</h2><p>Set up trays. Tickets and Bank ready.</p></div></div>' + fareTable();
  }
  /* ---------- P-3a ---------- */
  function dealCounts(w) {
    if (!pack) return '';
    var d = E.deal(pack, SZ(), D(), w);
    return '<p class="bigline">Buyers to deal: ' + E.LOCS.map(function (L) { return E.LOC_NAME[L] + ' ' + d[L].deal; }).join(', ') + '</p>';
  }
  function canMake(m, w) { return !(m === 'KD' && w < 2) && !(m === 'TB' && w < 3); }
  function P3a(w) {
    var h = '<h1>Wave ' + w + ': Make and price <span class="small">(' + E.WAVE_NAME[w] + ')</span></h1><div class="cols2"><div>' + timerHTML() + dealCounts(w) + '</div><div>';
    h += '<table class="entry-grid"><thead><tr><th>Maker</th><th>MRP (Rs)</th><th>Gate price (Rs)</th><th>Lamps made this Wave</th></tr></thead><tbody>';
    makers().forEach(function (m) {
      var x = D().wave[w].maker[m] || {}, dis = !canMake(m, w), p = 'wave.' + w + '.maker.' + m + '.';
      h += '<tr><th scope="row">' + E.BRAND[m] + '</th><td>' + inp(p + 'mrp', x.mrp, { dis: dis, label: E.BRAND[m] + ' MRP Wave ' + w }) + '</td><td>' + inp(p + 'gate', x.gate, { dis: dis, label: E.BRAND[m] + ' gate price Wave ' + w }) +
        '</td><td>' + inp(p + 'made', x.made, { dis: dis, label: E.BRAND[m] + ' lamps made Wave ' + w }) + '</td></tr>';
    });
    h += '</tbody></table><div id="live">' + liveP3a(w) + '</div></div></div>';
    return h;
  }
  function liveP3a(w) {
    var st = D(), sz = E.SIZES[SZ()], msgs = [];
    var n = E.runningMade(st, 'KD', w), h = '<p>' + 'Kandeel lamps made so far: ' + n + ' (next lamp costs Rs ' + E.kdCost(n + 1) + ')</p>';
    var lim = { DY: sz.dyMake, KD: sz.kdMake, TB: sz.tbMake };
    makers().forEach(function (m) {
      var x = st.wave[w].maker[m]; if (!x) return;
      if (x.made !== '' && +x.made > lim[m]) msgs.push(E.BRAND[m] + ' may make at most ' + lim[m] + ' lamps a Wave.');
      if (x.mrp !== '' && x.gate !== '' && +x.gate > +x.mrp) msgs.push(E.BRAND[m] + ': the gate price is above the MRP. Check this.');
      if (x.mrp !== '' && +x.mrp % 50 !== 0) msgs.push(E.BRAND[m] + ': MRP is usually a multiple of Rs 50 in this game.');
    });
    return h + msgs.map(function (t) { return '<p class="msg">' + esc(t) + '</p>'; }).join('');
  }
  /* ---------- P-3b ---------- */
  function P3b(w) {
    return '<h1>Wave ' + w + ': Supply run</h1><div class="cols2"><div>' + timerHTML() +
      (w < 4 ? '<p class="bigline" style="color:var(--red)">Village orders arrive next Wave.</p>' : '<p class="bigline" style="color:var(--red)">Nothing sent to the Village now will arrive.</p>') +
      '<p>Only Drivers carry lamps, only with a ticket. Makers sell in cases of 5.</p></div><div>' + fareTable() + '</div></div>' +
      '<p class="small">Press C (or the Chits button) to type Price Trail chits while the timer runs.</p>';
  }
  /* ---------- P-3c ---------- */
  function P3c(w) {
    return '<h1>Wave ' + w + ': Market open</h1>' + timerHTML() +
      '<div class="rule">Money left = your value minus the shelf price. Buy the most money left, if it is 0 or more. In stock but every price too high: Too dear. Nothing in stock: Not on the shelf.</div>' +
      '<p class="small" style="margin-top:12px">Ties go to the 12-hour lamp; between two 8-hour lamps, Kandeel. No lamp moves now except at a Direct desk.</p>';
  }
  /* ---------- P-4 ---------- */
  function P4(w) {
    var st = D(), wv = st.wave[w], sz = SZ();
    var h = '<h1>Wave ' + w + ': Close <span class="small">(type the Tally keepers\' counts and the Teller\'s rupees)</span></h1><div style="display:flex;gap:28px;align-items:flex-start;flex-wrap:wrap"><div>' + timerHTML() + '</div><div style="flex:1">';
    h += '<table class="entry-grid"><thead><tr><th>Where</th>' + makers().map(function (m) { return '<th>' + E.BRAND[m] + ' sold</th>'; }).join('') + '<th>Too dear waiting</th><th>Too dear gone</th><th>Not on the shelf</th></tr></thead><tbody>';
    E.LOCS.forEach(function (L) {
      var l = wv.loc[L], p = 'wave.' + w + '.loc.' + L + '.';
      h += '<tr><th scope="row">' + E.LOC_NAME[L] + '</th>' + makers().map(function (m) { return '<td>' + inp(p + 'sold.' + m, l.sold[m], { label: E.LOC_NAME[L] + ' ' + E.BRAND[m] + ' sold' }) + '</td>'; }).join('') +
        '<td>' + inp(p + 'tdw', l.tdw, { label: E.LOC_NAME[L] + ' too dear waiting' }) + '</td><td>' + inp(p + 'tdg', l.tdg, { label: E.LOC_NAME[L] + ' too dear gone' }) + '</td><td>' + inp(p + 'ns', l.ns, { label: E.LOC_NAME[L] + ' not on the shelf' }) + '</td></tr>';
    });
    h += '</tbody></table><table class="entry-grid" style="margin-top:8px"><tbody><tr><th scope="row">Rupees this Wave (Teller)</th>' + makers().map(function (m) {
      return '<td><span class="small">' + E.BRAND[m] + '</span><br>' + inp('wave.' + w + '.rupees.' + m, wv.rupees[m], { label: E.BRAND[m] + ' rupees Wave ' + w, step: 50 }) + '</td>'; }).join('') + '</tr></tbody></table>';
    if (w === 2) h += '<div class="row"><label style="font-size:24px">Lowest shelf price on a lamp sold in Wave 2 (Rs) ' + inp('wave.2.pmin2', wv.pmin2, { dis: wv.noneSold, label: 'Lowest shelf price in Wave 2' }) + '</label>' +
      '<label class="chk"><input type="checkbox" data-path="wave.2.noneSold"' + (wv.noneSold ? ' checked' : '') + (S.rehearsal ? ' disabled' : '') + '> none sold</label></div>';
    h += '<p class="lbl" style="font-size:20px">Complaints this Wave (count per shop)</p><div class="row">' + E.SIZES[sz].retailers.map(function (r) {
      var v = wv.complaints && !Array.isArray(wv.complaints) ? wv.complaints[r] : '';
      return '<label style="font-size:22px;width:180px">' + esc(E.TEAMS[r].name) + inp('wave.' + w + '.complaints.' + r, v, { label: 'Complaints ' + E.TEAMS[r].name }) + '</label>'; }).join('') + '</div>';
    h += '<div id="live">' + liveP4(w) + '</div></div></div>';
    return h;
  }
  function liveP4(w) {
    var st = D(), msgs = E.closeChecks(st, SZ(), w);
    var full = function (L) { var l = st.wave[w].loc[L]; if (l.tdw === '' || l.tdg === '' || l.ns === '') return false; for (var m in l.sold) if (l.sold[m] === '') return false; return true; };
    if (pack) E.bookkeeping(pack, SZ(), st, w).filter(function (b) { return full(b.L); }).forEach(function (b) { msgs.push(E.LOC_NAME[b.L] + ': ' + b.cardsIn + ' cards were in play (dealt plus waiting) but ' + b.counted + ' are counted. Ask the Tally keeper to recount.'); });
    var sold = 0; E.LOCS.forEach(function (L) { sold += E.soldIn(st, w, L); });
    return '<p class="small">Lamps bought this Wave: ' + sold + '. Only the sold counts are needed before the next deal; trays and rupees can be typed during the next Make and price.</p>' +
      msgs.map(function (t) { return '<p class="msg">' + esc(t) + '</p>'; }).join('');
  }
  /* ---------- P-5 ---------- */
  function P5(w) {
    var d = E.deal(pack, SZ(), D(), w + 1);
    var h = '<h1>Wave ' + (w + 1) + ' buyers <span class="small">(' + E.WAVE_NAME[w + 1] + ')</span></h1><table><thead><tr><th>Where</th><th>Deal now</th><th>Base</th><th>Neighbours</th><th>Waiting cards come back</th></tr></thead><tbody>';
    E.LOCS.forEach(function (L) { h += '<tr><th scope="row">' + E.LOC_NAME[L] + '</th><td class="n bigline">' + d[L].deal + '</td><td class="n">' + d[L].base + '</td><td class="n">' + d[L].neigh + '</td><td class="n">' + d[L].waiting + '</td></tr>'; });
    h += '</tbody></table><p>' + E.LOCS.map(function (L) { return E.LOC_NAME[L] + ': one extra buyer for every two lamps bought here last Wave (most ' + d[L].cap + ').'; }).join('<br>') + '</p>';
    if (w === 2 && D().wave[2].copies) h += '<p class="small">Next screen: an announcement.</p>';
    return h;
  }
  /* ---------- P-6 ---------- */
  function P6() { return '<h1>Copies arrive</h1><div class="rule">' + esc(pack.copies.screen) + '</div><p class="small" style="margin-top:14px">' + esc(pack.copies.why) + '</p>'; }
  /* ---------- P-7 ---------- */
  function P7() {
    var st = D(), f = st.final, sz = SZ();
    var h = '<h1>Final close</h1><div style="display:flex;gap:28px;flex-wrap:wrap;align-items:flex-start"><div>' + timerHTML() +
      '<ol style="font-size:24px"><li>Unsold lamps to the Bank at Rs 100</li><li>Settle credit slips</li><li>Fill the Result slip</li><li>Owners report profit; Guard counts tickets</li></ol></div><div style="flex:1">';
    h += '<table class="entry-grid"><thead><tr><th>Maker</th><th>Profit (Result slip)</th><th>Lamps sold to households</th></tr></thead><tbody>';
    makers().forEach(function (m) {
      h += '<tr><th scope="row">' + E.BRAND[m] + '</th><td>' + inp('final.profit.' + m, f.profit[m], { label: E.BRAND[m] + ' profit' }) + '</td><td>' + inp('final.soldToShoppers.' + m, f.soldToShoppers[m], { label: E.BRAND[m] + ' lamps sold to households', ph: 'auto ' + E.unitsTotal(st, m) }) + '</td></tr>';
    });
    h += '</tbody></table><table class="entry-grid" style="margin-top:8px"><tbody>' +
      '<tr><th scope="row">Total fares (Ticket clerk)</th><td>' + inp('final.fares', f.fares, { label: 'Total fares' }) + '</td></tr>' +
      '<tr><th scope="row">Tickets used: makers, wholesalers, retailers, couriers</th><td style="display:flex;gap:6px">' + ['maker', 'wholesaler', 'retailer', 'courier'].map(function (k) { return inp('final.tickets.' + k, f.tickets[k], { label: 'Tickets used by ' + k + 's' }); }).join('') + '</td></tr>' +
      '<tr><th scope="row">Credit slips: count, rupees, unpaid rupees</th><td style="display:flex;gap:6px">' + inp('final.creditSlips', f.creditSlips, { label: 'Credit slips issued' }) + inp('final.creditRupees', f.creditRupees, { label: 'Credit rupees' }) + inp('final.creditUnpaid', f.creditUnpaid, { label: 'Unpaid credit rupees' }) + '</td></tr></tbody></table>';
    var envs = [['E3', 'E3 to Diyora'], ['E1_DY', 'E1 to Diyora'], ['E1_KD', 'E1 to Kandeel'], ['E2', 'E2 to ' + (sz === 30 ? 'Town Kirana' : 'Haat Stall')]];
    if (sz === 90) envs.push(['E4', 'E4 to Town Wholesale']);
    h += '<p class="lbl" style="font-size:20px">Envelopes (read the tick inside each)</p>' + envs.map(function (e) {
      var v = f.envelopes[e[0]];
      return '<div class="row" style="margin-top:4px"><span style="font-size:24px;min-width:260px">' + e[1] + '</span><div class="seg" role="group" aria-label="' + e[1] + '">' +
        ['accept', 'decline'].map(function (c) { return '<button type="button" data-env="' + e[0] + '" data-val="' + c + '" aria-pressed="' + (v === c) + '"' + (S.rehearsal ? ' disabled' : '') + '>' + (c === 'accept' ? 'Accepted' : 'Declined') + '</button>'; }).join('') + '</div></div>';
    }).join('');
    h += '<p class="small">Complaints in all Waves: ' + E.complaintsTotal(st) + '.</p></div></div>';
    return h;
  }
  /* ---------- P-8 ---------- */
  function P8() {
    var st = D(), h = '<h1>Price Trail chits</h1><p class="small">Pick one early and one late chit per maker from the Sold envelopes. Type what is written on the strip, and the value on the buyer card clipped to it.</p>';
    h += '<label class="chk" style="font-size:24px"><input type="checkbox" id="rehearse"' + (S.rehearsal ? ' checked' : '') + '> Show worked example (rehearsal; your class numbers are kept)</label>';
    h += '<table class="entry-grid"><thead><tr><th>#</th><th>Brand</th><th>Wave sold</th><th>Card value</th><th>MRP</th><th>Maker sold at</th><th>Wholesale 1</th><th>Wholesale 2</th><th>Shelf price</th></tr></thead><tbody>';
    st.chits.forEach(function (c, i) {
      var p = 'chits.' + i + '.';
      h += '<tr><td>' + (i + 1) + '</td><td><select data-path="' + p + 'brand"' + (S.rehearsal ? ' disabled' : '') + ' aria-label="Brand, chit ' + (i + 1) + '" style="font-size:24px;min-height:52px"><option value=""></option>' +
        makers().map(function (m) { return '<option value="' + m + '"' + (c.brand === m ? ' selected' : '') + '>' + E.BRAND[m] + '</option>'; }).join('') + '</select></td>' +
        ['wave', 'value', 'mrp', 'g', 'w1', 'w2', 's'].map(function (k) { return '<td>' + inp(p + k, c[k], { label: k + ', chit ' + (i + 1) }) + '</td>'; }).join('') + '</tr>';
    });
    h += '</tbody></table>' + (!S.rehearsal && S.chits.length < 8 ? '<div class="row"><button type="button" id="addchit">Add a chit row</button></div>' : '');
    return h;
  }
  /* ---------- charts ---------- */
  var PAT = '<defs><pattern id="pdot" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><circle cx="6" cy="6" r="2.4" fill="#26323F"/></pattern>' +
    '<pattern id="phatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#fff"/><rect width="5" height="12" fill="#26323F"/></pattern>' +
    '<pattern id="pcross" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><path d="M0 0L12 12M12 0L0 12" stroke="#26323F" stroke-width="2.4"/></pattern>' +
    '<pattern id="pneg" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="10" height="10" fill="#fff"/><rect width="3" height="10" fill="#A3221B"/></pattern></defs>';
  function P9() {
    var t = E.trays(D(), SZ()), W = 1000, H = 420, x0 = 60, y0 = 360, max = 1;
    t.cells.forEach(function (c) { max = Math.max(max, c.bought + c.tdw + c.tdg + c.ns); });
    var sc = 300 / max, bw = 52, g = '';
    var keys = [['bought', '#26323F', 'Bought'], ['tdw', 'url(#pdot)', 'Waiting'], ['tdg', 'url(#phatch)', 'Too dear gone'], ['ns', 'url(#pcross)', 'Not on the shelf']];
    t.cells.forEach(function (c, i) {
      var gi = Math.floor(i / 3), x = x0 + gi * 235 + (i % 3) * (bw + 12), y = y0;
      keys.forEach(function (k) {
        var v = c[k[0]]; if (!v) return; var hh = v * sc; y -= hh;
        var best = t.best && t.best.w === c.w && t.best.L === c.L && t.best.cat === k[0];
        g += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + hh + '" fill="' + k[1] + '" stroke="' + (best ? '#A24A1E' : '#26323F') + '" stroke-width="' + (best ? 6 : 1.5) + '"/>';
        if (hh >= 26) g += '<text x="' + (x + bw / 2) + '" y="' + (y + hh / 2 + 9) + '" text-anchor="middle" font-size="24" font-weight="800" fill="' + (k[0] === 'bought' ? '#fff' : '#26323F') + '" stroke="' + (k[0] === 'bought' ? 'none' : '#fff') + '" stroke-width="' + (k[0] === 'bought' ? 0 : 5) + '" paint-order="stroke">' + v + '</text>';
        else g += '<text x="' + (x + bw + 2) + '" y="' + (y + hh / 2 + 8) + '" font-size="20" fill="currentColor">' + v + '</text>';
      });
      g += '<text x="' + (x + bw / 2) + '" y="' + (y0 + 28) + '" text-anchor="middle" font-size="22" fill="currentColor">' + c.L + '</text>';
      if (i % 3 === 1) g += '<text x="' + (x + bw / 2) + '" y="' + (y0 + 56) + '" text-anchor="middle" font-size="22" font-weight="700" fill="currentColor">Wave ' + c.w + '</text>';
    });
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Stacked bars of buyers by Wave and place: bought, waiting, too dear gone, not on the shelf">' + PAT +
      '<line x1="40" y1="' + y0 + '" x2="' + (W - 10) + '" y2="' + y0 + '" stroke="currentColor" stroke-width="2"/>' + g + '</svg>';
    var leg = '<ul class="legend" style="font-size:22px">' + keys.map(function (k) { return '<li><svg width="26" height="26" aria-hidden="true">' + PAT + '<rect width="26" height="26" fill="' + k[1] + '" stroke="#26323F"/></svg>' + k[2] + (k[0] === 'tdw' ? ' (came back next Wave)' : '') + '</li>'; }).join('') + '</ul>';
    var bestTxt = t.best ? 'Outlined: Wave ' + t.best.w + ' ' + E.LOC_NAME[t.best.L] + ', ' + (t.best.cat === 'tdg' ? 'Too dear (gone)' : 'Not on the shelf') + ' ' + t.best.n +
      (t.ties.length ? '. Tied: ' + t.ties.map(function (x) { return 'Wave ' + x.w + ' ' + E.LOC_NAME[x.L] + ', ' + (x.cat === 'tdg' ? 'Too dear (gone)' : 'Not on the shelf'); }).join('; ') : '') + '.' : '';
    var tbl = '';
    if (showTable) {
      tbl = '<table style="margin-top:8px"><thead><tr><th></th>' + t.cells.map(function (c) { return '<th>W' + c.w + ' ' + c.L + '</th>'; }).join('') + '</tr></thead><tbody>' +
        keys.map(function (k) { return '<tr><th scope="row">' + k[2] + '</th>' + t.cells.map(function (c) { return '<td class="n">' + c[k[0]] + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    }
    return '<h1>D1 The trays</h1><div style="display:grid;grid-template-columns:2.2fr 1fr;gap:20px;align-items:start"><div>' + svg + '</div><div>' +
      '<p class="bigline">Lost to price: ' + t.tot.lostPrice + '</p><p class="bigline">Lost to place: ' + t.tot.lostPlace + '</p><p>Bought: ' + t.tot.bought + ' of ' + t.tot.buyers + ' homes.</p>' + leg + '</div></div>' +
      '<p>' + esc(t.villageLine) + '</p><p class="small">' + esc(bestTxt) + ' <button type="button" class="link" id="tbl">' + (showTable ? 'Hide the table' : 'Show as a table') + '</button></p>' + tbl;
  }
  function P10() {
    var roads = E.launchRoads(D(), SZ()), copies = D().wave[2] && D().wave[2].copies;
    var maxU = 1, maxP = 1;
    roads.forEach(function (r) { r.rows.forEach(function (x) { maxU = Math.max(maxU, x.units); maxP = Math.max(maxP, x.mrp || 0, x.avgShelf || 0); }); });
    maxP = Math.ceil(maxP / 100) * 100;
    function chart(r) {
      var W = 560, H = 330, x0 = 70, y0 = 270, cw = 110, g = '';
      var yU = function (u) { return y0 - u / maxU * 210; }, yP = function (p) { return y0 - p / maxP * 210; };
      var line = [];
      r.rows.forEach(function (x, i) {
        var cx = x0 + 20 + i * cw;
        if (x.units) { g += '<rect x="' + cx + '" y="' + yU(x.units) + '" width="60" height="' + (y0 - yU(x.units)) + '" fill="#B9B2A4" stroke="#26323F" stroke-width="1.5"/>'; }
        g += '<text x="' + (cx + 30) + '" y="' + (yU(x.units) - 8) + '" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">' + x.units + '</text>';
        g += '<text x="' + (cx + 30) + '" y="' + (y0 + 28) + '" text-anchor="middle" font-size="22" fill="currentColor">W' + x.w + '</text>';
        if (x.mrp !== null) line.push([cx + 30, yP(x.mrp), x.mrp]);
        if (x.avgShelf !== null) g += '<circle cx="' + (cx + 30) + '" cy="' + yP(x.avgShelf) + '" r="8" fill="#fff" stroke="#26323F" stroke-width="3"/>';
        if (copies && x.w === 3) g += '<text x="' + (cx + 30) + '" y="' + (y0 + 54) + '" text-anchor="middle" font-size="18" fill="currentColor">copies</text>';
      });
      if (line.length) {
        g += '<polyline points="' + line.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="none" stroke="#26323F" stroke-width="3" stroke-dasharray="10 6"/>';
        line.forEach(function (p) { g += '<rect x="' + (p[0] - 6) + '" y="' + (p[1] - 6) + '" width="12" height="12" fill="#26323F"/><text x="' + (p[0] + 10) + '" y="' + (p[1] - 10) + '" font-size="20" fill="currentColor">' + E.inr(p[2]) + '</text>'; });
      }
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + E.BRAND[r.m] + ': lamps sold per Wave as bars, MRP as a dashed line, average shelf price as dots">' +
        '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + (W - 10) + '" y2="' + y0 + '" stroke="currentColor" stroke-width="2"/>' + g + '</svg>';
    }
    var h = '<h1>D2 Launch roads</h1><p class="small">Bars: lamps sold to households. Dashed line and squares: MRP. Dots: average shelf price. Each maker is judged on its own objective. Nothing here is a ranking.</p><div style="display:grid;grid-template-columns:repeat(' + roads.length + ',1fr);gap:18px">';
    roads.forEach(function (r) {
      var o = pack.objectives[r.m], line = E.objectiveLine(pack, SZ(), D(), r.m);
      h += '<div class="card"><h2>' + E.BRAND[r.m] + '</h2>' + chart(r) + '<p style="font-size:24px"><b>Board objective: ' + esc(o.type) + '.</b> ' + esc(o.text) + '</p><p style="font-size:24px">' + esc(line.text) + '</p>' +
        '<p class="small">MRP: ' + r.rows.map(function (x) { return x.mrp === null ? '-' : E.inr(x.mrp); }).join(', ') + '. Average shelf: ' + r.rows.map(function (x) { return x.avgShelf === null ? '-' : E.inr(x.avgShelf); }).join(', ') + '.</p></div>';
    });
    return h + '</div>';
  }
  function P11() {
    var pt = E.priceTrail(D()), pctMode = S.units === 'pct';
    if (!pt.rows.length) return '<h1>D3 Price Trail</h1><p>No chits typed yet. Go back to P-8 and type four chits (two per maker).</p>';
    var negMax = 0, posMax = 1;
    pt.rows.forEach(function (r) { negMax = Math.max(negMax, -Math.min(0, r.maker)); posMax = Math.max(posMax, r.cost + Math.max(0, r.maker) + Math.max(0, r.wholesale) + Math.max(0, r.retail) + r.kept); });
    var W = 1180, lab = 250, avail = W - lab - 20, sc = avail / (negMax + posMax), zero = lab + negMax * sc, rowH = 78, H = pt.rows.length * rowH + 20, g = '';
    var segs = [['cost', 'maker\'s cost', '#26323F', '#fff'], ['maker', 'maker', '#E7B497', '#26323F'], ['wholesale', 'wholesale', 'url(#pdot)', '#26323F'], ['retail', 'shop', 'url(#phatch)', '#26323F']];
    pt.rows.forEach(function (r, i) {
      var y = 10 + i * rowH, x = zero;
      g += '<text x="0" y="' + (y + 24) + '" font-size="22" font-weight="700" fill="currentColor">' + (i + 1) + '. ' + E.BRAND[r.brand] + ', Wave ' + r.wave + '</text><text x="0" y="' + (y + 50) + '" font-size="20" fill="currentColor">shelf ' + E.inr(r.shelf) + ', MRP ' + E.inr(r.mrp) + '</text>';
      segs.forEach(function (s) {
        var v = r[s[0]], w = Math.abs(v) * sc; if (!v) return;
        var xx = v < 0 ? zero - w : x;
        g += '<rect x="' + xx + '" y="' + y + '" width="' + w + '" height="44" fill="' + (v < 0 ? 'url(#pneg)' : s[2]) + '" stroke="#26323F" stroke-width="1.5"/>';
        var txt = s[1] + ' ' + (pctMode ? E.pct1(v / r.shelf) : E.inr(v));
        if (w > txt.length * 10.5) g += '<text x="' + (xx + w / 2) + '" y="' + (y + 29) + '" text-anchor="middle" font-size="19" font-weight="700" fill="' + s[3] + '" stroke="' + (s[3] === '#fff' ? 'none' : '#fff') + '" stroke-width="4" paint-order="stroke">' + txt + '</text>';
        else g += '<text x="' + (xx + 2) + '" y="' + (y + 66) + '" font-size="17" fill="currentColor">' + txt + '</text>';
        if (v > 0) x += w;
      });
      if (r.kept > 0) { var kw = r.kept * sc; g += '<rect x="' + x + '" y="' + (y + 8) + '" width="' + kw + '" height="28" fill="#DDD8CE" stroke="#888" stroke-dasharray="4 3"/><text x="' + (x + 4) + '" y="' + (y + 66) + '" font-size="17" fill="currentColor">shopper kept ' + (pctMode ? E.pct1(r.kept / r.shelf) : E.inr(r.kept)) + '</text>'; }
      if (r.aboveMrp) g += '<rect x="' + (zero - 3) + '" y="' + (y - 3) + '" width="' + (x - zero + 6) + '" height="50" fill="none" stroke="#A3221B" stroke-width="6"/><text x="' + (x + 8) + '" y="' + (y + 28) + '" font-size="20" font-weight="800" fill="#A3221B">above MRP</text>';
    });
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="One bar per chit: maker\'s cost, maker\'s margin, wholesale margin, shop margin, and what the shopper kept">' + PAT + '<line x1="' + zero + '" y1="0" x2="' + zero + '" y2="' + H + '" stroke="currentColor"/>' + g + '</svg>';
    return '<h1>D3 Price Trail: where the shopper\'s rupee went</h1>' + svg +
      '<p style="font-size:26px"><b>Average shares of the shelf price:</b> maker\'s cost ' + E.pct1(pt.avg.cost) + ', maker ' + E.pct1(pt.avg.maker) + ', wholesale ' + E.pct1(pt.avg.wholesale) + ', shop ' + E.pct1(pt.avg.retail) + '.</p>' +
      '<p style="font-size:26px">Logistics per lamp sold: Rs ' + E.inr(pt.lpl) + ' (paid out of these margins by whoever bought tickets).</p>' +
      '<div class="row"><button type="button" id="units">' + (pctMode ? 'Show as rupees' : 'Show as % of shelf price') + '</button></div>';
  }
  function P12() {
    var c = E.cutGodown(SZ()), f = D().final, tk = f.tickets || {};
    var left = '<div class="card"><h2>What happened</h2><p>Tickets: makers ' + (tk.maker || 0) + ', wholesalers ' + (tk.wholesaler || 0) + ', retailers ' + (tk.retailer || 0) + ', couriers ' + (tk.courier || 0) + '.</p>' +
      '<p>Fares paid: Rs ' + E.inr(+f.fares || 0) + '.</p><p>Credit slips: ' + (+f.creditSlips || 0) + ', for Rs ' + E.inr(+f.creditRupees || 0) + '; unpaid Rs ' + E.inr(+f.creditUnpaid || 0) + '.</p></div>';
    var right = '<div class="card copper"><h2>Without the ' + (c.H === 1 ? 'wholesaler' : c.H + ' wholesalers') + '</h2><p>Contacts each Wave: ' + c.M + ' makers x ' + c.R + ' shops = ' + c.directContacts + ' (with wholesalers: ' + c.withWholesalers + ').</p>' +
      '<p class="small">Textbook case: 10 makers and 100 shops need 1,000 direct contacts, against 110 with one wholesaler. With so few makers here, the case for the godown rests on cases, trips, credit and the road.</p>' +
      '<p>Shop deliveries needed each Wave: ' + c.directTrips + '. Maker trips allowed: ' + c.allowedTrips + '.</p><p>Fares at direct rates for 4 Waves: Rs ' + E.inr(c.directFares) + ' (actual: Rs ' + E.inr(+f.fares || 0) + ').</p>' +
      '<p>A case is 5. ' + c.cases.join(' ') + '</p></div>';
    var ticks = '<div class="card ticks"><h2>Which jobs did the middlemen do? Tick with the class.</h2>' + E.FUNCTIONS.map(function (fn, i) {
      return '<label><input type="checkbox" data-tick="' + i + '"' + (S.ticks[i] ? ' checked' : '') + '> ' + esc(fn) + '</label>'; }).join('') + '</div>';
    return '<h1>D4 Cut the godown</h1><div class="cols2">' + left + right + '</div>' + ticks;
  }
  function P13() {
    var L = E.envelopeLines(pack, SZ(), D()), n = S.revealed;
    return '<h1>D5 The envelopes</h1>' + L.map(function (e, i) {
      if (i >= n) return '<div class="env hid"><h2>' + e.id + ' (sealed)</h2><p>Press Next to open.</p></div>';
      return '<div class="env"><h2>' + e.id + ': ' + esc(e.title) + ' <span class="small">(to ' + esc(e.to) + ')</span></h2><p style="font-size:26px">' + esc(e.offer) + '</p><p><b>What they chose:</b> ' + esc(e.choice.replace(/accept/g, 'accepted').replace(/decline/g, 'declined')) + '</p><p><b>' + esc(e.line) + '</b></p></div>';
    }).join('');
  }
  function P14() {
    var cases = [
      ['Rivals agreeing a price is a cartel', 'In an order of 31 August 2016 the Competition Commission of India fined ten cement companies and their association about Rs 6,317 crore in total for acting together on prices and supply.'],
      ['No sale above MRP', 'Under the Legal Metrology (Packaged Commodities) Rules, 2011, the MRP is the most a consumer can be charged, including all taxes, and nobody may sell a packaged good above it.'],
      ['A fake "was" price is an unfair trade practice', 'The Consumer Protection Act, 2019 counts misleading the public about the price at which goods are ordinarily sold as an unfair trade practice.'],
      ['Penetration at national scale', 'Reliance Jio began services on 5 September 2016 with data, voice and video free up to 31 December 2016.'],
      ['Reaching villages through people', 'Hindustan Unilever says Project Shakti has enabled more than 2,00,000 rural women to sell everyday products in their villages.'],
      ['Small packs for small budgets', 'C.K. Ranganathan of Chik India (later CavinKare) popularised the shampoo sachet for rural buyers whom big companies had ignored.']];
    return '<h1>What really happens in India</h1><div class="cols2">' + cases.map(function (c, i) { return '<div class="card"><h2 style="font-size:28px">' + (i + 1) + '. ' + esc(c[0]) + '</h2><p style="font-size:24px">' + esc(c[1]) + '</p></div>'; }).join('') +
      '</div><p class="small">Sources are on the printed real-cases sheet.</p><div class="card copper" style="margin-top:14px"><h2>Exit ticket</h2><p>A maker launches a fitness band at a high price and lowers it every two months. Name this pricing strategy and give two conditions that make it work.</p></div>';
  }

  var SCREENS = { 'P-0': P0, 'P-1': P1, 'P-2': P2, 'P-3a': P3a, 'P-3b': P3b, 'P-3c': P3c, 'P-4': P4, 'P-5': P5, 'P-6': P6, 'P-7': P7, 'P-8': P8, 'P-9': P9, 'P-10': P10, 'P-11': P11, 'P-12': P12, 'P-13': P13, 'P-14': P14 };

  /* ---------- render ---------- */
  function controls() {
    var id = S.at.id, h = '<div><button type="button" id="bk">Back</button> <button type="button" class="primary" id="nx">' + (id === 'P-0' ? 'Start' : id === 'P-14' ? 'End' : id === 'P-13' && S.revealed < (SZ() === 90 ? 4 : 3) ? 'Open next envelope' : 'Next') + '</button></div><div>';
    if (timer.def) h += '<button type="button" id="tbtn">Start timer (Space)</button> <button type="button" id="plus">+1 min</button> ';
    if (id === 'P-3b') h += '<button type="button" id="chits">Chits (C)</button> ';
    if (id === 'P-4' || id === 'P-7') h += '<button type="button" id="savew" class="quiet">Saved after every entry</button> ';
    return h + '<button type="button" id="theme" class="quiet">Theme (T)</button></div>';
  }
  function render(focusTop) {
    if (!pack && S.at.id !== 'P-0') { S.resume = S.at; S.at = { id: 'P-0', w: 0 }; }
    var id = S.at.id, w = S.at.w, body;
    try { body = SCREENS[id](w); } catch (e) { body = '<h1>' + id + '</h1><p class="err">This screen could not be drawn: ' + esc(e.message) + '</p>'; }
    if (S.rehearsal && id !== 'P-0') body = '<p class="msg">Rehearsal: the worked example is showing. Untick it on P-8 to see your class.</p>' + body;
    stage.innerHTML = body;
    barCtx.textContent = id + (w ? ' · Wave ' + w + ' ' + E.WAVE_NAME[w] : '') + ' · ' + SZ() + ' students';
    var c = document.getElementById('ctrls'); c.innerHTML = controls();
    if (overlay === 'P-8') {
      var ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'ov';
      ov.innerHTML = '<div class="row" style="justify-content:space-between"><span class="timer" style="font-size:64px" id="tmr2">' + fmt(timer.left) + '</span><button type="button" id="closeov">Back to the Supply run (Esc)</button></div>' + P8();
      stage.appendChild(ov);
    }
    paintTimer();
    if (focusTop) { var hh = stage.querySelector('h1'); if (hh) { hh.setAttribute('tabindex', '-1'); try { hh.focus({ preventScroll: true }); } catch (e) { hh.focus(); } } window.scrollTo(0, 0); }
    document.getElementById('announce').textContent = (stage.querySelector('h1') || {}).textContent || '';
  }
  function liveRefresh() {
    var el = document.getElementById('live'); if (!el) return;
    if (S.at.id === 'P-3a') el.innerHTML = liveP3a(S.at.w);
    if (S.at.id === 'P-4') el.innerHTML = liveP4(S.at.w);
  }

  /* ---------- events ---------- */
  function onInput(ev) {
    var t = ev.target, path = t.getAttribute && t.getAttribute('data-path');
    if (!path || S.rehearsal) return;
    var v = t.type === 'checkbox' ? t.checked : t.value;
    setPath(path, v);
    if (/^wave\.2\.(pmin2|noneSold)/.test(path) && pack) {
      var w2 = S.wave[2];
      w2.copies = (w2.noneSold || w2.pmin2 !== '') ? E.copiesTriggered(pack, S.size, w2.pmin2, !!w2.noneSold) : false;
      if (path === 'wave.2.noneSold') { save(); render(); return; }
    }
    save(); liveRefresh();
  }
  function onClick(ev) {
    var t = ev.target.closest ? ev.target.closest('button, input[type=checkbox]') : ev.target;
    if (!t) return;
    var id = t.id;
    if (id === 'nx') return next();
    if (id === 'bk') return back();
    if (id === 'tbtn') return toggleTimer();
    if (id === 'plus') return addMin();
    if (id === 'theme') return toggleTheme();
    if (id === 'snd') return chime();
    if (id === 'chits') { overlay = 'P-8'; return render(); }
    if (id === 'closeov') { overlay = null; return render(); }
    if (id === 'tbl') { showTable = !showTable; return render(); }
    if (id === 'units') { S.units = S.units === 'pct' ? 'rs' : 'pct'; save(); return render(); }
    if (id === 'addchit') { S.chits.push(blankChit()); save(); return render(); }
    if (id === 'savew') { save(); return; }
    if (id === 'rehearse') { S.rehearsal = t.checked; save(); return render(); }
    if (id === 'newclass') {
      if (window.confirm('Clear every number typed for the saved class?')) { var sz = S.size; S = fresh(sz); S.resume = null; save(); render(); }
      return;
    }
    if (t.getAttribute('data-size')) {
      var n = +t.getAttribute('data-size');
      if (n !== S.size) { if (S.started && !window.confirm('Changing the class size clears the saved numbers. Continue?')) return; S = fresh(n); save(); }
      return render();
    }
    if (t.getAttribute('data-env')) { S.final.envelopes[t.getAttribute('data-env')] = t.getAttribute('data-val'); save(); return render(); }
    if (t.getAttribute('data-tick') !== null && t.type === 'checkbox') { S.ticks[t.getAttribute('data-tick')] = t.checked; save(); return; }
  }
  function onKey(ev) {
    var tag = (ev.target.tagName || '').toLowerCase();
    if (ev.key === 'Escape' && overlay) { overlay = null; render(); return; }
    if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
    if (ev.key === 'ArrowRight') { ev.preventDefault(); next(); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); back(); }
    else if (ev.key === ' ') { ev.preventDefault(); toggleTimer(); }
    else if (ev.key === '+' || ev.key === '=') addMin();
    else if (ev.key === 't' || ev.key === 'T') toggleTheme();
    else if ((ev.key === 'c' || ev.key === 'C') && S.at.id === 'P-3b') { overlay = 'P-8'; render(); }
    else if ((ev.key === 'e' || ev.key === 'E') && (S.at.id === 'P-4' || S.at.id === 'P-7')) { var f = stage.querySelector('input:not([disabled])'); if (f) f.focus(); ev.preventDefault(); }
  }
  function toggleTheme() { document.body.classList.toggle('inv'); try { localStorage.setItem('g2g.console.theme', document.body.classList.contains('inv') ? 'inv' : ''); } catch (e) { /* ignore */ } }
  function onChange(ev) {
    var t = ev.target;
    if (t.id === 'file' && t.files && t.files[0]) {
      var rd = new FileReader();
      rd.onload = function () { loadPackText(String(rd.result)); };
      rd.onerror = function () { packErr = 'The file could not be read.'; render(); };
      rd.readAsText(t.files[0]);
      return;
    }
    if (t.tagName === 'SELECT') onInput(ev);
  }

  function init() {
    stage = document.getElementById('stage'); barCtx = document.getElementById('barctx');
    try { if (localStorage.getItem('g2g.console.theme') === 'inv') document.body.classList.add('inv'); } catch (e) { /* ignore */ }
    if (!S.wave || !S.wave[1]) S = fresh(60);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    setInterval(tick, 250);
    resetTimer(); render();
  }
  window.__g2g = { state: function () { return S; }, loadPackText: loadPackText, go: function (id, w) { var q = seq(); for (var i = 0; i < q.length; i++) if (q[i].id === id && q[i].w === (w || 0)) return go(i); }, next: next, back: back, render: render, seq: seq };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
