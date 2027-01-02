/* SIM-054 When the Truck Turned Over: content for the shared engine. Fictional business; the law is simplified. Content CC BY-NC-SA 4.0, code MIT. */
(function(root){
  var C = root.TRUCK, P = C.P, TH = {UG:[380000, 374500], PG:[379550, 374500]};
  function N(x){ return Math.round(Math.abs(x)).toLocaleString('en-IN'); }
  function R(x){ return (x < -0.5 ? '−' : '') + '₹' + N(x); }
  function road(m){
    var xs = [24, 74, 124, 178, 232, 280], lab = ['Shed', 'Marked', 'Loaded', 'Road', 'Gate', 'Store'];
    return '<svg viewBox="0 0 304 84" style="width:100%;max-width:520px;display:block;margin:12px 0 4px" role="img" aria-label="Who bears the loss at each point: ' + m.rows.map(function(r, i){ return lab[i] + ', ' + (r.buyer ? 'buyer' : r.argued ? 'argued' : r.ins ? 'insurer' : 'you'); }).join('; ') + '"><path d="M10 34H294" stroke="#DEDEDA" stroke-width="10" stroke-linecap="round"/><path d="M14 34H290" stroke="#fff" stroke-width="1.5" stroke-dasharray="8 6"/>'
      + m.rows.map(function(r, i){ var col = r.buyer ? '#0C0C0C' : r.argued ? '#FF4F1F' : r.ins ? '#3B5B92' : '#9B2C2C', w = r.buyer ? 'Buyer' : r.argued ? 'Argued' : r.ins ? 'Insurer' : 'You';
        return '<circle cx="' + xs[i] + '" cy="34" r="11" fill="' + col + '"/><g font-size="10" text-anchor="middle"><text x="' + xs[i] + '" y="14" fill="#0C0C0C">' + lab[i] + '</text><text x="' + xs[i] + '" y="62" fill="' + col + '" font-weight="700">' + w + '</text></g>'; }).join('') + '</svg><p class="note">If the load is destroyed at each point, who bears the loss under your contract.</p>';
  }
  var IX = {
    'split':'<strong>You separated two things most people join.</strong> You kept ownership until payment and moved the risk to the buyer at loading. The Act lets a contract do this, if it says so clearly.',
    'kept-too-much':'<strong>You kept more than you meant to.</strong> The truck receipt was to your own order, so ownership stayed with you until payment. The contract was silent on risk, and risk follows ownership. The load was yours when the truck turned over.',
    'dead-words':'<strong>You paid for words that never worked.</strong> You gave a discount for ownership to pass early. Then the receipt to your own order stopped it from passing.',
    'let-go':'<strong>You let go of the load.</strong> The receipt was in the buyer’s name. Once the truck arrived, you had nothing left to hold but a claim for money.',
    'vague-receipt':'<strong>Nobody wrote the receipt properly.</strong> When you wanted the truck stopped, the driver did not know whose word to follow.',
    'double-cover':'<strong>Insured a loss that was not yours.</strong> By your contract the buyer bore the road. The premium protected you against something you had already passed on.',
    'bare':'<strong>A loss you could not carry.</strong> If the truck turned over, the whole ₹4,00,000 was yours and nothing covered it. The growers would not have been paid.',
    'insured-road':'<strong>You carried the risk and covered it.</strong> You charged the buyer for the comfort and used the money to insure.',
    'delay-default':'<strong>The Act helped you at the gate.</strong> The buyer kept the truck waiting, and a loss caused by his delay falls on him.',
    'delay-argued':'<strong>Your own clause started an argument.</strong> You promised to bear all risk until unloading. Whether that covers a loss caused by the buyer’s delay is open to dispute, so we counted half.',
    'cheque':'<strong>A cheque is a promise, not money.</strong> You released the load against a cheque for next month. If it bounces, there are remedies, but the mangoes are gone.',
    'advance':'<strong>Half the money was already home.</strong> Everything that could go wrong afterwards was half as large.',
    'claim-queue':'<strong>You joined the queue.</strong> You let the load reach a bankrupt buyer. An unpaid seller may stop goods that are still moving; after delivery he is one creditor among many.',
    'hasty':'<strong>Sold too soon.</strong> You may stop the load, and mangoes cannot wait long. But the buyer should first get a reasonable time to pay. Selling at once gave him a claim against you.'
  };
  root.SIM = {
    id:'SIM-054', title:'When the Truck Turned Over', tag:'Legal Aspects of Business · Sale of goods', version:'1.0', resultTag:'Devgad Growers, after the season',
    intro:'<p>You sell for a <strong>growers’ group in Devgad</strong>. A trader in Pune will buy one truckload of mangoes for <strong>₹4,00,000</strong>, to be paid when the load arrives. You write the contract today. The truck leaves next week.</p><p>You do not know what will happen. So the simulation destroys the load at <strong>six different points</strong> of the journey and asks each time: who bears the loss?</p><h3>What the law says if you say nothing</h3><ul><li>Loss falls on whoever <strong>owns</strong> the goods at that moment, unless the contract says otherwise.</li><li>Ownership passes when the two of you intend it to. Handing the load to a transporter for the buyer normally passes it.</li><li>But a seller may keep the <strong>right to control the load</strong> until a condition is met, such as payment. Then ownership does not pass.</li><li>If one side causes a delay, a loss that the delay caused falls on that side.</li></ul><p class="note">Simplified from the Sale of Goods Act, 1930 (sections 19 to 26, 39 and 45 to 54). For learning only, not legal advice. Not yet checked by a law teacher.</p>',
    levels:{UG:'Four decisions: when ownership passes, who bears the risk, whose name is on the truck receipt, and insurance. Passing of property, risk, right of disposal.', PG:'Adds how you are paid, and what to do when the buyer goes bankrupt with the truck on the road. Unpaid seller, stoppage in transit, resale.'},
    minutes:{UG:'20–25 min', PG:'30–35 min'},
    tierLine:{UG:'Tiers (UG): top = contract worth ₹3,80,000 or more to the growers · good = ₹3,74,500 or more.', PG:'Tiers (PG): top = contract worth ₹3,79,550 or more, with a lawful answer to the bankruptcy · good = ₹3,74,500 or more.'},
    verdicts:['Tight Contract', 'Sound Contract', 'Good Terms, Bad Move', 'Loose Ends', 'Your Loss on the Road', 'Mostly Hope'],
    levers:[
      {id:'own', title:'When does the buyer become the owner?', tag:'Passing of property', context:'<p>The buyer will pay less if he owns the load earlier, because he has more to lose.</p>', opts:[
        {k:'A', t:'When the crates are marked for him in our shed', d:'He asks for ₹9,000 off.'},
        {k:'C', t:'When he accepts the load at his gate', d:'Full price.'},
        {k:'B', t:'When the load is handed to the transporter', d:'He asks for ₹4,500 off.'}]},
      {id:'risk', title:'Will the contract say who bears the risk?', tag:'Risk', context:'<p>You can leave the general rule in place, or write your own.</p>', opts:[
        {k:'A', t:'Say nothing', d:'The general rule applies.'},
        {k:'B', t:'“The buyer bears the risk from loading, whoever owns the goods”', d:'He asks for ₹5,000 off.'},
        {k:'C', t:'“The seller bears the risk until unloading”', d:'He will pay ₹5,000 more.'}]},
      {id:'doc', title:'Whose name goes on the truck receipt?', tag:'Right of disposal', context:'<p>The transporter gives the load to the person named on the receipt. The price is due when the truck arrives.</p>', opts:[
        {k:'A', t:'The buyer’s name', d:'He can collect at once.'},
        {k:'B', t:'Our own name. We hand him the receipt when he pays', d:'He dislikes it and asks for ₹2,000 off.'},
        {k:'C', t:'Leave it to the driver', d:'Nothing is written about it.'}]},
      {id:'cover', title:'Insurance', tag:'Cover', context:'<p>The growers can survive a loss of up to ₹1,00,000. Above that, some will not be paid. So in your result, <strong>each rupee of loss above ₹1,00,000 counts three times</strong>.</p>', opts:[
        {k:'B', t:'Cover the road journey, ₹8,500', d:'From loading to arrival.'},
        {k:'C', t:'Cover everything from our shed to his store, ₹15,000', d:'From marking to payment.'},
        {k:'A', t:'None', d:'Keep the premium.'}]},
      {id:'pay', title:'The buyer wants to change the payment', tag:'Unpaid seller', levels:['PG'], context:'<p>He rings the day before loading.</p>', opts:[
        {k:'A', t:'No change: full payment when the load arrives', d:''},
        {k:'C', t:'Accept a cheque dated 30 days later', d:'He adds ₹5,000. He gets the load at the gate against the cheque.'},
        {k:'B', t:'Half now, half on arrival', d:'He asks for ₹3,500 off.'}]},
      {id:'act', title:'A phone call from Pune', tag:'Stoppage in transit', levels:['PG'], context:'<p>The truck is on the road. A friend calls: the buyer has gone bankrupt and is not paying anyone. What do you do?</p>', opts:[
        {k:'B', t:'Let the truck arrive and claim the price', d:'A contract is a contract.'},
        {k:'C', t:'Sell the load at once to a trader on the way', d:'Mangoes do not wait.'},
        {k:'A', t:'Tell the transporter to stop. Give the buyer a short time to pay, then resell', d:''}]}
    ],
    model:function(c, level){
      var m = C.sim(c, level).m, t = TH[level], pg = level === 'PG', ix = [], v, rd = m.rows[3], lawful = !pg || c.act === 'A', held = c.doc === 'B' && !(pg && c.pay === 'C');
      if (c.doc === 'B' && c.risk === 'B' && held) ix.push({id:'split', bad:false});
      if (c.doc === 'B' && c.risk === 'A') ix.push({id:'kept-too-much', bad:true});
      if (c.doc === 'B' && c.own !== 'C') ix.push({id:'dead-words', bad:true});
      if (c.doc === 'A') ix.push({id:'let-go', bad:true});
      if (c.doc === 'C') ix.push({id:'vague-receipt', bad:true});
      if (rd.buyer && c.cover !== 'A') ix.push({id:'double-cover', bad:true});
      if (!rd.buyer && !rd.ins) ix.push({id:'bare', bad:true});
      if (!rd.buyer && rd.ins) ix.push({id:'insured-road', bad:false});
      if (m.rows[4].buyer && m.rows[4].own === 'You' && c.risk === 'A') ix.push({id:'delay-default', bad:false});
      if (c.risk === 'C' && m.rows[4].argued) ix.push({id:'delay-argued', bad:true});
      if (pg){
        if (c.pay === 'C') ix.push({id:'cheque', bad:true});
        if (c.pay === 'B') ix.push({id:'advance', bad:false});
        if (c.act === 'B') ix.push({id:'claim-queue', bad:true});
        if (c.act === 'C') ix.push({id:'hasty', bad:true});
      }
      if (m.net >= t[0] && lawful) v = [1, 'Tight Contract', 'Each risk sits with someone who agreed to it, and the load moves only when the money does.'];
      else if (m.net >= t[0]) v = [3, 'Good Terms, Bad Move', 'The contract was strong. What you did after the phone call was not.'];
      else if (m.net >= t[1]) v = [2, 'Sound Contract', 'Most losses were settled in advance. One was not.'];
      else if (!rd.buyer && !rd.ins) v = [5, 'Your Loss on the Road', 'When the truck turned over, the whole load was yours and uncovered.'];
      else if (pg && (c.pay === 'C' || c.act === 'B')) v = [6, 'Mostly Hope', 'Your contract depended on the buyer staying honest and solvent.'];
      else v = [4, 'Loose Ends', 'The terms worked against each other, or cost more than they saved.'];
      var rows = m.rows.map(function(r){ return [r.n, r.own, r.buyer ? 'Buyer' : r.argued ? 'Argued: counted half' : r.ins ? 'Insurer' : 'You', r.ins ? 'your insurance paid' : r.why]; });
      var adds = [['Price agreed', R(m.price)], ['Insurance premium', R(-m.cover)], ['Accidents on the way (average, large losses counted three times)', R(-m.loss)], ['Buyer goes bankrupt on the day (average)', R(-P.bust * m.bust)], ['Buyer takes the load and does not pay in full (average)', R(-m.pu * m.unpaid)], Object.assign(['What the contract is worth to the growers', R(m.net)], {tot:true})];
      return {score:m.net - (lawful ? 0 : 200), m:m, verdict:{rank:v[0], title:v[1], line:v[2]},
        chips:[['On the road, the loss is', rd.buyer ? 'The buyer’s' : rd.ins ? 'The insurer’s' : 'Yours'], ['Load released', held ? 'Against payment' : 'Before payment'], ['Price agreed', R(m.price)]],
        kpis:[['Worth of the contract', R(m.net), 'pos'], ['Price agreed', R(m.price)], ['Points where you bear it alone', N(m.rows.filter(function(r){ return !r.buyer && !r.ins; }).length) + ' of 6'], ['Lost if he goes bankrupt', R(m.bust), m.bust > 150000 ? 'neg' : '']],
        chart:road(m),
        tables:[{title:'The same load, lost six times', note:'Even when the buyer must pay, collecting from him costs something.', text:true, head:['Where it is lost', 'Owner then', 'Who bears it', 'Why'], rows:rows}, {title:'How the worth adds up', note:'Each event is weighed by how often it happens. Chances are illustrative.', head:['', '₹'], rows:adds}],
        interactions:ix.map(function(i){ return {id:i.id, bad:i.bad, t:IX[i.id]}; })};
    },
    compare:[{l:'Worth of the contract', get:function(r){ return r.m.net; }, fmt:R}, {l:'Price agreed', get:function(r){ return r.m.price; }, fmt:R}, {l:'Lost if he goes bankrupt', get:function(r){ return r.m.bust; }, fmt:R, better:-1}],
    why:{
      own:{concept:'passing of property', opts:{
        A:'Possible in law: goods set aside for the contract with the buyer’s consent can become his while still in your shed. You sold that early transfer for ₹9,000.',
        C:'Ownership stays with you longest. That is a shield against non-payment, and a burden if the load is destroyed, unless another clause moves the risk.',
        B:'The usual result when goods are handed to a carrier for the buyer. It is undone if you keep the right of disposal.'}},
      risk:{concept:'risk follows property, unless agreed otherwise', opts:{
        A:'Section 26: risk goes with ownership. So your other clauses decided this one for you, perhaps without your noticing.',
        B:'Risk and ownership are two different things. The contract may send them to different people, and here that served you best.',
        C:'You sold the buyer peace of mind. It can pay if the extra price covers a premium, and it is dangerous without cover.'}},
      doc:{concept:'reservation of the right of disposal', opts:{
        A:'Simple for the buyer. After delivery you hold only a claim.',
        B:'Section 25: when the seller keeps control of the document, ownership waits for the condition. Strong against non-payment. Remember what it does to risk.',
        C:'Silence helps whoever reaches the driver first.'}},
      cover:{concept:'insuring what is yours to lose', opts:{
        B:'Insurance costs more than the average loss. It is worth it when a loss is yours and would be too big to bear.',
        C:'The widest cover. Worth paying for only if the contract leaves most of the journey with you.',
        A:'Right when the contract has already moved the large losses to someone else. Otherwise a gamble with the growers’ money.'}},
      pay:{concept:'the unpaid seller', opts:{
        A:'Payment and release happen together, which is the point of holding the receipt.',
        C:'A dishonoured cheque leaves you an unpaid seller in law, and there are penalties for the person who gave it. None of that returns the load.',
        B:'Halves every later loss. Whether it is worth ₹3,500 depends on how well the rest of your contract protects you.'}},
      act:{concept:'stoppage in transit and resale', opts:{
        B:'Once he or his agent takes the load, the right to stop it ends.',
        C:'The instinct is right about mangoes. But stopping a load does not by itself end the contract.',
        A:'Sections 50 and 54: if the buyer is insolvent and the load is still moving, an unpaid seller may take it back, and may resell if he does not pay within a reasonable time. For fruit, that time is short.'}}
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
