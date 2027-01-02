/* SIM-053 Groups That Were Not There: content for the shared engine. Fictional business and customers. Content CC BY-NC-SA 4.0, code MIT. */
(function(root){
  var C = root.GROUPS, P = C.P, K = C.K, TH = {UG:[2800, 1800], PG:[3400, 2400]}, COL = ['#0C0C0C', '#FF4F1F', '#9B2C2C', '#3B5B92', '#55575C', '#8A5AA8'];
  function N(x){ return Math.round(Math.abs(x)).toLocaleString('en-IN'); }
  function R(x){ return (x < -0.5 ? '−' : '') + '₹' + N(x); }
  function mark(x, y, j){ // shape as well as colour, so that groups can be told apart without colour
    var c = j < 0 ? '#55575C' : COL[j], s = 4; x = +x; y = +y;
    return j === 1 ? '<rect x="' + (x - s) + '" y="' + (y - s) + '" width="8" height="8" fill="' + c + '"/>' : j === 2 ? '<path d="M' + x + ' ' + (y - 5) + 'L' + (x + 5) + ' ' + (y + 4) + 'H' + (x - 5) + 'Z" fill="' + c + '"/>' : j === 3 ? '<path d="M' + x + ' ' + (y - 5) + 'L' + (x + 5) + ' ' + y + 'L' + x + ' ' + (y + 5) + 'L' + (x - 5) + ' ' + y + 'Z" fill="' + c + '"/>' : j === 4 ? '<path d="M' + (x - 4) + ' ' + (y - 4) + 'l8 8m0 -8l-8 8" stroke="' + c + '" stroke-width="2.5"/>' : j === 5 ? '<circle cx="' + x + '" cy="' + y + '" r="3.5" fill="#fff" stroke="' + c + '" stroke-width="2.5"/>' : '<circle cx="' + x + '" cy="' + y + '" r="4" fill="' + c + '"/>';
  }
  function plot(D, lab, cap){
    return '<figure style="margin:10px 0"><svg viewBox="0 0 320 220" style="width:100%;max-width:460px;display:block;background:#fff;border:1px solid #DEDEDA;border-radius:6px" role="img" aria-label="' + cap + '"><path d="M34 8V190H312" fill="none" stroke="#0C0C0C"/>'
      + D.map(function(d, i){ return mark((34 + d.v / 14 * 274).toFixed(1), (190 - d.s / 1150 * 178).toFixed(1), lab ? lab[i] : -1); }).join('')
      + '<g font-size="11" fill="#55575C"><text x="172" y="212" text-anchor="middle">Visits a month</text><text x="34" y="203" text-anchor="middle">0</text><text x="308" y="203" text-anchor="middle">14</text><text transform="translate(13 100) rotate(-90)" text-anchor="middle">₹ a visit</text><text x="38" y="18">1,150</text></g></svg><figcaption class="note">' + cap + '</figcaption></figure>';
  }
  var IX = {
    'big-number-wins':'<strong>Rupees drowned the visits.</strong> Spending runs into hundreds and visits only up to about 13. Measured as they are, a gap of ₹50 counts far more than a gap of 5 visits. The method could not see that two kinds of customer spend alike but come very differently.',
    'mixed':'<strong>One offer for two kinds of people.</strong> At least one of your groups held customers of different kinds. Whatever you sent them was wrong for some.',
    'same-thing-twice':'<strong>Six groups, three messages.</strong> The method split real groups into pieces. You paid to design several offers that said the same thing.',
    'clean':'<strong>The groups matched real differences.</strong> Each held one kind of customer, so each offer had one job.',
    'phantom':'<strong>The second shop had no groups.</strong> The list was random. The method still returned neat ones, because it always does. You designed offers for people who do not exist.',
    'caught':'<strong>You asked the same question twice.</strong> Half the second list gave one answer and the other half gave another. Groups that are real do not move like that.',
    'false-comfort':'<strong>The check said yes, for a poor reason.</strong> Measured your way, only spending mattered. Any line of numbers can be cut into low, middle and high, and both halves are cut in much the same places. That looks steady. It does not make them kinds of people.',
    'lucky':'<strong>Right, without evidence.</strong> You treated the second shop as one crowd and were correct. But you could not have shown it to anyone.',
    'average-man':'<strong>One discount for everyone.</strong> Safe and dull. It gave money to people who would have bought anyway and too little to those who needed a reason.',
    'only-rich':'<strong>Only the big spenders.</strong> They were the easiest to see. The customers who had nearly stopped coming heard nothing.',
    'bad-start':'<strong>An unlucky start.</strong> K-means begins from points picked at random, and a poor start can end in a poor answer. You ran it once, so nothing warned you.',
    'would-have-come':'<strong>The trial found a gift nobody needed.</strong> Daily coffee drinkers who got no offer came just as often. You replaced their free coffee with something cheaper.',
    'looks-right':'<strong>People see what they are shown.</strong> Staff could name every group, including some that were not real. A good story is not a test.'
  };
  root.SIM = {
    id:'SIM-053', title:'Groups That Were Not There', tag:'Business Analytics · Clustering', version:'1.0', resultTag:'Chitra Books, one month later',
    intro:'<p><strong>Chitra Books</strong> in Nagpur is a bookshop with a coffee counter. It has a list of 60 members: how often each comes, and how much each spends on a visit. The owner has heard that a computer can “find the groups”. You will run it, and she will send offers based on what you say.</p>' + plot(C.old, null, 'Each dot is one member of the first shop.')
      + '<p class="note">Afterwards you will do the same for her second shop. The grouping method is <b>k-means</b>: you choose the number of groups, and it puts each member with the nearest centre, again and again, until nothing moves. It really runs on your device.</p>',
    levels:{UG:'Four decisions: how to measure distance, how many groups, what to send, and what to do with a second list. K-means, scaling, number of clusters, stability.', PG:'Adds how many times to run the method, and how to test the offers. Random starts, and a comparison group.'},
    minutes:{UG:'20–25 min', PG:'25–35 min'},
    tierLine:{UG:'Tiers (UG): top = gain of ₹2,800 or more from both shops, with evidence for the second · good = ₹1,800 or more.', PG:'Tiers (PG): top = gain of ₹3,400 or more from both shops, with evidence for the second · good = ₹2,400 or more.'},
    verdicts:['Real Groups, Real Gain', 'Useful Map', 'Right Without Proof', 'Thin Gain', 'Chasing Ghosts', 'Money Mailed Away'],
    levers:[
      {id:'scale', title:'How should the computer measure “alike”?', tag:'Scaling', context:'<p>K-means puts members together when the distance between them is small. Visits run from 1 to about 13 a month. Spending runs from about ₹50 to ₹1,050 a visit.</p>', opts:[
        {k:'A', t:'Use the numbers as they are', d:'Visits and rupees, unchanged.'},
        {k:'C', t:'Use spending only', d:'Money is what matters to a shop.'},
        {k:'B', t:'Put both on the same scale first', d:'Each measured in standard deviations from its own average.'}]},
      {id:'k', title:'How many groups?', tag:'Choosing k', context:function(level, c){
        var X = C.feats(C.old, c.scale); return '<p>You must tell the method how many to find. For each number of groups (k), this table shows how much of the difference between members is explained, measured your way.</p><div class="tbl"><table style="font-size:.85rem"><tr><th>k</th>' + [2, 3, 4, 5, 6].map(function(k){ return '<th class="num">' + k + '</th>'; }).join('') + '</tr><tr><td></td>' + [2, 3, 4, 5, 6].map(function(k){ return '<td class="num">' + Math.round(C.share(X, k) * 100) + '%</td>'; }).join('') + '</tr></table></div><p class="note">With 60 groups it would be 100%.</p>'; }, opts:[
        {k:'C', t:'Six', d:'Explains the most.'},
        {k:'B', t:'Three', d:''},
        {k:'A', t:'Two', d:'Simple to remember.'}]},
      {id:'starts', title:'How many times will you run it?', tag:'Random starts', levels:['PG'], context:'<p>K-means begins by picking random members as its first centres. Different beginnings can end in different groups.</p>', opts:[
        {k:'A', t:'Once', d:'It finished and gave an answer.'},
        {k:'B', t:'Twenty times, and keep the tightest answer', d:'A few seconds more.'}]},
      {id:'offer', title:'What will you send?', tag:'Using the groups', context:function(level, c){
        var g = C.groups('old', c.scale, K[c.k], level === 'PG' && c.starts === 'A' ? 1 : 20), k = K[c.k], rows = '';
        for (var j = 0; j < k; j++){ var M = C.old.filter(function(_, i){ return g.lab[i] === j; }); if (M.length) rows += '<tr><td><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">' + mark(6, 6, j) + '</svg> ' + (j + 1) + '</td><td class="num">' + M.length + '</td><td class="num">' + (M.reduce(function(s, x){ return s + x.v; }, 0) / M.length).toFixed(1) + '</td><td class="num">' + R(M.reduce(function(s, x){ return s + x.s; }, 0) / M.length) + '</td></tr>'; }
        return plot(C.old, g.lab, 'The groups your settings found.') + '<div class="tbl"><table><tr><th>Group</th><th class="num">Members</th><th class="num">Visits</th><th class="num">A visit</th></tr>' + rows + '</table></div><p>Each different offer costs <strong>' + R(P.perOffer) + '</strong> to design and send.</p>'; }, opts:[
        {k:'A', t:'10% off for all 60', d:'One message.'},
        {k:'C', t:'An offer only for the group that spends most a visit', d:'One message, to a few.'},
        {k:'B', t:'A different offer for each group', d:'Chosen to suit the typical member of the group.'}]},
      {id:'trial', title:'Before sending to everyone', tag:'A comparison group', levels:['PG'], context:'<p>The offers are ready. How will you know that they work?</p>', opts:[
        {k:'C', t:'Ask the staff if the groups look right, ₹100', d:'They know the customers.'},
        {k:'B', t:'Try on some members of each group and send nothing to others, ₹200', d:'Then compare the two.'},
        {k:'A', t:'Send now and count how many come', d:'No delay.'}]},
      {id:'branch', title:'The second shop', tag:'A new list', context:function(level, c){
        var k = K[c.k], g = C.groups('fresh', c.scale, k, 20), x = C.share(C.feats(C.fresh, c.scale), k);
        return '<p>The second shop opened two months ago. You run the same method on its 60 members. It gives you <strong>' + k + ' groups</strong>, explaining <strong>' + Math.round(x * 100) + '%</strong> of the difference.</p>' + plot(C.fresh, g.lab, 'The groups found at the second shop.') + '<p>What do you tell the owner?</p>'; }, opts:[
        {k:'A', t:'“Here are your groups.” Design an offer for each', d:R(P.perOffer) + ' an offer.'},
        {k:'C', t:'“Treat them as one crowd for now.”', d:'One general offer.'},
        {k:'B', t:'“Let me check first.” Split the list in two, group each half, and compare', d:R(P.check) + ' of work. Then decide.'}]}
    ],
    model:function(c, level){
      var m = C.sim(c, level).m, t = TH[level], pg = level === 'PG', ix = [], v, pure = m.hit === 60, checked = c.branch === 'B';
      if (c.scale !== 'B') ix.push({id:'big-number-wins', bad:true});
      var badStart = pg && c.starts === 'A' && m.g.sse > C.groups('old', c.scale, m.k, 20).sse * 1.1;
      if (badStart) ix.push({id:'bad-start', bad:true});
      if (c.offer === 'B' && !pure) ix.push({id:'mixed', bad:true});
      if (c.offer === 'B' && m.k === 6) ix.push({id:'same-thing-twice', bad:true});
      if (c.offer === 'B' && pure && m.k === 3) ix.push({id:'clean', bad:false});
      if (c.offer === 'A') ix.push({id:'average-man', bad:true});
      if (c.offer === 'C') ix.push({id:'only-rich', bad:true});
      ix.push(c.branch === 'A' ? {id:'phantom', bad:true} : m.fooled ? {id:'false-comfort', bad:true} : checked ? {id:'caught', bad:false} : {id:'lucky', bad:true});
      if (pg && c.trial === 'B' && c.offer === 'B') ix.push({id:'would-have-come', bad:false});
      if (pg && c.trial === 'C') ix.push({id:'looks-right', bad:true});
      if (m.total >= t[0] && checked && !m.fooled) v = [1, 'Real Groups, Real Gain', 'You found groups where there were some, and proved that there were none where there were none.'];
      else if (m.total >= t[0]) v = [3, 'Right Without Proof', 'A strong gain. For the second shop you were right, but you could not have shown why.'];
      else if (m.total >= t[1]) v = [2, 'Useful Map', 'A useful piece of work, with money left on the table.'];
      else if (c.branch === 'A' || m.fooled) v = [5, 'Chasing Ghosts', 'The second shop’s groups were not there, and the offers built on them lost money.'];
      else if (m.total < 0) v = [6, 'Money Mailed Away', 'The offers cost more than they brought in.'];
      else v = [4, 'Thin Gain', 'The offers paid for themselves, and not much more.'];
      var rows = m.G.map(function(x, i){ return ['Group ' + (i + 1), N(x.n), N(x.mix.A), N(x.mix.B), N(x.mix.C)]; });
      var kk = m.k, a1 = C.agree(C.feats(C.old, c.scale), kk), a2 = C.agree(C.feats(C.fresh, c.scale), kk);
      function f(x){ return Math.max(0, Math.round(x * 100)) + '%'; }
      return {score:m.total - (checked ? 0 : 50), m:m, verdict:{rank:v[0], title:v[1], line:v[2]},
        chips:[['Groups asked for', m.k], ['Offers sent', m.offers], ['Second shop', m.fooled ? 'Checked, and believed' : checked ? 'Checked' : c.branch === 'A' ? 'Believed' : 'Guessed']],
        kpis:[['Gain from both shops', R(m.total), m.total < 0 ? 'neg' : 'pos'], ['First shop', R(m.first), m.first < 0 ? 'neg' : ''], ['Second shop', R(m.second), m.second < 0 ? 'neg' : ''], ['Members sent the right offer', c.offer === 'A' ? 'One for all' : m.hit + ' of 60']],
        chart:plot(C.old, m.g.lab, 'First shop, grouped your way.') ,
        tables:[{title:'Who was really in each group', note:'The first list was made from three kinds of customer: daily coffee drinkers, people who come rarely, and big-basket buyers. The computer was never told.', head:['', 'All', 'Daily', 'Rare', 'Big'], rows:rows},
          {title:'Would the groups come back?', note:'With ' + kk + ' groups and your scale. Each list was split in two and each half grouped separately. The figure shows how far the two answers agree about who belongs together. 0% is no better than chance. Real groups should score high here. A high score alone does not prove them: see what your scale did.', head:['', 'Explained', 'Agree'], rows:[['First shop', f(C.share(C.feats(C.old, c.scale), kk)), f(a1)], ['Second (random)', f(C.share(C.feats(C.fresh, c.scale), kk)), f(a2)]]}],
        interactions:ix.map(function(i){ return {id:i.id, bad:i.bad, t:IX[i.id]}; })};
    },
    compare:[{l:'Gain from both shops', get:function(r){ return r.m.total; }, fmt:R}, {l:'First shop', get:function(r){ return r.m.first; }, fmt:R}, {l:'Second shop', get:function(r){ return r.m.second; }, fmt:R}],
    why:{
      scale:{concept:'distance and standardising', opts:{
        A:'Distance adds up the gaps. ₹100 is a small gap in spending but counts as 100; 8 visits is a huge gap in habit but counts as 8. So rupees decide everything.',
        C:'Simple, and it throws away the one fact that separates a daily coffee drinker from someone who hardly comes.',
        B:'<strong>Standardising</strong> lets each measure count by how unusual it is, not by its unit. Changing rupees to paise should not change who is alike.'}},
      k:{concept:'choosing the number of clusters', opts:{
        C:'More groups always explain more. That is arithmetic, not discovery.',
        B:'Look for the <strong>elbow</strong>: the point after which an extra group explains little more. On the same scale, it is at three.',
        A:'Too few. Two different kinds of customer had to share a group.'}},
      starts:{concept:'random starting points', opts:{
        A:'One run can stop at a poor answer that no single move improves: a <strong>local optimum</strong>.',
        B:'Keep the run with the smallest spread inside its groups. Most software does this if you ask it to.'}},
      offer:{concept:'from groups to action', opts:{
        A:'If you treat everyone alike, you did not need groups.',
        C:'High spenders are worth attention, but the largest change was waiting in the group that had almost left.',
        B:'Groups are worth having only when you <strong>do something different</strong> for each. This pays when the groups are clean, and loses when they are mixed.'}},
      trial:{concept:'incremental effect', opts:{
        C:'Staff can describe almost any group they are shown. Ask what they would expect to <em>see</em> if the group were not real.',
        B:'The members who got nothing show what would have happened anyway. The gain is the <strong>difference</strong>, not the count.',
        A:'Counting who came gives the offer credit for people who were coming regardless.'}},
      branch:{concept:'cluster stability', opts:{
        A:'K-means never says “no groups”. Ask for three and you get three, from any list at all.',
        C:'A sensible first position with a new shop. But it rested on a feeling.',
        B:'If groups are real, another sample should find them again. This is a check of <strong>stability</strong>. It is needed, but not enough: if only one measure counts, even random numbers split in a steady way. When both measures count equally, the two halves here disagree.'}}
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
