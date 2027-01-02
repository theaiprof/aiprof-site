/* SIM-051 Pull the Card: one day in a three-station samosa kitchen, run tray by tray. Time in minutes, money in ₹; fictional. MIT licence. */
(function(root){
  var P = {day:480, price:15, ing:5, wages:1900, t:[0.2, 0.36, 0.22], hand:1, fresh:45, plan:1100, early:45, earlyPay:200,
    stops:[[90, 108, 0], [205, 220, 2], [270, 284, 1]], faults:[130, 335], tasteAt:[0, 240, 420], check:0.7,
    help:{pay:450, t:0.27}, fillHelp:{pay:450, t:0.14}, scoop:250, inspector:700, K:{A:1, B:4, C:12}, Q:{A:10, B:30, C:60}};
  // buyers a minute: steady day, then the evening rush
  function rate(t){ return t < 0 ? 0 : t < 240 ? 1.1 : t < 330 ? 1.8 : t < 420 ? 2.8 : 1.6; }
  function sim(c, level){
    var pg = level === 'PG', help = pg ? c.help : 'A', fix = pg ? c.fix : 'A', q = P.Q[c.tray], K = P.K[c.cards], push = c.signal === 'A';
    var t0 = c.signal === 'C' ? -P.early : 0, T = P.t.slice();
    if (help === 'B') T[0] = P.fillHelp.t; if (help === 'C') T[1] = P.help.t;
    var per = T.map(function(x){ return x * q + P.hand + (c.taste === 'B' ? P.check : 0); });
    var faults = fix === 'B' ? P.faults.slice(1) : P.faults.slice();
    var S = [[], [], []], F = [[], [], []], trays = [], found = [], fi = 0, badFrom = null, detect = null, free = [t0, t0, t0];
    function begin(s, t){ // a station cannot work through its stoppage
      P.stops.forEach(function(x){ if (x[2] === s && t + per[s] > x[0] && t < x[1]) t = x[1]; }); return t;
    }
    // counter: minute by minute, oldest first; cold samosas are thrown
    var stock = [], sold = 0, cold = 0, lost = 0, clock = t0, carry = 0, emptyAt = [], hist = [], maxWait = 0;
    function counterTo(t){
      for (; clock < Math.min(t, P.day); clock++){
        while (stock.length && clock - stock[0].at > P.fresh){ cold += stock[0].n; emptyAt.push(clock); stock.shift(); }
        carry += rate(clock); var want = Math.floor(carry); carry -= want;
        while (want > 0 && stock.length && stock[0].at <= clock){ var k = Math.min(want, stock[0].n); stock[0].n -= k; sold += k; want -= k; if (!stock[0].n){ emptyAt.push(clock + 1); stock.shift(); } }
        lost += want;
      }
    }
    var out = 0, scrap = 0, j, planTrays = Math.ceil(P.plan / q), idx = [[], [], []];
    for (j = 0; j < 400; j++){
      if (push && j >= planTrays) break;
      var a = free[0];
      if (!push && idx[1].length >= K) a = Math.max(a, S[1][idx[1].length - K]); // wait for an empty tray to come back
      if (a >= P.day - 15) break;
      a = begin(0, a);
      if (a >= P.day - 15) break;
      if (badFrom === null && fi < faults.length && a >= faults[fi]){ badFrom = a; detect = null; fi++; }
      var bad = badFrom !== null;
      if (bad && detect !== null && a >= detect){ bad = false; badFrom = null; }
      free[0] = a + per[0]; F[0][j] = free[0];
      var tr = {bad:bad, at:a};
      // fold
      var b = Math.max(F[0][j], free[1]);
      if (!push && idx[2].length >= K) b = Math.max(b, S[2][idx[2].length - K]);
      b = begin(1, b);
      if (bad && detect === null && (c.taste === 'B' || fix === 'C')) detect = b;
      if (bad && detect === null && c.taste === 'C'){ var n = P.tasteAt.filter(function(x){ return x > badFrom; })[0]; detect = n === undefined ? P.day : n; }
      if (bad && detect !== null && b >= detect){ scrap += q; tr.scrap = true; trays.push(tr); continue; }
      S[1].push(b); idx[1].push(j); free[1] = b + per[1];
      // fry, pulled by space on the counter
      var d = Math.max(free[1], free[2]);
      if (!push){ var onCounter = out - emptyAt.length; if (onCounter >= K){ var guard = 0; while (out - emptyAt.length >= K && clock < P.day && guard++ < 2000){ counterTo(clock + 1); } d = Math.max(d, clock); } }
      d = begin(2, d);
      if (bad && detect !== null && d >= detect){ scrap += q; tr.scrap = true; trays.push(tr); continue; }
      S[2].push(d); idx[2].push(j); free[2] = d + per[2];
      if (bad){ if (detect === null) detect = free[2]; scrap += q; tr.scrap = true; trays.push(tr); continue; }
      trays.push(tr); tr.done = free[2];
      counterTo(Math.floor(free[2]));
      if (free[2] < P.day){ stock.push({n:q, at:Math.ceil(free[2])}); out++; } else { tr.late = true; }
    }
    counterTo(P.day);
    var left = stock.reduce(function(x, s){ return x + s.n; }, 0) + trays.filter(function(x){ return x.late; }).length * q;
    var made = trays.length * q, lead = trays.filter(function(x){ return x.done && !x.late; }), wait = lead.reduce(function(x, y){ return x + y.done - y.at; }, 0) / Math.max(1, lead.length);
    var wasted = scrap + cold + left;
    var pay = P.wages + (c.signal === 'C' ? P.earlyPay : 0) + (help !== 'A' ? P.help.pay : 0) + (fix === 'B' ? P.scoop : fix === 'C' ? P.inspector : 0);
    var profit = sold * P.price - made * P.ing - pay;
    return {m:{profit:profit, sold:sold, made:made, scrap:scrap, cold:cold, left:left, lost:lost, wait:wait, pay:pay, wasted:wasted, q:q, K:K, push:push}};
  }
  root.PULL = {P:P, sim:sim, rate:rate};
})(typeof window !== 'undefined' ? window : globalThis);
