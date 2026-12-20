/* SIM-015 Ripple, solo mode Trace: engine (S14). Dealing, scoring, play summary and the trace record.
   Seeded so that the same visitor code and play number always give the same draw. Nothing leaves the phone.
   MIT licence. */
(function (root) {
  'use strict';
  var BANK = root.TRACE_BANK || (typeof require !== 'undefined' ? require('./trace-bank.js') : null);
  var ALPHA = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  var KEY = 'trace.v1';

  var CARRIERS = ['CO', 'SU', 'IN', 'CU', 'CP', 'PU', 'NW'];
  var CARRIER_NAME = { CO: 'Company', SU: 'Suppliers', IN: 'Intermediaries', CU: 'Customers', CP: 'Competitors', PU: 'Publics', NW: 'In the news' };
  var MICRO = ['CO', 'SU', 'IN', 'CU', 'CP', 'PU'];
  var ROOTS = ['D', 'E', 'N', 'T', 'L', 'C', 'X'];
  var ROOT_NAME = { D: 'Demographic', E: 'Economic', N: 'Natural', T: 'Technological', L: 'Political-legal', C: 'Socio-cultural', X: 'Nothing bigger' };
  var PHILS = ['P', 'Q', 'S', 'M', 'W'];
  var PHIL_NAME = { P: 'Production', Q: 'Product', S: 'Selling', M: 'Marketing', W: 'Societal' };
  var PHIL_LINE = { P: 'make it cheap and available', Q: 'make the best product', S: 'push what we have',
    M: 'find the need and meet it better than rivals, profitably', W: 'meet the need in a way that is good for society in the long run' };

  function makeCode(rand) {
    rand = rand || function () {
      if (root.crypto && root.crypto.getRandomValues) { var a = new Uint32Array(1); root.crypto.getRandomValues(a); return a[0] / 4294967296; }
      return Math.random();
    };
    var s = 'RT-';
    for (var i = 0; i < 4; i++) s += ALPHA.charAt(Math.floor(rand() * ALPHA.length));
    return s;
  }
  function validCode(c) { return typeof c === 'string' && /^RT-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/.test(c); }

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function seedFor(code, k) {
    var sum = 0;
    for (var i = 0; i < code.length; i++) sum += code.charCodeAt(i);
    return (sum * 1000 + k) % 4294967296;
  }
  function shuffle(arr, rand) {
    var a = arr.slice();
    for (var i = a.length - 1; i >= 1; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

  // S14 14.3: play k uses goods firm G[(k mod 4)+1] and service firm V[((k + floor(k/4)) mod 4)+1].
  function pairFor(k) {
    return { goods: BANK.GOODS[k % 4], service: BANK.SERVICE[(k + Math.floor(k / 4)) % 4] };
  }
  function deal(code, k) {
    var p = pairFor(k), rand = mulberry32(seedFor(code, k));
    var gs = shuffle(range(8), rand).slice(0, 6);
    var vs = shuffle(range(8), rand).slice(0, 6);
    var gr = shuffle(range(4), rand);
    var vr = shuffle(range(4), rand);
    var sets = {};
    sets[p.goods] = { signals: gs, replies: gr };
    sets[p.service] = { signals: vs, replies: vr };
    return { k: k, goods: p.goods, service: p.service, order: k % 2 === 0 ? [p.goods, p.service] : [p.service, p.goods], sets: sets };
  }

  // ------------------------------------------------------------ scoring (S14 14.4)
  function scoreSpread(key, chosen) {
    if (key === 'none') return chosen === 'none' ? 1 : 0;
    if (!Array.isArray(chosen) || !chosen.length) return 0;
    return chosen.every(function (x) { return key.indexOf(x) >= 0; }) ? 1 : 0;
  }
  function scoreSignal(sig, ans) {
    return { c: ans.c === sig.c ? 1 : 0, r: ans.r === sig.r ? 1 : 0, sp: scoreSpread(sig.sp, ans.sp) };
  }
  function scoreLabels(firm, order, labels) { // order: reply indexes as shown; labels: chosen code per shown reply
    return order.map(function (ri, i) { return labels[i] === firm.replies[ri].key ? 1 : 0; });
  }

  // A finished play: cur.answers[firmId] = [ {c, r, sp} x6 ], cur.labels[firmId] = [code x4]
  function summarise(cur) {
    var d = cur.deal, out = { k: d.k, goods: d.goods, service: d.service, carrier: 0, root: 0, spread: 0, labels: 0, rootMix: {}, carrierMix: {}, wrongRoots: [] };
    d.order.forEach(function (fid) {
      var firm = BANK.FIRMS[fid], set = d.sets[fid];
      set.signals.forEach(function (si, i) {
        var sig = firm.signals[si], a = (cur.answers[fid] || [])[i]; if (!a) return;
        var s = scoreSignal(sig, a);
        out.carrier += s.c; out.root += s.r; out.spread += s.sp;
        if (!s.r) { var rk = sig.r + '>' + a.r; out.rootMix[rk] = (out.rootMix[rk] || 0) + 1; if (out.wrongRoots.indexOf(sig.r) < 0) out.wrongRoots.push(sig.r); }
        if (!s.c) { var ck = sig.c + '>' + a.c; out.carrierMix[ck] = (out.carrierMix[ck] || 0) + 1; }
      });
      var lab = cur.labels && cur.labels[fid];
      if (lab) out.labels += scoreLabels(firm, set.replies, lab).reduce(function (x, y) { return x + y; }, 0);
    });
    return out;
  }

  function mixPhrase(kind, pair, n) {
    var p = pair.split('>'), names = kind === 'root' ? ROOT_NAME : CARRIER_NAME;
    return 'You chose ' + names[p[1]] + ' when it was ' + names[p[0]] + ' (' + n + ')';
  }
  function topMixes(rootMix, carrierMix, howMany) {
    var all = [];
    Object.keys(rootMix || {}).forEach(function (k) { all.push({ kind: 'root', pair: k, n: rootMix[k] }); });
    Object.keys(carrierMix || {}).forEach(function (k) { all.push({ kind: 'carrier', pair: k, n: carrierMix[k] }); });
    all.sort(function (a, b) { return b.n - a.n || (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : a.pair < b.pair ? -1 : 1); });
    return all.slice(0, howMany || 2).map(function (m) { m.text = mixPhrase(m.kind, m.pair, m.n); return m; });
  }

  function record(state) {
    var r = { carrier: 0, root: 0, spread: 0, labels: 0, plays: 0, rootMix: {}, carrierMix: {} };
    (state.plays || []).forEach(function (p) {
      r.plays++; r.carrier += p.carrier; r.root += p.root; r.spread += p.spread; r.labels += p.labels;
      Object.keys(p.rootMix || {}).forEach(function (k) { r.rootMix[k] = (r.rootMix[k] || 0) + p.rootMix[k]; });
      Object.keys(p.carrierMix || {}).forEach(function (k) { r.carrierMix[k] = (r.carrierMix[k] || 0) + p.carrierMix[k]; });
    });
    r.signals = r.plays * 12; r.replies = r.plays * 8;
    r.top = topMixes(r.rootMix, r.carrierMix, 2);
    return r;
  }

  // ------------------------------------------------------------ storage
  function load(storage) {
    var st = null;
    try { st = JSON.parse(storage.getItem(KEY) || 'null'); } catch (e) { st = null; }
    if (!st || typeof st !== 'object' || !validCode(st.code)) st = { code: makeCode(), plays: [] };
    if (!Array.isArray(st.plays)) st.plays = [];
    return st;
  }
  function save(storage, st) { try { storage.setItem(KEY, JSON.stringify(st)); return true; } catch (e) { return false; } }

  var api = { KEY: KEY, ALPHA: ALPHA, CARRIERS: CARRIERS, CARRIER_NAME: CARRIER_NAME, MICRO: MICRO, ROOTS: ROOTS, ROOT_NAME: ROOT_NAME,
    PHILS: PHILS, PHIL_NAME: PHIL_NAME, PHIL_LINE: PHIL_LINE, makeCode: makeCode, validCode: validCode, mulberry32: mulberry32,
    seedFor: seedFor, shuffle: shuffle, pairFor: pairFor, deal: deal, scoreSpread: scoreSpread, scoreSignal: scoreSignal,
    scoreLabels: scoreLabels, summarise: summarise, topMixes: topMixes, record: record, load: load, save: save };
  root.TRACE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
