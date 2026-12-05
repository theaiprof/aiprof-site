/* SIM-006 Chai Cart Economics: content and rules for the shared engine. Fictional business and figures. Content CC BY-NC-SA 4.0, code MIT. */
(function(root){
  var C = root.CHAI, P = C.P;
  function L(x){ var a = Math.abs(x), s = x < 0 ? '−' : ''; return s + '₹' + (a / 1e5).toFixed(2) + ' lakh'; }
  function cups(x){ return Math.round(x).toLocaleString('en-IN'); }
  function pc(x){ return Math.round(x * 100) + '%'; }
  var TH = {UG:[330000, 250000, 150000], PG:[280000, 220000, 120000]};
  var IX = {
    'elastic':'<strong>Priced out on plain chai.</strong> Plain chai is the same as the stall next door, so demand is elastic: a higher price lost more cups than it gained per cup.',
    'cheap-premium':'<strong>Premium chai at a street price.</strong> You paid for better tea and spices but charged ₹10. Differentiated demand is less elastic: you left margin on the table.',
    'idle-stove':'<strong>Big stove, short queue.</strong> You paid for capacity you used less than 60% of the time. Fixed costs are spread over too few cups.',
    'queue':'<strong>Queue out of the gate.</strong> More than a fifth of the customers who wanted chai couldn’t get it. Either the price was too low for your capacity or the capacity too small for your price.',
    'quiet-big':'<strong>Big setup at a quiet spot.</strong> The side gate has 38% less footfall: a large fixed-cost setup needs volume that isn’t there.',
    'value-fit':'<strong>Value and price fit.</strong> A differentiated product priced above the street, with capacity close to demand: the price did the work of matching demand to what you can make.',
    'price-war':'<strong>Price war.</strong> You undercut the rival; they matched at ₹8 within a week. Both carts sold at a lower margin and neither gained share for long: the prisoner’s dilemma.',
    'hold-plain':'<strong>Holding a premium price on a commodity.</strong> With plain chai and a cheaper rival opposite, customers had no reason to pay more. Your share fell sharply.',
    'moat':'<strong>Differentiation as a moat.</strong> Your signature chai kept regulars at a higher price even with a ₹10 rival opposite.',
    'offpeak-fill':'<strong>Off-peak pricing filled idle capacity.</strong> The ₹3-off afternoon slot brought new buyers into hours when the stove was idle, at a low extra cost.',
    'offpeak-full':'<strong>Off-peak discount with no spare capacity.</strong> Your small setup was already near full; the discount mostly moved existing customers to a cheaper hour.',
    'disc-floor':'<strong>Discounting a ₹10 price.</strong> A student discount on ₹10 chai sells cups at ₹8, barely above cost: price discrimination needs a margin to work with.'
  };
  function chart(c, level, m){
    var pr = P.product[c.product], pts = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17], W = 440, H = 260, x0 = 48, y0 = 212;
    var qs = pts.map(function(p){ return C.P.base * P.spot[c.spot].mult * pr.mult * Math.pow(p / 10, -pr.e); }), qmax = Math.max(800, Math.max.apply(null, qs));
    function X(q){ return x0 + q / qmax * (W - x0 - 20); } function Y(p){ return y0 - (p - 7) / 11 * (y0 - 20); }
    var line = pts.map(function(p, i){ return (i ? 'L' : 'M') + X(qs[i]).toFixed(1) + ' ' + Y(p).toFixed(1); }).join(' ');
    var cap = X(m.cap), you = X(m.wantDay), py = Y(m.price);
    return '<h3>Your demand curve and your capacity (before any rival)</h3><svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;background:#fff;border:1px solid var(--rule);border-radius:6px" role="img" aria-label="Demand curve for your chai with your price and your daily capacity">'
      + '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + (W - 10) + '" y2="' + y0 + '" stroke="#5A6270"/><line x1="' + x0 + '" y1="15" x2="' + x0 + '" y2="' + y0 + '" stroke="#5A6270"/>'
      + [8, 10, 12, 14, 16].map(function(p){ return '<text x="' + (x0 - 8) + '" y="' + (Y(p) + 4) + '" font-size="15" text-anchor="end" fill="#5A6270">₹' + p + '</text>'; }).join('')
      + [0, 400, 800].filter(function(q){ return q <= qmax; }).map(function(q){ return '<text x="' + X(q) + '" y="' + (y0 + 16) + '" font-size="15" text-anchor="middle" fill="#5A6270">' + q + '</text>'; }).join('')
      + '<text x="' + (W - 10) + '" y="' + (y0 + 34) + '" font-size="15" text-anchor="end" fill="#5A6270">cups a day</text>'
      + '<path d="' + line + '" fill="none" stroke="#1E5A47" stroke-width="3"/>'
      + '<line x1="' + cap + '" y1="15" x2="' + cap + '" y2="' + y0 + '" stroke="#E39B2D" stroke-width="2" stroke-dasharray="6 4"/><text x="' + (cap > W - 120 ? cap - 4 : cap + 4) + '" text-anchor="' + (cap > W - 120 ? 'end' : 'start') + '" y="30" font-size="15" fill="#8a5a0f">capacity ' + m.cap + '</text>'
      + '<circle cx="' + you + '" cy="' + py + '" r="7" fill="#E39B2D" stroke="#17202A" stroke-width="2"/><text x="' + (you > W - 170 ? you - 10 : you + 10) + '" y="' + (py - 10) + '" font-weight="700" text-anchor="' + (you > W - 170 ? 'end' : 'start') + '" font-size="15" fill="#17202A">you: ₹' + m.price + ', ' + cups(m.wantDay) + ' wanted</text></svg>'
      + '<p class="note">Green: cups customers want each day at each price, for your product and spot. Dashed: the most your setup can make. Where the dot sits right of the dashed line, customers are turned away.</p>';
  }
  root.SIM = {
    id:'SIM-006', title:'Chai Cart Economics', tag:'Business Economics · Demand, elasticity, cost and price', version:'1.0', resultTag:'Your semester at Kadak Corner',
    intro:'<p>You have six months, one college semester, to run <strong>Kadak Corner</strong>, a chai cart outside a busy college in Pune. Every other stall nearby sells plain cutting chai at <strong>₹10</strong>. At that price about <strong>420 students</strong> a day buy chai at the main gate.</p><p>You decide what to sell, what to charge, how big a setup to run and where to stand. Your profit is what you take home after ingredients, cups, gas, cart hire, any helper and rent. Your own time is not counted.</p>',
    levels:{UG:'Four decisions on product, price, capacity and location. Demand, elasticity, fixed and variable cost, break-even.', PG:'Adds a rival cart that opens opposite in month 3, and how you charge your price. Game theory, price wars, price discrimination, peak-load pricing.'},
    minutes:{UG:'25–35 min', PG:'35–45 min'},
    tierLine:{UG:'Profit tiers (UG): top ≥ ₹3.30 lakh · strong ≥ ₹2.50 lakh · steady ≥ ₹1.50 lakh · thin ≥ 0 · loss. A queue that turns away more than 20% of customers is flagged.', PG:'Profit tiers (PG): top ≥ ₹2.80 lakh · strong ≥ ₹2.20 lakh · steady ≥ ₹1.20 lakh · thin ≥ 0 · loss. A queue that turns away more than 20% of customers is flagged.'},
    verdicts:['Kadak Profit', 'Good Business', 'Long Queue, Lost Sales', 'Busy but Thin', 'Steady Cart', 'Priced Out', 'Barely Covering Costs', 'Cart in the Red'],
    levers:[
      {id:'product', title:'What you sell', tag:'Product and differentiation', context:'<p>Your cart can sell one of three things. Ingredients and cups cost about <strong>₹5 a cup</strong> for plain chai.</p>', opts:[
        {k:'A', t:'Plain cutting chai', d:'The same chai as every stall on the street. No extra cost.'},
        {k:'B', t:'Signature masala chai', d:'Fresh ginger, cardamom and a house masala, served in clean kulhads. About ₹1 more per cup to make. Students talk about it.'},
        {k:'C', t:'Chai plus bun-maska', d:'Plain chai, and about a third of buyers add bun-maska, earning roughly ₹3 extra each. A tawa and stock cost ₹4,000 a month.'}]},
      {id:'price', title:'Your price per cup', tag:'Price and elasticity', context:function(level, c){
        var pr = P.product[c.product || 'A'];
        return '<p>A market study at the main gate estimated how many cups a day students would buy at each price, for the product you chose:</p><div class="tbl"><table><tr><th>Price</th><th class="num">Cups a day (est.)</th></tr>' + ['A', 'B', 'C'].map(function(k){ var p = P.price[k]; return '<tr><td>₹' + p + '</td><td class="num">' + cups(P.base * pr.mult * Math.pow(p / 10, -pr.e)) + '</td></tr>'; }).join('') + '</table></div><p class="note">Main gate, before choosing your setup or any rival. Remember each cup costs you money to make.</p>';
      }, opts:[{k:'A', t:'₹10', d:'Match the street.'}, {k:'B', t:'₹12', d:'A little above the street.'}, {k:'C', t:'₹15', d:'Clearly above the street.'}]},
      {id:'scale', title:'How big a setup', tag:'Cost structure and capacity', context:'<p>Your setup decides how many cups you can make in a day and your monthly fixed cost (cart hire, stove and gas cylinder rental, utensils, and a helper on the big setup). Fixed costs are paid whether you sell or not.</p>', opts:[
        {k:'A', t:'Small: one stove, just you', d:'Up to 300 cups a day. Fixed cost ₹8,000 a month.'},
        {k:'B', t:'Big: two stoves and a helper', d:'Up to 650 cups a day. Fixed cost ₹26,000 a month.'},
        {k:'C', t:'Medium, with bulk buying', d:'Up to 430 cups a day. Fixed cost ₹14,000 a month. Buying milk and tea in bulk saves about ₹0.80 a cup.'}]},
      {id:'spot', title:'Where you stand', tag:'Demand shifters and rent', context:'<p>The college lets carts stand at three spots, each with a monthly fee.</p>', opts:[
        {k:'A', t:'Main gate', d:'The most footfall. Fee ₹12,000 a month.'},
        {k:'B', t:'Side gate', d:'About 38% fewer passers-by. Fee ₹5,000 a month.'},
        {k:'C', t:'Hostel lane, open evenings too', d:'Fewer students by day but an evening crowd: about 10% fewer cups overall. Fee ₹7,000 a month.'}]},
      {id:'rival', title:'A rival opens opposite', tag:'Competition and game theory', levels:['PG'], context:function(level, c){ return '<p>In month 3, <strong>Garam Kettle</strong> opens a cart right opposite you, selling plain chai at <strong>₹10</strong>. It will stay for the rest of the semester (100 college days). You are charging ₹' + P.price[c.price || 'A'] + '. How do you respond?</p><p class="note">The rival watches your price and reacts within a week.</p>'; }, opts:[
        {k:'A', t:'Match their ₹10', d:'Drop to ₹10 for the rest of the semester (no change if you already charge ₹10).'},
        {k:'B', t:'Hold your price', d:'Keep your price and rely on what makes you different.'},
        {k:'C', t:'Undercut them by ₹2', d:'Cut your price by ₹2 to win their customers.'}]},
      {id:'disc', title:'How you charge', tag:'Price discrimination', levels:['PG'], context:'<p>About 80% of your buyers are students; the rest are staff and visitors, who care less about price. The cart is quiet between 2 and 4 pm.</p>', opts:[
        {k:'A', t:'One price for everyone', d:'Simple and transparent.'},
        {k:'B', t:'₹2 off with a student ID', d:'Students pay ₹2 less; staff and visitors pay full price.'},
        {k:'C', t:'₹3 off from 2 to 4 pm', d:'An off-peak price in the quiet hours, for anyone.'}]}
    ],
    model:function(c, level){
      var r = C.sim(c, level), m = r.m, t = TH[level], v;
      var tier = m.profit >= t[0] ? 'Top' : m.profit >= t[1] ? 'Strong' : m.profit >= t[2] ? 'Steady' : m.profit >= 0 ? 'Thin' : 'Loss';
      var ids = r.ix.map(function(i){ return i.id; });
      if (tier === 'Top' && m.turned <= 0.1) v = [1, 'Kadak Profit', 'Right product, right price, right size: your price matched demand to what you can make.'];
      else if (tier === 'Top' || tier === 'Strong') v = [2, 'Good Business', 'A healthy semester. One lever was working against the others: find it in “What if?”.'];
      else if (m.turned > 0.2) v = [3, 'Long Queue, Lost Sales', 'Customers wanted more chai than you could make. Price, capacity or both were out of line.'];
      else if (m.util >= 0.8 && tier !== 'Steady') v = [4, 'Busy but Thin', 'Run off your feet for very little: high volume at a low margin.'];
      else if (tier === 'Steady') v = [5, 'Steady Cart', 'You covered your costs comfortably, but the cart could earn a lot more.'];
      else if (ids.indexOf('elastic') >= 0) v = [6, 'Priced Out', 'Plain chai at a premium price: customers walked to the next stall.'];
      else if (tier === 'Thin') v = [7, 'Barely Covering Costs', 'Fixed costs ate almost everything you made.'];
      else v = [8, 'Cart in the Red', 'You lost money: fixed costs were bigger than what each cup contributed.'];
      var kp = [['Profit for the semester', L(m.profit), m.profit < 0 ? 'neg' : 'pos'], ['Cups sold a day (avg)', cups(m.perDay)], ['Customers turned away', pc(m.turned), m.turned > 0.2 ? 'neg' : ''], ['Capacity used', pc(m.util)], ['Contribution per cup', '₹' + (m.price - m.vc + P.product[c.product].add).toFixed(2)], ['Break-even cups a day', cups(m.be)]];
      if (level === 'PG') kp.push(['Your share vs the rival', pc(m.share)]);
      var mt = m.fixed / P.months;
      return {score:m.profit, m:m, verdict:{rank:v[0], title:v[1], line:v[2]}, chips:[['Profit', tier], ['Queue', m.turned > 0.2 ? 'Too long' : m.turned > 0.1 ? 'Some turned away' : 'Fine']], kpis:kp,
        chart:chart(c, level, m),
        tables:[{title:'Your semester’s numbers', note:'Contribution is price minus variable cost per cup (plus any bun-maska), times cups sold.', head:['Item', 'Amount'], rows:[
          ['Revenue from cups', L(m.rev)], ['Contribution (revenue minus ingredients and cups' + (P.product[c.product].add ? ', plus bun-maska' : '') + ')', L(m.contrib)], ['Fixed costs: setup, rent' + (P.product[c.product].fixed ? ', tawa' : '') + ' (₹' + Math.round(mt).toLocaleString('en-IN') + ' a month × 6)', '−' + L(m.fixed)], Object.assign(['Profit you take home', L(m.profit)], {tot:true})]}],
        interactions:r.ix.map(function(i){ return {id:i.id, bad:i.bad, t:IX[i.id]}; })};
    },
    compare:[{l:'Profit', get:function(r){ return r.m.profit; }, fmt:L}, {l:'Cups a day', get:function(r){ return r.m.perDay; }, fmt:cups}, {l:'Turned away', get:function(r){ return r.m.turned; }, fmt:pc, better:-1}],
    why:{
      product:{concept:'differentiation and demand', opts:{
        A:'Plain chai is a <strong>homogeneous product</strong>: identical to the next stall, so customers switch on price alone. Its demand is <strong>elastic</strong> (about 1.8 here).',
        B:'A distinctive product <strong>shifts demand out</strong> (more people want it at every price) and makes it <strong>less elastic</strong> (about 1.0). That is pricing power: a higher price loses fewer customers.',
        C:'Bun-maska is a <strong>complement</strong>: it raises what each customer spends, but the chai is still plain, so price sensitivity stays high. The tawa adds a fixed cost.'}},
      price:{concept:'elasticity and contribution', opts:{
        A:'₹10 maximises cups but leaves only about ₹5 per cup after ingredients. Watch whether your capacity can serve the demand at this price.',
        B:'A middle price. Whether it raises profit depends on elasticity: on plain chai it loses more customers (in %) than it gains in price.',
        C:'With <strong>inelastic</strong> demand (signature chai), ₹15 keeps most buyers and earns far more per cup. With elastic demand (plain), it drives buyers away. <strong>Profit, not revenue or volume, is the goal.</strong>'}},
      scale:{concept:'fixed vs variable costs and capacity', opts:{
        A:'Low fixed cost, low capacity. Ideal when demand at your price is modest; a bottleneck when it isn’t.',
        B:'High capacity, high fixed cost. It only pays at high volume; otherwise fixed cost is spread over too few cups and <strong>break-even</strong> rises.',
        C:'Medium capacity plus a lower <strong>variable cost</strong> from bulk buying: a small <strong>economy of scale</strong>. It raises the contribution of every cup.'}},
      spot:{concept:'shifters of demand and the cost of reaching customers', opts:{
        A:'Footfall shifts the whole demand curve right. The higher fee is a fixed cost, worth paying when each cup contributes enough.',
        B:'Cheaper rent but a much smaller market. Saving on fixed cost rarely makes up for losing a third of your customers.',
        C:'A different customer mix (evenings), slightly smaller overall. A reasonable choice; footfall still wins at the main gate.'}},
      rival:{concept:'strategic interaction (game theory)', opts:{
        A:'Matching removes your price gap. With plain chai that protects share; with a differentiated product it throws away the margin you earned.',
        B:'Holding works only if customers see a real difference. Differentiation is the <strong>moat</strong>; without it, a commodity seller who holds a high price loses share fast.',
        C:'Undercutting invites retaliation. When both sides cut, both earn less: the <strong>prisoner’s dilemma</strong> of a price war. Rarely worth starting.'}},
      disc:{concept:'price discrimination and peak-load pricing', opts:{
        A:'One price is simple, but every buyer pays the same whatever they are willing to pay.',
        B:'<strong>Third-degree price discrimination</strong>: charge the more price-sensitive group less. It works when there is margin to give and the groups can be separated (an ID card does that).',
        C:'<strong>Peak-load (off-peak) pricing</strong>: a lower price when capacity is idle brings in new buyers at little extra cost. It fails when there is no idle capacity: you just discount existing customers.'}}
    },
    teach:{
      objective:'Students experience how price, product, costs and capacity combine into profit for a tiny real-world business, and learn to reason with elasticity and contribution rather than with revenue or volume. PG students add competitive reaction and pricing structure.',
      los:['Explain the difference between a movement along a demand curve (price) and a shift of the curve (product, location).', 'Use price elasticity to predict whether a price rise will raise or cut revenue and profit.', 'Separate fixed from variable costs, compute contribution per unit and break-even volume.', 'Match capacity to demand and explain the cost of idle capacity and of turning customers away.', 'PG: Analyse a competitor’s entry as a game, and explain why price wars destroy value.', 'PG: Judge when price discrimination and off-peak pricing add profit.'],
      courses:['Business Economics / Microeconomics (B.Com, BBA): demand, elasticity, cost, market structure', 'Managerial Economics (MBA): pricing, cost analysis, game theory, price discrimination', 'Principles of Marketing: differentiation and pricing', 'Entrepreneurship: unit economics of a micro-business'],
      session:{UG:{total:'60 minutes', steps:[['0–10 min', 'Set the scene: everyone has bought chai from a cart. Ask: why do all carts charge about ₹10? Hand out the student brief.'], ['10–40 min', 'Students play solo or in pairs (25–35 min). Walk around; don’t answer “which is right?”. Ask “what do you expect will happen?” instead.'], ['40–55 min', 'Debrief: put three or four results on the board (profit, cups, queue). Use questions 1–5 below.'], ['55–60 min', 'Reflection set as homework; collect the printed PDF.']]},
        PG:{total:'75 minutes', steps:[['0–10 min', 'Scene and brief. Mention there may be competition, without details.'], ['10–50 min', 'Play (35–45 min). Optional: pairs play against the same rival choice and compare.'], ['50–70 min', 'Debrief questions 1–8. Draw the price-war payoff matrix on the board from class results.'], ['70–75 min', 'Reflection and submission.']]}},
      levers:{
        product:{purpose:'Introduces differentiation: the one decision that changes the shape of the demand curve, not just your position on it.', learning:['Differentiation shifts demand outward and lowers elasticity, which is what makes a higher price possible.', 'Complementary products raise spend per customer but do not create pricing power on their own.', 'The best product choice depends on the price you plan to charge: the levers are not independent.'], ask:['Why do almost all chai carts charge the same price?', 'What would make you pay ₹15 for chai when the next cart charges ₹10?']},
        price:{purpose:'Forces students to use the market-study table, so price is chosen by reasoning about elasticity and margin, not by guessing.', learning:['Raising price raises profit when demand is inelastic and contribution per unit grows; it cuts profit when demand is elastic.', 'Revenue and profit are maximised at different prices: a business maximises profit.', 'Price is also a rationing tool: a too-low price creates a queue you cannot serve.'], ask:['Using the table, which price gives the most revenue? Which gives the most contribution? Why are they different?', 'What did your price do to the queue?']},
        scale:{purpose:'Makes the fixed/variable cost split and capacity tangible: the classic short-run cost decision.', learning:['High fixed cost needs high volume; spread over few units it raises break-even.', 'Economies of scale can work through variable cost (bulk buying), not only fixed cost.', 'The right capacity is the one that matches demand at your chosen price.'], ask:['What is your break-even number of cups a day? How did your setup change it?', 'When would the big setup be the right choice?']},
        spot:{purpose:'Separates demand shifters (footfall) from fixed costs (rent), and shows that cheap rent is not the same as low cost.', learning:['Location shifts the whole demand curve.', 'A higher fixed cost is worth paying when contribution per unit is high enough.'], ask:['Why do shops pay more for busy locations?', 'Was the side gate ever the right choice? When?']},
        rival:{purpose:'Turns pricing into a strategic game: your best response depends on what the rival will do and on how differentiated you are.', learning:['A price war is a prisoner’s dilemma: each side cuts to gain, and both end up worse off.', 'Differentiation protects margin when a low-price rival arrives; matching price throws that protection away.', 'A commodity seller has little choice but to match.'], ask:['Draw the 2×2 payoff matrix (hold or cut, for you and the rival). What is the equilibrium?', 'Why didn’t undercutting win you the market?']},
        disc:{purpose:'Introduces charging different prices to different buyers or at different times, and the conditions that make it work.', learning:['Price discrimination needs separable groups with different elasticities, and a margin to give away.', 'Off-peak pricing earns money only from idle capacity; with no idle capacity it just discounts existing customers.'], ask:['Name three businesses near you that charge different prices for the same thing. Which type of discrimination is each?', 'Why is a cinema’s weekday morning show cheaper?']}
      },
      interactions:[
        {id:'value-fit', name:'Value and price fit', when:'Signature chai at ₹12 or more with few customers turned away', lesson:'Product, price and capacity were aligned: the core lesson of the simulation.'},
        {id:'elastic', name:'Priced out on plain chai', when:'Plain chai at ₹15', lesson:'Elastic demand: a price rise on an undifferentiated product loses more than it gains.'},
        {id:'cheap-premium', name:'Premium chai at a street price', when:'Signature chai at ₹10', lesson:'Differentiation without pricing to it pays the cost and gives away the benefit.'},
        {id:'queue', name:'Queue out of the gate', when:'More than 20% of wanted cups not served', lesson:'Price too low or capacity too small: price rations demand.'},
        {id:'idle-stove', name:'Big stove, short queue', when:'Big setup used under 60%', lesson:'Fixed cost spread over too few units.'},
        {id:'quiet-big', name:'Big setup at a quiet spot', when:'Big setup at the side gate', lesson:'Capacity bought for demand that the location cannot supply.'},
        {id:'moat', name:'Differentiation as a moat', when:'PG: signature chai and hold price', lesson:'The value of differentiation shows up when competition arrives.'},
        {id:'hold-plain', name:'Holding a premium on a commodity', when:'PG: plain chai and hold price', lesson:'Without differentiation, customers switch to the cheaper rival.'},
        {id:'price-war', name:'Price war', when:'PG: undercut the rival', lesson:'Prisoner’s dilemma: both sides lose margin.'},
        {id:'offpeak-fill', name:'Off-peak pricing filled idle capacity', when:'PG: off-peak price with spare capacity (medium or big setup)', lesson:'Peak-load pricing earns from capacity that would otherwise be idle.'},
        {id:'offpeak-full', name:'Off-peak discount, no spare capacity', when:'PG: off-peak price on a small setup that is already turning people away', lesson:'Discounting without idle capacity just cuts price for existing buyers.'},
        {id:'disc-floor', name:'Discounting a ₹10 price', when:'PG: student discount at ₹10', lesson:'Price discrimination needs margin to give.'}
      ],
      bestWhy:{UG:'Signature chai makes demand less elastic, so ₹15 keeps most buyers and doubles the contribution per cup. At that price about 340 cups a day are wanted: the medium setup serves nearly all of them, and bulk buying lowers the cost of every cup. The main gate’s footfall is worth its fee. Note that “biggest” and “cheapest” lose on every lever.', PG:'The same core strategy, plus: hold your price when the rival arrives (your differentiation keeps about half the market at a much higher margin), and use the off-peak price to fill the quiet afternoon on a setup with spare capacity. Undercutting comes close in raw profit only because the rival’s reaction is limited to one cut here; ask PG students what happens if the rival can keep cutting.'},
      debrief:['Who made the most profit? Who sold the most cups? Were they the same people? Why not?', 'Using the market-study table, show that a price rise raised revenue for signature chai but cut it for plain chai. What is the elasticity in each case?', 'What was your break-even number of cups a day? Which decision changed it most?', 'Who had a long queue? What would have been better: a bigger setup or a higher price?', 'Which pair of your decisions worked against each other? Use the interactions box.', 'PG: When the rival opened, what was each cart’s best response? Draw the payoff matrix.', 'PG: Where did off-peak pricing help, and where did it only give money away?', 'Transfer: pick a business near the college and say whether its demand is elastic or inelastic, and why.'],
      mistakes:['Equating success with volume (“I sold the most cups”).', 'Treating a higher price as automatically better or worse, without reference to elasticity.', 'Choosing the big setup because “more capacity is safer”, ignoring the fixed cost.', 'Choosing the side gate because rent is low, ignoring lost demand.', 'PG: assuming the rival will not react to an undercut.'],
      reality:'Every street market is a live version of this: tea and coffee chains charge several times the cart price for a differentiated product and setting; carts survive on volume and low fixed cost. Ask students to visit one cart and one café near campus and estimate price, cups a day, variable cost per cup and rent for each, then compare contribution and break-even.',
      model:'<p>Daily demand = 420 × location factor × product factor × (price ÷ 10)<sup>−e</sup>, where e = 1.8 (plain), 1.0 (signature), 1.7 (with bun-maska). Product factor: 1.00, 1.20, 1.05. Location factor: main gate 1.00, side gate 0.62, hostel lane 0.90. Cups sold = the smaller of demand and capacity (300, 650 or 430). Variable cost ₹5 a cup, +₹1 for signature, −₹0.80 with bulk buying; bun-maska adds ₹1.00 contribution per cup. Fixed cost a month = setup (₹8,000 / ₹26,000 / ₹14,000) + spot fee (₹12,000 / ₹5,000 / ₹7,000) + tawa ₹4,000 if bun-maska. Semester = 150 college days, 6 months.</p><p><strong>PG:</strong> the rival opens for the last 100 days at ₹10 (₹8 if you undercut, as they retaliate). Your share = 1 ÷ (1 + e<sup>−(d + 0.25 × (rival price − your price))</sup>), with differentiation d = 0 (plain), 1.3 (signature), 0.5 (bun-maska); the two carts together draw 25% more customers than one. Student discount: students (80%) pay ₹2 less (floor ₹8) and buy 5% more; others 15% less sensitive. Off-peak: ₹3 off from 2–4 pm adds new buyers equal to 12% of demand at that price, served only from spare capacity, and moves 12% of existing buyers to the cheaper hour.</p>',
      reading:['Any principles of microeconomics text: chapters on elasticity, costs of production and market structure.', 'Dixit, A. K., & Nalebuff, B. J. <em>Thinking Strategically</em>. Norton: on the prisoner’s dilemma and price wars.', 'Nagle, T. T., & Müller, G. <em>The Strategy and Tactics of Pricing</em>. Routledge: on price discrimination and value-based pricing.']
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
