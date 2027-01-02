/* SIM-053 Groups That Were Not There: real k-means on two invented customer lists. The second list has no groups in it. Money in ₹; fictional. MIT licence. */
(function(root){
  function rng(s){ return function(){ s = (s * 48271) % 2147483647; return s / 2147483647; }; }
  function norm(r){ return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()); }
  var P = {offers:{A:15, B:55, C:90}, wrong:-20, perOffer:250, flat:12, topGain:0, check:300, trial:200, trialA:38, fam2:{wrong:-4, one:14, ask:24}};
  var TY = {A:{n:24, v:10, vs:1.3, s:190, ss:65, name:'Daily coffee'}, B:{n:18, v:2, vs:0.8, s:210, ss:65, name:'Once in a while'}, C:{n:18, v:4, vs:1.2, s:820, ss:110, name:'Big basket'}};
  var old = [], fresh = [], r1 = rng(20271), r2 = rng(7777);
  Object.keys(TY).forEach(function(k){ var t = TY[k]; for (var i = 0; i < t.n; i++) old.push({v:Math.max(1, Math.round((t.v + norm(r1) * t.vs) * 2) / 2), s:Math.max(40, Math.round((t.s + norm(r1) * t.ss) / 10) * 10), ty:k}); });
  for (var i = 0; i < 60; i++) fresh.push({v:Math.round((1 + r2() * 11) * 2) / 2, s:Math.round((60 + r2() * 940) / 10) * 10, ty:'-'});
  function stat(a){ var m = a.reduce(function(x, y){ return x + y; }, 0) / a.length; return {m:m, sd:Math.sqrt(a.reduce(function(x, y){ return x + (y - m) * (y - m); }, 0) / a.length)}; }
  function feats(D, scale){
    if (scale === 'C') return D.map(function(d){ return [0, d.s]; });
    if (scale === 'A') return D.map(function(d){ return [d.v, d.s]; });
    var V = stat(D.map(function(d){ return d.v; })), S = stat(D.map(function(d){ return d.s; }));
    return D.map(function(d){ return [(d.v - V.m) / V.sd, (d.s - S.m) / S.sd]; });
  }
  function d2(a, b){ var x = a[0] - b[0], y = a[1] - b[1]; return x * x + y * y; }
  function nearest(p, C){ var b = 0; C.forEach(function(c, i){ if (d2(p, c) < d2(p, C[b])) b = i; }); return b; }
  function once(X, k, seed){
    var r = rng(seed), C = [], used = {}; while (C.length < k){ var i = Math.floor(r() * X.length); if (!used[i]){ used[i] = 1; C.push(X[i].slice()); } }
    var lab = [], it = 0, ch = true;
    while (ch && it++ < 100){ ch = false; X.forEach(function(p, i){ var n = nearest(p, C); if (n !== lab[i]){ lab[i] = n; ch = true; } });
      C = C.map(function(c, j){ var q = X.filter(function(_, i){ return lab[i] === j; }); return q.length ? [stat(q.map(function(a){ return a[0]; })).m, stat(q.map(function(a){ return a[1]; })).m] : c; }); }
    return {lab:lab, C:C, sse:X.reduce(function(s, p, i){ return s + d2(p, C[lab[i]]); }, 0)};
  }
  function kmeans(X, k, starts, seed){ var best = null; for (var i = 0; i < starts; i++){ var z = once(X, k, seed + i * 101); if (!best || z.sse < best.sse) best = z; } return best; }
  function share(X, k){ var one = kmeans(X, 1, 1, 5).sse; return 1 - kmeans(X, k, 20, 5).sse / one; }
  // split the list in two, group each half, then see how often the two answers agree about pairs of customers (1 = always, 0 = no better than chance)
  function agree(X, k){
    var a = X.filter(function(_, i){ return i % 2 === 0; }), b = X.filter(function(_, i){ return i % 2; }), A = kmeans(a, k, 20, 5).C, B = kmeans(b, k, 20, 5).C;
    var la = X.map(function(p){ return nearest(p, A); }), lb = X.map(function(p){ return nearest(p, B); }), n = X.length, T = {}, ra = {}, rb = {};
    for (var i = 0; i < n; i++){ T[la[i] + '|' + lb[i]] = (T[la[i] + '|' + lb[i]] || 0) + 1; ra[la[i]] = (ra[la[i]] || 0) + 1; rb[lb[i]] = (rb[lb[i]] || 0) + 1; }
    function c2(o){ return Object.keys(o).reduce(function(s, q){ return s + o[q] * (o[q] - 1) / 2; }, 0); }
    var t = c2(T), x = c2(ra), y = c2(rb), e = x * y / (n * (n - 1) / 2); return (t - e) / ((x + y) / 2 - e);
  }
  var K = {A:2, B:3, C:6}, memo = {};
  function groups(which, scale, k, starts){ var id = [which, scale, k, starts].join(); return memo[id] || (memo[id] = kmeans(feats(which === 'old' ? old : fresh, scale), k, starts, 42)); }
  function agreeNew(scale, k){ var id = 'a' + scale + k; return id in memo ? memo[id] : (memo[id] = agree(feats(fresh, scale), k)); }
  function sim(c, level){
    var pg = level === 'PG', starts = pg && c.starts === 'A' ? 1 : 20, trial = pg ? c.trial : 'A', k = K[c.k], g = groups('old', c.scale, k, starts), G = [], gain = 0, used = {};
    for (var j = 0; j < k; j++){
      var mem = old.filter(function(_, i){ return g.lab[i] === j; }); if (!mem.length) continue;
      var n = {A:0, B:0, C:0}; mem.forEach(function(x){ n[x.ty]++; });
      var top = ['A', 'B', 'C'].sort(function(a, b){ return n[b] - n[a]; })[0];
      G.push({n:mem.length, mix:n, top:top, v:stat(mem.map(function(x){ return x.v; })).m, s:stat(mem.map(function(x){ return x.s; })).m});
    }
    var hit = 0, offers = 0, rich = G.slice().sort(function(a, b){ return b.s - a.s; })[0];
    if (c.offer === 'A'){ gain = old.length * P.flat; offers = 1; }
    else G.forEach(function(x){
      if (c.offer === 'C' && x !== rich) return;
      offers++; var worth = Object.assign({}, P.offers); if (trial === 'B') worth.A = P.trialA;
      hit += x.mix[x.top]; gain += x.mix[x.top] * worth[x.top] + (x.n - x.mix[x.top]) * P.wrong;
    });
    var cost = offers * P.perOffer + (trial === 'B' ? P.trial : trial === 'C' ? 100 : 0);
    var steady = agreeNew(c.scale, k), fooled = c.branch === 'B' && steady > 0.5; // the two halves agreed, so the groups are believed
    var ghost = 60 * P.fam2.wrong - k * P.perOffer, b2 = c.branch === 'A' ? ghost : c.branch === 'B' ? (fooled ? ghost - P.check : 60 * P.fam2.ask - P.check - P.perOffer) : 60 * P.fam2.one - P.perOffer;
    return {m:{total:gain - cost + b2, first:gain - cost, second:b2, hit:c.offer === 'A' ? 0 : hit, offers:offers, fooled:fooled, G:G, k:k, g:g, starts:starts}};
  }
  root.GROUPS = {P:P, TY:TY, old:old, fresh:fresh, K:K, sim:sim, groups:groups, feats:feats, share:share, agree:agree, kmeans:kmeans};
})(typeof window !== 'undefined' ? window : globalThis);
