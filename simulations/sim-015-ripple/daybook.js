/* SIM-015 Ripple: Day book engine (public, S06 6.10).
   Turns a firm's five clip positions into illustrative litres a day, margin a litre and season contribution,
   and says which limits apply next season. Every number is invented and illustrative. MIT licence. */
(function (root) {
  'use strict';
  var B = 15000, DAYS = 120;
  var BASE_MARGIN = { 1: 3.50, 2: 3.70, 3: 4.30 };
  var SEASON_NAME = { 1: 'Summer', 2: 'Monsoon', 3: 'Winter' };
  var TRACKS = ['CO', 'SU', 'IN', 'CU', 'PU'];

  function clamp(v) { v = Math.round(+v || 0); return Math.max(-6, Math.min(6, v)); }
  function r2(x) { return Math.round(x * 100 + 1e-9) / 100; }
  function r1(x) { return Math.round(x * 10 + 1e-9) / 10; }

  function compute(season, mat) {
    var t = {}; TRACKS.forEach(function (k) { t[k] = clamp(mat[k]); });
    var aS = (t.SU <= -2 && (season === 1 || season === 2)) ? 0.85 : 1.00;
    var aI = t.IN <= -2 ? 0.90 : 1.00;
    var L = Math.round(B * (1 + 0.04 * t.CU) * aS * aI / 10) * 10;
    var m = r2(BASE_MARGIN[season] + 0.10 * t.SU + 0.05 * t.IN - (t.CO <= -2 ? 0.40 : 0));
    var C = r1(L * m * DAYS / 100000);
    var goodwill = t.PU >= 2 ? 'Publics trust you: shielded' : t.PU <= -2 ? 'Publics are hostile: exposed' : 'Publics are watching';
    return { season: season, mat: t, aS: aS, aI: aI, L: L, m: m, C: C, goodwill: goodwill, limits: limitsText(season, t) };
  }

  // Next-season limits (S06 6.5), shown after seasons 1 and 2.
  function limitsText(season, t) {
    if (season >= 3) return [];
    var next = season + 1, out = [];
    if (t.SU <= -2) out.push(next === 3 ? 'Winter: the [MILK] limit is lifted (flush season), so [MILK] cards are allowed.' : SEASON_NAME[next] + ': no [MILK] cards (Suppliers at -2 or lower).');
    if (t.IN <= -2) out.push(SEASON_NAME[next] + ': no [SHELF] cards (Intermediaries at -2 or lower).');
    if (t.CO <= -2) out.push(SEASON_NAME[next] + ': play 1 card only (Company at -2 or lower).');
    if (!out.length) out.push(SEASON_NAME[next] + ': no limits.');
    return out;
  }

  function yearTotal(rows) {
    var s = 0; rows.forEach(function (r) { if (r) s += r.C; });
    return r1(s);
  }

  function money(x) { return 'Rs ' + x.toFixed(2); }
  function litres(x) { return x.toLocaleString('en-IN'); }

  var api = { B: B, DAYS: DAYS, BASE_MARGIN: BASE_MARGIN, SEASON_NAME: SEASON_NAME, TRACKS: TRACKS,
    clamp: clamp, compute: compute, limitsText: limitsText, yearTotal: yearTotal, money: money, litres: litres };
  root.DAYBOOK = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
