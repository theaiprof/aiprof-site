/* SIM-052 The Rare Fault: one shift at a spice packing line with a leak detector that is right 95% of the time. Expected values; ₹; fictional. MIT licence. */
(function(root){
  var P = {lines:[{n:'Line 3', packs:2000, leak:0.04}, {n:'Other lines', packs:8000, leak:0.0025}],
    dial:{A:{s:0.99, f:0.12}, B:{s:0.95, f:0.05}, C:{s:0.70, f:0.005}}, good:45, leakCost:180, run:0.15,
    hand:{s:0.92, f:0.04, cost:4}, again:{s:0.97, f:0.90, cost:0.5},
    alarm:{stop:4000, p:0.05, never:9000, late:1200}, fix:{cost:500, leak:0.005}, lease:{cost:1900, s:0.99, f:0.01}};
  function sim(c, level){
    var pg = level === 'PG', inv = pg ? c.invest : 'A', al = pg ? c.alarm : null, d = Object.assign({}, P.dial[c.dial]);
    if (inv === 'C') d = {s:P.lease.s, f:P.lease.f};
    var L = P.lines.map(function(x, i){ return {n:x.n, packs:x.packs, leak:inv === 'B' && i === 0 ? P.fix.leak : x.leak, share:c.where === 'A' ? 1 : c.where === 'B' ? (i === 0 ? 1 : 0) : 0.1}; });
    var checked = 0, tp = 0, fp = 0, leaks = 0, v = 0;
    L.forEach(function(x){ var n = x.packs * x.share, bad = n * x.leak, ok = n - bad; checked += n; leaks += x.packs * x.leak; tp += bad * d.s; fp += ok * d.f; v += bad * d.s * (1 - d.s) + ok * d.f * (1 - d.f); });
    var beeps = tp + fp, post = tp / beeps, tp2 = tp, fp2 = fp, second = 0;
    if (c.act === 'B'){ tp2 = tp * P.again.s; fp2 = fp * P.again.f; second = beeps * P.again.cost; }
    if (c.act === 'C'){ tp2 = tp * P.hand.s; fp2 = fp * P.hand.f; second = beeps * P.hand.cost; }
    var out = leaks - tp2, costGood = fp2 * P.good, costOut = out * P.leakCost, run = checked * P.run, invCost = inv === 'B' ? P.fix.cost : inv === 'C' ? P.lease.cost : 0;
    var A = P.alarm, stop = 0;
    if (pg) stop = al === 'A' ? 0.16 * (1 - A.p) * A.stop : al === 'B' ? 0.0013 * A.stop + A.p * A.late : A.p * A.never;
    var total = costGood + costOut + run + second + invCost + stop;
    return {m:{total:total, beeps:beeps, tp:tp, fp:fp, post:post, post2:tp2 / (tp2 + fp2), thrown:fp2, caught:tp2, out:out, leaks:leaks, checked:checked, costGood:costGood, costOut:costOut, run:run, second:second, invCost:invCost, stop:stop, sd:Math.sqrt(v), d:d, L:L}};
  }
  root.RARE = {P:P, sim:sim};
})(typeof window !== 'undefined' ? window : globalThis);
