/* SIM-008 Capital Call: capital budgeting model for a family pickle business. Figures in ₹ lakh; fictional. MIT licence. */
(function(root){
  var P = {
    budget:50, trueRate:0.12, tax:0.25, loanRate:0.10, loanYears:5, distress:6,
    projects:[
      {id:'P1', n:'New mango-pickle line', cost:20, cf:[8, 8, 7, 5, 3]},
      {id:'P2', n:'Solar power and automated bottling', cost:40, cf:[6, 9, 11, 12, 12, 12, 12]},
      {id:'P3', n:'Export packaging upgrade', cost:10, cf:[5, 5, 3]},
      {id:'P4', n:'Cold-storage room', cost:30, cf:[5, 5, 5, 5, 5, 5, 5, 5, 5, 5]}
    ],
    rate:{A:0.08, B:0.12, C:0.18}, fc:{A:1.25, B:1, C:0.85}, cutoff:4,
    p2:{hi:1.4, lo:0.6, pilotCost:8, pilotCf:1.5, expand:34}
  };
  function npv(cost, cf, r){ return cf.reduce(function(s, x, i){ return s + x / Math.pow(1 + r, i + 1); }, -cost); }
  function irr(cost, cf){ var lo = -0.9, hi = 1; for (var i = 0; i < 80; i++){ var m = (lo + hi) / 2; if (npv(cost, cf, m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; }
  function payback(cost, cf){ var s = 0; for (var i = 0; i < cf.length; i++){ if (s + cf[i] >= cost) return i + (cost - s) / cf[i]; s += cf[i]; } return 99; }
  function scale(cf, k){ return cf.map(function(x){ return x * k; }); }
  function subsets(){ var out = []; for (var m = 1; m < 16; m++) out.push(P.projects.filter(function(_, i){ return m & (1 << i); })); return out; }
  function select(rule, r, k, budget){
    var ps = P.projects.map(function(p){ var cf = scale(p.cf, k); return {p:p, npv:npv(p.cost, cf, r), irr:irr(p.cost, cf), pb:payback(p.cost, cf)}; });
    var chosen = [], spent = 0;
    if (rule === 'B'){
      var best = [], bv = 0;
      subsets().forEach(function(s){ var c = s.reduce(function(a, p){ return a + p.cost; }, 0); if (c > budget) return;
        var v = s.reduce(function(a, p){ return a + ps.filter(function(x){ return x.p === p; })[0].npv; }, 0);
        if (s.every(function(p){ return ps.filter(function(x){ return x.p === p; })[0].npv > 0; }) && v > bv){ bv = v; best = s; } });
      chosen = best;
    } else {
      var order = ps.slice().sort(rule === 'A' ? function(a, b){ return a.pb - b.pb; } : function(a, b){ return b.irr - a.irr; });
      order.forEach(function(x){ var ok = rule === 'A' ? x.pb <= P.cutoff : x.irr > r; if (ok && spent + x.p.cost <= budget){ chosen.push(x.p); spent += x.p.cost; } });
    }
    return {chosen:chosen, est:ps};
  }
  function annuity(r, n){ return (1 - Math.pow(1 + r, -n)) / r; }
  function sim(c, level){
    var pg = level === 'PG', limit = pg ? c.limit : 'A', commit = pg ? c.commit : 'A', ix = [];
    var budget = limit === 'B' ? 80 : limit === 'C' ? 40 : P.budget;
    var s = select(c.rule, P.rate[c.rate], P.fc[c.fc], budget), chosen = s.chosen;
    var invested = chosen.reduce(function(a, p){ return a + p.cost; }, 0), hasP2 = chosen.some(function(p){ return p.id === 'P2'; });
    var trueNpv = 0, y1 = 0, rows = [];
    chosen.forEach(function(p){
      var v = npv(p.cost, p.cf, P.trueRate), cost = p.cost, cf1 = p.cf[0];
      if (p.id === 'P2' && pg){
        var base = npv(0, p.cf, P.trueRate), rest = base - p.cf[0] / (1 + P.trueRate);
        if (commit === 'B'){ v = -P.p2.pilotCost + P.p2.pilotCf * annuity(P.trueRate, 7) + 0.5 * (P.p2.hi * rest - P.p2.expand / (1 + P.trueRate)); cost = P.p2.pilotCost; cf1 = P.p2.pilotCf; }
        else if (commit === 'C'){ v = 0.5 * (P.p2.hi * base - p.cost) / (1 + P.trueRate); cost = 0; cf1 = 0; }
      }
      trueNpv += v; y1 += cf1; rows.push({p:p, v:v, cost:cost});
    });
    var spentNow = rows.reduce(function(a, x){ return a + x.cost; }, 0);
    // financing: debt share of what is spent now (extra borrowing under limit B is always debt)
    var share = c.fin === 'A' ? 0 : c.fin === 'B' ? 0.5 : 1;
    var debt = Math.min(spentNow, P.budget) * share + Math.max(0, spentNow - P.budget);
    var emi = debt ? debt / annuity(P.loanRate + (c.fin === 'C' ? 0.03 : 0), P.loanYears) : 0, dscr = emi ? y1 / emi : 99;
    var shield = debt * P.loanRate * P.tax * annuity(P.trueRate, P.loanYears) * 0.55;
    // banks charge 3% more when the promoters put in no money of their own
    var premium = c.fin === 'C' ? debt * 0.03 * (1 - P.tax) * annuity(P.trueRate, P.loanYears) * 0.55 : 0;
    var distress = dscr < 1.25 ? P.distress : 0;
    var value = trueNpv + shield - premium - distress;
    var wrongRate = c.rate !== 'B', wrongFc = c.fc !== 'B';
    if (c.rule === 'C' && !hasP2) ix.push({id:'irr-small', bad:true});
    if (c.rule === 'A' && !hasP2) ix.push({id:'payback-short', bad:true});
    if (chosen.some(function(p){ return p.id === 'P4'; })) ix.push({id:'negative-npv', bad:true});
    if (c.rate === 'C' && !hasP2 && c.rule === 'B') ix.push({id:'hurdle-too-high', bad:true});
    if (c.fc === 'C' && !hasP2 && c.rule === 'B') ix.push({id:'too-cautious', bad:true});
    if (distress) ix.push({id:'debt-squeeze', bad:true});
    if (c.rule === 'B' && hasP2 && !wrongRate && !wrongFc) ix.push({id:'sound-process', bad:false});
    if (c.rule === 'B' && hasP2 && (wrongRate || wrongFc) && !chosen.some(function(p){ return p.id === 'P4'; })) ix.push({id:'right-wrong-reasons', bad:true});
    if (pg){
      if (hasP2 && commit === 'B') ix.push({id:'option-value', bad:false});
      if (hasP2 && commit === 'A') ix.push({id:'all-in', bad:true});
      if (!hasP2 && commit !== 'A') ix.push({id:'no-p2', bad:true});
      if (limit === 'B' && distress) ix.push({id:'overreach', bad:true});
      if (limit === 'B' && !distress && invested > P.budget) ix.push({id:'relaxed-rationing', bad:false});
    }
    var score = value - (wrongRate ? 1 : 0) - (wrongFc ? 1 : 0) - (c.rule !== 'B' ? 0.5 : 0);
    var m = {score:score, premium:premium, value:value, trueNpv:trueNpv, shield:shield, distress:distress, invested:invested, spentNow:spentNow, debt:debt, emi:emi, dscr:dscr, y1:y1,
      chosen:chosen.map(function(p){ return p.id; }), rows:rows, est:s.est, wrongRate:wrongRate, wrongFc:wrongFc, hasP2:hasP2, budget:budget};
    return {m:m, ix:ix};
  }
  root.CAPCALL = {P:P, sim:sim, npv:npv, irr:irr, payback:payback};
})(typeof window !== 'undefined' ? window : globalThis);
