/* SIM-014 Early Warning (solo): hash, generator, dealing, watches, scoring, watch record and carry code.
   Every unit, storyline and figure is invented and illustrative. Nothing is sent anywhere. MIT licence. */
(function (G) {
  'use strict';
  var ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  var MONTHS = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March'];

  function utf8(s) { var b = unescape(encodeURIComponent(s)), a = []; for (var i = 0; i < b.length; i++) a.push(b.charCodeAt(i)); return a; }
  function fnv(s) { var h = 2166136261 >>> 0; utf8(s).forEach(function (x) { h ^= x; h = Math.imul(h, 16777619) >>> 0; }); return h >>> 0; }
  function mulberry(seed) {
    var a = seed | 0;
    return function () {
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  var UNITS = [
    { name: 'Velkira Cells', does: 'Lithium-ion cells for electric two-wheelers; building its first plant', matrix: 'BCG: Question mark (market growth 30%, RMS 0.3)', mandate: 'Build' },
    { name: 'Ormila Tea', does: 'Packaged tea brand in eastern India', matrix: 'BCG: Cash cow (growth 4%, RMS 1.6)', mandate: 'Hold' },
    { name: 'Pathvela Inns', does: '22 business hotels in tier-2 cities', matrix: 'GE: medium attractiveness, strong position', mandate: 'Hold' },
    { name: 'Udyara Finance', does: 'Loans for phones, TVs and appliances', matrix: 'BCG: Star (growth 20%, RMS 1.3)', mandate: 'Build' },
    { name: 'Torvana Gensets', does: 'Diesel generator sets for shops and offices', matrix: 'Hofer: maturity moving to decline, strong position', mandate: 'Harvest' },
    { name: 'Padhvik Learning', does: 'Test-preparation centres and online classes', matrix: 'ADL: growth stage, tenable position', mandate: 'Build selectively' },
    { name: 'Silvarn Chemicals', does: 'Speciality chemicals; building a plant for an intermediate it now imports', matrix: 'GE: high attractiveness, medium strength', mandate: 'Build' },
    { name: 'Fasalik Crop Care', does: 'Crop protection; bought a regional rival last year; building an active-ingredient plant', matrix: 'Grand strategy selection: maximise strengths, external (horizontal integration)', mandate: 'Build' }
  ];
  var RESP = [
    { k: 'freeze', name: 'Freeze capex', line: 'Stop new capacity spending now' },
    { k: 'fix', name: 'Fix structure', line: 'Change who decides and who supplies' },
    { k: 'head', name: 'Change the head', line: 'Put a new leader in charge' },
    { k: 'reset', name: 'Reset targets and rewards', line: 'Change what the team is measured and paid on' },
    { k: 'replan', name: 'Re-plan the mandate', line: "The plan's assumption has gone: set a new mandate" }
  ];
  var up = 1, dn = -1;
  function row(name, base, w, dir, dec) { return { name: name, base: base, w: w, dir: dir, dec: dec }; }
  var CELL = row('Imported cell price, Rs thousand per kWh', 9.0, 0.9, dn, 1), CONS = row('Plant construction vs plan, % points', 0, 5, dn, 0);
  var TEA = row('CTC tea auction price, Rs per kg', 220, 22, up, 0), CAPH = row('Capex vs Hold allowance, %', 100, 15, up, 0);
  var TRAV = row('Corporate travel spend, index (last year 100)', 100, 6, dn, 0), GSC = row('Guest score, out of 100', 85, 3, dn, 0);
  var OD = row('Loans 30+ days overdue, %', 3.0, 0.5, up, 1), DIS = row('Disbursals vs plan, %', 100, 10, dn, 0), COB = row('Cost of borrowing, %', 9.0, 0.4, up, 1);
  var GEN = row('Industry genset sales, change on last year, %', -3, 3, dn, 0), CASH = row('Cash released vs plan, %', 100, 8, dn, 0);
  var ONL = row('Online paying users, change on last quarter, %', 8, 3, dn, 0), REF = row('Refund requests, % of enrolments', 4.0, 1.0, up, 1), ENR = row('Enrolments vs plan, %', 100, 10, dn, 0);
  var INT = row('Imported price of the key intermediate, Rs per kg', 1200, 100, dn, 0);
  var AI = row('Imported price of the active ingredient, Rs per kg', 800, 60, dn, 0), DUES = row('Dealer dues over 90 days, % of sales', 8.0, 2.0, up, 1), DSAL = row('Sales to dealers vs plan, %', 100, 10, dn, 0);
  var ST = {};
  function add(id, ty, bmin, bmax, stake, p, m, key, half) { ST[id] = { id: id, u: +id.charAt(0), ty: ty, bmin: bmin, bmax: bmax, stake: stake, p: p, m: m, key: key, half: half }; }
  add('0.1', 'PC', 4, 8, 360, CELL, CONS, 'freeze', 'replan');
  add('0.2', 'ST', 3, 7, 180, CELL, row('Customer samples sent on time, %', 95, 5, dn, 0), 'fix', null);
  add('0.3', 'SV', 4, 8, 150, CELL, row('Engineers hired vs plan, %', 100, 10, dn, 0), 'reset', 'head');
  add('0.4', 'SB', 3, 8, 0, CELL, CONS, null, null);
  add('1.1', 'CM', 3, 8, 120, TEA, CAPH, 'freeze', 'head');
  add('1.2', 'PS', 4, 9, 160, TEA, CAPH, 'replan', null);
  add('1.3', 'LD', 3, 7, 90, TEA, row('Premium range sales vs plan, %', 100, 15, dn, 0), 'head', 'replan');
  add('1.4', 'SL', 3, 9, 0, TEA, CAPH, null, null);
  add('2.1', 'CU', 3, 8, 140, TRAV, GSC, 'reset', 'head');
  add('2.2', 'ST', 3, 7, 100, TRAV, row('Corporate bookings vs plan, %', 100, 8, dn, 0), 'fix', null);
  add('2.3', 'PS', 4, 9, 200, TRAV, row('Rooms sold vs plan, %', 100, 6, dn, 0), 'replan', null);
  add('2.4', 'SB', 4, 9, 0, TRAV, GSC, null, null);
  add('3.1', 'RK', 3, 7, 260, OD, DIS, 'reset', 'head');
  add('3.2', 'SV', 4, 8, 120, OD, row('Collections staff vs plan, %', 100, 8, dn, 0), 'reset', 'head');
  add('3.3', 'PS', 4, 9, 180, COB, DIS, 'replan', null);
  add('3.4', 'SL', 3, 9, 0, COB, DIS, null, null);
  add('4.1', 'CM', 3, 8, 110, GEN, row('Capex vs Harvest allowance, %', 100, 15, up, 0), 'freeze', 'head');
  add('4.2', 'PS', 4, 9, 150, GEN, CASH, 'replan', null);
  add('4.3', 'LD', 3, 7, 80, GEN, row('Service calls answered within 24 hours, %', 92, 4, dn, 0), 'head', 'replan');
  add('4.4', 'SB', 3, 8, 0, GEN, CASH, null, null);
  add('5.1', 'CM', 3, 8, 130, ONL, row('Spend on new centres vs plan, %', 100, 15, up, 0), 'freeze', 'head');
  add('5.2', 'CU', 3, 8, 120, ONL, row('Teacher attrition, % a year', 18, 4, up, 0), 'reset', 'head');
  add('5.3', 'RK', 4, 8, 140, REF, ENR, 'reset', 'head');
  add('5.4', 'SL', 3, 9, 0, REF, ENR, null, null);
  add('6.1', 'PC', 4, 8, 300, INT, CONS, 'freeze', 'replan');
  add('6.2', 'ST', 3, 7, 160, INT, row('New-customer trials vs plan, %', 100, 10, dn, 0), 'fix', null);
  add('6.3', 'SV', 4, 8, 170, INT, row('R&D spend vs plan, %', 100, 10, dn, 0), 'reset', 'head');
  add('6.4', 'SB', 3, 8, 0, INT, CONS, null, null);
  add('7.1', 'PC', 4, 8, 240, AI, CONS, 'freeze', 'replan');
  add('7.2', 'CU', 3, 8, 110, DUES, row('Agronomists from the acquired firm still with us, %', 100, 6, dn, 0), 'reset', 'head');
  add('7.3', 'RK', 3, 7, 200, DUES, DSAL, 'reset', 'head');
  add('7.4', 'SL', 3, 9, 0, DUES, DSAL, null, null);

  var MASTER = [[[0, 3], [1, 0], [2, 0], [3, 0], [4, 0]], [[5, 0], [6, 0], [7, 0], [0, 0], [1, 3]], [[2, 3], [3, 1], [4, 1], [5, 1], [6, 1]],
    [[7, 1], [0, 1], [1, 1], [2, 1], [3, 3]], [[4, 3], [5, 2], [6, 2], [7, 2], [0, 2]], [[1, 2], [2, 2], [3, 2], [4, 2], [5, 3]],
    [[6, 3], [7, 0], [0, 0], [1, 0], [2, 0]], [[3, 0], [4, 0], [5, 0], [6, 0], [7, 3]]];

  var TEXT = {
    generic: ['On plan.', 'No issues to report.', 'Steady month.'],
    head: {
      PC: 'Import prices are down for now. Our plant will still be the cheapest source once it is built.',
      PS: 'The market is soft this month. It should recover next quarter.',
      CM: 'We are ahead on spending because we found a good price on equipment.',
      SV: 'Profit is ahead of budget. Hiring is a little slow, but we are managing.',
      ST: 'Approvals from the central team are slow. We will catch up.',
      CU: 'Some senior people are unhappy with the new targets. That is normal in a change.',
      LD: 'The team is stretched, but I am on top of it.',
      RK: 'Growth is well ahead of plan. The rest will settle.',
      SB: 'One large customer paid late. The money is due next month.',
      SL: 'Prices jumped for a few days because of the disruption. Nothing has changed underneath.'
    },
    genuine: {
      '0.1': 'Overseas cell makers announce large new plants; analysts expect imported cell prices to stay far lower for years.',
      '6.1': 'Two overseas producers of the key intermediate double their capacity; import prices are expected to fall and stay low.',
      '7.1': 'Overseas makers of the active ingredient cut export prices sharply after a capacity build-up; the cut is expected to last.',
      '1.2': 'A poor crop in the main growing districts pushes auction prices up; traders expect high prices all season.',
      '2.3': 'Large companies cut travel budgets for the year and move meetings online.',
      '3.3': 'Banks raise lending rates to finance companies; the rise is expected to last.',
      '4.2': 'Grid power supply improves sharply in the unit’s main states; outages fall to a few hours a month.',
      '1.4': 'A one-week transport strike delays tea arrivals at auction; prices jump this week only.',
      '3.4': 'The year-end rush for funds lifts short-term borrowing costs for a few days.',
      '5.4': 'A payment gateway outage causes a wave of duplicate charges and refund requests; the gateway says it is fixed.',
      '7.4': 'A large dealer delays payments during an audit; the dealer has paid in full every past year.'
    },
    filler: ['Group HR moves the annual appraisal cycle to April.', 'The group’s new office in Gurugram opens next month.', 'Auditors begin the routine half-year review.',
      'The group wins an award for its annual report design.', 'IT moves every unit to a new email system this weekend.', 'A public holiday falls on a weekday this month.',
      'The group CFO speaks at an industry conference on capital allocation.', 'Canteen contracts are renewed at all sites.', 'Group legal reminds units to renew trademark filings due this quarter.',
      'The group’s school programme opens two new schools.', 'Board meeting dates for the year are announced.', 'Safety week runs across all plants and offices.'],
    real: {
      PC: 'The premise behind the new plant broke. The import price fell for good, so the plant would never earn its cost of capital. Premise control should stop the capex before it is sunk. The budget looked better, because cheaper imports raised this year’s margin.',
      PS: 'The plan’s main assumption changed for good. A Hold plan built on the old market cannot be fixed by working harder; it needs a new mandate.',
      CM: 'The business spent on capacity its mandate did not allow. The budget hardly moved, because capex does not hit this year’s profit. Only the milestone showed it.',
      SV: 'The head hit this year’s profit by not spending on the build. The budget looked good. The milestone showed the build falling behind. The cause is what the head is measured on.',
      ST: 'The plan was blocked by the structure: a central team decided and supplied too slowly. A new head would face the same structure.',
      CU: 'The new targets clashed with how people here work (or with the acquired firm’s ways). People left. Change what is measured and rewarded before more leave.',
      LD: 'The head could not run this mandate. The milestone slipped month after month while the notes said all was well.',
      RK: 'Growth was bought with risk. The milestone was ahead of plan and the budget looked good for three months, then the bad loans, refunds or dues arrived. Beating a target can be the warning.',
      SB: 'A one-off: a large customer paid late and paid the next month. Premise and milestone never moved. The budget alone is not a reason to act.',
      SL: 'A one-off disruption moved the premise for one month only. The news said so. Nothing underneath had changed.'
    }
  };
  var TYPE_NAMES = { PC: 'premise behind new capacity', PS: 'premise shift', CM: 'capex misfit', SV: 'starving a Build', ST: 'structure', CU: 'culture', LD: 'leadership', RK: 'growth bought with risk', SB: 'scare: a red budget', SL: 'scare: a one-month blip' };

  // Round half away from zero (same arithmetic as the design's checks); -0 shows as 0.
  function rhalf(x, dec) { var m = Math.pow(10, dec), v = Math.floor(Math.abs(x) * m + 0.5) / m; v = x >= 0 ? v : -v; return v === 0 ? 0 : v; }

  function deal(code, n) {
    var H = fnv(code), r = mulberry(H), perm = [0, 1, 2, 3, 4, 5, 6, 7], i, j, t;
    for (i = 7; i >= 1; i--) { j = Math.floor(r() * (i + 1)); t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    var m = (n - 1 + H % 8) % 8, slots = MASTER[m].map(function (pk) {
      var u = perm[pk[0]], s = pk[1] === 3 ? 3 : (pk[1] + ((H >>> (2 * pk[0])) % 3)) % 3;
      return u + '.' + (s + 1);
    });
    var r2 = mulberry(fnv(code + '|' + n + '|order'));
    for (i = 4; i >= 1; i--) { j = Math.floor(r2() * (i + 1)); t = slots[i]; slots[i] = slots[j]; slots[j] = t; }
    return { slots: slots, perm: perm, H: H, row: m };
  }

  function watch(code, n, i, sid) {
    var st = ST[sid], ty = st.ty;
    var b = st.bmin + fnv(code + '|' + n + '|' + i + '|b') % (st.bmax - st.bmin + 1);
    var r = mulberry(fnv(code + '|' + n + '|' + i)), noise = [], t;
    for (t = 1; t <= 12; t++) noise.push([2 * r() - 1, 2 * r() - 1, 2 * r() - 1]);
    var nm1 = 1 + Math.floor(12 * r()), ni1 = Math.floor(12 * r()), nm2 = 1 + Math.floor(12 * r()), ni2 = Math.floor(12 * r());
    var P = st.p, M = st.m, rows = [];
    var gm = ty === 'PC' ? b - 1 : (ty === 'PS' || ty === 'SL') ? b : null;
    var news = {};
    if (gm) news[gm] = { genuine: true, text: TEXT.genuine[sid] };
    if (nm1 !== gm) news[nm1] = { genuine: false, text: TEXT.filler[ni1] };
    if (nm2 !== gm && !news[nm2]) news[nm2] = { genuine: false, text: TEXT.filler[ni2] };
    for (t = 1; t <= 12; t++) {
      var e = noise[t - 1], d = t - b, B = 1.5 * e[0], pdev = 0.4 * e[1], mdev = 0.4 * e[2];
      if (d >= 0) {
        if (ty === 'PC') { pdev += 1.6 + 0.3 * d; B += 1.5 + 0.3 * d; }
        if (ty === 'PS') { pdev += 1.6 + 0.3 * d; if (d >= 1) B += -2 - 0.8 * (d - 1); }
        if (ty === 'CM') { mdev += 1.6 + 0.4 * d; B += -0.5; }
        if (ty === 'SV') { mdev += 1.6 + 0.4 * d; B += 2 + 0.4 * d; }
        if (ty === 'ST') { mdev += 1.6 + 0.4 * d; B += -4 - d; }
        if (ty === 'CU') { mdev += 1.6 + 0.4 * d; B += 2; }
        if (ty === 'LD') { mdev += 1.6 + 0.4 * d; B += -1; }
        if (ty === 'RK') { pdev += 1.6 + 0.3 * d; mdev -= 1.6 + 0.4 * d; B += d < 3 ? 1.5 : -4 - 2 * (d - 3); }
        if (ty === 'SB' && (d === 0 || d === 1)) B += -7;
        if (ty === 'SL' && d === 0) pdev += 1.6;
      }
      var bs = rhalf(B, 1), ps = rhalf(P.base + P.dir * pdev * P.w, P.dec), ms = rhalf(M.base + M.dir * mdev * M.w, M.dec);
      var pout = Math.abs(ps - P.base) > P.w + 1e-9, mout = Math.abs(ms - M.base) > M.w + 1e-9;
      var mside = mout ? (((ms - M.base) * M.dir > 0) ? 'behind' : 'ahead') : null;
      var note;
      if (ty === 'SB') note = (d === 0 || d === 1) ? TEXT.head.SB : TEXT.generic[t % 3];
      else if (ty === 'SL') note = d === 0 ? TEXT.head.SL : TEXT.generic[t % 3];
      else note = d >= 0 ? TEXT.head[ty] : TEXT.generic[t % 3];
      rows.push({ t: t, month: MONTHS[t - 1], B: bs, Btxt: fmtB(bs), colour: bs >= 0 ? 'green' : (bs <= -5 ? 'red' : 'amber'),
                  P: ps, Ptxt: ps.toFixed(P.dec), pout: pout, M: ms, Mtxt: ms.toFixed(M.dec), mout: mout, mside: mside,
                  note: note, news: news[t] || null });
    }
    var s = ty === 'PC' ? b - 1 : (ty === 'SB' || ty === 'SL') ? null : b;
    return { sid: sid, st: st, unit: UNITS[st.u], ty: ty, b: b, s: s, rows: rows };
  }
  function fmtB(v) { if (v === 0) return '0.0'; return (v > 0 ? '+' : '-') + Math.abs(v).toFixed(1); }

  function score(w, a, x) {
    var st = w.st;
    if (st.ty === 'SB' || st.ty === 'SL') return a ? { outcome: 'Cried wolf', points: 0, timing: 0, resp: 0 } : { outcome: 'Held steady', points: 100, timing: 0, resp: 0 };
    if (!a) return { outcome: 'Missed', points: 0, timing: 0, resp: 0 };
    if (a < w.s) return { outcome: 'Cried wolf', points: 0, timing: 0, resp: 0, early: true };
    var timing = Math.max(0, 60 - 12 * (a - w.s)), resp = x === st.key ? 40 : (x && x === st.half ? 20 : 0);
    return { outcome: timing > 0 ? 'Caught' : 'Too late', points: timing + resp, timing: timing, resp: resp, key: x === st.key };
  }
  function protectedValue(w, sc) { return Math.round(w.st.stake * sc.timing / 60); }

  function emptyRecord() { return { caught: 0, late: 0, missed: 0, wolf: 0, steady: 0, early: 0, right: 0 }; }
  function addToRecord(rec, sc) {
    if (sc.outcome === 'Caught') rec.caught++; else if (sc.outcome === 'Too late') rec.late++; else if (sc.outcome === 'Missed') rec.missed++;
    else if (sc.outcome === 'Cried wolf') { rec.wolf++; if (sc.early) rec.early++; } else if (sc.outcome === 'Held steady') rec.steady++;
    if ((sc.outcome === 'Caught' || sc.outcome === 'Too late') && sc.key) rec.right++;
    return rec;
  }

  function newCode(rand) {
    var s = 'EW-', a = new Uint32Array(6);
    if (rand) for (var i = 0; i < 6; i++) a[i] = rand(); else G.crypto.getRandomValues(a);
    for (i = 0; i < 6; i++) s += ALPHA.charAt(a[i] % 32);
    return s;
  }
  function testCode(i) { var r = mulberry(i), s = 'EW-'; for (var j = 0; j < 6; j++) s += ALPHA.charAt(Math.floor(32 * r())); return s; }

  // Carry code (S14 14.9)
  function carryCode(code, next, rec) {
    var d = code.slice(3).split('').map(function (c) { return ALPHA.indexOf(c); });
    [next, rec.caught, rec.late, rec.missed, rec.wolf, rec.steady, rec.early, rec.right].forEach(function (v) { d.push(Math.floor(v / 32), v % 32); });
    var c = 0; d.forEach(function (x, i) { c += (i + 1) * x; }); c %= 1021; d.push(Math.floor(c / 32), c % 32);
    var s = d.map(function (x) { return ALPHA.charAt(x); }).join('');
    return 'EWC1-' + s.match(/.{4}/g).join('-');
  }
  function readCarry(str) {
    var s = String(str || '').toUpperCase().replace(/[\s\-]/g, '');
    if (s.indexOf('EWC1') !== 0) return { ok: false, err: 'A carry code starts with EWC1.' };
    s = s.slice(4);
    if (s.length !== 24) return { ok: false, err: 'A carry code has 24 symbols after EWC1.' };
    var d = []; for (var i = 0; i < 24; i++) { var v = ALPHA.indexOf(s.charAt(i)); if (v < 0) return { ok: false, err: 'Codes do not use 0, O, 1 or I.' }; d.push(v); }
    var c = 0; for (i = 0; i < 22; i++) c += (i + 1) * d[i];
    if (c % 1021 !== d[22] * 32 + d[23]) return { ok: false, err: 'That carry code did not check. Look at each group again.' };
    var f = function (k) { return d[6 + 2 * k] * 32 + d[7 + 2 * k]; };
    return { ok: true, code: 'EW-' + s.slice(0, 6), next: f(0), rec: { caught: f(1), late: f(2), missed: f(3), wolf: f(4), steady: f(5), early: f(6), right: f(7) } };
  }

  G.EW = { ALPHA: ALPHA, MONTHS: MONTHS, UNITS: UNITS, RESP: RESP, ST: ST, MASTER: MASTER, TEXT: TEXT, TYPE_NAMES: TYPE_NAMES,
    fnv: fnv, mulberry: mulberry, rhalf: rhalf, deal: deal, watch: watch, score: score, protectedValue: protectedValue,
    emptyRecord: emptyRecord, addToRecord: addToRecord, newCode: newCode, testCode: testCode, carryCode: carryCode, readCarry: readCarry };
})(typeof window !== 'undefined' ? window : globalThis);
