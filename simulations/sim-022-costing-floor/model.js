/* SIM-022 Costing Floor: one month at a steel tiffin factory where press time is the scarce resource. Figures in ₹; fictional. MIT licence. */
(function(root){
  var P = {
    press:26000, overhead:780000, lidMin:0.5, lidExtra:6,
    prods:[
      {id:'S', n:'School box', price:140, vc:92, min:1, d:6000},
      {id:'R', n:'Round tiffin', price:180, vc:110, min:2, d:5000},
      {id:'O', n:'Office carrier', price:320, vc:200, min:5, d:3000}
    ],
    order:{n:2000, price:145, vc:104, min:2},
    drop:45000, up:0.10, lost:0.20,
    small:{orders:60, units:1500, setup:1500, fee:1000, leave:0.2},
    ot:{min:4000, cost:10}, hire:{min:10000, cost:110000}
  };
  function sim(c, level){
    var pg = level === 'PG', small = pg ? c.small : 'A', shift = pg ? c.shift : 'A', ix = [];
    var ps = P.prods.map(function(p){ return Object.assign({}, p); }), S = ps[0], O = ps[2];
    // small printed orders are part of the school-box demand
    var so = P.small, orders = so.orders, fee = 0;
    if (small === 'B'){ S.d -= so.units; orders = 0; }
    if (small === 'C'){ S.d -= so.units * so.leave; orders = so.orders * (1 - so.leave); fee = orders * so.fee; }
    var setup = orders * so.setup;
    if (c.keep === 'A') O.d = 0;
    if (c.keep === 'C'){ O.price = Math.round(O.price * (1 + P.up)); O.d = Math.round(O.d * (1 - P.lost)); }
    ps.forEach(function(p){ p.cm = p.price - p.vc; p.pm = p.cm / p.min; });
    var on = c.order === 'B' ? P.order.n : c.order === 'C' ? P.order.n / 2 : 0;
    var cap = P.press + (shift === 'B' ? P.ot.min : shift === 'C' ? P.hire.min : 0);
    var need = on * P.order.min + ps.reduce(function(a, p){ return a + p.d * p.min; }, 0);
    var lidsAll = on + ps.reduce(function(a, p){ return a + p.d; }, 0), short0 = Math.max(0, need - cap);
    var lids = c.lids === 'A' ? 0 : c.lids === 'C' ? lidsAll : Math.min(lidsAll, Math.ceil(short0 / P.lidMin));
    var freed = lids * P.lidMin, avail = cap + freed - on * P.order.min, reg = need - on * P.order.min, gap = Math.max(0, reg - avail);
    // the export-style order is promised first; the rest of the press time goes to regular products by the chosen rule
    if (c.rank === 'C'){ var k = Math.min(1, avail / reg); ps.forEach(function(p){ p.made = Math.floor(p.d * k); }); }
    else {
      var left = avail;
      ps.slice().sort(function(a, b){ return c.rank === 'A' ? b.cm - a.cm : b.pm - a.pm; }).forEach(function(p){ p.made = Math.max(0, Math.min(p.d, Math.floor(left / p.min))); left -= p.made * p.min; });
    }
    var used = on * P.order.min + ps.reduce(function(a, p){ return a + p.made * p.min; }, 0) - freed, spare = Math.max(0, cap - used);
    var regular = ps.reduce(function(a, p){ return a + p.made * p.cm; }, 0), ocm = on * (P.order.price - P.order.vc), lidCost = lids * P.lidExtra;
    var shiftCost = shift === 'B' ? Math.min(P.ot.min, Math.max(0, used - P.press)) * P.ot.cost : shift === 'C' ? P.hire.cost : 0;
    var saved = c.keep === 'A' ? P.drop : 0;
    var profit = regular + ocm + fee + saved - lidCost - setup - shiftCost - P.overhead;
    if (gap > 0 && c.rank !== 'B') ix.push({id:'wrong-ranking', bad:true});
    if (gap <= 0) ix.push({id:'no-queue', bad:false});
    if (c.keep === 'A') ix.push({id:'dropped', bad:true});
    if (c.keep === 'C') ix.push({id:'priced-bottleneck', bad:false});
    if (on && gap > 0) ix.push({id:'order-displaces', bad:true});
    if (on && gap <= 0) ix.push({id:'order-fits', bad:false});
    if (c.lids === 'C' && spare > 1000) ix.push({id:'lids-overbought', bad:true});
    if (c.lids === 'A' && gap > 0) ix.push({id:'lids-choke', bad:true});
    if (!on && spare > 3000) ix.push({id:'idle-press', bad:true});
    if (pg){
      if (small === 'A') ix.push({id:'cross-subsidy', bad:true});
      if (small === 'C') ix.push({id:'fee-works', bad:false});
      if (shift === 'C' && spare > 3000) ix.push({id:'press-unused', bad:true});
      if (shift !== 'A' && c.lids === 'C') ix.push({id:'paid-twice', bad:true});
    }
    var m = {profit:profit, regular:regular, ocm:ocm, lidCost:lidCost, lids:lids, setup:setup, fee:fee, shiftCost:shiftCost, saved:saved, gap:gap, spare:spare, used:used, cap:cap, need:need, short0:short0, on:on, ps:ps, util:used / cap, lost:ps.reduce(function(a, p){ return a + p.d - p.made; }, 0)};
    return {m:m, ix:ix};
  }
  root.COSTFLOOR = {P:P, sim:sim};
})(typeof window !== 'undefined' ? window : globalThis);
