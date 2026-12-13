/* SIM-014 Review Cycle: the team engine (review rules, the year in half-quarters, readings, triggers,
   interventions, results, codes and scenario decoding). MIT licence.
   This file holds only public constants: the fit table, letter budget effects, budget bases, the four
   static premise series and bands, the module price formula and band, clout, the tie order and the
   alphabet. Every scenario value (contributions, misfit sizes, traps, new heads, budget effects) arrives
   in the scenario string from the QR on the team's sheet, and nothing is sent anywhere. */
(function (G) {
  'use strict';
  var ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  var U = ['TX', 'CM', 'SN', 'SO', 'TW', 'HO'];
  var NAMES = ['Textiles', 'Cement', 'Snacks', 'Solar EPC', 'Two-wheeler finance', 'Hotels'];
  var SHORT = ['Textiles', 'Cement', 'Snacks', 'Solar', 'Two-wheeler fin.', 'Hotels'];
  var LABELS = ['Build', 'Hold', 'Harvest', 'Divest', 'Demerge'];
  var LETTERS = ['C', 'M', 'P', 'E'];
  var LETTER_NAMES = { C: 'capacity', M: 'market push', P: 'people and process', E: 'economy' };
  var TIE = [1, 0, 2, 3, 4]; // Hold, Build, Harvest, Divest, Demerge
  var CLOUT = [1, 3, 1, 2, 2, 2];
  // Fit table F: misfit points per quarter, rows by mandate, columns C, M, P, E.
  var F = [[0, 0, 0, 1], [1, 0, 0, 0], [2, 1, 1, 0], [2, 1, 0, 0], [2, 1, 0, 0]];
  var LE = { C: -1, M: -4, P: -3, E: 5 };
  var BASE = [[-2, -1, -2, -1], [1, 0, 1, 1], [0, 1, 0, 1], [0, 0, 0, 0], [1, 1, 0, 0], [2, -1, 3, 2]];
  // Premise sensors (Data Book bands). Textiles, Cement, Snacks and Hotels run a fixed public series;
  // Solar reads the module price from the release code; Two-wheeler finance reads its overdue rate.
  var PREM = [
    { name: 'Cotton yarn spread', unit: 'Rs per kg', band: 'Rs 81 to 99 per kg', lo: 81, hi: 99, ser: [88, 91, 87, 89], dec: 0 },
    { name: 'North India cement demand growth', unit: '%', band: '5.5% to 8.5%', lo: 5.5, hi: 8.5, ser: [7.0, 6.5, 7.2, 7.4], dec: 1 },
    { name: "Largest rival's trade spend", unit: '% of its sales', band: '6% to 10%', lo: 6, hi: 10, ser: [8.0, 9.0, 9.5, 8.5], dec: 1 },
    { name: 'Imported module price', unit: 'cents per watt', band: '18 to 22 cents per watt', lo: 18, hi: 22, ser: null, dec: 1 },
    { name: 'Loans 30+ days overdue', unit: '%', band: '4.5% or below', lo: null, hi: null, ser: null, dec: 1 },
    { name: 'Occupancy', unit: '%', band: '63% to 77%', lo: 63, hi: 77, ser: [72, 66, 74, 73], dec: 0 }
  ];
  var MODULE = { start: 20.0, step: 0.5, lo: 18.0, hi: 22.0 };
  var SOURCES = [
    { key: 'mis', name: 'Misfit', trap: 0 },
    { key: 'st', name: 'Structure', trap: 1 },
    { key: 'pr', name: 'Premise', trap: 2 },
    { key: 'cr', name: 'Credit', trap: 3 },
    { key: 'cu', name: 'Culture', trap: 4 }
  ];
  var ACTIONS = { freeze: 'Freeze capex', fix: 'Fix structure', head: 'Change the head' };
  var CONDS = { prem: 'premise leaves band', ms: 'milestone goes Off track', bud: 'budget is -5% or worse' };

  function sym(v) { return ALPHA.charAt(v); }
  function val(ch) { return ALPHA.indexOf(ch); }
  function two(v) { return [Math.floor(v / 32), v % 32]; }
  function bits(v, n) { var s = v.toString(2); while (s.length < n) s = '0' + s; return s; }
  function weighted(vals, mod) { var t = 0; for (var i = 0; i < vals.length; i++) t += (i + 1) * vals[i]; return t % mod; }

  // ---- code entry: upper case, no spaces or dashes; 0, O, 1 and I are not in the alphabet ----
  function clean(s) { return String(s || '').toUpperCase().replace(/[\s\-–.]/g, ''); }
  function badSymbol(s) { return /[01OI]/.test(clean(s)); }
  function onlyAlpha(s) { var c = clean(s); for (var i = 0; i < c.length; i++) if (ALPHA.indexOf(c.charAt(i)) < 0) return false; return true; }

  // ---- scenario string (S06 6.9) ----
  var SCEN_LEN = 140;
  function decodeScenario(str) {
    var m = /^S(\d)\.([2-9A-HJ-NP-Z]+)$/.exec(String(str || '').trim().replace(/^#/, ''));
    if (!m) return { ok: false, err: 'That code did not read correctly. Scan again.' };
    var s = m[2];
    if (s.length !== SCEN_LEN) return { ok: false, err: 'That code did not read correctly. Scan again.' };
    var d = []; for (var i = 0; i < s.length; i++) d.push(val(s.charAt(i)));
    var chk = d[138] * 32 + d[139];
    if (weighted(d.slice(0, 138), 1021) !== chk) return { ok: false, err: 'That code did not read correctly. Scan again.' };
    var p = 0;
    function one() { return d[p++]; }
    function tw() { var v = d[p] * 32 + d[p + 1]; p += 2; return v; }
    var sc = { id: +m[1], str: 'S' + m[1] + '.' + s, V: [], s: [], trap: [], NH: [] };
    for (var u = 0; u < 6; u++) { var row = []; for (var l = 0; l < 5; l++) row.push(tw() * 10); sc.V.push(row); }
    for (u = 0; u < 6; u++) sc.s.push(tw());
    for (u = 0; u < 6; u++) sc.trap.push(one());
    sc.tp = { struct: tw(), premFix: tw(), premC: tw(), premGain: tw(), creditThr: tw(), creditCost: tw(), culture: tw(), head: tw() };
    sc.prot = one();
    for (u = 0; u < 6; u++) { row = []; for (l = 0; l < 5; l++) row.push(one()); sc.NH.push(row); }
    sc.be = { st: tw(), pr: tw(), cr: tw() };
    sc.fixFirst = one();
    sc.ow = { base: tw(), step: tw(), band: tw() };
    if (sc.trap.some(function (t) { return t > 4; }) || sc.prot > 5 || sc.fixFirst > 1 ||
        sc.NH.some(function (r) { return r.some(function (x) { return x > 3 && x !== 7; }); }))
      return { ok: false, err: 'That code did not read correctly. Scan again.' };
    return { ok: true, sc: sc };
  }
  function encodeScenario(sc, id) {
    var d = [];
    sc.V.forEach(function (r) { r.forEach(function (x) { d = d.concat(two(Math.round(x / 10))); }); });
    sc.s.forEach(function (x) { d = d.concat(two(x)); });
    d = d.concat(sc.trap);
    ['struct', 'premFix', 'premC', 'premGain', 'creditThr', 'creditCost', 'culture', 'head'].forEach(function (k) { d = d.concat(two(sc.tp[k])); });
    d.push(sc.prot);
    sc.NH.forEach(function (r) { d = d.concat(r); });
    ['st', 'pr', 'cr'].forEach(function (k) { d = d.concat(two(sc.be[k])); });
    d.push(sc.fixFirst);
    ['base', 'step', 'band'].forEach(function (k) { d = d.concat(two(sc.ow[k])); });
    d = d.concat(two(weighted(d, 1021)));
    return 'S' + (id == null ? 0 : id) + '.' + d.map(sym).join('');
  }
  function scenarioCheck(str140) { var d = str140.split('').map(val); return d[138] * 32 + d[139]; }
  function boxCheck(box) { var d = clean(box).split('').map(val); return sym(weighted(d, 32)); }
  function boxes(str140) { var out = []; for (var i = 0; i < SCEN_LEN; i += 20) out.push(str140.slice(i, i + 20)); return out; }
  function scenarioName(sc) { return sc.id === 0 ? 'synthetic test scenario S0' : 'Tamrakshi Group FY28 review'; }

  // ---- review rules (S06 6.2) ----
  function threshold(N) { return Math.ceil(2 * N / 3); }
  function review(counts, N, contests, sc) {
    // counts[u][label] for u 0..5, label 0..4; contests[u] = target label index or null.
    var T = threshold(N), A = [], cons = [], L = [], res = [];
    for (var u = 0; u < 6; u++) {
      var c = counts[u] || [0, 0, 0, 0, 0], best = TIE[0];
      TIE.forEach(function (l) { if ((c[l] || 0) > (c[best] || 0)) best = l; });
      A.push(best);
      cons.push((c[best] || 0) >= T ? 'Strong' : 'Split');
      var lab = best, ct = contests && contests[u] != null ? contests[u] : null, r = null;
      if (ct != null) {
        if (cons[u] === 'Split' && CLOUT[u] >= 2) { lab = ct; r = 'Granted'; }
        else r = cons[u] === 'Strong' ? 'Refused: the Cells agree' : 'Refused: not enough clout';
      }
      res.push(r); L.push(lab);
    }
    var prot = sc ? sc.prot : 0, env = false;
    if (prot < 6 && (L[prot] === 3 || L[prot] === 4)) { L[prot] = 1; env = true; }
    var out = { T: T, A: A, cons: cons, contest: res, L: L, envelope: env };
    if (sc) {
      out.analytic = A.reduce(function (t, l, i) { return t + sc.V[i][l]; }, 0);
      out.approved = L.reduce(function (t, l, i) { return t + sc.V[i][l]; }, 0);
      out.politics = out.approved - out.analytic;
    }
    return out;
  }
  function planValue(sc, L) { return L.reduce(function (t, l, i) { return t + sc.V[i][l]; }, 0); }
  function bestPlan(sc) { return sc.V.reduce(function (t, r) { return t + Math.max.apply(null, r); }, 0); }
  function teamSizes(S) {
    var D = S <= 64 ? 4 : 5, R = S - 6 * D, N = Math.max(4, Math.ceil(R / 6)), sizes = [];
    for (var i = 0; i < N; i++) sizes.push(Math.floor(R / N) + (i < R % N ? 1 : 0));
    return { D: D, N: N, sizes: sizes, T: threshold(N) };
  }

  // ---- codes (S06 6.8) ----
  function setupCode(L, letters) {
    var b = '';
    for (var u = 0; u < 6; u++) b += bits(L[u], 3);
    for (u = 0; u < 6; u++) for (var q = 0; q < 4; q++) b += bits(LETTERS.indexOf(letters[u][q]), 2);
    b += '0000';
    var d = []; for (var i = 0; i < 70; i += 5) d.push(parseInt(b.slice(i, i + 5), 2));
    var c = weighted(d, 1021); d.push(Math.floor(c / 32), c % 32);
    var s = d.map(sym).join('');
    return { code: s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8, 12) + '-' + s.slice(12), c: c, t: c % 256 };
  }
  function decodeSetup(str) {
    var s = clean(str), bad = { ok: false, err: 'Not a valid setup code. Check each group.' };
    if (s.length !== 16 || !onlyAlpha(s)) return bad;
    var d = s.split('').map(val), c = weighted(d.slice(0, 14), 1021);
    if (d[14] * 32 + d[15] !== c) return bad;
    var b = d.slice(0, 14).map(function (x) { return bits(x, 5); }).join('');
    if (b.slice(66) !== '0000') return bad;
    var L = [], letters = [];
    for (var u = 0; u < 6; u++) { var l = parseInt(b.slice(3 * u, 3 * u + 3), 2); if (l > 4) return bad; L.push(l); }
    for (u = 0; u < 6; u++) { var w = ''; for (var q = 0; q < 4; q++) w += LETTERS[parseInt(b.substr(18 + 8 * u + 2 * q, 2), 2)]; letters.push(w); }
    return { ok: true, L: L, letters: letters, c: c, t: c % 256, code: s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8, 12) + '-' + s.slice(12) };
  }
  function releaseCode(q, k, t) {
    var chk = (q + 3 * k + 7 * t) % 64, b = bits(q - 1, 2) + bits(k, 4) + bits(t, 8) + bits(chk, 6), s = '';
    for (var i = 0; i < 20; i += 5) s += sym(parseInt(b.slice(i, i + 5), 2));
    return 'Q' + q + '-' + s;
  }
  function decodeRelease(str, t, q) {
    var s = clean(str).replace(/^Q[1-4]/, '');
    if (s.length !== 4 || !onlyAlpha(s)) return { ok: false, err: 'Not a valid release code. Check it and type it again.' };
    var b = s.split('').map(function (ch) { return bits(val(ch), 5); }).join('');
    var cq = parseInt(b.slice(0, 2), 2) + 1, k = parseInt(b.slice(2, 6), 2), ct = parseInt(b.slice(6, 14), 2), chk = parseInt(b.slice(14, 20), 2);
    if (chk !== (cq + 3 * k + 7 * ct) % 64) return { ok: false, err: 'Not a valid release code. Check it and type it again.' };
    if (t != null && ct !== t) return { ok: false, err: 'This code is for another session.' };
    if (q != null && cq !== q) return { ok: false, err: 'This is not the Quarter ' + q + ' code.' };
    return { ok: true, q: cq, k: k, t: ct };
  }

  // ---- the year (S06 6.3 to 6.6) ----
  function moduleBand(k) { return MODULE.start - MODULE.step * k; }
  function active(l) { return l <= 2 ? 8 : 4; } // number of active halves
  function Year(sc, plan, ks) {
    this.sc = sc; this.L = plan.L.slice();
    this.w = plan.letters.map(function (s) { var a = []; for (var h = 0; h < 8; h++) a.push(s.charAt(h >> 1)); return a; });
    this.frz = [null, null, null, null, null, null];
    this.heads = [0, 0, 0, 0, 0, 0]; this.headN = [0, 0, 0, 0, 0, 0];
    this.ks = ks.slice();
    this.p = this.ks.map(moduleBand);
    this.b = null;
    for (var q = 0; q < this.p.length; q++) if (this.p[q] < MODULE.lo || this.p[q] > MODULE.hi) { this.b = q + 1; break; }
  }
  Year.prototype.isActive = function (u, h) { return h >= 0 && h < active(this.L[u]); };
  Year.prototype.e = function (u, h) { var w = this.w[u][h]; return (this.frz[u] !== null && this.frz[u] <= h && w === 'C') ? 'E' : w; };
  Year.prototype.noPBefore = function (u, h) { for (var j = 0; j < h; j++) if (this.e(u, j) === 'P') return false; return true; };
  Year.prototype.countM = function (u, from, to) { var n = 0; for (var j = from; j < to; j++) if (this.e(u, j) === 'M') n++; return n; };
  Year.prototype.act = function (u, h, a) {
    if (!this.isActive(u, h)) return { applied: false, why: 'left' };
    if (a === 'freeze') { if (this.frz[u] === null || h < this.frz[u]) this.frz[u] = h; return { applied: true }; }
    if (a === 'fix') { this.w[u][h] = 'P'; if (h + 1 <= 7) this.w[u][h + 1] = 'P'; return { applied: true }; }
    if (a === 'head') {
      var nl = this.sc.NH[u][this.L[u]];
      if (u === this.sc.prot || nl === 7) return { applied: false, why: 'declined' };
      this.heads[u] += this.sc.tp.head; this.headN[u]++;
      for (var j = h; j < 8; j++) this.w[u][j] = LETTERS[nl];
      if (this.sc.trap[u] === 1 && this.sc.fixFirst) { this.w[u][h] = 'P'; if (h + 1 <= 7) this.w[u][h + 1] = 'P'; }
      return { applied: true };
    }
    return { applied: false };
  };
  Year.prototype.premise = function (u, q) {
    var P = PREM[u], k0 = 2 * q - 2;
    if (u === 3) { var v = this.p[q - 1]; return { v: v, txt: v.toFixed(1), inBand: v >= MODULE.lo && v <= MODULE.hi }; }
    if (u === 4) {
      var Mb = this.countM(u, 0, k0) / 2, ow = this.sc.ow, t10 = ow.base + ow.step * Mb;
      return { v: t10 / 10, txt: (Math.round(t10 * 10) / 100).toFixed(1), inBand: t10 <= ow.band };
    }
    var x = P.ser[q - 1];
    return { v: x, txt: x.toFixed(P.dec), inBand: x >= P.lo && x <= P.hi };
  };
  Year.prototype.budgetHalf = function (u, q, h) {
    var sc = this.sc, e = this.e(u, h), x = BASE[u][q - 1] + LE[e], tr = sc.trap[u];
    if (tr === 1 && e === 'M' && this.noPBefore(u, h)) x -= sc.be.st;
    if (tr === 2 && this.b !== null && q >= this.b) x += sc.be.pr;
    if (tr === 3 && this.countM(u, 0, h + 1) / 2 > sc.tp.creditThr) x -= sc.be.cr;
    return x;
  };
  Year.prototype.readings = function (q) {
    var out = [], k0 = 2 * q - 2;
    for (var u = 0; u < 6; u++) {
      if (!this.isActive(u, k0)) { out.push(null); continue; }
      var bud = (this.budgetHalf(u, q, k0) + this.budgetHalf(u, q, k0 + 1)) / 2;
      var c = this.e(u, k0), tr = this.sc.trap[u];
      var off = F[this.L[u]][LETTERS.indexOf(c)] >= 1 || (tr === 1 && c === 'M' && this.noPBefore(u, k0)) || (tr === 4 && c === 'E');
      var pr = this.premise(u, q);
      out.push({ bud: bud, budTxt: fmtPct(bud), colour: colour(bud), prem: pr.v, premTxt: pr.txt, pin: pr.inBand,
                 ms: off ? 'Off track' : 'On track', off: off, stir: !pr.inBand || off || bud <= -5.0, letter: c });
    }
    return out;
  };
  Year.prototype.losses = function () {
    var sc = this.sc, res = [];
    for (var u = 0; u < 6; u++) {
      var L = this.L[u], n = active(L), mis = 0, st = 0, pr = 0, cr = 0, cu = 0, tr = sc.trap[u], h;
      for (h = 0; h < n; h++) mis += 0.5 * F[L][LETTERS.indexOf(this.e(u, h))] * sc.s[u];
      if (tr === 1) for (h = 0; h < n; h++) if (this.e(u, h) === 'M' && this.noPBefore(u, h)) st += sc.tp.struct / 2;
      if (tr === 2 && this.b !== null) {
        if (L === 0) { pr = sc.tp.premFix; for (h = 0; h < n; h++) if (h >= 2 * this.b - 2 && this.e(u, h) === 'C') pr += sc.tp.premC / 2; }
        else if (L === 1 || L === 2) pr = -sc.tp.premGain * (5 - this.b);
      }
      if (tr === 3) cr = sc.tp.creditCost * Math.max(0, this.countM(u, 0, n) / 2 - sc.tp.creditThr);
      if (tr === 4) for (h = 0; h < n; h++) if (this.e(u, h) === 'E') cu += sc.tp.culture / 2;
      var v = sc.V[u][L];
      res.push({ V: v, mis: mis, st: st, pr: pr, cr: cr, cu: cu, hd: this.heads[u], heads: this.headN[u], con: v - mis - st - pr - cr - cu - this.heads[u] });
    }
    return res;
  };
  function colour(b) { return b >= 0 ? 'green' : (b <= -5 ? 'red' : 'amber'); }
  function fmtPct(b) { var r = Math.round(b * 10) / 10; if (r === 0) return '0.0'; return (r > 0 ? '+' : '-') + Math.abs(r).toFixed(1); }

  // play: ks = module values known so far (length 1 to 4); control = {sensors:{prem:[u..], ms:[u..], desk:bool},
  // triggers:[{u, cond:'prem'|'ms'|'bud', a}], manual:{1:{u,a},2:..,3:..}}. Returns readings for each known quarter.
  function play(sc, plan, ks, control) {
    control = control || {};
    var y = new Year(sc, plan, ks), sens = control.sensors || { prem: [], ms: [], desk: false };
    var trig = (control.triggers || []).filter(function (t) { return t && t.u != null && t.cond && t.a; });
    var fired = trig.map(function () { return false; }), manual = control.manual || {}, mis = [], events = [];
    var nq = ks.length;
    for (var q = 1; q <= nq; q++) {
      var r = y.readings(q), ev = [];
      trig.forEach(function (t, i) {
        if (fired[i] || !r[t.u]) return;
        var hit = (t.cond === 'prem' && sens.prem.indexOf(t.u) >= 0 && !r[t.u].pin) || (t.cond === 'ms' && sens.ms.indexOf(t.u) >= 0 && r[t.u].off);
        if (hit) { fired[i] = true; var res = y.act(t.u, 2 * q - 1, t.a); ev.push({ kind: 'trigger', n: t.n || i + 1, u: t.u, a: t.a, when: 'mid', q: q, declined: res.why === 'declined' }); }
      });
      r = y.readings(q);
      if (q <= 3) {
        trig.forEach(function (t, i) {
          if (fired[i] || !r[t.u] || t.cond !== 'bud') return;
          if (r[t.u].bud <= -5.0) { fired[i] = true; var res = y.act(t.u, 2 * q, t.a); ev.push({ kind: 'trigger', n: t.n || i + 1, u: t.u, a: t.a, when: 'next', q: q, declined: res.why === 'declined' }); }
        });
        // a manual intervention after quarter q is applied only once the next quarter is played or the year closes
        if (manual[q] && manual[q].u != null && manual[q].a && q < nq) {
          var m = manual[q], res2 = y.act(m.u, 2 * q, m.a);
          ev.push({ kind: 'manual', u: m.u, a: m.a, q: q, declined: res2.why === 'declined', left: res2.why === 'left' });
        }
      }
      mis.push(r); events.push(ev);
    }
    var out = { mis: mis, events: events, year: y, b: y.b };
    if (nq === 4) { out.losses = y.losses(); out.total = sum(out.losses, 'con'); }
    return out;
  }
  function sum(a, k) { return a.reduce(function (t, x) { return t + x[k]; }, 0); }
  function sourceTotals(losses, sc) {
    return SOURCES.map(function (s) {
      var tot = 0;
      losses.forEach(function (l) { tot += s.key === 'pr' ? Math.max(0, l.pr) : l[s.key]; });
      return tot;
    });
  }
  function results(sc, plan, ks, control) {
    var base = play(sc, plan, ks, {}), mine = play(sc, plan, ks, control);
    var Z = sourceTotals(base.losses, sc), Y = sourceTotals(mine.losses, sc);
    var panel = SOURCES.map(function (s, i) {
      var st = (Y[i] === 0 && Z[i] === 0) ? 'None arose' : Y[i] < Z[i] ? 'Caught' : Y[i] === Z[i] ? 'Missed' : 'Made worse';
      return { key: s.key, name: s.name, z: Z[i], y: Y[i], status: st };
    });
    var heads = mine.losses.reduce(function (t, l) { return t + l.heads; }, 0);
    return { noControl: base.total, mine: mine.total, control: mine.total - base.total, base: base, run: mine, panel: panel,
             heads: heads, headCost: mine.losses.reduce(function (t, l) { return t + l.hd; }, 0) };
  }
  // Bridge (C-13): the shared bars.
  function bridge(sc, rv, plan, ks) {
    var base = play(sc, plan, ks, {}), split = {};
    SOURCES.forEach(function (s) { split[s.key] = base.losses.reduce(function (t, l) { return t + l[s.key]; }, 0); });
    var mom = sc.V.reduce(function (t, r) { return t + r[1]; }, 0);
    return { aspiration: 6000, momentum: mom, gap: 6000 - mom, analytic: rv.analytic, politics: rv.politics, approved: rv.approved,
             execution: rv.approved - base.total, split: split, noControl: base.total, best: bestPlan(sc), byBusiness: base.losses };
  }
  // Division view (R-8D, R-11D): the own business in the no-control year.
  function divisionView(sc, plan, ks, u) {
    var r = play(sc, plan, ks, {});
    var rows = r.mis.map(function (m) { return m[u]; });
    var out = { rows: rows, offCount: rows.filter(function (x) { return x && x.off; }).length };
    if (r.losses) out.loss = r.losses[u];
    return out;
  }
  function fitWord(l, letter) { return ['fits', 'misfit', 'bad misfit'][F[l][LETTERS.indexOf(letter)]]; }
  function fittingLetters(l) { return ['MMMM', 'MMMM', 'EEEE', 'PPPP', 'PPPP'][l]; } // rule L3

  G.RC = {
    ALPHA: ALPHA, U: U, NAMES: NAMES, SHORT: SHORT, LABELS: LABELS, LETTERS: LETTERS, LETTER_NAMES: LETTER_NAMES, TIE: TIE, CLOUT: CLOUT,
    F: F, LE: LE, BASE: BASE, PREM: PREM, MODULE: MODULE, SOURCES: SOURCES, ACTIONS: ACTIONS, CONDS: CONDS,
    clean: clean, badSymbol: badSymbol, onlyAlpha: onlyAlpha,
    decodeScenario: decodeScenario, encodeScenario: encodeScenario, scenarioCheck: scenarioCheck, boxCheck: boxCheck, boxes: boxes, scenarioName: scenarioName,
    threshold: threshold, review: review, planValue: planValue, bestPlan: bestPlan, teamSizes: teamSizes,
    setupCode: setupCode, decodeSetup: decodeSetup, releaseCode: releaseCode, decodeRelease: decodeRelease, moduleBand: moduleBand,
    Year: Year, play: play, results: results, bridge: bridge, divisionView: divisionView, colour: colour, fmtPct: fmtPct,
    fitWord: fitWord, fittingLetters: fittingLetters
  };
})(typeof window !== 'undefined' ? window : globalThis);
/* Agenda points helper (C-13, optional): evaluates a Division's agenda rule as given in the facilitator's
   private file. The rules themselves are not in this file. */
(function (G) {
  'use strict';
  var RC = G.RC;
  RC.agendaPoints = function (rule, L, letters, onPlan, noControl, group, missingSlip) {
    var l = L[rule.u], quarters = (rule.leaverQuarters && l >= 3) ? rule.leaverQuarters : 4, out = { label: 0, letters: 0, onPlan: 0 };
    if (rule.keep && l !== 3 && l !== 4) out.label += rule.keep;
    if (rule.labelPts && rule.labelPts.labels.indexOf(l) >= 0) out.label += rule.labelPts.pts;
    for (var q = 0; q < quarters; q++) {
      var hasLetter = letters[rule.u].charAt(q) === rule.letter;
      if (hasLetter && !missingSlip) out.letters += rule.letterPts;
      if (onPlan[q] && (!rule.onPlanOnlyWithLetter || hasLetter)) out.onPlan += rule.onPlan;
    }
    out.group = Math.trunc((noControl - group.base) / group.per);
    out.total = out.label + out.letters + out.onPlan + out.group;
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
