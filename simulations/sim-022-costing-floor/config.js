/* SIM-022 Costing Floor: content and rules for the shared engine. Fictional business and figures (₹ a month). Content CC BY-NC-SA 4.0, code MIT. */
(function(root){
  var C = root.COSTFLOOR, P = C.P, TH = {UG:[140000, 100000], PG:[195000, 160000]};
  function N(x){ return Math.round(Math.abs(x)).toLocaleString('en-IN'); }
  function R(x){ return (x < -0.5 ? '−' : '') + '₹' + N(x); }
  function mins(x){ return N(x) + ' min'; }
  var FC = P.overhead / P.press, NAME = {S:'School box', R:'Round tiffin', O:'Office carrier'};
  function cur(c, level){ return C.sim(Object.assign({rank:'B', lids:'A', order:'A', keep:'B', small:'A', shift:'A'}, c), level).m; }
  var IX = {
    'wrong-ranking':'<strong>Wrong ranking at the press.</strong> There was not enough press time for every order, and your rule spent it on products that earn less per minute. The same press could have earned more.',
    'no-queue':'<strong>No queue at the press.</strong> Every regular order was made, so the ranking rule had nothing to decide this month. Ranking matters only when something is short.',
    'dropped':'<strong>Dropped a product that was paying its way.</strong> The office carrier showed a loss only because the accountant loads ₹30 of fixed cost on every press minute. When it went, ₹120 of contribution a piece went too. Of its share of fixed cost, only ₹45,000 was saved.',
    'priced-bottleneck':'<strong>Priced for the bottleneck.</strong> The office carrier uses 5 minutes of press time. A higher price lost some buyers but earned more from each scarce minute and left time for other work.',
    'order-displaces':'<strong>The hotel order pushed out better work.</strong> There was no free time for all of it, so regular tiffins that earn more per minute were not made.',
    'order-fits':'<strong>The hotel order fitted.</strong> It was below “full cost”, yet it added to profit, because it covered its own variable cost and took no time from regular customers.',
    'lids-overbought':'<strong>Bought more lids than you needed.</strong> Each bought lid costs ₹6 extra. Beyond the shortage, it frees press time that nothing uses.',
    'lids-choke':'<strong>Lids choked the press.</strong> A lid costs less to press than to buy, but each one used half a minute that tiffins needed.',
    'idle-press':'<strong>Idle press.</strong> The press stood free while the hotel’s order was turned down.',
    'cross-subsidy':'<strong>Small orders lived off the big ones.</strong> Each name-printed order costs ₹1,500 to set up. Spread over all school boxes, that cost was hidden. Together the small orders earn ₹72,000 and cost ₹90,000.',
    'fee-works':'<strong>The set-up fee made the cost visible.</strong> Buyers who valued printed names paid; the rest left, and their set-up cost left with them.',
    'press-unused':'<strong>Paid for a press you did not use.</strong> The hire is a fixed cost. It pays only if the extra minutes are filled with work that earns more than ₹11 a minute.',
    'paid-twice':'<strong>Paid twice for the same minutes.</strong> You bought press time and also bought every lid to save press time.'
  };
  root.SIM = {
    id:'SIM-022', title:'Costing Floor', tag:'Cost and Management Accounting · Decisions with a scarce resource', version:'1.0', resultTag:'Roshan Tiffins, one month later',
    intro:'<p><strong>Roshan Tiffins</strong> makes steel lunch boxes in Moradabad. Every piece goes through one press, and next month it has only <strong>' + N(P.press) + ' minutes</strong>. You are the new costing officer. The owner will do what you advise.</p><div class="tbl"><table><tr><th>Product</th><th class="num">Price</th><th class="num">Variable cost</th><th class="num">Press min</th><th class="num">Orders</th></tr>'
      + P.prods.map(function(p){ return '<tr><td>' + p.n + '</td><td class="num">₹' + p.price + '</td><td class="num">₹' + p.vc + '</td><td class="num">' + p.min + '</td><td class="num">' + N(p.d) + '</td></tr>'; }).join('')
      + '</table></div><p class="note">Fixed costs are ' + R(P.overhead) + ' a month, plus ₹90,000 for setting up small printed orders. Making everything ordered needs 31,000 minutes: more than the press has.</p>',
    levels:{UG:'Four decisions: a “loss-making” product, which orders go first, make or buy, and a special order. Contribution, key factor, relevant cost.', PG:'Adds small orders that hide their cost, and whether to buy more press time. Activity-based costing, and the value of an extra minute.'},
    minutes:{UG:'20–30 min', PG:'30–40 min'},
    tierLine:{UG:'Tiers (UG): top = monthly profit of ₹1,40,000 or more, with a ranking rule that would hold up in any month · good = ₹1,00,000 or more.', PG:'Tiers (PG): top = monthly profit of ₹1,95,000 or more, with a ranking rule that would hold up in any month · good = ₹1,60,000 or more.'},
    verdicts:['Full Floor', 'Good Month', 'Right Result, Shaky Rule', 'Steady Month', 'Choked Press', 'Shrunk to Size', 'Loss-Making Month'],
    levers:[
      {id:'keep', title:'The product that “loses money”', tag:'Relevant cost', context:'<p>The accountant charges fixed cost at ₹' + FC + ' for every press minute. His sheet says the office carrier loses ₹30 a piece.</p><div class="tbl"><table><tr><th>Product</th><th class="num">Price</th><th class="num">“Full cost”</th><th class="num">“Profit”</th></tr>'
        + P.prods.map(function(p){ var f = p.vc + p.min * FC; return '<tr><td>' + p.n + '</td><td class="num">₹' + p.price + '</td><td class="num">₹' + f + '</td><td class="num">' + R(p.price - f) + '</td></tr>'; }).join('') + '</table></div><p>If the carrier goes, ₹45,000 a month of fixed cost can be saved. The rest stays.</p>', opts:[
        {k:'A', t:'Drop the office carrier', d:'Stop the loss on the sheet and free the press.'},
        {k:'B', t:'Keep it at ₹320', d:'Buyers are used to the price.'},
        {k:'C', t:'Keep it and charge ₹352', d:'10% more. Sales expects to lose one buyer in five.'}]},
      {id:'rank', title:'Who goes first at the press', tag:'Key factor', context:function(level, c){
        var m = cur(c, level); return '<p>Your regular orders now need <strong>' + mins(m.need) + '</strong>; the press has <strong>' + mins(m.cap) + '</strong>. ' + (m.need > m.cap ? 'If nothing else changes, some orders will not be made.' : 'For now there is room, but you must still set the rule for any month.') + ' Which orders come first?</p>'; }, opts:[
        {k:'B', t:'The product that earns most per press minute', d:'Contribution divided by minutes.'},
        {k:'A', t:'The product that earns most per piece', d:'Highest contribution on each tiffin.'},
        {k:'C', t:'Everyone gets the same share', d:'Cut every product by the same percentage. Fair to all customers.'}]},
      {id:'lids', title:'Make the lids or buy them', tag:'Make or buy', context:function(level, c){
        var m = cur(c, level); return '<p>Every tiffin needs a lid. Pressing one takes <strong>half a minute</strong> (already in the times above). A supplier sells ready lids for <strong>₹6 more</strong> than your own variable cost.</p><p>' + (m.gap > 0 ? 'You are short of <strong>' + mins(m.gap) + '</strong> of press time.' : 'You are not short of press time at present.') + ' The next decision is about a new order that would also need the press.</p>'; }, opts:[
        {k:'C', t:'Buy every lid', d:'Keep the press for tiffins only.'},
        {k:'A', t:'Make every lid', d:'Yours cost ₹6 less.'},
        {k:'B', t:'Buy only as many as the press is short', d:'Decide the number once all orders are known.'}]},
      {id:'order', title:'The hotel’s order', tag:'Special order', context:function(level, c){
        var m = cur(c, level); return '<p>A hotel chain wants up to <strong>2,000 plain round tiffins at ₹145</strong>, once. Variable cost is ₹104. Each takes 2 minutes. The accountant’s full cost is ₹164.</p><p>Without the hotel, ' + (m.gap > 0 ? 'you are still short of <strong>' + mins(m.gap) + '</strong>.' : c.lids === 'B' ? 'you have just enough press time, and you can buy more lids if you need more.' : 'the press has <strong>' + mins(m.spare) + '</strong> free.') + '</p>'; }, opts:[
        {k:'A', t:'Decline', d:'₹145 does not cover the full cost of ₹164.'},
        {k:'C', t:'Offer 1,000', d:'Take half and keep some room.'},
        {k:'B', t:'Accept all 2,000', d:'It covers its variable cost.'}]},
      {id:'small', title:'Sixty small printed orders', tag:'Activity-based costing', levels:['PG'], context:'<p>1,500 of the school boxes come from <strong>60 small orders</strong> with a school’s name printed. Each order needs a set-up costing <strong>₹1,500</strong>, however few the boxes. The accountant spreads set-up cost over all 6,000 school boxes, so no one sees it.</p>', opts:[
        {k:'A', t:'Leave it as it is', d:'School boxes earn well on the sheet.'},
        {k:'C', t:'Charge ₹1,000 for each set-up', d:'Sales expects one small buyer in five to leave.'},
        {k:'B', t:'Stop small printed orders', d:'Save the ₹90,000 of set-up cost.'}]},
      {id:'shift', title:'More press time', tag:'Value of an extra minute', levels:['PG'], context:function(level, c){
        var m = cur(c, level); return '<p>With your choices so far you ' + (m.lids ? 'buy <strong>' + N(m.lids) + ' lids</strong> to free the press, at ₹12 for each minute freed' : 'buy no lids') + ', and you are ' + (m.gap > 0 ? 'still short of <strong>' + mins(m.gap) + '</strong>.' : 'able to make every order, with ' + mins(m.spare) + ' free.') + '</p><p>You can also buy press time directly.</p>'; }, opts:[
        {k:'B', t:'Overtime, up to 4,000 minutes', d:'₹10 a minute, paid only for minutes used.'},
        {k:'A', t:'No extra time', d:'Work with what you have.'},
        {k:'C', t:'Hire a second press', d:'10,000 minutes for ₹1,10,000, used or not.'}]}
    ],
    model:function(c, level){
      var r = C.sim(c, level), m = r.m, t = TH[level], v, sound = c.rank === 'B';
      if (m.profit >= t[0] && sound) v = [1, 'Full Floor', 'Every scarce minute went to work that earned its place.'];
      else if (m.profit >= t[0]) v = [3, 'Right Result, Shaky Rule', 'A strong month, but your ranking rule would fail in a month when the press is short.'];
      else if (m.profit >= t[1]) v = [2, 'Good Month', 'A sound profit; one decision left money on the floor.'];
      else if (c.keep === 'A') v = [6, 'Shrunk to Size', 'You cut a product that was helping to pay the fixed costs.'];
      else if (m.profit < 0) v = [7, 'Loss-Making Month', 'The month’s work did not cover the fixed costs.'];
      else if (m.gap > 0) v = [5, 'Choked Press', 'Good orders were lost for want of press time.'];
      else v = [4, 'Steady Month', 'All regular orders made, at a thin profit.'];
      var rows = m.ps.map(function(p){ return [p.n, '₹' + p.price, R(p.cm), '₹' + p.pm.toFixed(1), N(p.d), N(p.made), R(p.made * p.cm)]; });
      if (m.on) rows.push(['Hotel order', '₹' + P.order.price, R(P.order.price - P.order.vc), '₹' + ((P.order.price - P.order.vc) / P.order.min).toFixed(1), N(P.order.n), N(m.on), R(m.ocm)]);
      var adds = [['Contribution from regular products', R(m.regular)]];
      if (m.on) adds.push(['Contribution from the hotel order', R(m.ocm)]);
      if (m.fee) adds.push(['Set-up fees charged', R(m.fee)]);
      if (m.saved) adds.push(['Fixed cost saved by dropping the carrier', R(m.saved)]);
      if (m.lidCost) adds.push(['Extra cost of ' + N(m.lids) + ' bought lids', R(-m.lidCost)]);
      if (m.shiftCost) adds.push([c.shift === 'B' ? 'Overtime' : 'Hire of second press', R(-m.shiftCost)]);
      adds.push(['Set-up cost of small orders', R(-m.setup)], ['Other fixed costs', R(-P.overhead)], Object.assign(['Profit for the month', R(m.profit)], {tot:true}));
      return {score:m.profit - (sound ? 0 : 1000), m:m, verdict:{rank:v[0], title:v[1], line:v[2]},
        chips:[['Profit', m.profit >= t[0] ? 'Top' : m.profit >= t[1] ? 'Good' : m.profit >= 0 ? 'Thin' : 'Loss'], ['Press', m.gap > 0 ? 'Short' : m.spare > 1000 ? 'Idle time' : 'Full'], ['Ranking rule', sound ? 'Sound' : 'Shaky']],
        kpis:[['Profit for the month', R(m.profit), m.profit < 0 ? 'neg' : 'pos'], ['Press time used', Math.round(m.util * 100) + '%'], ['Regular pieces not made', N(m.lost), m.lost ? 'neg' : ''], ['Lids bought', N(m.lids)]],
        tables:[{title:'What the press earned', note:'The fourth column is the one that matters when press time is short.', head:['Product', 'Price', 'Per piece', 'Per press min', 'Ordered', 'Made', 'Contribution'], rows:rows},
          {title:'How the profit adds up', head:['', 'Amount'], rows:adds}],
        interactions:r.ix.map(function(i){ return {id:i.id, bad:i.bad, t:IX[i.id]}; })};
    },
    compare:[{l:'Profit', get:function(r){ return r.m.profit; }, fmt:R}, {l:'Press time used', get:function(r){ return r.m.util * 100; }, fmt:function(x){ return Math.round(x) + '%'; }}, {l:'Pieces not made', get:function(r){ return r.m.lost; }, fmt:N, better:-1}],
    why:{
      keep:{concept:'relevant and avoidable cost', opts:{
        A:'“Full cost” includes fixed cost that stays whether or not the carrier is made. Only the ₹45,000 that can be <strong>avoided</strong> is relevant, against ₹120 of contribution lost on every carrier.',
        B:'Right to keep it: it adds contribution. But at 5 minutes a piece it earns only ₹24 a press minute, the lowest of the three.',
        C:'A product that uses much of the scarce resource should be priced for it. Fewer carriers at ₹152 each earn slightly more in total, and free 3,000 minutes.'}},
      rank:{concept:'the key factor (limiting factor)', opts:{
        B:'When one resource is short, rank by <strong>contribution per unit of that resource</strong>. The school box earns ₹48 a minute, the round tiffin ₹35, the carrier ₹24.',
        A:'Contribution per piece is right when nothing is short. Here it puts the carrier first, because ₹120 looks large until you divide it by 5 minutes.',
        C:'Equal cuts feel fair, but they treat a minute that earns ₹48 and a minute that earns ₹24 as the same.'}},
      lids:{concept:'make or buy, with an opportunity cost', opts:{
        C:'Buying frees the press, but beyond the shortage the freed minutes earn nothing, and each lid still costs ₹6 extra.',
        A:'₹6 cheaper on paper. But half a minute of press time has an <strong>opportunity cost</strong>: up to ₹12 of carrier contribution. When the press is short, the home-made lid is the dear one.',
        B:'Buying a lid costs ₹12 for each minute freed. That is worth paying up to the point where the last freed minute earns ₹12.'}},
      order:{concept:'special order pricing', opts:{
        A:'₹164 includes fixed cost that will be paid anyway. The order covers its variable cost of ₹104 and adds ₹41 a piece, if there is time for it.',
        C:'A careful middle path. If time can be freed at ₹12 a minute, though, the second thousand earns as much as the first.',
        B:'The order earns ₹20.50 a press minute. It is worth taking when the time costs less than that, and worth refusing when it pushes out work that earns more.'}},
      small:{concept:'activity-based costing', opts:{
        A:'Spreading set-up cost over all boxes hides it. <strong>Activity-based costing</strong> traces it to the orders that cause it: each brings ₹1,200 of contribution and ₹1,500 of set-up.',
        C:'Charging for the activity lets buyers decide. Those who value printing pay for it; the others leave along with their cost.',
        B:'Better than leaving it: the orders lose ₹18,000 together. But it also sends away buyers who would have paid for the set-up.'}},
      shift:{concept:'the value of an extra minute (shadow price)', opts:{
        B:'Overtime costs ₹10 a minute; freeing a minute with bought lids costs ₹12. Overtime is the cheaper source, so use it first. You pay only for what you use.',
        A:'You already have a source of extra minutes in bought lids, at ₹12. Not using a cheaper one costs a little.',
        C:'₹1,10,000 for 10,000 minutes is ₹11 each, but only if all are used. Divided by the minutes you need, it is far more.'}}
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
