/* Initiating Coverage (SIM-012): the Copycat Chequebook engine, pairing, audit ring and score ranges.
   Used by desk.html (team phone) and room.html (projector). This file holds NO prices, NO give-up rules
   and NO keys. Prices arrive in the address fragment (#cb=...) from the QR code on the printed card, and
   every refusal message or rival term below is built from that data, never written in here.
   Code: MIT. */
(function (root) {
  'use strict';
  var BOXES = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'];
  var RIVALS = {
    S: { code: 'S', name: 'Saptarishi Airways', short: 'SAPTARISHI' },
    T: { code: 'T', name: 'Tarangini Air', short: 'TARANGINI' }
  };

  // Indian digit grouping: 1,00,000 style. Whole numbers only.
  function fmt(n) {
    var neg = n < 0, s = String(Math.abs(Math.round(n)));
    if (s.length > 3) {
      var last = s.slice(-3), rest = s.slice(0, -3);
      rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
      s = rest + ',' + last;
    }
    return (neg ? 'minus ' : '') + s;
  }
  function rs(n) { return 'Rs ' + fmt(n) + ' crore'; }

  function sumNumbers(x) {
    if (typeof x === 'number') return x;
    if (Array.isArray(x)) return x.reduce(function (s, v) { return s + sumNumbers(v); }, 0);
    if (x && typeof x === 'object') return Object.keys(x).reduce(function (s, k) { return k === 'ck' ? s : s + sumNumbers(x[k]); }, 0);
    return 0;
  }
  function checksum(obj) { return ((sumNumbers(obj) % 9973) + 9973) % 9973; }

  function b64urlEncode(str) {
    var b = (typeof btoa === 'function') ? btoa(str) : Buffer.from(str, 'binary').toString('base64');
    return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(str) {
    var s = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return (typeof atob === 'function') ? atob(s) : Buffer.from(s, 'base64').toString('binary');
  }
  function encode(obj) {
    var o = JSON.parse(JSON.stringify(obj)); delete o.ck;
    o.ck = checksum(o);
    return b64urlEncode(JSON.stringify(o));
  }

  var BADCODE = "This card's code did not read correctly. Use the paper slip.";
  // Read a location hash such as "#cb=eyJ2Ijox...". Returns {ok, data} or {ok:false, err}.
  function decode(hash) {
    var m = /(?:^#?|&)cb=([A-Za-z0-9_\-]+)/.exec(String(hash || ''));
    if (!m) return { ok: false, none: true };
    var d;
    try { d = JSON.parse(b64urlDecode(m[1])); } catch (e) { return { ok: false, err: BADCODE }; }
    if (!d || typeof d !== 'object' || typeof d.ck !== 'number' || checksum(d) !== d.ck) return { ok: false, err: BADCODE };
    if (d.v !== 1 || typeof d.budget !== 'number' || !d.S || !d.T) return { ok: false, err: BADCODE };
    return { ok: true, data: d, code: m[1] };
  }

  // A rival's terms, normalised. Nothing here is a default price: missing data means "not on the card".
  function rival(d, R) {
    var r = d[R] || {};
    var o = { code: R, name: RIVALS[R].name, short: RIVALS[R].short, budget: d.budget, years: d.years || 3,
      buy: r.buy || {}, give: r.give || {}, lines: r.lines || {}, cannot: r.cannot || [], needs: r.needs || {}, boxes: d.boxes || BOXES };
    // A box priced at 0 with no give-up line is one the rival already has.
    o.owned = o.boxes.filter(function (b) { return o.buy[b] === 0 && !o.give[b] && o.cannot.indexOf(b) < 0; });
    return o;
  }
  function has(set, b) { return set.indexOf(b) >= 0; }
  function uniq(a) { var o = []; a.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  function withOwned(rv, set) { return uniq(rv.owned.concat(set)); }

  // Cost of a set: buy prices plus each distinct give-up line once.
  function cost(rv, set) {
    var total = 0, lines = [];
    set.forEach(function (b) {
      if (typeof rv.buy[b] === 'number') total += rv.buy[b];
      var L = rv.give[b];
      if (L && lines.indexOf(L) < 0) { lines.push(L); total += rv.lines[L] || 0; }
    });
    return { total: total, lines: lines.sort() };
  }
  function legal(rv, set) {
    for (var i = 0; i < set.length; i++) {
      var b = set[i];
      if (has(rv.cannot, b)) return false;
      if (typeof rv.buy[b] !== 'number') return false;
      var need = rv.needs[b] || [];
      for (var j = 0; j < need.length; j++) if (!has(set, need[j])) return false;
    }
    return cost(rv, set).total <= rv.budget;
  }
  function listAnd(a) { return a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  // Try to acquire box b. Every refusal is built from the card's own data.
  function tryAdd(rv, set, b) {
    set = withOwned(rv, set);
    if (has(set, b)) return { ok: true, set: set };
    if (has(rv.cannot, b) || typeof rv.buy[b] !== 'number') return { ok: false, reason: b + ': cannot' };
    var L = rv.give[b], c0 = cost(rv, set);
    if (L && c0.lines.indexOf(L) < 0 && (rv.lines[L] || 0) > rv.budget)
      return { ok: false, reason: b + ': needs ' + L + ', ' + rs(rv.lines[L]) + ', more than your budget' };
    var need = (rv.needs[b] || []).filter(function (p) { return !has(set, p); });
    if (need.length) return { ok: false, reason: b + ': buy ' + listAnd(need) + ' first' };
    var next = set.concat([b]), c = cost(rv, next);
    if (c.total > rv.budget) return { ok: false, reason: 'Over budget by ' + rs(c.total - rv.budget) };
    return { ok: true, set: next };
  }
  function tryRemove(rv, set, b) {
    if (has(rv.owned, b)) return { ok: false, reason: b + ': you already have it' };
    var deps = set.filter(function (x) { return (rv.needs[x] || []).indexOf(b) >= 0; });
    if (deps.length) return { ok: false, reason: b + ': release ' + listAnd(deps) + ' first' };
    return { ok: true, set: set.filter(function (x) { return x !== b; }) };
  }

  // Can rival rv acquire both a and b with some legal set? Tries all 256 sets.
  function canCut(rv, a, b) {
    var bx = rv.boxes;
    for (var m = 0; m < (1 << bx.length); m++) {
      var s = [];
      for (var i = 0; i < bx.length; i++) if (m & (1 << i)) s.push(bx[i]);
      s = withOwned(rv, s);
      if (has(s, a) && has(s, b) && legal(rv, s)) return true;
    }
    return false;
  }
  // The most strands of a list that one legal set can cut (used by tests and the facilitator tools).
  function bestCut(rv, strands) {
    var bx = rv.boxes, best = { n: -1, set: null, cost: 0 };
    for (var m = 0; m < (1 << bx.length); m++) {
      var s = [];
      for (var i = 0; i < bx.length; i++) if (m & (1 << i)) s.push(bx[i]);
      s = withOwned(rv, s);
      if (!legal(rv, s)) continue;
      var n = strands.filter(function (st) { return has(s, st[0]) && has(s, st[1]); }).length, c = cost(rv, s).total;
      if (n > best.n || (n === best.n && c < best.cost)) best = { n: n, set: s.slice().sort(), cost: c };
    }
    return best;
  }

  // Plain-language terms for one box, as on the printed card.
  function terms(rv, b) {
    if (has(rv.cannot, b) || typeof rv.buy[b] !== 'number') return 'CANNOT within ' + rv.years + ' years.';
    if (has(rv.owned, b)) return 'You already have it: Rs 0.';
    var L = rv.give[b], need = rv.needs[b] || [], t;
    if (L) {
      t = 'Give up ' + L + ' (' + rs(rv.lines[L] || 0) + '), then ' + rs(rv.buy[b]) + '.';
      if ((rv.lines[L] || 0) > rv.budget) t += ' (' + L + ' alone is more than your budget: CANNOT.)';
    } else t = 'Buy: ' + rs(rv.buy[b]) + '.';
    if (need.length) t += ' Needs ' + listAnd(need) + ' first.';
    return t;
  }

  function strandKey(a, b) { return [a, b].sort().join('-'); }

  // Seeded generator (mulberry32) and text hash (FNV-1a), shared with the projector's coin flip.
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
  function fnv1a(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }

  // Duel pairs: 1 with 2, 3 with 4 ...; with an odd count the last three form a triangle.
  // Returns attacks: [{att, def, rival}] where rival is the rival the attacker plays.
  function duel(n, seed) {
    var r = mulberry32(fnv1a('duel:' + n + ':' + seed)), out = [];
    var pairs = n % 2 === 0 ? n : n - 3;
    for (var i = 1; i <= pairs; i += 2) {
      var f = r() < 0.5;
      out.push({ att: i, def: i + 1, rival: f ? 'S' : 'T' });
      out.push({ att: i + 1, def: i, rival: f ? 'T' : 'S' });
    }
    if (n % 2 === 1 && n >= 3) {
      var a = n - 2, b = n - 1, c = n;
      out.push({ att: a, def: b, rival: r() < 0.5 ? 'S' : 'T' });
      out.push({ att: b, def: c, rival: r() < 0.5 ? 'S' : 'T' });
      out.push({ att: c, def: a, rival: r() < 0.5 ? 'S' : 'T' });
    }
    return out;
  }
  function opponents(n) {
    var o = {}, pairs = n % 2 === 0 ? n : n - 3;
    for (var i = 1; i <= pairs; i += 2) { o[i] = [i + 1]; o[i + 1] = [i]; }
    if (n % 2 === 1 && n >= 3) { var a = n - 2, b = n - 1, c = n; o[a] = [b, c]; o[b] = [a, c]; o[c] = [a, b]; }
    return o;
  }
  // Audit ring: plus two for an even count, plus three for odd. Null when no clash-free ring exists.
  function ring(n) {
    if (n < 4) return null;
    var step = n % 2 === 0 ? 2 : 3, aud = {}, seen = {}, opp = opponents(n);
    for (var i = 1; i <= n; i++) { aud[i] = ((i - 1 + step) % n) + 1; seen[aud[i]] = (seen[aud[i]] || 0) + 1; }
    for (var j = 1; j <= n; j++) {
      if (seen[j] !== 1 || aud[j] === j || (opp[j] || []).indexOf(aud[j]) >= 0) return null;
    }
    return { step: step, audits: aud };
  }
  // Draw k distinct desks with the seed (for large rooms at the morning meeting).
  function draw(n, k, seed) {
    var r = mulberry32(fnv1a('draw:' + n + ':' + seed)), a = [];
    for (var i = 1; i <= n; i++) a.push(i);
    for (var j = a.length - 1; j > 0; j--) { var x = Math.floor(r() * (j + 1)), t = a[j]; a[j] = a[x]; a[x] = t; }
    return a.slice(0, Math.min(k, n)).sort(function (p, q) { return p - q; });
  }

  // Score adder ranges (S06 D-4, S07).
  var RANGES = [
    { k: 'A', l: 'A Ladder', min: 0, max: 12 }, { k: 'B', l: 'B Binding force', min: -5, max: 10 },
    { k: 'C', l: 'C Macro Tape', min: 0, max: 16 }, { k: 'D', l: 'D Strands', min: 0, max: 12 },
    { k: 'E', l: 'E Duel', min: 0, max: 12 }, { k: 'F', l: 'F Relocation', min: 0, max: 4 },
    { k: 'G', l: 'G Last card', min: 0, max: 4 }
  ];

  root.IC = { BOXES: BOXES, RIVALS: RIVALS, fmt: fmt, rs: rs, checksum: checksum, encode: encode, decode: decode, BADCODE: BADCODE,
    rival: rival, cost: cost, legal: legal, tryAdd: tryAdd, tryRemove: tryRemove, canCut: canCut, bestCut: bestCut, terms: terms,
    withOwned: withOwned, strandKey: strandKey, mulberry32: mulberry32, fnv1a: fnv1a, duel: duel, opponents: opponents, ring: ring,
    draw: draw, RANGES: RANGES };
})(typeof window !== 'undefined' ? window : globalThis);
