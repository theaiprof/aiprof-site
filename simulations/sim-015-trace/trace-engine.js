/* Trace v2: rules for solo and team play (SIM-015). Dealing, scoring and codes. No network, no AI. MIT licence. */
(function (root) {
  'use strict';
  var B = root.TRACE_BANK || require('./trace-bank.js');
  var CARR = ['CO', 'SU', 'IN', 'CU', 'CP', 'PU', 'NW'], CN = { CO: 'Company', SU: 'Suppliers', IN: 'Intermediaries', CU: 'Customers', CP: 'Competitors', PU: 'Publics', NW: 'In the news' };
  var CH = { CO: 'your own staff and departments', SU: 'sell you what you need', IN: 'help you sell, deliver or get paid', CU: 'buy from you', CP: 'want the same buyers', PU: 'banks, media, government offices, unions, locals', NW: 'nobody brought it; you read it' };
  var ROOT = ['D', 'E', 'N', 'T', 'L', 'C', 'X'], RN = { D: 'Demographic', E: 'Economic', N: 'Natural', T: 'Technological', L: 'Political-legal', C: 'Socio-cultural', X: 'Nothing bigger' };
  var RH = { D: 'how many people, what age, where they live', E: 'incomes, prices, costs, interest rates', N: 'weather, water, raw materials, waste', T: 'new machines, apps and methods', L: 'laws, rules, taxes, schemes', C: 'values, habits, tastes, customs', X: 'the sender’s own reasons' };
  var PH = ['P', 'Q', 'S', 'M', 'W'], NS = [3, 4, 5, 6], TM = [0, 60, 90, 120];
  function pn(cfg, p) { return p === 'W' ? (cfg.fifth ? 'Holistic' : 'Societal') : { P: 'Production', Q: 'Product', S: 'Selling', M: 'Marketing' }[p]; }
  function pl(cfg, p) { return p === 'W' ? (cfg.fifth ? 'join staff, partners, every department and society in one plan' : 'meet the need in a way that is good for society in the long run') : { P: 'make it cheap and easy to get', Q: 'make the best product', S: 'push what we have', M: 'find the need and meet it better than rivals, at a profit' }[p]; }
  var DEF = { seed: 1, g: 0, v: 0, firms: 0, n: 1, ask: 1, x: 1, fifth: 1, nat: 0, rep: 1, fb: 2, hint: 1, timer: 0, vote: 1, own: 1 };
  var CK = ['seed', 'g', 'v', 'firms', 'n', 'ask', 'x', 'fifth', 'nat', 'rep', 'fb', 'hint', 'timer', 'vote', 'own'], CW = [10, 3, 3, 2, 2, 2, 1, 1, 1, 1, 2, 1, 2, 1, 1];
  var CMAX = [1000, 4, 4, 2, 3, 2, 1, 1, 1, 1, 2, 1, 3, 1, 1];
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuf(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function roots(cfg) { return ROOT.filter(function (x) { return (x !== 'N' || cfg.nat) && (x !== 'X' || cfg.x); }); }
  function pool(cfg, id) { var ok = roots(cfg); return B.FIRMS[id].signals.map(function (s, i) { return i; }).filter(function (i) { return ok.indexOf(B.FIRMS[id].signals[i].r) >= 0; }); }
  /* a good set of signals has at least three different causes, and no cause more than twice */
  function mixed(id, set) { var c = {}; set.forEach(function (i) { var r = B.FIRMS[id].signals[i].r; c[r] = (c[r] || 0) + 1; }); var k = Object.keys(c); return k.length >= 3 && k.every(function (x) { return c[x] <= 2; }); }
  function deal(cfg) {
    var r = rng(cfg.seed * 7919 + 13), a = 'G' + (cfg.g || 1 + Math.floor(r() * 4)), b = 'V' + (cfg.v || 1 + Math.floor(r() * 4));
    var ids = cfg.firms === 1 ? [a] : cfg.firms === 2 ? [b] : r() < .5 ? [a, b] : [b, a];
    return ids.map(function (id) {
      var p = pool(cfg, id), n = Math.min(NS[cfg.n], p.length), set;
      for (var t = 0; t < 300; t++) { set = shuf(p, r).slice(0, n); if (mixed(id, set)) break; }
      var f = B.FIRMS[id];
      return { id: id, f: f, sig: set.map(function (i) { return f.signals[i]; }), rep: shuf([0, 1, 2, 3], r).map(function (i) { var x = f.replies[i]; return x.key === 'W' && cfg.fifth ? { text: B.HOLISTIC[id], key: 'W', why: 'Joins staff, partners, departments and society in one plan.' } : x; }),
        left: f.unused.key === 'W' && cfg.fifth ? { key: 'W', why: 'No reply joins staff, dealers, departments and society in one plan.' } : f.unused };
    });
  }
  /* who feels it next: every name in the key, and no other */
  function spread(key, got) { if (key === 'none') return got === 'none' ? 1 : 0; if (!Array.isArray(got)) return 0; var hit = got.filter(function (x) { return key.indexOf(x) >= 0; }).length; return hit === key.length && got.length === key.length ? 1 : hit && hit === got.length ? .5 : 0; }
  function lead(v) { var c = {}, m = 0, top = null; (v || []).forEach(function (x) { c[x] = (c[x] || 0) + 1; }); Object.keys(c).forEach(function (k) { if (c[k] > m) { m = c[k]; top = k; } else if (c[k] === m) top = null; }); return top; }
  /* ans: per firm { s: [{r, c, sp, v, sure}], l: [labels] } */
  function score(cfg, ans) {
    var o = { n: 0, root: 0, carr: 0, spr: 0, first: 0, lab: 0, labn: 0, mix: {}, sureWrong: [] };
    deal(cfg).forEach(function (d, i) {
      var a = ans[i] || { s: [], l: [] };
      d.sig.forEach(function (s, j) { var x = a.s[j]; o.n++; if (!x) return; if (x.r === s.r) o.root++; else { var k = s.r + '>' + x.r; o.mix[k] = (o.mix[k] || 0) + 1; if (x.sure) o.sureWrong.push(s); } if (x.c === s.c) o.carr++; if (spread(s.sp, x.sp) === 1) o.spr++; if (lead(x.v) === s.r) o.first++; });
      if (cfg.rep) d.rep.forEach(function (q, j) { o.labn++; if (a.l[j] === q.key) o.lab++; });
    });
    return o;
  }
  var A32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  function chk(s, k) { var h = 17 + k; for (var i = 0; i < s.length; i++) h = (h * 33 + A32.indexOf(s[i]) + 1) % 1021; return A32[h >> 5 & 31] + A32[h & 31]; }
  function show(s) { return s.replace(/(.{4})(?=.)/g, '$1-'); }
  function clean(s) { return String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, 'Q').replace(/[I1]/g, 'L').replace(/0/g, 'Q'); }
  function enc(v, w, k) { var x = 1n, s = ''; v.forEach(function (n, i) { x = x << BigInt(w[i]) | BigInt(n); }); while (x > 0n) { s = A32[Number(x & 31n)] + s; x >>= 5n; } return show(s + chk(s, k)); }
  function dec(code, w, k) {
    var s = clean(code), b = s.slice(0, -2), i, x = 0n; if (b.length < 2) return null;
    for (i = 0; i < b.length; i++) { if (A32.indexOf(b[i]) < 0) return null; x = x << 5n | BigInt(A32.indexOf(b[i])); }
    if (chk(b, k) !== s.slice(-2)) return null;
    var out = []; for (i = w.length - 1; i >= 0; i--) { out[i] = Number(x & ((1n << BigInt(w[i])) - 1n)); x >>= BigInt(w[i]); }
    return x === 1n ? out : null;
  }
  function classCode(cfg) { return enc(CK.map(function (k) { return cfg[k]; }), CW, 0); }
  function readClass(code) { var a = dec(code, CW, 0); if (!a || a[0] < 1 || a.some(function (x, i) { return x > CMAX[i]; })) return null; var c = {}; CK.forEach(function (k, i) { c[k] = a[i]; }); return c; }
  function salt(cfg) { var s = clean(classCode(cfg)), h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; h ^= h >>> 15; return 1 + (h >>> 0) % 1020; }
  function widths(cfg) { var w = [5, 4, 4, 4]; deal(cfg).forEach(function (d) { d.sig.forEach(function () { w.push(3); }); if (cfg.rep) w.push(4); }); return w; }
  function teamCode(cfg, team, ans) {
    var o = score(cfg, ans), v = [team, o.carr, o.spr, o.first];
    deal(cfg).forEach(function (d, i) { d.sig.forEach(function (s, j) { v.push(ROOT.indexOf(ans[i].s[j].r)); }); if (cfg.rep) v.push(d.rep.reduce(function (m, q, j) { return m | (ans[i].l[j] === q.key ? 1 << j : 0); }, 0)); });
    return enc(v, widths(cfg), salt(cfg));
  }
  function readTeam(cfg, code) {
    var a = dec(code, widths(cfg), salt(cfg)); if (!a) return { err: 'That code has a typing mistake, or it belongs to another class code.' };
    var o = { team: a[0], carr: a[1], spr: a[2], first: a[3], root: 0, n: 0, lab: 0, r: [], l: [] }, p = 4;
    deal(cfg).forEach(function (d, i) { o.r[i] = d.sig.map(function (s) { var x = ROOT[a[p++]]; o.n++; if (x === s.r) o.root++; return x; }); if (cfg.rep) { var m = a[p++]; o.l[i] = d.rep.map(function (q, j) { var y = m >> j & 1; o.lab += y; return y; }); } });
    if (o.r.some(function (q) { return q.indexOf(undefined) >= 0; })) return { err: 'That code does not fit this class.' };
    return o;
  }
  function minutes(cfg, team) { var t = 0; deal(cfg).forEach(function (d) { t += 1 + d.sig.length * (team && cfg.vote ? 1.5 : 1) + (cfg.ask === 2 ? d.sig.length * .3 : 0) + (cfg.rep ? 2.5 : 0); }); return Math.round(t + (cfg.own ? 2 : 0)); }
  var api = { B: B, CARR: CARR, CN: CN, CH: CH, ROOT: ROOT, RN: RN, RH: RH, PH: PH, NS: NS, TM: TM, DEF: DEF, pn: pn, pl: pl, roots: roots, pool: pool, mixed: mixed, deal: deal, spread: spread, lead: lead, score: score, classCode: classCode, readClass: readClass, teamCode: teamCode, readTeam: readTeam, minutes: minutes };
  root.TR = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
