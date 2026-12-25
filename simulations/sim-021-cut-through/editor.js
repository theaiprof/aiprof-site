/* SIM-021 Cut Through: the Editor's projector (screens P-0 to P-18, spec S05, S06 6.9 to 6.11, S10 10.2).
   The private Editor's pack is read from this laptop by file picker and held in memory only; it is never
   uploaded or stored. A recovery copy of the session (without the pack) is kept in localStorage under
   cutthrough.editor.v1. MIT licence. */
(function () {
  'use strict';
  var CT = window.CT, KEY = 'cutthrough.editor.v1';
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), ctl = $('ctl'), strip = $('strip'), overlay = $('overlay'), banner = $('banner');
  var PK = null, packErr = '', packName = '';

  // ---------------------------------------------------------------- screens and run of show (S06 6.10)
  // start and len in seconds from the start of class.
  var SCREENS = [
    { id: 'P0', title: 'Setup', start: 0, len: 0 },
    { id: 'P1', title: 'Title and lenses', start: 0, len: 180 },
    { id: 'P2', title: 'Encode', start: 180, len: 540, timer: 540 },
    { id: 'P3', title: 'On-air grid', start: 660, len: 60 },
    { id: 'P4', title: '6 am Radio', start: 720, len: 120, slot: 'RA' },
    { id: 'P5', title: '11 am Market Road', start: 840, len: 90, road: 1 },
    { id: 'P6', title: '4 pm Haat', start: 930, len: 90, haat: 1 },
    { id: 'P7', title: '8 pm Reels', start: 1020, len: 120, slot: 'RE' },
    { id: 'P8', title: 'Bulletin 1', start: 1140, len: 120, bulletin: 1 },
    { id: 'P9', title: 'Recall 1', start: 1260, len: 180, timer: 180 },
    { id: 'P10', title: 'Sort and judge', start: 1440, len: 240, timer: 240 },
    { id: 'P11', title: 'Touch 2: tools', start: 1680, len: 120, timer: 120 },
    { id: 'P12', title: 'Market Day', start: 1800, len: 360, timer: 360, warnAt: 120 },
    { id: 'P13', title: 'Evening broadcast 2: re-runs', start: 2160, len: 0 },
    { id: 'P13a', title: 'Radio 2', start: 2160, len: 45, slot: 'RA', touch: 2 },
    { id: 'P13b', title: 'Market Road 2', start: 2205, len: 45, road: 2 },
    { id: 'P13c', title: 'Haat 2', start: 2250, len: 45, haat: 2 },
    { id: 'P13d', title: 'Reels 2', start: 2295, len: 45, slot: 'RE', touch: 2 },
    { id: 'P13e', title: 'Bulletin 2', start: 2340, len: 60, bulletin: 2 },
    { id: 'P14', title: 'Recall 2', start: 2400, len: 120, timer: 120 },
    { id: 'P15', title: 'Tally 2 and the board', start: 2520, len: 180, timer: 180 },
    { id: 'P16', title: 'The model', start: 2700, len: 600 },
    { id: 'P17', title: 'Silent Brands', start: 3300, len: 180 },
    { id: 'P18', title: 'Exit', start: 3480, len: 120 }
  ];
  function scrIdx(id) { for (var i = 0; i < SCREENS.length; i++) if (SCREENS[i].id === id) return i; return 0; }
  function scr() { return SCREENS[scrIdx(S.scr)]; }

  // ---------------------------------------------------------------- state
  function fresh() {
    var C = 60, today = new Date();
    return { v: 1, C: C, N: CT.teamCount(C), counts: CT.lensCounts(C), seed: CT.seedFor(today, C), seedAuto: true, onAir: {}, reruns: {}, headlines: ['', '', ''], answerIdx: -1,
      clockStartedAt: null, scr: 'P0', beep: true, captions: true };
  }
  var S = (function () { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { /* none */ } return fresh(); })();
  // A fresh day gives a fresh automatic seed, unless a session is under way or the Editor typed one.
  if (S.seedAuto !== false && !S.clockStartedAt) S.seed = CT.seedFor(new Date(), S.C);
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function mmss(t) { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }

  // ---------------------------------------------------------------- pack (S12 12.2)
  function checkPack(p) {
    var bad = 'This is not a Cut Through Editor\u2019s pack.';
    if (!p || typeof p !== 'object' || p.pack !== 'cut-through-editor' || p.version !== 1) return bad;
    if (!Array.isArray(p.noise) || p.noise.length !== 10) return bad;
    var g = {}; p.noise.forEach(function (n) { g[n.group] = (g[n.group] || 0) + 1; });
    if (g.R !== 3 || g.S !== 3 || g.V !== 2 || g.Any !== 2) return bad;
    if (!p.rumours || [1, 2, 3, 4, 5].some(function (c) { return !p.rumours[c] || !p.rumours[c].item; })) return bad;
    if (!Array.isArray(p.fillers) || p.fillers.length !== 8) return bad;
    if (!Array.isArray(p.silentBrands) || p.silentBrands.length < 4) return bad;
    return '';
  }
  function noiseCard(id) { if (!PK) return null; for (var i = 0; i < PK.noise.length; i++) if (PK.noise[i].id === id) return PK.noise[i]; return null; }
  function filler(id) { for (var i = 0; i < PK.fillers.length; i++) if (PK.fillers[i].id === id) return PK.fillers[i]; return null; }
  var NEED_PACK = '<div class="needpack"><p>Load your Editor\u2019s pack to use this screen.</p><p class="small">Choose the pack file on P-0. It is read on this laptop only. You will come back here.</p><button type="button" id="kToP0">Load the pack (P-0)</button></div>';

  // ---------------------------------------------------------------- derived
  function draws() { return CT.sessionDraws(S.seed, S.N); }
  function teamsIn(grid, m) { return CT.onAirOrder(grid, m); }
  function gridCounts() {
    return { RA: teamsIn(S.onAir, 'RA').length, RE: teamsIn(S.onAir, 'RE').length, HO: teamsIn(S.onAir, 'HO').length,
      RA2: teamsIn(S.reruns, 'RA').length, RE2: teamsIn(S.reruns, 'RE').length, HO2: teamsIn(S.reruns, 'HO').length };
  }
  function plan() { return CT.noisePlan(draws(), gridCounts()); }
  function teamLabel(t) { var c = CT.brandAt(t - 1); return 'Team ' + t + ' \u00B7 ' + c + ' ' + CT.BRANDS[c].name; }

  // ---------------------------------------------------------------- timers, beeps, overlay
  var tick = null, run = null; // run: the live state of the current screen's timer or slot
  var actx = null;
  function beep() {
    flash();
    if (!S.beep) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.25, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.6);
      o.start(); o.stop(actx.currentTime + 0.6);
    } catch (e) { /* no audio */ }
  }
  function flash() { document.body.classList.add('flash'); setTimeout(function () { document.body.classList.remove('flash'); }, 700); }
  var ovT = null, curNoise = null;
  function showNoise(id, holdSec) {
    var n = noiseCard(id);
    if (!n) return;
    curNoise = id;
    overlay.innerHTML = '<p class="nk">Noise</p><h2>' + esc(n.title) + '</h2><p>' + esc(n.instruction) + '</p>';
    overlay.classList.remove('hidden'); banner.classList.add('hidden');
    clearTimeout(ovT);
    ovT = setTimeout(function () { overlay.classList.add('hidden'); banner.innerHTML = '<b>Noise:</b> ' + esc(n.title) + '. ' + esc(n.instruction); banner.classList.remove('hidden'); }, (holdSec || 6) * 1000);
    renderCtl();
  }
  function hideNoise() { clearTimeout(ovT); overlay.classList.add('hidden'); banner.classList.add('hidden'); curNoise = null; }
  function stopRun() { clearInterval(tick); tick = null; run = null; }

  // A countdown timer screen.
  function startTimer(total, warnAt) {
    stopRun();
    run = { kind: 'timer', total: total, endAt: Date.now() + total * 1000, left: total, warned: false, warnAt: warnAt || 0, running: true };
    tick = setInterval(timerTick, 200); timerTick();
  }
  function timerTick() {
    if (!run || run.kind !== 'timer') return;
    if (run.running) run.left = Math.max(0, (run.endAt - Date.now()) / 1000);
    var el = $('tm'); if (el) el.textContent = mmss(Math.ceil(run.left));
    var bar = $('tbar'); if (bar) bar.style.width = (100 * run.left / run.total) + '%';
    if (run.warnAt && !run.warned && run.left <= run.warnAt) { run.warned = true; beep(); var w = $('twarn'); if (w) w.textContent = 'Two minutes left.'; }
    if (run.left <= 0 && run.running) { run.running = false; clearInterval(tick); tick = null; beep(); var d = $('tdone'); if (d) d.textContent = 'Time.'; renderCtl(); }
    paintStrip();
  }
  function pauseTimer() {
    if (!run || run.kind !== 'timer') return;
    if (run.running) { run.running = false; run.left = Math.max(0, (run.endAt - Date.now()) / 1000); clearInterval(tick); tick = null; }
    else if (run.left > 0) { run.running = true; run.endAt = Date.now() + run.left * 1000; tick = setInterval(timerTick, 200); }
    renderCtl();
  }

  // Radio and reel slots: a 3 s gap before each 10 s spot (S06 6.10).
  function startSlot(teams, trig) {
    stopRun(); hideNoise();
    run = { kind: 'slot', teams: teams, i: 0, phase: 'gap', endAt: Date.now() + 3000, trig: trig, done: false };
    onPhase();
    tick = setInterval(slotTick, 150);
  }
  function onPhase() {
    var t = run.trig;
    if (t && t.at === 'gap' && run.phase === 'gap' && run.i === t.index) showNoise(t.card, 6);
    if (t && t.at === 'spot' && run.phase === 'spot' && run.i === t.index) showNoise(t.card, 6);
    paintSlot();
  }
  function slotTick() {
    if (!run || run.kind !== 'slot' || run.done) return;
    var left = (run.endAt - Date.now()) / 1000;
    if (left <= 0) {
      if (run.phase === 'gap') { run.phase = 'spot'; run.endAt = Date.now() + 10000; onPhase(); return; }
      offAir();
      return;
    }
    var el = $('tm'); if (el) el.textContent = Math.ceil(left);
    paintStrip();
  }
  function offAir() {
    if (!run || run.kind !== 'slot' || run.done) return;
    if (run.phase === 'spot') beep();
    run.i++;
    if (run.i >= run.teams.length) { run.done = true; clearInterval(tick); tick = null; paintSlot(); renderCtl(); return; }
    run.phase = 'gap'; run.endAt = Date.now() + 3000; onPhase();
  }
  function paintSlot() {
    var list = $('runlist'); if (!list || !run) return;
    Array.prototype.forEach.call(list.children, function (li, i) {
      li.className = i < run.i ? 'past' : i === run.i && !run.done ? 'now' : '';
      var st = li.querySelector('.st');
      if (st) st.textContent = i < run.i ? 'Off air' : i === run.i && !run.done ? (run.phase === 'gap' ? 'Next' : 'ON AIR') : '';
    });
    var ph = $('phase'); if (ph) ph.textContent = run.done ? 'Off air. Slot over.' : run.phase === 'gap' ? 'Get ready: ' + teamLabel(run.teams[run.i]) : 'On air: ' + teamLabel(run.teams[run.i]);
    var el = $('tm'); if (el) el.textContent = run.done ? '0' : Math.max(0, Math.ceil((run.endAt - Date.now()) / 1000));
    renderCtl();
  }

  // Market Road: line-up, then one look (S05 5.4, S06 6.9).
  function startLook(len, trig) {
    stopRun();
    run = { kind: 'look', len: len, endAt: Date.now() + len * 1000, trig: trig, fired: false, done: false };
    tick = setInterval(lookTick, 150); lookTick();
    renderCtl();
  }
  function lookTick() {
    if (!run || run.kind !== 'look' || run.done) return;
    var left = (run.endAt - Date.now()) / 1000, elapsed = run.len - left;
    if (run.trig && !run.fired && elapsed >= run.trig.at) { run.fired = true; showNoise(run.trig.card, run.trig.len); }
    var el = $('tm'); if (el) el.textContent = Math.max(0, Math.ceil(left));
    if (left <= 0) { run.done = true; clearInterval(tick); tick = null; beep(); var p = $('phase'); if (p) p.textContent = 'Lights off. Holders: turn your sheets face in and go back.'; renderCtl(); }
    paintStrip();
  }
  // Haat: one walk or two waves.
  function startHaat(waves, secEach) {
    stopRun();
    run = { kind: 'haat', waves: waves, w: 0, sec: secEach, endAt: Date.now() + secEach * 1000, done: false };
    tick = setInterval(haatTick, 150); haatTick(); renderCtl();
  }
  function haatTick() {
    if (!run || run.kind !== 'haat' || run.done) return;
    var left = (run.endAt - Date.now()) / 1000;
    var el = $('tm'); if (el) el.textContent = Math.max(0, Math.ceil(left));
    var p = $('phase');
    if (p) p.textContent = run.waves ? 'Wave ' + (run.w + 1) + ': F and M lenses from tables ' + run.waves[run.w][0] + ' to ' + run.waves[run.w][1] : 'F and M lenses: walk the haat wall.';
    if (left <= 0) {
      beep();
      if (run.waves && run.w === 0) { run.w = 1; run.endAt = Date.now() + run.sec * 1000; return; }
      run.done = true; clearInterval(tick); tick = null; if (p) p.textContent = 'Back to your seats.'; renderCtl();
    }
    paintStrip();
  }

  // ---------------------------------------------------------------- clock strip
  function paintStrip() {
    var sc = scr();
    if (!S.clockStartedAt || sc.id === 'P0') { strip.innerHTML = '<span>Cut Through \u00B7 ' + esc(sc.id.replace('P', 'P-')) + ' ' + esc(sc.title) + '</span><span>Clock starts at P-1</span>'; strip.className = ''; return; }
    var el = (Date.now() - S.clockStartedAt) / 1000;
    var entered = S.enteredAt || el;
    var behind = Math.max(entered - sc.start, el - (sc.start + sc.len));
    var late = behind > 120;
    strip.className = late ? 'late' : '';
    strip.innerHTML = '<span>' + esc(sc.id.replace('P', 'P-')) + ' ' + esc(sc.title) + '</span><span>Session ' + mmss(el) + ' \u00B7 planned ' + mmss(sc.start) + (late ? ' \u00B7 Behind by ' + mmss(behind) + ': see the cut list' : '') + '</span>';
  }

  // ---------------------------------------------------------------- lens icons
  var LENS_WORD = { T: 'T Town student', S: 'S Town shopkeeper', F: 'F Village farmer', M: 'V Village young mother' };
  function lensRow(on, offWord, onWord) {
    return '<div class="lensrow">' + CT.LENSES.map(function (l) {
      var yes = on.indexOf(l) >= 0;
      return '<div class="lens ' + (yes ? 'on' : 'off') + '"><span class="lc">' + l + '</span><span class="lw">' + (yes ? onWord : offWord) + '</span></div>';
    }).join('') + '</div>';
  }

  // ---------------------------------------------------------------- screen bodies
  var R = {};
  R.P0 = function () {
    var N = S.N, dr = draws(), pl = plan();
    var prep = '';
    if (PK) {
      var gridEmpty = !Object.keys(S.onAir).length;
      var cardTxt = function (slot) { var n = noiseCard(slot.card); if (!n) return '(none)'; var s = slot.card + ' ' + n.title; if (slot.skipped) return s + (gridEmpty ? ' (trigger set once you tap the on-air grid on P-3)' : ' (skipped: ' + slot.why + ')');
        if (slot.where === 'radio') return s + ', during radio spot ' + slot.spot; if (slot.where === 'road') return s + (slot.at === 'lineup' ? ', during the line-up' : ', at second ' + slot.at + ' of the look for ' + slot.len + ' s');
        if (slot.where === 'reels') return s + ', before reel ' + slot.reel; if (slot.where === 'reels2') return s + ', before the first re-run reel'; if (slot.where === 'road2') return s + ', at the start of Market Road 2'; return s + ' at the haat'; };
      var r = PK.rumours[dr.rumour];
      prep = '<div class="prep"><h3>Today\u2019s session for seed ' + S.seed + ' (do not project)</h3><ul>' +
        '<li>Slot 1 radio: ' + esc(cardTxt(pl.slot1)) + '</li><li>Slot 2 Market Road: ' + esc(cardTxt(pl.slot2)) + '</li><li>Slot 3 reels: ' + esc(cardTxt(pl.slot3)) + '</li><li>Slot 4 reels 2: ' + esc(cardTxt(pl.slot4)) + '</li>' +
        '<li>Rumour category: ' + dr.rumour + ' ' + esc(CT.CATS[dr.rumour].name) + '. ' + esc(r.item) + '</li>' +
        '<li>Bulletin 1 fillers: ' + dr.bulletin1.join(', ') + '. Bulletin 2 fillers: ' + dr.bulletin2.join(', ') + '.</li></ul>' +
        '<p class="small">Triggers follow the on-air grid (P-3); this list updates as you tap it. Spots and reels counted in team-number order.</p></div>';
    }
    return '<div class="p0"><h1>Cut Through: Editor\u2019s screen</h1>' +
      '<p class="small">Set up before students arrive. Nothing here is sent anywhere.</p>' +
      '<div class="grid2"><div><label for="cC">Class size</label><input id="cC" type="number" min="10" max="150" value="' + S.C + '">' +
      '<label for="cN">Teams</label><input id="cN" type="number" min="1" max="15" value="' + N + '">' +
      '<div class="small">Rule: class / 6, at least 6, at most 15.</div>' +
      '<label>Lens counts (match the strips you dealt)</label><div class="lc4">' + CT.LENSES.map(function (l) { return '<span><b>' + l + '</b> <input id="c' + l + '" type="number" min="0" value="' + S.counts[l] + '"></span>'; }).join('') + '</div>' +
      '<label for="cSeed">Seed (date x 100 + class size; change it to replay a class)</label><input id="cSeed" type="text" inputmode="numeric" value="' + S.seed + '"></div>' +
      '<div><label for="pk">Editor\u2019s pack (private file)</label><input type="file" id="pk" accept=".json,application/json">' +
      (PK ? '<p class="ok">Pack loaded: ' + esc(packName) + '.</p>' : packErr ? '<p class="bad">' + esc(packErr) + '</p>' : '<p class="small">Without the pack the clock, timers, lens slots, Market Road and board prompts work; noise, bulletin and Silent Brand screens wait for it. The pack is held in memory: load it again after any refresh.</p>') +
      '<div class="row"><button type="button" id="apply">Apply settings</button><button type="button" id="newS">New session</button></div>' +
      (S.clockStartedAt && S.lastScr && S.lastScr !== 'P0' ? '<p class="small">A session is in progress.</p><button type="button" class="pri" id="kResume">Resume at ' + esc(S.lastScr.replace('P', 'P-')) + '</button>' : '') + '</div></div>' + prep + '</div>';
  };
  R.P1 = function () {
    var lc = S.counts;
    return '<h1 class="ttl">Cut Through: Launch Week in Bhoomipur</h1>' +
      '<p class="sub">Today: class ' + S.C + ', ' + S.N + ' brand houses. Lenses: <b>T ' + lc.T + '</b> \u00B7 <b>S ' + lc.S + '</b> \u00B7 <b>F ' + lc.F + '</b> \u00B7 <b>M ' + lc.M + '</b></p>' +
      '<table class="lt"><tr><th>Lens</th><th>Radio 6 am</th><th>Market Road 11 am</th><th>Haat 4 pm</th><th>Reels 8 pm</th><th>Reads</th></tr>' +
      '<tr><td><b>T</b> Town student</td><td>No: fingers in ears</td><td>Yes</td><td>No: stay seated</td><td>Yes</td><td>English and Hindi</td></tr>' +
      '<tr><td><b>S</b> Town shopkeeper</td><td>Yes</td><td>Yes</td><td>No: stay seated</td><td>No: eyes closed</td><td>Hindi, short English</td></tr>' +
      '<tr><td><b>F</b> Village farmer</td><td>Yes</td><td>Pictures, numbers, Hindi</td><td>Yes: walk</td><td>No: eyes closed</td><td>Hindi, no English</td></tr>' +
      '<tr><td><b>M</b> Village young mother</td><td>No: fingers in ears</td><td>Pictures, numbers, Hindi</td><td>Yes: walk</td><td>Yes</td><td>Hindi, no English</td></tr></table>' +
      '<p class="sub">Team phones: scan the code on your brief and copy these numbers. Everyone else: phones face down.</p>';
  };
  function timerBlock(total) {
    var t = run && run.kind === 'timer' ? run : null;
    return '<div class="timer"><span id="tm">' + mmss(t ? Math.ceil(t.left) : total) + '</span><div class="tbar"><i id="tbar" style="width:' + (t ? 100 * t.left / t.total : 100) + '%"></i></div><p id="twarn" class="small"></p><p id="tdone" class="small"></p></div>';
  }
  R.P2 = function () {
    return '<div class="two"><div><h1>Encode</h1><p class="sub"><b>Intent card first.</b> Raise a hand: the Editor initials it. No changes after that. Face down until Feedback.</p>' + timerBlock(540) + '</div>' +
      '<div class="media4"><div><h3>Hoarding \u00B7 11 am Market Road</h3><p>Brand + 7 words. One picture. Brand letters 6 cm tall, read from 10 m. One 20-second look. All lenses.</p></div>' +
      '<div><h3>Radio \u00B7 6 am</h3><p>25 words, 10 seconds, read aloud. No visuals. Lenses S and F.</p></div>' +
      '<div><h3>Wall painting \u00B7 4 pm Haat</h3><p>Brand + 4 words. Big picture readable from 2 m. 40 seconds. Lenses F and M.</p></div>' +
      '<div><h3>Reel \u00B7 8 pm</h3><p>10 seconds acted at the front, 12 spoken words. Lenses T and M.</p></div></div></div>';
  };
  var MED_CYCLE = [null, 'HO', 'RA', 'WA', 'RE'];
  function gridHTML(grid, title, note) {
    var tiles = '';
    for (var t = 1; t <= S.N; t++) {
      var m = grid[t] || null;
      tiles += '<button type="button" class="gt' + (m ? ' set' : '') + '" data-grid="' + t + '"><b>Team ' + t + '</b><span>' + esc(CT.brandAt(t - 1)) + ' ' + esc(CT.BRANDS[CT.brandAt(t - 1)].name) + '</span><em>' + (m ? CT.MEDIA[m].name : 'tap to set') + '</em></button>';
    }
    var orders = ['RA', 'HO', 'WA', 'RE'].map(function (k) { var l = teamsIn(grid, k); return '<p><b>' + CT.MEDIA[k].name + ':</b> ' + (l.length ? l.map(function (x) { return 'Team ' + x; }).join(', ') : 'no one bought this slot') + '</p>'; }).join('');
    return '<h1>' + title + '</h1><p class="small">' + note + '</p><div class="grid">' + tiles + '</div><div class="orders">' + orders + '</div>';
  }
  R.P3 = function () { return gridHTML(S.onAir, 'On air today', 'Hands up, radio teams. Tap each team once per medium: none, Hoarding, Radio, Wall, Reel.'); };
  R.P13 = function () { return gridHTML(S.reruns, 'Evening broadcast 2: re-runs', 'Only Touch 2 "Ad again" re-runs play. Tap each team\u2019s re-run medium; leave the rest blank.'); };

  function slotScreen(m, touch) {
    var grid = touch === 2 ? S.reruns : S.onAir, teams = teamsIn(grid, m);
    var head = m === 'RA' ? '<h1 class="slot">' + (touch === 2 ? 'Radio 2' : '6 am. Radio.') + '</h1>' + lensRow(['S', 'F'], 'fingers in ears', 'listen')
      : '<h1 class="slot">' + (touch === 2 ? 'Reels 2' : '8 pm. Reels.') + '</h1>' + lensRow(['T', 'M'], 'eyes closed', 'watch');
    if (!teams.length) return head + '<p class="sub">No one bought this slot.</p>';
    return head + '<div class="two"><ol id="runlist" class="runlist">' + teams.map(function (t) { return '<li><span>' + esc(teamLabel(t)) + '</span><span class="st"></span></li>'; }).join('') + '</ol>' +
      '<div class="timer small-t"><span id="tm">10</span><p id="phase" class="sub">Tap Start spots. 10 seconds each, 3-second gap.</p></div></div>';
  }
  R.P4 = function () { return slotScreen('RA', 1); };
  R.P7 = function () { return slotScreen('RE', 1); };
  R.P13a = function () { return slotScreen('RA', 2); };
  R.P13d = function () { return slotScreen('RE', 2); };

  function roadScreen(touch) {
    var grid = touch === 2 ? S.reruns : S.onAir, h = teamsIn(grid, 'HO'), road = CT.roadOrder(S.N, h, touch);
    var head = '<h1 class="slot">' + (touch === 2 ? 'Market Road 2' : '11 am. Market Road.') + '</h1>' + lensRow(['T', 'S', 'F', 'M'], '', 'look');
    if (!road.length) return head + '<p class="sub">No one bought this slot.</p>';
    var pl = plan(), slot = touch === 1 ? pl.slot2 : null, extra = '';
    if (touch === 1 && slot && !slot.skipped && slot.card === 'N5' && PK) {
      extra = ['Rangoti Sarees', 'Chamakdhan Jewellers', 'Shubhlagan Tent House'].map(function (nm, i) { return '<div class="rt cl"><b>' + (road.length + i + 1) + '</b> ' + nm + '<span>held by a student from a front table</span></div>'; }).join('');
    }
    return head + '<p class="sub">Line up in this order, left to right as the class sees it. Sheets face in until "Lights on". The road does not come to you.</p>' +
      '<div class="road">' + road.map(function (x) {
        return x.kind === 'hoarding' ? '<div class="rt ho"><b>' + x.place + '</b> Team ' + x.team + ' hoarding<span>' + esc(CT.BRANDS[CT.brandAt(x.team - 1)].name) + '</span></div>'
          : '<div class="rt cl"><b>' + x.place + '</b> ' + esc(x.card.name) + '<span>held by Team ' + x.holder + '</span></div>';
      }).join('') + extra + '</div><div class="timer small-t"><span id="tm">' + (touch === 2 ? 15 : 20) + '</span><p id="phase" class="sub">Editor: check the line, then Lights on.</p></div>';
  }
  R.P5 = function () { return roadScreen(1); };
  R.P13b = function () { return roadScreen(2); };
  function haatScreen(touch) {
    var w = CT.haatWaves(S.counts, S.N), sec = touch === 2 ? 30 : 40;
    return '<h1 class="slot">' + (touch === 2 ? 'Haat 2' : '4 pm. Haat.') + '</h1>' + lensRow(['F', 'M'], 'stay seated', 'walk') +
      '<p class="sub">' + (w ? 'Two waves of ' + sec / 2 + ' seconds: tables ' + w[0][0] + ' to ' + w[0][1] + ' first, then ' + w[1][0] + ' to ' + w[1][1] + '.' : sec + ' seconds at the haat wall.') + ' T and S: look at your own table.</p>' +
      '<div class="timer"><span id="tm">' + (w ? sec / 2 : sec) + '</span><p id="phase" class="sub"></p></div>';
  }
  R.P6 = function () { return haatScreen(1); };
  R.P13c = function () { return haatScreen(2); };

  // Bulletins.
  var bulletinShown = 0;
  function bulletinItems(n) {
    var dr = draws(), r = PK.rumours[dr.rumour], items = [{ h: 'Bhoomipur Samachar', read: PK.opening || 'This is Bhoomipur Samachar. The news at eight.' }];
    if (n === 1) {
      var f = dr.bulletin1.map(function (id) { var x = filler(id); return { h: x.headline, read: x.read }; });
      f.splice(2, 0, { h: r.headline || 'Rumour', read: r.item });
      return items.concat(f);
    }
    var hs = S.headlines.map(function (h, i) { return { h: h.trim(), i: i }; }).filter(function (x) { return x.h; });
    var first = hs.filter(function (x) { return x.i === S.answerIdx; }), rest = hs.filter(function (x) { return x.i !== S.answerIdx; });
    var f2 = dr.bulletin2.map(function (id) { var x = filler(id); return { h: x.headline, read: x.read }; });
    var out = items.concat(first.map(function (x) { return { h: x.h, read: x.h }; }));
    out.push(f2[0]);
    rest.forEach(function (x) { out.push({ h: x.h, read: x.h }); });
    out.push(f2[1]);
    out.push({ h: r.followHeadline || 'Follow-up', read: r.followUp });
    return out;
  }
  function bulletinScreen(n) {
    if (!PK) return '<h1>' + (n === 1 ? 'Bulletin 1' : 'Bulletin 2') + '</h1>' + NEED_PACK;
    var items = bulletinItems(n);
    return '<h1 class="news">Bhoomipur Samachar <small>' + (n === 1 ? 'Evening Bulletin' : 'Late Bulletin') + '</small></h1><ol class="newsl">' + items.map(function (it, i) {
      if (i >= bulletinShown) return '';
      return '<li><b>' + esc(it.h) + '</b>' + (S.captions ? '<span>' + esc(it.read) + '</span>' : '') + '</li>';
    }).join('') + '</ol>' + (bulletinShown < items.length ? '<p class="small">Editor: tap Next item as you read each one.</p>' : '<p class="small">End of bulletin.</p>');
  }
  R.P8 = function () { return bulletinScreen(1); };
  R.P13e = function () { return bulletinScreen(2); };

  var RECALL = ['One sticky = one ad you remember. Up to 3. Fewer is fine. Zero is fine.', 'Top-left corner: your lens letter (T, S, F, M).', 'Line 1: the brand or sender. Not sure? Write "?".', 'Line 2: what it said, in your own words.', 'Line 3: what it asked you to do. If nothing, "?".',
    'Only ads your lens received.', 'Village lenses (F, M): only what pictures, numbers and Hindi told you.', 'Never write about your own brand.', 'Stick it on its category sheet. Not sure? "No idea whose it was".'];
  R.P9 = function () { return '<div class="two"><div><h1>Recall 1</h1><p class="sub">Yellow stickies. Alone. Silence.</p>' + timerBlock(180) + '</div><ol class="rules">' + RECALL.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ol></div>'; };
  R.P10 = function () {
    return '<div class="two"><div><h1>Feedback: sort and judge</h1><p class="sub">Turn your Intent cards face up. Category teams sort together.</p>' + timerBlock(240) + '</div><ul class="rules">' +
      '<li><b>Named (n):</b> names your brand and describes your ad.</li><li><b>Given to a rival (x):</b> your ad, another brand\u2019s name.</li><li><b>Unclaimed but yours (o):</b> "?" stickies the category agrees are yours.</li>' +
      '<li><b>Message right (m):</b> of n, your key idea in any words.</li><li><b>Action right (a):</b> of n, states your action.</li><li><b>Village (nv, mv):</b> of n, lens F or M; of those, message right.</li>' +
      '<li>Disputes: would a stranger reading the sticky and your Intent card say it is the same idea?</li></ul></div>';
  };
  var TOOLS_LINES = [['Ad again', 'fix your ad; it plays in Evening broadcast 2'], ['Personal selling', '2 tables, 45 seconds each, answer an objection'], ['Sales promotion', 'up to 6 coupons, one offer'],
    ['Public relations', 'a 30-word press note to the Editor by 33:00'], ['Direct marketing', 'up to 4 addressed chits with a reply box'], ['Social share', 'up to 2 posts that classmates may pass on']];
  R.P11 = function () { return '<div class="two"><div><h1>Touch 2: the promotion mix</h1><p class="sub">Two tools (team of 4: one). Look at where your ladder broke. One Voice: every piece carries your key line and picture cue.</p>' + timerBlock(120) + '</div><ul class="rules">' + TOOLS_LINES.map(function (t) { return '<li><b>' + t[0] + ':</b> ' + t[1] + '</li>'; }).join('') + '</ul></div>'; };
  R.P12 = function () { return '<div class="two"><div><h1>Market Day</h1><p class="sub">All tools at once. Everyone else is audience: answer honestly, keep coupons, tick or ignore chits, share or keep posts.</p>' + timerBlock(360) + '</div><ul class="rules">' + TOOLS_LINES.map(function (t) { return '<li><b>' + t[0] + ':</b> ' + t[1] + '</li>'; }).join('') + '</ul></div>'; };
  R.P14 = function () { return '<div class="two"><div><h1>Recall 2</h1><p class="sub">Blue stickies. Same rules, plus line 4: Will I do it? Y / maybe / N. Holding a coupon, chit or post for that brand? Stick it under the sticky.</p>' + timerBlock(120) + '</div><ol class="rules">' + RECALL.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '<li>Line 4: Will I do it? Y / maybe / N.</li></ol></div>'; };
  R.P15 = function () { return '<div class="two"><div><h1>Tally 2 and the board</h1><p class="sub">Sort the blue stickies as before. Phones: Tally 2. Copy Ladder 2 on the second strip and tape it under each of your tool columns.</p>' + timerBlock(180) + '</div><ul class="rules"><li>Will do (Y) among n</li><li>Coupons attached, and message right among them</li><li>Direct replies returned, shares on posts</li><li>PR printed: Y or N</li><li>One Voice: Y or N</li></ul></div>'; };
  var MODEL = [
    ['Sender', 'Your brand house. For the helmet: the police, the NSS unit or a helmet maker.'],
    ['Encoding', 'Turning the Intent card into 7 words and a picture.'],
    ['Message', 'The ad sheet, the 25 spoken words.'],
    ['Media', '6 am radio, Market Road, the haat, the reels; later coupons, a salesperson, a newspaper.'],
    ['Decoding', 'What your classmates wrote on their stickies.'],
    ['Receiver', 'The lens: who you were when you were listening.'],
    ['Feedback', 'The sticky wall: slow and costly for advertising. In personal selling, the objection you heard in 45 seconds.'],
    ['Noise', 'Name every noise you met: physical, psychological, semantic, clutter, competitive.']
  ];
  var modelShown = {};
  R.P16 = function () {
    return '<h1>Every box happened in this room</h1><div class="model">' + MODEL.map(function (m, i) {
      return '<button type="button" class="mb' + (i === 7 ? ' noise' : '') + '" data-model="' + i + '" aria-expanded="' + !!modelShown[i] + '"><b>' + m[0] + '</b>' + (modelShown[i] ? '<span>' + esc(m[1]) + '</span>' : '') + '</button>' + (i < 6 ? '<span class="arr" aria-hidden="true">\u2192</span>' : '');
    }).join('') + '</div><p class="small">Tap a box to show its prompt. Tap again to hide.</p>';
  };
  var silentShown = {};
  R.P17 = function () {
    if (!PK) return '<h1>Silent Brands</h1>' + NEED_PACK;
    var cats = CT.categoriesInPlay(S.N), rows = PK.silentBrands.filter(function (s) { return cats.indexOf(s.category) >= 0; });
    var all = rows.length + (cats.indexOf(3) >= 0 ? 1 : 0), n = Object.keys(silentShown).length;
    return '<h1>' + esc(PK.silentTitle || 'Hands up if you have heard of these.') + '</h1><div class="silent">' + rows.map(function (s, i) {
      return '<button type="button" class="sb" data-silent="' + i + '"><b>' + esc(s.name) + '</b> <span lang="hi">' + esc(s.nameHi) + '</span><small>' + esc(CT.CATS[s.category].name) + '</small>' +
        (silentShown[i] ? '<span class="facts">' + s.facts.map(esc).join(' \u00B7 ') + '</span><em>' + esc(s.line) + '</em>' : '') + '</button>';
    }).join('') + (cats.indexOf(3) >= 0 ? '<button type="button" class="sb" data-silent="h"><b>Helmet</b><small>no brand</small>' + (silentShown.h ? '<span class="facts">' + esc(PK.helmetLine.facts) + '</span><em>' + esc(PK.helmetLine.line) + '</em>' : '') + '</button>' : '') +
      '</div>' + (n >= all ? '<p class="close">' + esc(PK.silentClose || 'A product nobody has decoded cannot be chosen.') + '</p>' : '<p class="small">Tap each one to reveal it.</p>');
  };
  R.P18 = function () { return '<h1 class="ttl">One green sticky</h1><p class="sub big2">Something I believed about promotion at the start that I do not believe now.</p><p class="sub">Stick it on the door on your way out. Practise alone tonight: Thumb Stop on aiprof.org.in.</p>'; };

  // ---------------------------------------------------------------- controls (the Editor's strip, small type)
  function renderCtl() {
    var sc = scr(), b = [];
    b.push('<button type="button" id="kBack"' + (sc.id === 'P0' ? ' disabled' : '') + '>Back (B)</button>');
    if (sc.timer) {
      if (!run || run.kind !== 'timer') b.push('<button type="button" class="pri" id="kStart">Start timer (Space)</button>');
      else b.push('<button type="button" id="kPause">' + (run.running ? 'Pause' : run.left > 0 ? 'Resume' : 'Done') + '</button><button type="button" id="kReset">Reset</button>');
    }
    if (sc.slot) {
      var teams = teamsIn(sc.touch === 2 ? S.reruns : S.onAir, sc.slot);
      if (teams.length) {
        if (!run || run.kind !== 'slot') b.push('<button type="button" class="pri" id="kSpots">Start spots (Space)</button>');
        else if (!run.done) b.push('<button type="button" class="pri" id="kOff">Off air: cut this spot</button>');
      }
    }
    if (sc.road) {
      var hh = teamsIn(sc.road === 2 ? S.reruns : S.onAir, 'HO');
      if (hh.length && (!run || run.kind !== 'look')) b.push('<button type="button" class="pri" id="kLights">Lights on (Space)</button>');
    }
    if (sc.haat && (!run || run.kind !== 'haat')) b.push('<button type="button" class="pri" id="kHaat">Start walk (Space)</button>');
    if (sc.bulletin && PK) b.push('<button type="button" class="pri" id="kItem">Next item (Space)</button>');
    if (sc.id === 'P12' || sc.id === 'P13e') b.push('<span class="hl">Headlines: ' + [0, 1, 2].map(function (i) { return '<input type="text" maxlength="90" data-hl="' + i + '" value="' + esc(S.headlines[i]) + '" placeholder="Headline ' + (i + 1) + '" aria-label="Printed headline ' + (i + 1) + '"><label class="ans"><input type="radio" name="ans" data-ans="' + i + '"' + (S.answerIdx === i ? ' checked' : '') + '> answers rumour</label>'; }).join('') + '<label class="ans"><input type="radio" name="ans" data-ans="-1"' + (S.answerIdx === -1 ? ' checked' : '') + '> none</label></span>');
    b.push('<button type="button" id="kNoise">Noise now (N)</button>');
    if (curNoise || !overlay.classList.contains('hidden') || !banner.classList.contains('hidden')) b.push('<button type="button" id="kHide">Hide noise (H)</button>');
    b.push('<button type="button" id="kCap" aria-pressed="' + S.captions + '">Captions (T)</button>');
    b.push('<button type="button" id="kBeep" aria-pressed="' + S.beep + '">Beep</button>');
    b.push('<button type="button" id="kFull">Full screen (F)</button>');
    var hasPri = b.some(function (x) { return x.indexOf('class="pri"') >= 0; });
    b.push('<button type="button" class="pri" id="kNext"' + (sc.id === 'P18' ? ' disabled' : '') + '>Next' + (hasPri ? '' : ' (Space)') + '</button>');
    ctl.innerHTML = b.join('');
  }

  function render() {
    var sc = scr();
    document.body.setAttribute('data-scr', sc.id);
    stage.innerHTML = (R[sc.id] || R.P1)();
    renderCtl(); paintStrip();
    if (run && run.kind === 'slot') paintSlot();
  }
  function goTo(id) {
    stopRun(); hideNoise(); bulletinShown = 0; modelShown = {}; silentShown = {};
    var from = S.scr;
    if (id === 'P0' && from !== 'P0') S.lastScr = from;
    S.scr = id;
    if (from === 'P0' && id !== 'P0' && !S.clockStartedAt) S.clockStartedAt = Date.now();
    S.enteredAt = S.clockStartedAt ? (Date.now() - S.clockStartedAt) / 1000 : 0;
    save(); render(); onOpen();
  }
  function next() { var i = scrIdx(S.scr); if (i < SCREENS.length - 1) goTo(SCREENS[i + 1].id); }
  function back() { var i = scrIdx(S.scr); if (i > 0) goTo(SCREENS[i - 1].id); }

  // The noise trigger for the current slot, from today's plan.
  function trigFor(sc) {
    if (!PK) return null;
    var pl = plan();
    if (sc.id === 'P4' && !pl.slot1.skipped) return { at: 'spot', index: pl.slot1.spot - 1, card: pl.slot1.card };
    if (sc.id === 'P7' && !pl.slot3.skipped && pl.slot3.where === 'reels') return { at: 'gap', index: pl.slot3.reel - 1, card: pl.slot3.card };
    if (sc.id === 'P13d' && !pl.slot4.skipped && pl.slot4.where === 'reels2') return { at: 'gap', index: 0, card: pl.slot4.card };
    return null;
  }
  function primary() {
    var sc = scr();
    if (sc.timer && (!run || run.kind !== 'timer')) { startTimer(sc.timer, sc.warnAt); renderCtl(); return; }
    if (sc.slot && (!run || run.kind !== 'slot') && teamsIn(sc.touch === 2 ? S.reruns : S.onAir, sc.slot).length) { startSlot(teamsIn(sc.touch === 2 ? S.reruns : S.onAir, sc.slot), trigFor(sc)); return; }
    if (sc.road && (!run || run.kind !== 'look') && teamsIn(sc.road === 2 ? S.reruns : S.onAir, 'HO').length) { lightsOn(sc); return; }
    if (sc.haat && (!run || run.kind !== 'haat')) { haatGo(sc); return; }
    if (sc.bulletin && PK && bulletinShown < bulletinItems(sc.bulletin).length) { bulletinShown++; stage.innerHTML = R[sc.id](); return; }
    next();
  }
  function lightsOn(sc) {
    var pl = plan(), trig = null;
    if (sc.road === 1 && PK && !pl.slot2.skipped && pl.slot2.card !== 'N5') trig = { at: pl.slot2.at, len: pl.slot2.len, card: pl.slot2.card };
    hideNoise();
    var p = $('phase'); if (p) p.textContent = 'Lights on. Everyone look. Holders keep still.';
    startLook(sc.road === 2 ? 15 : 20, trig);
  }
  function haatGo(sc) {
    var w = CT.haatWaves(S.counts, S.N), sec = sc.haat === 2 ? 30 : 40;
    startHaat(w, w ? sec / 2 : sec);
  }
  // Noise that belongs to a screen as it opens: N5 at the line-up, slot 4 at Market Road 2, slot 3 at the haat.
  function onOpen() {
    if (!PK) return;
    var sc = scr(), pl = plan();
    if (sc.id === 'P5' && !pl.slot2.skipped && pl.slot2.card === 'N5') showNoise('N5', 6);
    if (sc.id === 'P13b' && !pl.slot4.skipped && pl.slot4.where === 'road2') showNoise(pl.slot4.card, 6);
    if (sc.id === 'P6' && !pl.slot3.skipped && pl.slot3.where === 'haat') showNoise(pl.slot3.card, 6);
  }
  function noiseNow() {
    var sc = scr(), pl = plan(), card = null;
    if (sc.id === 'P4') card = pl.slot1.card; else if (sc.id === 'P5') card = pl.slot2.card; else if (sc.id === 'P7' || sc.id === 'P6') card = pl.slot3.card;
    else if (sc.id === 'P13d' || sc.id === 'P13b' || sc.id === 'P13a' || sc.id === 'P13c') card = pl.slot4.card;
    if (!PK) { banner.innerHTML = 'Load your Editor\u2019s pack to show noise cards.'; banner.classList.remove('hidden'); renderCtl(); return; }
    if (card) showNoise(card, 6);
  }

  function applyP0() {
    var C = parseInt($('cC').value, 10), N = parseInt($('cN').value, 10);
    if (!(C >= 10 && C <= 150)) C = S.C;
    var seedTxt = $('cSeed').value.replace(/\D/g, ''), seedTyped = seedTxt && +seedTxt !== S.seed;
    if (C !== S.C) {
      // A new class size resets the suggested counts and teams, and the seed if it was the automatic one.
      if (N === S.N && S.N === CT.teamCount(S.C)) N = CT.teamCount(C);
      S.counts = CT.lensCounts(C);
      if (S.seedAuto !== false && !seedTyped) S.seed = CT.seedFor(new Date(), C);
    } else CT.LENSES.forEach(function (l) { var v = parseInt($('c' + l).value, 10); if (v >= 0) S.counts[l] = v; });
    if (seedTyped) { S.seed = +seedTxt; S.seedAuto = false; }
    S.N = N >= 1 && N <= 15 ? N : CT.teamCount(C);
    S.C = C;
    Object.keys(S.onAir).forEach(function (t) { if (+t > S.N) delete S.onAir[t]; });
    Object.keys(S.reruns).forEach(function (t) { if (+t > S.N) delete S.reruns[t]; });
    save(); render();
  }

  // ---------------------------------------------------------------- events
  document.addEventListener('click', function (e) {
    var el = e.target.closest('button'); if (!el) return;
    var id = el.id, d = el.dataset;
    if (id === 'kNext') { next(); return; }
    if (id === 'kBack') { back(); return; }
    if (id === 'kResume') { goTo(S.lastScr); return; }
    if (id === 'kToP0') { goTo('P0'); return; }
    if (id === 'kStart' || id === 'kSpots' || id === 'kLights' || id === 'kHaat' || id === 'kItem') { primary(); return; }
    if (id === 'kPause') { pauseTimer(); return; }
    if (id === 'kReset') { stopRun(); render(); return; }
    if (id === 'kOff') { offAir(); return; }
    if (id === 'kNoise') { noiseNow(); return; }
    if (id === 'kHide') { hideNoise(); renderCtl(); return; }
    if (id === 'kCap') { S.captions = !S.captions; save(); render(); return; }
    if (id === 'kBeep') { S.beep = !S.beep; save(); renderCtl(); return; }
    if (id === 'kFull') { fullScreen(); return; }
    if (id === 'apply') { applyP0(); return; }
    if (id === 'newS') { if (confirm('Start a new session? The on-air grid, re-runs, headlines and clock are cleared. The pack stays loaded.')) { var keep = { C: S.C, N: S.N, counts: S.counts, seed: S.seed, beep: S.beep, captions: S.captions }; S = Object.assign(fresh(), keep); save(); render(); } return; }
    if (d.grid) {
      var t = +d.grid, g = scr().id === 'P13' ? S.reruns : S.onAir, cur = g[t] || null, nx = MED_CYCLE[(MED_CYCLE.indexOf(cur) + 1) % MED_CYCLE.length];
      if (nx) g[t] = nx; else delete g[t];
      save(); render(); return;
    }
    if (d.model) { var i = +d.model; if (modelShown[i]) delete modelShown[i]; else modelShown[i] = 1; stage.innerHTML = R.P16(); return; }
    if (d.silent) { silentShown[d.silent] = 1; stage.innerHTML = R.P17(); return; }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'pk') {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var p; try { p = JSON.parse(rd.result); } catch (x) { PK = null; packErr = 'This is not a Cut Through Editor\u2019s pack.'; render(); return; }
        var err = checkPack(p);
        if (err) { PK = null; packErr = err; } else { PK = p; packErr = ''; packName = f.name; }
        render();
      };
      rd.onerror = function () { packErr = 'The file could not be read. Try again.'; render(); };
      rd.readAsText(f);
    }
    if (e.target.dataset && e.target.dataset.ans !== undefined) { S.answerIdx = +e.target.dataset.ans; save(); if (scr().bulletin) stage.innerHTML = R[scr().id](); }
  });
  document.addEventListener('input', function (e) {
    if (e.target.dataset && e.target.dataset.hl !== undefined) { S.headlines[+e.target.dataset.hl] = e.target.value.slice(0, 90); save(); }
  });
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    var k = e.key;
    if (k === ' ' || k === 'Spacebar') { e.preventDefault(); primary(); }
    else if (k === 'b' || k === 'B') back();
    else if (k === 'n' || k === 'N') noiseNow();
    else if (k === 'h' || k === 'H') { hideNoise(); renderCtl(); }
    else if (k === 'f' || k === 'F') fullScreen();
    else if (k === 't' || k === 'T') { S.captions = !S.captions; save(); render(); }
  });
  function fullScreen() {
    var d = document;
    if (d.fullscreenElement) { if (d.exitFullscreen) d.exitFullscreen(); }
    else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(function () { /* refused */ });
  }
  setInterval(paintStrip, 1000);
  render();
  window.CTEditor = { state: function () { return S; }, pack: function () { return PK; }, plan: plan, draws: draws, setPack: function (p) { var e = checkPack(p); if (!e) { PK = p; packName = 'test'; } else { PK = null; packErr = e; } render(); return e; }, goTo: function (id) { goTo(id); }, primary: primary, run: function () { return run; } };
})();
