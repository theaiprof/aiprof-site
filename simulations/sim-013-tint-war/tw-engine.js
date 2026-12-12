/* SIM-013 Tint War: the market engine (illustrative). Every rule here is printed on the cards students hold.
   This file holds no game secret: the true dealer retention is typed from the printed Dealer Census card,
   and international flow is typed from the Country Desk table the facilitator projects after every choice is locked.
   No random numbers: the same inputs always give the same outputs. */
(function (root) {
  'use strict';
  var SEG = ['P', 'E', 'T'];
  var SEGNAME = { P: 'Premium', E: 'Economy', T: 'Distemper' };
  var VOL = { P: 30, E: 40, T: 30 };
  var P0 = { P: 40, E: 22, T: 18 };
  var EPS = { P: 1.5, E: 4.0, T: 5.0 };
  var C0 = { P: 26, E: 16, T: 13 };
  var CC = [0, 0.4, 0.8, 1.3, 2.0, 2.9, 4.0];
  var QD = [0, 0.05, 0.10, 0.18, 0.30, 0.46, 0.66];
  var PF = [1.12, 1.08, 1.04, 1.00, 0.96, 0.92, 0.88];
  var DCOST = 0.3, FBCOST = 0.85, FBREACH = 0.4, FBFIXED = 10;
  var UNORG = { P: 0, E: 12, T: 22 };
  var ONBOARD = 1.0, MOM = 0.4, TV = 4, INTL_TV = 4;
  var LINE_L = 200, LINE_C = 250;                 // public board lines, printed on both firm briefs
  var RET_POINTS = [0.55, 0.70, 0.85];            // the three due-diligence card values; the page never says which is true
  var MODE_SETUP = { SUB: 100, JV: 40, LIC: 0, FRA: 20 };   // CAGE card side 2
  var FIRM = { L: 'Ilavanti', C: 'Vaikhari', K: 'Orunil' };

  // Python-compatible rounding (the check scripts use Python's round): exact ties go to even.
  // Python 3.12+ adds floats with sum() using Neumaier compensation; matching it keeps every figure equal to the reference.
  function pySum(arr) {
    var f = 0, c = 0;
    for (var i = 0; i < arr.length; i++) {
      var x = arr[i], t = f + x;
      if (Math.abs(f) >= Math.abs(x)) c += (f - t) + x; else c += (x - t) + f;
      f = t;
    }
    if (c && isFinite(c)) f += c;
    return f;
  }
  function pyRound(x, n) {
    n = n || 0;
    var a = Math.abs(x), t = a.toFixed(n + 30), dot = t.indexOf('.'), tail = t.slice(dot + 1 + n);
    if (/^50*$/.test(tail)) {               // an exact tie in the binary value: round to even, as Python does
      var head = t.slice(0, dot + 1 + n), lastDigit = +head.replace('.', '').slice(-1);
      var down = Number(head.replace(/\.$/, '')), up = Number((a + Math.pow(10, -n) / 2).toFixed(n));
      var r = lastDigit % 2 === 0 ? down : up;
      return x < 0 ? -r : r;
    }
    return Number(x.toFixed(n));
  }
  function rhu(x) { return Math.floor(x + 0.5); }   // halves round up (JavaScript Math.round), as the spec states
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function other(f) { return f === 'L' ? 'C' : 'L'; }

  function newState(gL, gC, scL, scC) {
    var s = {
      q: 0,
      F: {
        L: { reach: { P: 50, E: 50, T: 15 }, heritage: 0.20, fixed: 250, k: gL, scope: scL || 'B' },
        C: { reach: { P: 12, E: 14, T: 8 }, heritage: 0, fixed: 200, k: gC, scope: scC || 'B' },
        K: { reach: { P: 4, E: 8, T: 20 }, heritage: 0, fixed: 25, k: 3, scope: 'B' }
      },
      price: {}, fb: {}, signal: {}, rebate: { L: 0, C: 0, K: 0 }, extra: { L: 0, C: 0, K: 0 },
      streams: { L: [], C: [], K: [] }, costFrom: { L: [], C: [], K: [] }, mult: {}, noprep: {},
      owner: 'K', log: [], cum: { L: 0, C: 0, K: 0 }, losses: { L: 0, C: 0, K: 0 }, last: {}, intl: {}, pending: {}, reposition: {}
    };
    ['L', 'C', 'K'].forEach(function (f) { s.price[f] = { P: P0.P, E: P0.E, T: P0.T }; });
    ['L', 'C'].forEach(function (f) {
      var F = s.F[f], k = F.k;
      SEG.forEach(function (x) { s.price[f][x] = pyRound(P0[x] * PF[k], 2); });
      if (F.scope === 'FP') F.reach = { P: F.reach.P * 1.3, E: F.reach.E * 0.4, T: F.reach.T * 0.4 };
      if (F.scope === 'FV') F.reach = { P: F.reach.P * 0.4, E: F.reach.E * 1.3, T: F.reach.T * 1.3 };
    });
    return s;
  }

  function unitCost(s, f, x) {
    var F = s.F[f], k = F.k, extra = 0;
    extra = pySum(s.costFrom[f].filter(function (c) { return s.q >= c[0]; }).map(function (c) { return c[1]; }));
    return C0[x] - CC[k] + DCOST * (6 - k) - 0 - extra;
  }
  function appeal(s, f, x) {
    var F = s.F[f], d = 6 - F.k;
    if (x === 'P') return 1.0 + F.heritage + QD[d];
    if (x === 'E') return 1.0 + 0.4 * (F.heritage + QD[d]);
    return 1.0;
  }

  function quarter(s, eff) {
    var price = clone(s.price);
    Object.keys(eff || {}).forEach(function (key) { price[key.charAt(0)][key.charAt(1)] = eff[key]; });
    var firms = ['L', 'C', 'K'], res = { U: { vol: {} } };
    firms.forEach(function (f) { res[f] = { vol: {}, rev: 0, gm: 0 }; });
    SEG.forEach(function (x) {
      var A = {}, fbA = {}, tot = 0;
      firms.forEach(function (f) {
        var r = s.F[f].reach[x] * (s.mult[f + s.q] != null ? s.mult[f + s.q] : 1.0);
        A[f] = r * appeal(s, f, x) * Math.pow(P0[x] / price[f][x], EPS[x]);
      });
      Object.keys(s.fb).forEach(function (f) {
        var seg = s.fb[f];
        if (seg === x || (seg === 'ET' && (x === 'E' || x === 'T'))) {
          var fbp = 0.82 * P0[x];
          fbA[f] = FBREACH * s.F[f].reach[x] * 0.85 * Math.pow(P0[x] / fbp, EPS[x]);
        }
      });
      var sa = pySum(firms.map(function (f) { return A[f]; }));
      var sb = pySum(Object.keys(fbA).map(function (f) { return fbA[f]; }));
      tot = sa + sb + UNORG[x];
      firms.forEach(function (f) {
        var v = VOL[x] * A[f] / tot;
        res[f].vol[x] = v;
        res[f].rev += v * price[f][x];
        res[f].gm += v * (price[f][x] - unitCost(s, f, x));
      });
      Object.keys(fbA).forEach(function (f) {
        var v = VOL[x] * fbA[f] / tot;
        res[f].vol[x + 'fb'] = v;
        res[f].rev += v * 0.82 * P0[x];
        res[f].gm += v * (0.82 * P0[x] - FBCOST * unitCost(s, f, x));
      });
      res.U.vol[x] = VOL[x] * UNORG[x] / tot;
    });
    firms.forEach(function (f) {
      var st = pySum(s.streams[f].filter(function (a) { return s.q >= a[0]; }).map(function (a) { return a[1]; }));
      res[f].stream = st;
      res[f].profit = res[f].gm - s.F[f].fixed - s.extra[f] - s.rebate[f] * res[f].rev + st;
    });
    return res;
  }
  function shareOf(res, f) { var t = pySum(Object.keys(res[f].vol).map(function (k) { return res[f].vol[k]; })); return 100 * t / 100; }

  // ---------- cards ----------
  var CARDS = {
    FPC: { name: 'Frontal Price Cut', type: 'Offensive', seg: true, off: true, prep: true },
    FL: { name: 'Flank Push', type: 'Offensive', seg: true, off: true, prep: true },
    GU: { name: 'Guerrilla Scheme', type: 'Offensive', seg: true, off: true, prep: true },
    BY: { name: 'Bypass: Home Painting Service', type: 'Offensive', seg: false, off: true, prep: true },
    PP: { name: 'Pre-emptive Plant', type: 'Offensive', seg: false, off: true, prep: true },
    RT: { name: 'Retaliate', type: 'Defensive', seg: true, reply: true, repeat: true },
    DS: { name: 'Defend the Segment', type: 'Defensive', seg: true, reply: true, leader: true },
    FB: { name: 'Fighting Brand', type: 'Either way', seg: true, segs: ['E', 'T'], leader: true },
    LD: { name: 'Lock the Dealers', type: 'Either way', seg: false, leader: true, prep: true },
    SG: { name: 'Signal', type: 'Either way', seg: true },
    HD: { name: 'Hold', type: 'Either way', seg: false, repeat: true }
  };
  var CODES = ['HD', 'FPC', 'FL', 'GU', 'BY', 'PP', 'RT', 'DS', 'FB', 'LD', 'SG'];

  function applyCard(s, f, card, seg, prepared, eff, ctx) {
    var F = s.F[f], r = other(f), q = s.q, m, add;
    if (card === 'FPC') {
      m = prepared ? 0.88 : 0.90;
      s.price[f][seg] = pyRound(s.price[f][seg] * m, 2); ctx.cut[f] = seg; ctx.pct[f] = pyRound(1 - m, 2);
    } else if (card === 'FL') {
      add = prepared ? 13 : 10; F.reach[seg] += add; s.oneoff[f] += 40;
    } else if (card === 'GU') {
      m = prepared ? 0.89 : 0.91;
      eff[f + seg] = pyRound(s.price[f][seg] * m, 2); ctx.cut[f] = seg; ctx.gu[f] = seg; ctx.pct[f] = pyRound(1 - m, 2);
      F.reach[seg] += prepared ? 4 : 3;
    } else if (card === 'BY') {
      add = prepared ? 10 : 8; F.reach.P += add; s.extra[f] += 15;
    } else if (card === 'PP') {
      s.costFrom[f].push([q + 1, prepared ? 1.5 : 1.2]); s.oneoff[f] += 120;
    } else if (card === 'RT') {
      var tgt = ctx.cut[r] || seg;
      if (!tgt) return;
      var pct = ctx.pct[r] != null ? ctx.pct[r] : 0.10;
      if (ctx.gu[r] === tgt) eff[f + tgt] = pyRound(s.price[f][tgt] * (1 - pct), 2);
      else s.price[f][tgt] = pyRound(s.price[f][tgt] * (1 - pct), 2);
      ctx.rt[f] = tgt;
    } else if (card === 'FB') {
      s.fb[f] = seg; s.oneoff[f] += 20; s.extra[f] += FBFIXED;
    } else if (card === 'LD') {
      m = prepared ? 0.82 : 0.85;
      SEG.forEach(function (x) { s.F[r].reach[x] *= m; });
      s.rebate[f] += 0.03;
    } else if (card === 'SG') {
      s.signal[f] = [seg, q];
    } else if (card === 'DS') {
      F.reach[seg] *= 1.15; s.oneoff[f] += 20; s.extra[f] += 12;
    }
  }

  function repositionCheck(s) {
    Object.keys(s.reposition).forEach(function (f) {
      var rp = s.reposition[f];
      if (s.q === rp[0]) {
        var F = s.F[f]; F.k = rp[1];
        SEG.forEach(function (x) { s.price[f][x] = pyRound(P0[x] * PF[rp[1]], 2); });
        if (rp[2] === 'FP') { F.reach.P *= 1.2; F.reach.E *= 0.5; F.reach.T *= 0.5; }
        else if (rp[2] === 'FV') { F.reach.P *= 0.5; F.reach.E *= 1.2; F.reach.T *= 1.2; }
        delete s.reposition[f];
      }
    });
  }

  function momentum(s, res) {
    ['L', 'C'].forEach(function (f) {
      SEG.forEach(function (x) {
        var v = res[f].vol[x], lv = s.last[f + x];
        if (lv && lv > 0 && s.F[f].reach[x] > 0) s.F[f].reach[x] *= Math.pow(v / lv, MOM);
        s.last[f + x] = v;
      });
    });
    SEG.forEach(function (x) { s.F.C.reach[x] += ONBOARD; });
  }

  // One quarter. pred = the mover's hidden prediction (a card code) or null; seen = the facilitator voided it.
  function exchange(s, mover, mc, ms, pred, rc, rs, seen) {
    s.q += 1;
    s.oneoff = { L: 0, C: 0, K: 0 };
    var carry = s.carry || {}; delete s.carry;
    Object.keys(carry).forEach(function (f) { s.oneoff[f] += carry[f]; });
    repositionCheck(s);
    var ctx = { cut: {}, gu: {}, rt: {}, pct: {} }, eff = {}, rep = other(mover);
    var prepared = (pred != null && pred === rc) && !s.noprep[mover] && !seen;
    applyCard(s, mover, mc, ms, prepared, eff, ctx);
    applyCard(s, rep, rc, rs ? rs : ms, false, eff, ctx);
    ['L', 'C'].forEach(function (f) {
      var sg = s.signal[f], rv = other(f);
      if (!sg || sg[1] >= s.q) return;
      if (ctx.cut[rv] === sg[0]) {
        if (ctx.rt[f] === sg[0]) s.F[f].reach[sg[0]] *= 1.10;
        else SEG.forEach(function (x) { s.F[f].reach[x] *= 0.90; });
        delete s.signal[f];
      }
    });
    var res = quarter(s, eff);
    momentum(s, res);
    var row = { q: s.q, mover: mover, m: mc, mseg: ms || null, pred: pred == null ? null : pred, seen: !!seen, r: rc, rseg: rs || null, prepared: prepared,
      profit: {}, share: {}, vol: {}, reach: {}, price: clone(s.price), oneoff: clone(s.oneoff) };
    ['L', 'C', 'K'].forEach(function (f) {
      var p = pyRound(res[f].profit - s.oneoff[f] + 1e-9, 1);
      s.cum[f] = pyRound(s.cum[f] + p, 1);
      if (p < 0) s.losses[f] += -p;
      row.profit[f] = p;
      row.share[f] = pyRound(shareOf(res, f), 1);
      row.vol[f] = {}; Object.keys(res[f].vol).forEach(function (k) { row.vol[f][k] = res[f].vol[k]; });
      row.reach[f] = clone(s.F[f].reach);
    });
    row.share.U = pyRound(100 - row.share.L - row.share.C - row.share.K, 1);
    s.log.push(row);
    return row;
  }
  function holdQuarter(s) { return exchange(s, 'L', 'HD', null, null, 'HD', null, false); }

  function firmValue(s, f) { return pyRound(s.cum[f] + TV * s.log[s.log.length - 1].profit[f] + INTL_TV * (s.intl[f] || 0), 1); }
  function valueFrom(s, f, q0) {
    var t = pySum(s.log.filter(function (l) { return l.q >= q0; }).map(function (l) { return l.profit[f]; }));
    return t + TV * s.log[s.log.length - 1].profit[f] + INTL_TV * (s.intl[f] || 0);
  }

  // ---------- the sale of Orunil ----------
  function acquire(s, buyer, ret, price) {
    var K = s.F.K;
    if (buyer === 'L' || buyer === 'C') {
      SEG.forEach(function (x) { s.F[buyer].reach[x] += K.reach[x] * ret; });
      s.F[buyer].fixed += 15;
      s.pending[buyer] = (s.pending[buyer] || 0) + price;
      K.reach = { P: 0, E: 0, T: 0 }; K.fixed = 0;
      s.owner = buyer;
    } else if (buyer === 'O') {
      SEG.forEach(function (x) { K.reach[x] *= 1.3; });
      ['E', 'T'].forEach(function (x) { s.price.K[x] = pyRound(s.price.K[x] * 0.90, 2); });
      s.owner = 'O';
    }
  }
  function standalone(s) { return 5 * rhu(8 * s.log[s.log.length - 1].profit.K / 5); }
  function playout(st) {
    st = clone(st); var q0 = st.q + 1;
    while (st.q < 8) holdQuarter(st);
    return { L: valueFrom(st, 'L', q0), C: valueFrom(st, 'C', q0) };
  }
  function saleTable(s) {
    var base = playout(s), out = { kq3: s.log[s.log.length - 1].profit.K, S: standalone(s) };
    out.R = 5 * rhu(1.25 * out.S / 5);
    out.buy = { L: {}, C: {} }; out.D = {}; out.O = {};
    ['L', 'C'].forEach(function (b) {
      RET_POINTS.forEach(function (r) { var st = clone(s); acquire(st, b, r, 0); out.buy[b][Math.round(r * 100)] = pyRound(playout(st)[b] - base[b], 0); });
      var st2 = clone(s); acquire(st2, other(b), 0.70, 0); out.D[b] = pyRound(base[b] - playout(st2)[b], 0);
    });
    var st3 = clone(s); acquire(st3, 'O', 0, 0); var po = playout(st3);
    ['L', 'C'].forEach(function (b) { out.O[b] = pyRound(base[b] - po[b], 0); });
    return out;
  }

  // ---------- the Board Room ----------
  var CORP = {
    G1: 'Concentrated growth', G2: 'Product development', G3: 'Backward integration', G4: 'Related diversification',
    G5: 'Unrelated diversification', G6: 'International entry', G7: 'Stability', R1: 'Retrenchment', R2: 'Turnaround'
  };
  var CORPS = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'R1', 'R2'];
  function corporate(s, f, code, opt) {
    var F = s.F[f];
    function add(a) { s.pending[f] = (s.pending[f] || 0) + a; }
    if (code === 'G1') { SEG.forEach(function (x) { F.reach[x] *= 1.10; }); add(80); }
    else if (code === 'G2') { var amt = pyRound(0.20 * (F.reach.P + F.reach.E), 1); s.streams[f].push([5, amt]); add(40); }
    else if (code === 'G3') { s.costFrom[f].push([6, 1.0]); add(150); }
    else if (code === 'G4') { s.streams[f].push([6, 18.0]); add(100); s.mult[f + 4] = 0.95; }
    else if (code === 'G5') { s.streams[f].push([5, 10.0]); add(100); s.mult[f + 4] = 0.90; s.mult[f + 5] = 0.90; s.noprep[f] = true; }
    else if (code === 'G6') { add(MODE_SETUP[opt.mode]); if (opt.flow != null) { s.streams[f].push([6, opt.flow]); s.intl[f] = opt.flow; } }
    else if (code === 'G7') { F.fixed -= 8; }
    else if (code === 'R1') { F.fixed -= 30; F.reach.E *= 0.80; F.reach.T *= 0.80; }
    else if (code === 'R2') { F.fixed -= 30; F.reach.E *= 0.80; F.reach.T *= 0.80; s.reposition[f] = [5, opt.k, opt.sc]; add(40); }
  }
  function applyPending(s) { s.carry = s.pending; s.pending = {}; }

  // ---------- one market, replayed from its inputs ----------
  var SETTINGS = ['full', 'three', 'short', 'noboard', 'six'];
  var SETTING_NAME = { full: 'Full game', three: 'Three exchanges', short: 'Short game (two exchanges, no Board Room)', noboard: 'No Board Room', six: 'Six exchanges' };
  var MOVER = { 1: 'C', 2: 'L', 3: 'C', 4: 'L', 5: 'C', 6: 'L' };
  function plan(setting) {
    return {
      full: { ex: [1, 2, 3, 4], board: true }, three: { ex: [1, 2, 3], board: true }, short: { ex: [1, 2], board: false },
      noboard: { ex: [1, 2, 3, 4], board: false }, six: { ex: [1, 2, 3, 4, 5, 6], board: true }
    }[setting || 'full'];
  }

  function peaceOf(g) {
    var p = newState(g.grounds.L.k, g.grounds.C.k, g.grounds.L.sc, g.grounds.C.sc);
    while (p.q < 8) holdQuarter(p);
    var planL = pyRound(pySum([p.log[0].profit.L, p.log[1].profit.L, p.log[2].profit.L]), 1);
    return { state: p, value: { L: firmValue(p, 'L'), C: firmValue(p, 'C') }, planL: planL, q: p.log.map(function (l) { return l.profit; }) };
  }
  function boardOf(s, peace, upto) {
    var n = Math.min(upto, 3), act = 0, loss = 0, pl = 0;
    var la = [], lb = [], lc = [];
    for (var i = 0; i < n; i++) { la.push(s.log[i].profit.L); lb.push(-Math.min(0, s.log[i].profit.C)); lc.push(peace.q[i].L); }
    act = pySum(la); loss = pySum(lb); pl = pySum(lc);
    var actL = pyRound(act, 1), planL = pyRound(pl, 1), lossC = pyRound(loss, 1);
    return { quarters: n, planL: planL, actL: actL, short: pyRound(planL - actL, 1), lossC: lossC,
      renewL: n === 3 && (planL - actL) > LINE_L, renewC: n === 3 && lossC > LINE_C };
  }
  function allowedCorp(f, renew) {
    if (!renew) return ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7'];
    return f === 'L' ? ['G7', 'R1', 'R2'] : ['R1', 'R2'];
  }
  function usedCards(g, f) {
    var u = {};
    (g.ex || []).forEach(function (e) {
      if (e.mover === f) u[e.mc] = true; else u[e.rc] = true;
    });
    return u;
  }
  function deck(f) { return f === 'L' ? ['FPC', 'FL', 'GU', 'BY', 'PP', 'RT', 'DS', 'FB', 'LD', 'SG', 'HD'] : ['FPC', 'FL', 'GU', 'BY', 'PP', 'RT', 'SG', 'HD']; }
  function legal(g, f, asMover) {
    var u = usedCards(g, f);
    return deck(f).filter(function (c) {
      var C = CARDS[c];
      if (asMover && C.reply) return false;
      if (!asMover && C.off) return false;
      if (!C.repeat && u[c]) return false;
      return true;
    });
  }
  // what the replier may name: RT matches a cut automatically, otherwise names a segment
  function needsSeg(card, moverCard, moverSeg) {
    if (card === 'RT') return !(moverCard === 'FPC' || moverCard === 'GU');
    return !!CARDS[card].seg;
  }
  function segsFor(card) { return CARDS[card].segs || SEG; }

  // Replays everything known about a market and says what input is needed next.
  function replay(g) {
    var P = plan(g.setting), out = { need: null, plan: P };
    if (!g.grounds || !g.grounds.L) { out.need = { kind: 'ground', f: 'L' }; return out; }
    if (!g.grounds.C) { out.need = { kind: 'ground', f: 'C' }; return out; }
    var peace = peaceOf(g); out.peace = peace;
    var s = newState(g.grounds.L.k, g.grounds.C.k, g.grounds.L.sc, g.grounds.C.sc);
    var ex = g.ex || [], ei = 0;
    out.state = s;
    function runQ(q) {
      if (P.ex.indexOf(q) >= 0) {
        if (ei >= ex.length) { out.need = { kind: 'exchange', q: q, mover: MOVER[q] }; return false; }
        var e = ex[ei++];
        exchange(s, e.mover, e.mc, e.ms, e.pred, e.rc, e.rs, e.seen);
      } else holdQuarter(s);
      return true;
    }
    for (var q = 1; q <= 3; q++) { if (!runQ(q)) { out.board = boardOf(s, peace, s.q); return out; } }
    out.board = boardOf(s, peace, 3);
    out.q3 = clone(s);
    out.sale = saleTable(s);
    var bothOut = out.board.renewL && out.board.renewC;
    if (!g.sale) { out.need = { kind: bothOut ? 'saleAuto' : 'sale' }; return out; }
    if ((g.sale.winner === 'L' || g.sale.winner === 'C') && g.sale.census == null) { out.need = { kind: 'census' }; return out; }
    if (g.sale.winner === 'L' || g.sale.winner === 'C') acquire(s, g.sale.winner, g.sale.census / 100, g.sale.price);
    else acquire(s, 'O', 0, 0);
    if (P.board) {
      if (!g.corp || !g.corp.L || !g.corp.C) { out.need = { kind: 'corp' }; return out; }
      ['L', 'C'].forEach(function (f) {
        var c = g.corp[f], opt = c.opt ? clone(c.opt) : null;
        if (c.code === 'G6') opt.flow = (g.flow && g.flow[f] != null) ? g.flow[f] : null;
        corporate(s, f, c.code, opt);
      });
    }
    applyPending(s);
    if (!runQ(4)) return out;
    var g6 = P.board ? ['L', 'C'].filter(function (f) { return g.corp[f].code === 'G6' && !(g.flow && g.flow[f] != null); }) : [];
    if (g6.length) { out.need = { kind: 'flow', f: g6[0] }; return out; }
    for (q = 5; q <= 8; q++) if (!runQ(q)) return out;
    out.end = {
      value: { L: firmValue(s, 'L'), C: firmValue(s, 'C') }, peace: peace.value,
      change: { L: pyRound(firmValue(s, 'L') - peace.value.L, 1), C: pyRound(firmValue(s, 'C') - peace.value.C, 1) }
    };
    out.end.pool = pyRound(out.end.value.L + out.end.value.C, 1);
    out.end.peacePool = pyRound(peace.value.L + peace.value.C, 1);
    out.end.poolChange = pyRound(out.end.pool - out.end.peacePool, 1);
    out.need = { kind: 'end' };
    return out;
  }
  // This quarter only, for previews: what happens if these two cards are played now.
  function preview(g, mc, ms, rc, rs, prepared) {
    var r = replay(g); if (!r.need || r.need.kind !== 'exchange') return null;
    var s = clone(r.state), mover = r.need.mover;
    var row = exchange(s, mover, mc, ms, prepared ? rc : null, rc, rs, false);
    return row;
  }

  // ---------- market code ----------
  var A32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', LETTERS = 'ABCDEFGHJKLMNPQR';
  var SCOPES = ['B', 'FP', 'FV'], SEGS4 = [null, 'P', 'E', 'T'], COUNTRIES = ['NEP', 'UAE', 'UK'], MODES = ['SUB', 'JV', 'LIC', 'FRA'], RANGES = ['STD', 'ADP'];
  function put(n, w) { var t = ''; for (var i = 0; i < w; i++) { t = A32.charAt(n % 32) + t; n = Math.floor(n / 32); } return t; }
  function take(str, pos, w) { var n = 0; for (var i = 0; i < w; i++) { var c = A32.indexOf(str.charAt(pos + i)); if (c < 0) throw new Error('bad'); n = n * 32 + c; } return n; }
  function check(body) { var t = 0; for (var i = 0; i < body.length; i++) t += (i + 1) * (A32.indexOf(body.charAt(i)) + 1); return A32.charAt(t % 32); }
  function encode(g) {
    var ex = g.ex || [], hasSale = !!(g.sale && (g.sale.winner === 'O' || g.sale.census != null)), hasCorp = !!(g.corp && g.corp.L && g.corp.C);
    var b = put(LETTERS.indexOf(g.letter || 'A'), 1) + put(SETTINGS.indexOf(g.setting || 'full') + (g.pg ? 8 : 0), 1) +
      put(ex.length + (hasSale ? 8 : 0) + (hasCorp ? 16 : 0), 1);
    if (!g.grounds || !g.grounds.C) return null;
    ['L', 'C'].forEach(function (f) { b += put(g.grounds[f].k * 3 + SCOPES.indexOf(g.grounds[f].sc), 1); });
    ex.forEach(function (e) {
      var pc = (e.seen || e.pred == null) ? 11 : CODES.indexOf(e.pred);
      b += put(((CODES.indexOf(e.mc) * 4 + SEGS4.indexOf(e.ms || null)) * 12 + pc) * 44 + CODES.indexOf(e.rc) * 4 + SEGS4.indexOf(e.rs || null), 3);
    });
    if (hasSale) {
      var w = ['L', 'C', 'O'].indexOf(g.sale.winner);
      b += put(w * 10000 + Math.round((g.sale.price || 0) / 5), 3) + put(g.sale.census == null ? 101 : g.sale.census, 2);
    }
    if (hasCorp) ['L', 'C'].forEach(function (f) {
      var c = g.corp[f], o = 0;
      if (c.code === 'G6') o = COUNTRIES.indexOf(c.opt.c) * 8 + MODES.indexOf(c.opt.mode) * 2 + RANGES.indexOf(c.opt.rng);
      if (c.code === 'R2') o = c.opt.k * 3 + SCOPES.indexOf(c.opt.sc);
      var fl = (g.flow && g.flow[f] != null) ? Math.round(g.flow[f] * 10) : 1023;
      b += put(CORPS.indexOf(c.code) * 24 + o, 2) + put(fl, 2);
    });
    return b + check(b);
  }
  function groups(code) { return code ? code.match(/.{1,4}/g).join(' ') : ''; }
  function decode(text) {
    var t = String(text || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    try {
      if (t.length < 6) throw new Error('short');
      var body = t.slice(0, -1); if (check(body) !== t.slice(-1)) return { ok: false, msg: 'This code did not check out. Look at each character again.' };
      var p = 0, g = {};
      g.letter = LETTERS.charAt(take(body, p, 1)); p += 1;
      var st = take(body, p, 1); p += 1; g.setting = SETTINGS[st % 8]; g.pg = st >= 8; if (!g.setting) throw new Error('setting');
      var fl = take(body, p, 1); p += 1; var nEx = fl % 8, hasSale = !!(fl & 8), hasCorp = !!(fl & 16);
      g.grounds = {};
      ['L', 'C'].forEach(function (f) { var v = take(body, p, 1); p += 1; g.grounds[f] = { k: Math.floor(v / 3), sc: SCOPES[v % 3] }; if (g.grounds[f].k > 6) throw new Error('k'); });
      g.ex = [];
      var P = plan(g.setting);
      for (var i = 0; i < nEx; i++) {
        var n = take(body, p, 3); p += 3;
        var r = n % 44, rest = Math.floor(n / 44), pc = rest % 12, m = Math.floor(rest / 12);
        var q = P.ex[i];
        g.ex.push({ q: q, mover: MOVER[q], mc: CODES[Math.floor(m / 4)], ms: SEGS4[m % 4], pred: pc === 11 ? null : CODES[pc], seen: pc === 11, rc: CODES[Math.floor(r / 4)], rs: SEGS4[r % 4] });
      }
      if (hasSale) {
        var sv = take(body, p, 3); p += 3; var cs = take(body, p, 2); p += 2;
        g.sale = { winner: ['L', 'C', 'O'][Math.floor(sv / 10000)], price: (sv % 10000) * 5, census: cs === 101 ? null : cs };
      }
      if (hasCorp) {
        g.corp = {}; g.flow = {};
        ['L', 'C'].forEach(function (f) {
          var v = take(body, p, 2); p += 2; var fv = take(body, p, 2); p += 2;
          var code = CORPS[Math.floor(v / 24)], o = v % 24, opt = null;
          if (code === 'G6') opt = { c: COUNTRIES[Math.floor(o / 8)], mode: MODES[Math.floor(o / 2) % 4], rng: RANGES[o % 2] };
          if (code === 'R2') opt = { k: Math.floor(o / 3), sc: SCOPES[o % 3] };
          g.corp[f] = { code: code, opt: opt };
          if (fv !== 1023) g.flow[f] = fv / 10;
        });
      }
      if (p !== body.length) throw new Error('length');
      return { ok: true, g: g };
    } catch (e) { return { ok: false, msg: 'This code could not be read. Check it against the Quarter Log.' }; }
  }

  root.TW = {
    SEG: SEG, SEGNAME: SEGNAME, VOL: VOL, P0: P0, CC: CC, QD: QD, PF: PF, LINE_L: LINE_L, LINE_C: LINE_C, RET_POINTS: RET_POINTS,
    MODE_SETUP: MODE_SETUP, FIRM: FIRM, CARDS: CARDS, CODES: CODES, CORP: CORP, CORPS: CORPS, SETTINGS: SETTINGS, SETTING_NAME: SETTING_NAME,
    MOVER: MOVER, LETTERS: LETTERS, COUNTRIES: COUNTRIES, MODES: MODES, RANGES: RANGES, SCOPES: SCOPES,
    pyRound: pyRound, pySum: pySum, rhu: rhu, clone: clone, other: other, newState: newState, exchange: exchange, holdQuarter: holdQuarter,
    playout: playout, unitCost: unitCost, appeal: appeal, firmValue: firmValue, valueFrom: valueFrom, acquire: acquire, standalone: standalone, saleTable: saleTable,
    corporate: corporate, applyPending: applyPending, plan: plan, peaceOf: peaceOf, boardOf: boardOf, allowedCorp: allowedCorp,
    legal: legal, deck: deck, needsSeg: needsSeg, segsFor: segsFor, usedCards: usedCards, replay: replay, preview: preview,
    encode: encode, decode: decode, groups: groups
  };
})(typeof window !== 'undefined' ? window : globalThis);
