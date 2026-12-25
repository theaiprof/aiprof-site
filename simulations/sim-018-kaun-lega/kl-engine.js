/* SIM-018 Kaun Lega? Shared engine (S06). Pure functions, no data: plan codes, dealing, targets and reach,
   the buyer's score, the purchase decision, three months later, room numbers, diagnosis and the result payload.
   Deterministic: there is no random seed. The people come only from the private pack loaded on the laptop.
   Needs kl-labels.js first. MIT licence. */
(function (G) {
  'use strict';
  var L = G.KLL;
  var E = {};
  var ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  E.ALPHA = ALPHA;

  // ------------------------------------------------------------ conditions
  E.condIndex = function (v, val) { return 1 + L.VARS[v - 1].offset + (val - 1); };
  E.condOf = function (idx) {
    if (!idx || idx < 1 || idx > L.MAXCOND) return null;
    for (var i = L.VARS.length - 1; i >= 0; i--) {
      var V = L.VARS[i];
      if (idx - 1 >= V.offset) {
        var val = idx - 1 - V.offset + 1;
        if (val > V.values.length) return null;
        return { v: V.v, val: val };
      }
    }
    return null;
  };
  E.condLabel = function (idx) { var c = E.condOf(idx); return c ? L.VARS[c.v - 1].name + ': ' + L.VARS[c.v - 1].values[c.val - 1] : ''; };
  E.targetWords = function (conds) {
    var subj = 'People', parts = [];
    conds.forEach(function (idx) {
      var c = E.condOf(idx); if (!c) return;
      if (c.v === 2) subj = c.val === 1 ? 'Women' : 'Men';
      else parts.push(L.PHRASE[c.v][c.val - 1]);
    });
    if (!parts.length) return subj === 'People' ? 'Everyone' : subj;
    return subj + ' ' + parts.join(', ');
  };

  // ------------------------------------------------------------ plan code (S06 6.12)
  E.clean = function (s) {
    return String(s || '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  };
  function nibbleCheck(payload) { // payload < 2^44
    var sum = 0, p = payload;
    for (var i = 11; i >= 1; i--) { var n = p % 16; sum += i * n; p = Math.floor(p / 16); }
    return sum % 64;
  }
  E.planPayload = function (plan) {
    var c = plan.cond.concat([0, 0, 0]).slice(0, 3), cl = plan.claims.concat([0, 0, 0]).slice(0, 3);
    var fields = [[plan.team, 5], [c[0], 6], [c[1], 6], [c[2], 6], [plan.est / 5, 5], [plan.basis, 4], [cl[0], 3], [cl[1], 3], [cl[2], 3], [plan.proof, 3]];
    var x = 0;
    fields.forEach(function (f) { x = x * Math.pow(2, f[1]) + f[0]; });
    return x;
  };
  E.encodePlan = function (plan) {
    var err = E.planProblem(plan); if (err) throw new Error(err);
    var payload = E.planPayload(plan), full = payload * 64 + nibbleCheck(payload), s = '';
    for (var i = 0; i < 10; i++) { s = ALPHA.charAt(full % 32) + s; full = Math.floor(full / 32); }
    return s.slice(0, 5) + '-' + s.slice(5);
  };
  E.planProblem = function (plan) {
    if (!plan) return 'No plan.';
    if (!(plan.team >= 1 && plan.team <= 18)) return 'Team must be 1 to 18.';
    if (!plan.cond || !plan.cond.length) return 'Choose at least one condition.';
    if (plan.cond.length > 3) return 'Three conditions at most.';
    var vs = {};
    for (var i = 0; i < plan.cond.length; i++) {
      var c = E.condOf(plan.cond[i]); if (!c) return 'A condition is not on the list.';
      if (vs[c.v]) return 'Each variable can be used once.'; vs[c.v] = 1;
    }
    if (!(plan.est >= 0 && plan.est <= 100 && plan.est % 5 === 0)) return 'Estimate must be 0 to 100 in steps of 5.';
    if (!(plan.basis >= 0 && plan.basis <= 13)) return 'Choose a positioning basis.';
    if (!plan.claims || plan.claims.length < 1 || plan.claims.length > 3) return 'Choose one to three claims.';
    var seen = {};
    for (i = 0; i < plan.claims.length; i++) {
      var b = plan.claims[i]; if (!(b >= 1 && b <= 6) || seen[b]) return 'Claims must be different benefits.'; seen[b] = 1;
    }
    if (!(plan.proof >= 1 && plan.proof <= 7)) return 'Choose one proof.';
    return '';
  };
  E.decodePlan = function (code) {
    var s = E.clean(code);
    if (s.length !== 10) return { ok: false, err: 'A plan code has 10 characters.' };
    var full = 0;
    for (var i = 0; i < 10; i++) {
      var k = ALPHA.indexOf(s.charAt(i));
      if (k < 0) return { ok: false, err: 'This code did not check. Read it again from the phone.' };
      full = full * 32 + k;
    }
    var check = full % 64, payload = Math.floor(full / 64);
    if (nibbleCheck(payload) !== check) return { ok: false, err: 'This code did not check. Read it again from the phone.' };
    var widths = [5, 6, 6, 6, 5, 4, 3, 3, 3, 3], vals = [], p = payload;
    for (i = widths.length - 1; i >= 0; i--) { var m = Math.pow(2, widths[i]); vals.unshift(p % m); p = Math.floor(p / m); }
    var team = vals[0], conds = [vals[1], vals[2], vals[3]], est = vals[4], basis = vals[5], cl = [vals[6], vals[7], vals[8]], proof = vals[9];
    var bad = { ok: false, err: 'This code did not check. Read it again from the phone.' };
    if (team < 1 || team > 18 || est > 20 || basis > 13 || proof < 1 || proof > 7) return bad;
    var cond = [], gap = false;
    for (i = 0; i < 3; i++) { if (conds[i] === 0) gap = true; else { if (gap || conds[i] > L.MAXCOND) return bad; cond.push(conds[i]); } }
    var claims = []; gap = false;
    for (i = 0; i < 3; i++) { if (cl[i] === 0) gap = true; else { if (gap || cl[i] > 6) return bad; claims.push(cl[i]); } }
    var plan = { team: team, cond: cond, est: est * 5, basis: basis, claims: claims, proof: proof };
    if (E.planProblem(plan)) return bad;
    return { ok: true, plan: plan, code: E.encodePlan(plan) };
  };
  E.statement = function (plan) {
    var cw = plan.claims.map(function (b) { return L.BENEFITS[b - 1].words; });
    var claimTxt = cw[0] + (cw[1] ? ', and ' + cw[1] : '') + (cw[2] ? ', and ' + cw[2] : '');
    return 'For ' + E.targetWords(plan.cond).replace(/^([A-Z])/, function (m) { return m.toLowerCase(); }) +
      ', Team ' + plan.team + '\u2019s badge is the electric scooter that ' + claimTxt + ' because ' + L.FACTS[plan.proof - 1].because + '.';
  };

  // ------------------------------------------------------------ dealing (S06 6.2)
  function ageBand(a) { return a <= 25 ? 1 : a <= 40 ? 2 : a <= 60 ? 3 : 4; }
  function kmBand(k) { return k < 25 ? 1 : k <= 75 ? 2 : 3; }
  E.ageBand = ageBand; E.kmBand = kmBand;
  // identity of source badge s (1 to 90)
  E.identity = function (pack, s) {
    var base = pack.personas[(s - 1) % 30];
    var c = {}; for (var k in base) c[k] = base[k];
    c.baseId = base.id;
    if (s > 30) {
      var t = null; for (var i = 0; i < pack.twins.length; i++) if (pack.twins[i].badge === s) { t = pack.twins[i]; break; }
      if (!t) throw new Error('No twin for badge ' + s);
      c.name = t.name; c.age = t.age; c.km = t.km;
    }
    return c;
  };
  // opts: {skip:[badges], twinFirst:bool}. Returns the dealt cards in badge order.
  E.deal = function (pack, N, opts) {
    opts = opts || {};
    var skip = {}; (opts.skip || []).forEach(function (b) { skip[b] = 1; });
    var out = [];
    for (var b = 1; b <= N; b++) {
      if (skip[b]) continue;
      var s = opts.twinFirst ? ((b - 1 + 30) % 90) + 1 : b;
      var c = E.identity(pack, s);
      c.badge = b; c.src = s;
      c.ab = ageBand(c.age); c.kb = kmBand(c.km); c.gb = c.g === 'W' ? 1 : 2;
      out.push(c);
    }
    return out;
  };
  function codeNum(x) { return +String(x).slice(1); }
  E.fieldValue = function (c, v) {
    switch (v) {
      case 1: return c.ab; case 2: return c.gb; case 3: return codeNum(c.inc); case 4: return codeNum(c.occ);
      case 5: return codeNum(c.town); case 6: return c.kb; case 7: return codeNum(c.use); case 8: return codeNum(c.cur);
      case 9: return { E: 1, W: 2, S: 3 }[c.att]; case 10: return codeNum(c.pri); case 11: return codeNum(c.ready);
    }
    return 0;
  };
  E.showOfHands = function (cards, v, val) {
    var n = 0; cards.forEach(function (c) { if (E.fieldValue(c, v) === val) n++; });
    return { count: n, of: cards.length, pct: cards.length ? Math.round(100 * n / cards.length) : 0 };
  };
  E.segCounts = function (cards) {
    var o = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 }; cards.forEach(function (c) { o[c.seg]++; }); return o;
  };

  // ------------------------------------------------------------ target and reach (S06 6.5)
  E.inTarget = function (c, plan) {
    for (var i = 0; i < plan.cond.length; i++) { var k = E.condOf(plan.cond[i]); if (E.fieldValue(c, k.v) !== k.val) return false; }
    return true;
  };
  E.needsOnly = function (plan) {
    return plan.cond.every(function (idx) { return E.condOf(idx).v >= 9; });
  };
  E.target = function (cards, plan) { return cards.filter(function (c) { return E.inTarget(c, plan); }); };
  E.reached = function (cards, plan) {
    var T = E.target(cards, plan);
    if (!E.needsOnly(plan)) return T;
    return T.filter(function (c, i) { return (i + plan.team) % 2 === 0; });
  };

  // ------------------------------------------------------------ score (S06 6.6)
  var WEIGHTS = { 1: [3], 2: [3, 1.5], 3: [2, 1, 1] };
  function bnum(x) { return codeNum(x); }
  E.score = function (c, plan) {
    var k = plan.claims.length, w = WEIGHTS[k], s = 0, pri = bnum(c.pri), sec = bnum(c.sec);
    plan.claims.forEach(function (b, j) {
      var m = b === pri ? 1 : b === sec ? 0.5 : 0;
      var belief = L.SUPPORTS[plan.proof].indexOf(b) >= 0 ? 1 : { E: 1, W: 0.5, S: 0 }[c.att];
      s += w[j] * m * belief;
    });
    var has = function (b) { return plan.claims.indexOf(b) >= 0; };
    if ((has(1) && has(6)) || (has(4) && has(5))) s -= 1;
    var bi = L.basisInfo(plan.basis);
    if (bi.t === 'P1') s += (c.att === 'E') ? -0.5 : 0.5;
    else if (bi.t === 'P3') s += codeNum(c.use) === bi.p ? 1 : -0.5;
    else if (bi.t === 'P4') s += codeNum(c.occ) === bi.p ? 1 : -0.5;
    else if (bi.t === 'P5') s += c.att === 'S' ? -0.5 : (c.cur === 'c2' ? 1 : 0);
    return s;
  };

  // ------------------------------------------------------------ the market (S06 6.7, 6.8)
  // plans: object or array of plans (one per team). Returns {cards, outcomes:[...], byTeam:{t:{T,R}}}.
  E.run = function (cards, plansIn) {
    var plans = {}, teams = [];
    (Array.isArray(plansIn) ? plansIn : Object.keys(plansIn).map(function (k) { return plansIn[k]; })).forEach(function (p) {
      if (p) { plans[p.team] = p; }
    });
    teams = Object.keys(plans).map(Number).sort(function (a, b) { return a - b; });
    var T = {}, R = {};
    teams.forEach(function (t) {
      T[t] = {}; R[t] = {};
      E.target(cards, plans[t]).forEach(function (c) { T[t][c.badge] = 1; });
      E.reached(cards, plans[t]).forEach(function (c) { R[t][c.badge] = 1; });
    });
    var outcomes = cards.map(function (c) {
      var o = { badge: c.badge, scores: {}, outcome: null, team: null, liked: null, post: null };
      var reach = teams.filter(function (t) { return R[t][c.badge]; });
      reach.forEach(function (t) { o.scores[t] = E.score(c, plans[t]); });
      if (!reach.length) { o.outcome = 'UNREACHED'; return o; }
      var beat = reach.filter(function (t) { return o.scores[t] > c.base; });
      if (!beat.length) { o.outcome = 'OLD'; return o; }
      var pri = bnum(c.pri);
      beat.sort(function (a, b) {
        return (o.scores[b] - o.scores[a]) ||
          ((plans[b].claims[0] === pri ? 1 : 0) - (plans[a].claims[0] === pri ? 1 : 0)) ||
          (plans[a].claims.length - plans[b].claims.length) || (a - b);
      });
      var fav = beat[0];
      if (c.ready === 'r3') { o.outcome = 'NOTYET'; o.liked = fav; return o; }
      var winner = fav;
      if (c.dec !== 'Self') {
        var need = bnum(c.decNeed);
        var gate = beat.filter(function (t) { return plans[t].claims.indexOf(need) >= 0; });
        if (!gate.length) { o.outcome = 'FAMILY'; o.liked = fav; return o; }
        winner = gate[0];
      }
      o.outcome = 'BOUGHT'; o.team = winner;
      var claimed = plans[winner].claims.indexOf(pri) >= 0;
      o.post = c.perf === 'Short' ? (claimed ? 'MISLED' : 'DISAPPOINTED') : c.perf === 'Exceeds' ? 'DELIGHTED' : 'SATISFIED';
      if (o.post === 'MISLED') o.misledClaim = L.BENEFITS[pri - 1].words;
      return o;
    });
    return { cards: cards, plans: plans, teams: teams, T: T, R: R, outcomes: outcomes };
  };

  E.diagnosis = function (plan, targetCards) {
    var has = function (b) { return plan.claims.indexOf(b) >= 0; };
    if ((has(1) && has(6)) || (has(4) && has(5))) return 2;
    if (L.SUPPORTS[plan.proof].indexOf(plan.claims[0]) < 0) return 3;
    if (plan.claims.length === 3) return 1;
    var n = targetCards.filter(function (c) { return bnum(c.pri) === plan.claims[0]; }).length;
    if (!targetCards.length || n / targetCards.length < 0.4) return 4;
    return 0;
  };

  var SEGS = ['A', 'B', 'C', 'D', 'E', 'F'];
  E.SEGS = SEGS;
  // Team result (S06 6.11). Returns an object and the 30-number payload.
  E.teamResult = function (res, t, teamsInSession) {
    var cards = res.cards, plan = res.plans[t], byBadge = {};
    res.outcomes.forEach(function (o) { byBadge[o.badge] = o; });
    var r = { version: 1, team: t, N: cards.length, size: 0, est: plan ? plan.est : 0, reached: 0, modal: 0, modalCount: 0, crowd: 0,
      you: 0, rival: 0, old: 0, family: 0, notyet: 0, unreached: 0, buyers: [0, 0, 0, 0, 0, 0],
      delighted: 0, satisfied: 0, disappointed: 0, misled: 0, statedB1: 0, realB1: 0, diag: 4, vetoes: 0, noPlan: !plan };
    res.outcomes.forEach(function (o) {
      if (o.outcome === 'FAMILY' && o.liked === t) r.vetoes++;
      if (o.outcome === 'BOUGHT' && o.team === t) {
        var c = cards.filter(function (x) { return x.badge === o.badge; })[0];
        r.buyers[SEGS.indexOf(c.seg)]++;
        r[o.post.toLowerCase()]++;
      }
    });
    if (plan) {
      var TT = cards.filter(function (c) { return res.T[t][c.badge]; });
      r.size = TT.length;
      r.reached = cards.filter(function (c) { return res.R[t][c.badge]; }).length;
      var sc = [0, 0, 0, 0, 0, 0];
      TT.forEach(function (c) {
        sc[SEGS.indexOf(c.seg)]++;
        var other = res.teams.some(function (u) { return u !== t && res.T[u][c.badge]; });
        if (other) r.crowd++;
        var o = byBadge[c.badge];
        if (o.outcome === 'BOUGHT') { if (o.team === t) r.you++; else r.rival++; }
        else if (o.outcome === 'OLD') r.old++;
        else if (o.outcome === 'FAMILY') r.family++;
        else if (o.outcome === 'NOTYET') r.notyet++;
        else r.unreached++;
        if (c.stated === 'b1') { r.statedB1++; if (c.pri === 'b1') r.realB1++; }
      });
      var best = 0; for (var i = 1; i < 6; i++) if (sc[i] > sc[best]) best = i;
      r.modal = best; r.modalCount = sc[best];
      r.diag = E.diagnosis(plan, TT);
    }
    r.payload = E.resultPayload(r);
    return r;
  };
  E.payloadFields = function (r) {
    return [r.version, r.team, r.N, r.size, r.est, r.reached, r.modal, r.modalCount, r.crowd, r.you, r.rival, r.old, r.family, r.notyet, r.unreached]
      .concat(r.buyers).concat([r.delighted, r.satisfied, r.disappointed, r.misled, r.statedB1, r.realB1, r.diag, r.vetoes]);
  };
  E.payloadCheck = function (xs) { var s = 0; for (var i = 0; i < 29; i++) s += (i + 1) * xs[i]; return s % 97; };
  E.resultPayload = function (r) { var xs = E.payloadFields(r); xs.push(E.payloadCheck(xs)); return xs.join('.'); };
  E.readPayload = function (str) {
    var s = String(str || '').replace(/^.*#r=/, '').replace(/^r=/, '').trim();
    if (!/^\d+(\.\d+){29}$/.test(s)) return { ok: false, err: 'That result did not read. Scan again.' };
    var xs = s.split('.').map(Number);
    if (E.payloadCheck(xs) !== xs[29] || xs[0] !== 1) return { ok: false, err: 'That result did not read. Scan again.' };
    var k = ['version', 'team', 'N', 'size', 'est', 'reached', 'modal', 'modalCount', 'crowd', 'you', 'rival', 'old', 'family', 'notyet', 'unreached'];
    var r = {}; k.forEach(function (n, i) { r[n] = xs[i]; });
    r.buyers = xs.slice(15, 21);
    ['delighted', 'satisfied', 'disappointed', 'misled', 'statedB1', 'realB1', 'diag', 'vetoes'].forEach(function (n, i) { r[n] = xs[21 + i]; });
    if (r.team < 1 || r.team > 18 || r.diag > 4 || r.modal > 5) return { ok: false, err: 'That result did not read. Scan again.' };
    return { ok: true, r: r, payload: s };
  };

  // ------------------------------------------------------------ room numbers (S06 6.9)
  E.purity = function (cards, v) {
    var groups = {};
    cards.forEach(function (c) { var k = E.fieldValue(c, v); (groups[k] = groups[k] || { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 })[c.seg]++; });
    var sum = 0; Object.keys(groups).forEach(function (k) { var g = groups[k]; sum += Math.max(g.A, g.B, g.C, g.D, g.E, g.F); });
    return cards.length ? sum / cards.length : 0;
  };
  E.bestDemographic = function (cards) {
    var best = 0; for (var v = 1; v <= 5; v++) best = Math.max(best, E.purity(cards, v)); return best;
  };
  E.statedReal = function (cards) {
    var st = [0, 0, 0, 0, 0, 0], re = [0, 0, 0, 0, 0, 0];
    cards.forEach(function (c) { st[bnum(c.stated) - 1]++; re[bnum(c.pri) - 1]++; });
    return { stated: st, real: re };
  };
  E.chain = function (res) {
    var o = { UNREACHED: 0, NOTYET: 0, OLD: 0, FAMILY: 0, BOUGHT: 0, DELIGHTED: 0, SATISFIED: 0, DISAPPOINTED: 0, MISLED: 0 };
    res.outcomes.forEach(function (x) { o[x.outcome]++; if (x.post) o[x.post]++; });
    return o;
  };
  E.factorCounts = function (cards, line) {
    var o = { Cu: 0, So: 0, Pe: 0, Ps: 0, '-': 0 };
    cards.forEach(function (c) { o[c.factors[line]]++; });
    return o;
  };
  E.segmentMap = function (res) {
    var cards = res.cards;
    return SEGS.map(function (s) {
      var mine = cards.filter(function (c) { return c.seg === s; });
      var ages = [0, 0, 0, 0], gen = [0, 0], town = [0, 0, 0];
      mine.forEach(function (c) { ages[c.ab - 1]++; gen[c.gb - 1]++; town[codeNum(c.town) - 1]++; });
      var crowd = res.teams.filter(function (t) {
        var n = mine.filter(function (c) { return res.T[t][c.badge]; }).length;
        return mine.length && n * 3 >= mine.length;
      });
      return { seg: s, count: mine.length, share: cards.length ? mine.length / cards.length : 0, badges: mine.map(function (c) { return c.badge; }),
        ages: ages, gender: gen, town: town, crowd: crowd };
    });
  };

  // Reference plans used by the Test run (the six plans of S06 6.13; plans are not secret).
  E.TEST_PLANS = [
    { team: 1, cond: [E.condIndex(7, 3)], est: 20, claims: [3, 5], proof: 4, basis: 5 },
    { team: 2, cond: [E.condIndex(1, 1)], est: 35, claims: [4], proof: 5, basis: 8 },
    { team: 3, cond: [E.condIndex(7, 2)], est: 15, claims: [2], proof: 2, basis: 1 },
    { team: 4, cond: [E.condIndex(6, 2), E.condIndex(8, 2)], est: 35, claims: [1, 3], proof: 1, basis: 2 },
    { team: 5, cond: [E.condIndex(10, 1)], est: 40, claims: [1, 3, 5], proof: 1, basis: 1 },
    { team: 6, cond: [E.condIndex(1, 1), E.condIndex(7, 4)], est: 15, claims: [4, 3], proof: 5, basis: 8 }
  ];

  G.KL = E;
})(typeof window !== 'undefined' ? window : globalThis);
