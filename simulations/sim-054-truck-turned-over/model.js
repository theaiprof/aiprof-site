/* SIM-054 When the Truck Turned Over: one load of mangoes, one contract, six accidents and one bankrupt buyer. Simplified from the Sale of Goods Act, 1930 (ss. 20-26, 39, 45-54). ₹; fictional. MIT licence. */
(function(root){
  var V = 400000, P = {V:V,
    price:{own:{A:-9000, B:-4500, C:0}, risk:{A:0, B:-5000, C:5000}, doc:{A:0, B:-2000, C:0}, pay:{A:0, B:-3500, C:5000}}, reserve:100000, weight:3,
    cover:{A:0, B:8500, C:15000},
    pts:[{id:'sort', n:'In your shed, crates not yet sorted', p:0.004}, {id:'mark', n:'Sorted and marked for the buyer, waiting for the truck', p:0.004}, {id:'load', n:'Just after the truck is loaded and leaves your gate', p:0.003},
      {id:'road', n:'On the road: the truck turns over', p:0.015}, {id:'gate', n:'At the buyer’s gate: he makes the truck wait two days', p:0.008}, {id:'store', n:'In the buyer’s cold store, accepted, not yet paid for', p:0.005}],
    bust:0.03, unpaid:0.05};
  // who owns the load at each of the six points (true = buyer)
  function owner(c){
    var from = c.own === 'A' ? 1 : c.own === 'B' ? 2 : 5;
    if (c.doc === 'B') from = 6; // receipt to your own order: you keep the right of disposal until he pays
    return P.pts.map(function(_, i){ return i >= from; });
  }
  function sim(c, level){
    var pg = level === 'PG', pay = pg ? c.pay : 'A', act = pg ? c.act : 'A', cc = Object.assign({}, c);
    if (pay === 'C' && c.doc === 'B') cc.released = true; // a cheque for next month releases the receipt at the gate
    var own = owner(cc), ix = {}, adv = pay === 'B' ? 0.5 : 0;
    if (cc.released) own[5] = true;
    var rows = P.pts.map(function(pt, i){
      var buyer = own[i], why = buyer ? 'ownership had passed' : 'you still owned the load', argued = false;
      if (c.risk === 'B'){ buyer = i >= 2; why = 'your contract says so'; }
      if (c.risk === 'C'){ buyer = i >= 5; why = 'your contract says so'; }
      if (i === 0){ buyer = false; why = 'nothing was set aside for him yet'; }
      if (pt.id === 'gate' && !buyer){ if (c.risk === 'C'){ argued = true; why = 'your clause says you, but his delay caused it'; } else { buyer = true; why = 'his delay caused the loss'; } }
      var mine = buyer ? V * 0.08 * (1 - adv) : argued ? V * 0.5 : V; // even when he must pay, collecting costs something
      var ins = !buyer && ((c.cover === 'B' && (pt.id === 'road' || pt.id === 'load')) || (c.cover === 'C' && i >= 1));
      if (ins) mine = Math.min(mine, V * 0.05);
      return {n:pt.n, p:pt.p, own:own[i] ? 'Buyer' : 'You', buyer:buyer, argued:argued, ins:ins, mine:mine, why:why};
    });
    // the buyer goes bankrupt while the truck is moving and the price is unpaid
    var held = c.doc === 'B' && pay !== 'C', rec;
    if (act === 'A') rec = held ? 0.80 : c.doc === 'C' ? 0.60 : 0.70;       // stop the truck, take the load back, resell
    if (act === 'B') rec = held ? 0.55 : 0.15;                                // let it go and claim with the other creditors
    if (act === 'C') rec = held ? 0.70 : 0.50;                                // sell it at once to a stranger
    var open = V * (1 - adv), bust = open * (1 - rec) , unpaid = pay === 'C' ? V * 0.45 : held ? V * 0.04 * (1 - adv) : V * 0.35 * (1 - adv), pu = pay === 'C' ? 0.07 : P.unpaid;
    var price = V + P.price.own[c.own] + P.price.risk[c.risk] + P.price.doc[c.doc] + P.price.pay[pay];
    var loss = rows.reduce(function(s, r){ return s + r.p * (r.mine + Math.max(0, r.mine - P.reserve) * (P.weight - 1)); }, 0), net = price - P.cover[c.cover] - loss - P.bust * bust - pu * unpaid;
    return {m:{net:net, gap:V - net, price:price, cover:P.cover[c.cover], loss:loss, bust:bust, unpaid:unpaid, pu:pu, rows:rows, worst:Math.max.apply(null, rows.slice(1).map(function(r){ return r.mine; })), mineN:rows.filter(function(r){ return !r.buyer && !r.ins; }).length, held:held}};
  }
  root.TRUCK = {P:P, sim:sim};
})(typeof window !== 'undefined' ? window : globalThis);
