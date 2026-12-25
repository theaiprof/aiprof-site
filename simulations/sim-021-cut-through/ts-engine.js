/* SIM-021 Cut Through, solo mode Thumb Stop: engine (spec S14 14.5 to 14.10). Pure functions, no DOM.
   The same visitor code and play number always give the same feed. Nothing is sent anywhere. MIT licence. */
(function (G) {
  'use strict';
  var B = G.TSBANK;
  var ALPHA = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  var CARD_MS = 2500, ACCESS_MS = 4000, THUMB_MS = 3000;

  // FNV-1a 32-bit over the UTF-8 bytes of s.
  function fnv1a(s) {
    var bytes = unescape(encodeURIComponent(String(s))), h = 2166136261 >>> 0;
    for (var i = 0; i < bytes.length; i++) { h ^= bytes.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function mulberry32(a) {
    var st = a >>> 0;
    return function () {
      st = (st + 0x6D2B79F5) >>> 0;
      var t = st;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(list, rnd) { return list.splice(Math.floor(rnd() * list.length), 1)[0]; }

  function newCode(randBytes) {
    var s = 'TS-';
    for (var i = 0; i < 4; i++) s += ALPHA.charAt(randBytes[i] % ALPHA.length);
    return s;
  }
  function validCode(c) { return /^TS-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/.test(String(c)); }

  // Rule 1: lens. Rule 2: set.
  function lensFor(k) {
    var c = Math.floor((k - 1) / 12), odd = k % 2 === 1;
    return (c % 2 === 0) === odd ? 'V' : 'T';
  }
  function setOrder(code, q) {
    var base = [];
    for (var i = 1; i <= 12; i++) base.push(i);
    return q === 0 ? base : shuffle(base, mulberry32(fnv1a(code + ':sets:' + q)));
  }
  function setFor(code, k) { return setOrder(code, Math.floor((k - 1) / 24))[(k - 1) % 12]; }
  function adById(id) { for (var i = 0; i < B.ADS.length; i++) if (B.ADS[i].id === id) return B.ADS[i]; return null; }
  function caseById(id) { for (var i = 0; i < B.CASES.length; i++) if (B.CASES[i].id === id) return B.CASES[i]; return null; }
  function casesFor(k) {
    var c1 = ((2 * k - 2) % 12) + 1, c2 = ((2 * k - 1 + 6 * Math.floor((k - 1) / 6)) % 12) + 1;
    return [B.CASES[c1 - 1], B.CASES[c2 - 1]];
  }

  // Build one play (rule 7 gives the draw order).
  function makePlay(code, k) {
    var rnd = mulberry32(fnv1a(code + ':' + k));
    var lens = lensFor(k), setNo = setFor(code, k), tests = B.SETS[setNo - 1].map(adById);
    var nF = lens === 'V' ? 5 : 7, n = nF + 3;
    // (a) fillers
    var fillOrder = shuffle(B.FILLERS.map(function (f) { return f.id; }), rnd);
    var shownF = fillOrder.slice(0, nF), unshownF = fillOrder.slice(nF);
    // (b) test positions, one by one from the free positions 2..n
    var free = []; for (var p = 2; p <= n; p++) free.push(p);
    var testPos = tests.map(function () { return pick(free, rnd); });
    // (c) fill the rest, position 1 first
    var slots = new Array(n + 1);
    tests.forEach(function (t, i) { slots[testPos[i]] = { kind: 'test', id: t.id }; });
    var fi = 0;
    for (var q = 1; q <= n; q++) if (!slots[q]) slots[q] = { kind: 'filler', id: shownF[fi++] };
    // (d) incoming call
    var onTest = rnd() < 0.25;
    var callPos;
    if (onTest) callPos = testPos[Math.floor(rnd() * 3)];
    else { var fp = []; for (var r = 2; r <= n; r++) if (slots[r].kind === 'filler') fp.push(r); callPos = fp[Math.floor(rnd() * fp.length)]; }
    // (e) notification, then slow network, each from 2..n not used by an event
    var used = [callPos], cand;
    cand = []; for (var a = 2; a <= n; a++) if (used.indexOf(a) < 0) cand.push(a);
    var notifPos = cand[Math.floor(rnd() * cand.length)]; used.push(notifPos);
    cand = []; for (var b = 2; b <= n; b++) if (used.indexOf(b) < 0) cand.push(b);
    var slowPos = cand[Math.floor(rnd() * cand.length)];
    // (f) option shuffles, for each test ad in feed order: message, then action
    var byPos = tests.map(function (t, i) { return { t: t, pos: testPos[i] }; }).sort(function (x, y) { return x.pos - y.pos; });
    var opts = {};
    byPos.forEach(function (o) { opts[o.t.id] = { msg: shuffle(o.t.msg, rnd), act: shuffle(o.t.act, rnd) }; });
    // (g) recognition chips
    var shownCopy = shownF.slice(), unshownCopy = unshownF.slice();
    var chipShown = [pick(shownCopy, rnd), pick(shownCopy, rnd)];
    var foilBrand = tests[Math.floor(rnd() * 3)].b;
    var chipUnshown = [pick(unshownCopy, rnd), pick(unshownCopy, rnd)];
    var chips = [];
    tests.forEach(function (t) { chips.push({ kind: 'test', b: t.b, ad: t.id }); });
    chipShown.forEach(function (id) { chips.push({ kind: 'shown', f: id }); });
    chips.push({ kind: 'foil', b: foilBrand });
    chipUnshown.forEach(function (id) { chips.push({ kind: 'unshown', f: id }); });
    chips = shuffle(chips, rnd);

    var events = {};
    events[callPos] = 'call'; events[notifPos] = 'notif'; events[slowPos] = 'slow';
    var feed = [];
    for (var z = 1; z <= n; z++) feed.push({ pos: z, kind: slots[z].kind, id: slots[z].id, event: events[z] || null });
    return { code: code, n: k, lens: lens, set: setNo, tests: tests.map(function (t) { return t.id; }), testPos: testPos, feed: feed, opts: opts, chips: chips, cases: casesFor(k).map(function (c) { return c.id; }), callOnTest: onTest };
  }
  function feedFor(play, access) { return play.feed.map(function (f) { return { pos: f.pos, kind: f.kind, id: f.id, event: access ? null : f.event, ms: access ? ACCESS_MS : CARD_MS }; }); }

  function fillerById(id) { for (var i = 0; i < B.FILLERS.length; i++) if (B.FILLERS[i].id === id) return B.FILLERS[i]; return null; }
  function chipLabel(chip, lens) {
    var o = chip.kind === 'test' ? B.BRANDS[chip.b] : chip.kind === 'foil' ? B.FOILS[chip.b] : fillerById(chip.f);
    return lens === 'V' ? o.dev : o.lat + ' / ' + o.dev;
  }

  // Village rendering: English words become grey bars of the same length.
  function barsFor(text) { return String(text).split(/\s+/).filter(Boolean).map(function (w) { return w.length; }); }

  // Scoring (14.8). ans: { tapped: [chip indices], decode: { adId: { msg: text, act: text } }, fix: [{ step, tool }, ...] }
  function scorePlay(play, ans, access) {
    var tapped = ans.tapped || [];
    var foils = 0;
    tapped.forEach(function (i) { var c = play.chips[i]; if (c && (c.kind === 'foil' || c.kind === 'unshown')) foils++; });
    var ads = play.tests.map(function (id, i) {
      var t = adById(id), chipIdx = -1;
      play.chips.forEach(function (c, j) { if (c.kind === 'test' && c.ad === id) chipIdx = j; });
      var brand = tapped.indexOf(chipIdx) >= 0 ? 1 : 0;
      var d = (ans.decode || {})[id] || {};
      var msg = brand && d.msg === t.msg[0] ? 1 : 0, act = brand && d.act === t.act[0] ? 1 : 0;
      var f = play.feed[play.testPos[i] - 1], ev = access ? null : f.event;
      var lensBlock = play.lens === 'V' ? t.V : t.T, other = play.lens === 'V' ? t.T : t.V;
      var block = ev === 'call' ? 'NOISE' : lensBlock;
      return { id: id, brand: brand, msg: msg, act: act, full: brand && msg && act, block: block, lensBlock: lensBlock, other: other, noise: ev };
    });
    var raw = ads.reduce(function (s, a) { return s + a.brand + a.msg + a.act; }, 0);
    var decode = Math.max(0, raw - foils);
    var cases = play.cases.map(function (cid, i) {
      var c = caseById(cid), a = (ans.fix || [])[i] || {};
      var step = a.step === c.step ? 1 : 0, tool = a.tool === c.best ? 2 : a.tool === c.ok ? 1 : 0;
      return { id: cid, step: step, tool: tool, chose: a };
    });
    var fix = cases.reduce(function (s, c) { return s + c.step + c.tool; }, 0);
    return { decode: decode, foils: foils, ads: ads, cases: cases, fix: fix };
  }
  function caseRatios(c) {
    var L = c.L;
    function p(a, b) { return b > 0 ? Math.floor((200 * a + b) / (2 * b)) : null; }
    return [p(L[0], 100), p(L[1], L[0]), p(L[2], L[1]), p(L[3], L[1])];
  }
  function lowestStepOf(c) {
    var L = c.L, pairs = [[L[0], 100], [L[1], L[0]], [L[2], L[1]], [L[3], L[1]]], best = 0;
    for (var i = 1; i < 4; i++) if (pairs[i][0] * pairs[best][1] < pairs[best][0] * pairs[i][1]) best = i;
    return B.STEPS[best];
  }

  // Record over all plays in storage (14.8).
  function record(plays) {
    var r = { plays: plays.length, V: { sum: 0, n: 0 }, T: { sum: 0, n: 0 }, access: { sum: 0, n: 0 }, blocks: {}, step: [0, 0], tool: [0, 0] };
    plays.forEach(function (p) {
      var bucket = p.access ? r.access : r[p.lens];
      if (bucket) { bucket.sum += p.decode; bucket.n++; }
      (p.ads || []).forEach(function (a) { if (!(a.brand && a.msg && a.act)) r.blocks[a.block] = (r.blocks[a.block] || 0) + 1; });
      (p.cases || []).forEach(function (c) { r.step[0] += c.step; r.step[1] += 1; r.tool[0] += c.tool; r.tool[1] += 2; });
    });
    var top = null;
    Object.keys(r.blocks).forEach(function (k) { if (top === null || r.blocks[k] > r.blocks[top]) top = k; });
    r.topBlock = top;
    function avg(b) { return b.n ? (Math.round(10 * b.sum / b.n) / 10).toFixed(1) : null; }
    r.avgV = avg(r.V); r.avgT = avg(r.T); r.avgAccess = avg(r.access);
    return r;
  }

  G.TS = {
    ALPHA: ALPHA, CARD_MS: CARD_MS, ACCESS_MS: ACCESS_MS, THUMB_MS: THUMB_MS,
    fnv1a: fnv1a, mulberry32: mulberry32, newCode: newCode, validCode: validCode, lensFor: lensFor, setOrder: setOrder, setFor: setFor,
    casesFor: casesFor, makePlay: makePlay, feedFor: feedFor, adById: adById, caseById: caseById, fillerById: fillerById,
    chipLabel: chipLabel, barsFor: barsFor, scorePlay: scorePlay, caseRatios: caseRatios, lowestStepOf: lowestStepOf, record: record
  };
})(typeof window !== 'undefined' ? window : globalThis);
