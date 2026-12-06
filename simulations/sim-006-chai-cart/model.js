/* SIM-006 Chai Cart Economics: model only (shared by config.js and tests). Fictional figures. MIT licence. */
(function(root){
  var P = {
    days: 150, rivalDays: 100, months: 6, base: 420, vc: 5,
    price: {A:10, B:12, C:15},
    product: {A:{n:'Plain cutting chai', mult:1, e:1.8, vc:0, fixed:0, add:0, d:0},
              B:{n:'Signature masala chai', mult:1.2, e:1.0, vc:1.0, fixed:0, add:0, d:1.3},
              C:{n:'Chai with bun-maska', mult:1.05, e:1.7, vc:0, fixed:4000, add:1.0, d:0.5}},
    scale: {A:{n:'Small', cap:300, fixed:8000, vc:0}, B:{n:'Big', cap:650, fixed:26000, vc:0}, C:{n:'Medium, bulk buying', cap:430, fixed:14000, vc:-0.8}},
    spot: {A:{n:'Main gate', mult:1, rent:12000}, B:{n:'Side gate', mult:0.62, rent:5000}, C:{n:'Hostel lane, evenings too', mult:0.9, rent:7000}},
    rivalPrice: 10, k: 0.25
  };
  function demand(price, c){ var pr = P.product[c.product], sp = P.spot[c.spot]; return P.base * sp.mult * pr.mult * Math.pow(price / 10, -pr.e); }
  function share(you, rival, d){ return 1 / (1 + Math.exp(-(d + P.k * (rival - you)))); }
  function sim(c, level){
    var pr = P.product[c.product], sc = P.scale[c.scale], sp = P.spot[c.spot];
    var price = P.price[c.price], vc = P.vc + pr.vc + sc.vc, cap = sc.cap;
    var fixedM = sc.fixed + sp.rent + pr.fixed, out = {ix:[]};
    // phase 1: whole market (UG: all 150 days; PG: first 50 days before the rival)
    var d1 = level === 'PG' ? P.days - P.rivalDays : P.days;
    function day(pPaid, q){ var sold = Math.min(q, cap); return {q:q, sold:sold, rev:sold * pPaid, contrib:sold * (pPaid - vc + pr.add)}; }
    var seg = [], qWant = demand(price, c);
    var disc = level === 'PG' ? c.disc : 'A';
    function withDisc(p, base){
      // PG lever 6: how the price is charged.
      if (disc === 'A') return day(p, base(p));
      if (disc === 'B'){ // student-ID discount: 80% of buyers are students, more price-sensitive; visitors and staff pay full price
        var ps = Math.max(p - 2, 8), qs = 0.8 * base(ps) * 1.05, qo = 0.2 * base(p) * 0.85, q = qs + qo, sold = Math.min(q, cap), f = q ? sold / q : 0;
        return {q:q, sold:sold, rev:f * (qs * ps + qo * p), contrib:f * (qs * (ps - vc + pr.add) + qo * (p - vc + pr.add))};
      }
      // C: off-peak price (2-4 pm, ₹3 off): new afternoon buyers only fill idle capacity; some regulars shift
      var main = base(p), spare = Math.max(0, cap - main), extra = Math.min(0.12 * base(p - 3), spare), shift = 0.12 * main;
      var sold = Math.min(main, cap) + extra, rv = (Math.min(main, cap) - shift) * p + shift * (p - 3) + extra * (p - 3);
      return {q:main + 0.12 * base(p - 3), sold:sold, rev:rv, contrib:rv - sold * (vc - pr.add)};
    }
    var a = withDisc(price, function(p){ return demand(p, c); });
    seg.push({days:d1, r:a});
    var rivalLoss = 0;
    if (level === 'PG'){
      // the rival cart opens opposite at ₹10 plain chai for the last 100 days
      var you = price, rv = P.rivalPrice, war = false;
      if (c.rival === 'A') you = Math.min(price, 10);
      if (c.rival === 'C'){ you = Math.max(price - 2, 8); rv = 8; war = true; }
      var s = share(you, rv, pr.d), mkt = function(p){ return demand((p + rv) / 2, c) * 1.25 * s; };
      var b = withDisc(you, mkt);
      seg.push({days:P.rivalDays, r:b, share:s, you:you, rv:rv, war:war});
    }
    var sold = 0, want = 0, rev = 0, contrib = 0, days = 0;
    seg.forEach(function(g){ sold += g.r.sold * g.days; want += g.r.q * g.days; rev += g.r.rev * g.days; contrib += g.r.contrib * g.days; days += g.days; });
    var fixed = fixedM * P.months, profit = contrib - fixed;
    var turned = Math.max(0, want - sold) / want, util = sold / (cap * days);
    var unitContrib = price - vc + pr.add, bePerDay = (fixedM * P.months / P.days) / unitContrib;
    out.m = {profit:profit, rev:rev, sold:sold, perDay:sold / days, turned:turned, util:util, price:price, vc:vc, cap:cap, fixed:fixed, contrib:contrib,
             be:bePerDay, wantDay:qWant, e:pr.e, share:seg[1] ? seg[1].share : 1, war:seg[1] ? seg[1].war : false, you2:seg[1] ? seg[1].you : price};
    var m = out.m;
    // interactions
    if (c.product === 'A' && price >= 15) out.ix.push({id:'elastic', bad:true});
    if (c.product === 'B' && price === 10) out.ix.push({id:'cheap-premium', bad:true});
    if (c.scale === 'B' && util < 0.6) out.ix.push({id:'idle-stove', bad:true});
    if (turned > 0.2) out.ix.push({id:'queue', bad:true});
    if (c.spot === 'B' && c.scale === 'B') out.ix.push({id:'quiet-big', bad:true});
    if (c.product === 'B' && price >= 12 && turned <= 0.1) out.ix.push({id:'value-fit', bad:false});
    if (level === 'PG'){
      if (c.rival === 'C') out.ix.push({id:'price-war', bad:true});
      if (c.rival === 'B' && c.product === 'A') out.ix.push({id:'hold-plain', bad:true});
      if (c.rival === 'B' && c.product === 'B') out.ix.push({id:'moat', bad:false});
      if (c.disc === 'C' && util < 0.85 && c.scale !== 'A') out.ix.push({id:'offpeak-fill', bad:false});
      if (c.disc === 'C' && c.scale === 'A' && m.turned > 0.05) out.ix.push({id:'offpeak-full', bad:true});
      if (c.disc === 'B' && price === 10) out.ix.push({id:'disc-floor', bad:true});
    }
    return out;
  }
  root.CHAI = {P:P, sim:sim};
})(typeof window !== 'undefined' ? window : globalThis);
