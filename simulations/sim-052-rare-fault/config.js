/* SIM-052 The Rare Fault: content for the shared engine. Fictional business and figures. Content CC BY-NC-SA 4.0, code MIT. */
(function(root){
  var C = root.RARE, P = C.P, TH = {UG:[6900, 9000], PG:[4800, 6500]};
  function N(x){ return Math.round(Math.abs(x)).toLocaleString('en-IN'); }
  function R(x){ return (x < -0.5 ? '−' : '') + '₹' + N(x); }
  function pc(x){ return Math.round(x * 100) + '%'; }
  function cur(c, level){ return C.sim(Object.assign({dial:'B', where:'A', act:'A', invest:'A', alarm:'B'}, c), level).m; }
  function grid(m){ // one square for every beep (or for every few), leaky ones in red
    var n = Math.round(m.beeps), unit = n > 400 ? Math.ceil(n / 300) : 1, tot = Math.round(n / unit), red = Math.round(m.tp / unit), cols = 30, s = '';
    for (var i = 0; i < tot; i++) s += '<rect x="' + (i % cols) * 10 + '" y="' + Math.floor(i / cols) * 10 + '" width="8" height="8" fill="' + (i < red ? '#9B2C2C' : '#DEDEDA') + '"/>';
    return '<p class="note" style="margin:14px 0 6px">Every beep of the shift' + (unit > 1 ? ' (one square = ' + unit + ' beeps)' : '') + '. Red: really leaking. Grey: a good packet.</p><svg viewBox="0 0 300 ' + Math.ceil(tot / cols) * 10 + '" style="width:100%;max-width:480px;display:block" role="img" aria-label="' + N(m.tp) + ' of ' + N(m.beeps) + ' beeps were real leaks">' + s + '</svg>';
  }
  var IX = {
    'base-rate':'<strong>You trusted the 95%.</strong> That figure says how often the machine is right about a packet. It does not say how often a <em>beep</em> is right. Leaks are rare, so the few mistakes made on thousands of good packets outnumber them.',
    'saw-it':'<strong>You read the beep correctly.</strong> With 1 packet in 100 leaking, about 5 beeps in 6 come from good packets.',
    'same-eye':'<strong>The machine agreed with itself.</strong> A packet that confused it once confuses it again. A second look helps only if it can be wrong in a <em>different</em> way.',
    'fresh-eye':'<strong>A second test of another kind.</strong> The hand squeeze makes its own mistakes, not the machine’s, so the two together are far stronger than either.',
    'where-rare':'<strong>You looked where leaks are common.</strong> Line 3 makes one packet in five but most of the leaks. The same machine is more believable there.',
    'sampled':'<strong>A sample cannot catch what it does not see.</strong> Checking one packet in ten tells you how many leak. It does not stop the other nine.',
    'jumpy':'<strong>A jumpy dial.</strong> It misses almost nothing and accuses more than a thousand good packets.',
    'deaf':'<strong>A deaf dial.</strong> Few false beeps, but three leaks in ten pass by.',
    'cause-fixed':'<strong>You changed the base rate.</strong> With Line 3’s sealing head repaired there are fewer leaks to find. Beeps became less believable, and it mattered less.',
    'over-steer':'<strong>You stopped the line for ordinary luck.</strong> The count of beeps passes one standard deviation on about one good shift in six.',
    'never-look':'<strong>Nobody was watching the count.</strong> On the rare shift when something really breaks, the beeps would have told you.',
    'dear-machine':'<strong>A better machine for the same disease.</strong> At 99% it still accuses many good packets, and the sealing head still leaks.'
  };
  root.SIM = {
    id:'SIM-052', title:'The Rare Fault', tag:'Business Statistics · Conditional probability and Bayes', version:'1.0', resultTag:'Nandi Spices, end of the shift',
    intro:'<p><strong>Nandi Spices</strong> in Guntur packs <strong>10,000 packets</strong> of chilli powder a shift. About <strong>1 in 100</strong> leaks. A new machine squeezes each packet and beeps if it thinks there is a leak. The seller says it is <strong>95% accurate</strong>: it beeps for 95 of every 100 leaky packets, and stays quiet for 95 of every 100 good ones.</p><p>You run the shift. Each beep needs a rule.</p><div class="tbl"><table><tr><th>What it costs</th><th class="num">₹</th></tr><tr><td>A good packet thrown away</td><td class="num">45</td></tr><tr><td>A leaky packet that reaches a shop</td><td class="num">180</td></tr><tr><td>Passing one packet through the machine</td><td class="num">0.15</td></tr></table></div>',
    levels:{UG:'Four decisions: what a beep means, how sensitive to set the machine, which packets to check, and what to do after a beep. Conditional probability, Bayes’ theorem.', PG:'Adds how to read the count of beeps, and whether to buy a better machine or repair the cause. Standard deviation, and changing the base rate.'},
    minutes:{UG:'15–20 min', PG:'20–30 min'},
    tierLine:{UG:'Tiers (UG): top = total cost of ₹6,900 or less, with the beep read correctly · good = ₹9,000 or less.', PG:'Tiers (PG): top = total cost of ₹4,800 or less, with the beep read correctly · good = ₹6,500 or less.'},
    verdicts:['Clear Eye', 'Sound Shift', 'Right Cost, Wrong Reason', 'Costly Shift', 'Good Packets in the Bin', 'Leaks in the Shops'],
    levers:[
      {id:'belief', title:'The first beep', tag:'Conditional probability', context:'<p>The machine beeps for the first time. Before you open the packet: how likely is it to be leaking?</p>', opts:[
        {k:'A', t:'About 95 in 100', d:'The machine is 95% accurate.'},
        {k:'C', t:'About 1 in 6', d:'Most beeps would be false.'},
        {k:'B', t:'About half', d:'It could go either way.'}]},
      {id:'dial', title:'How sensitive?', tag:'Two kinds of mistake', context:'<p>The machine has a dial. Turning it changes both kinds of mistake at once. The table shows how many packets of each kind make it beep.</p><div class="tbl"><table><tr><th>Setting</th><th class="num">Leaky: beep</th><th class="num">Good: beep</th></tr><tr><td>High</td><td class="num">99%</td><td class="num">12%</td></tr><tr><td>Medium</td><td class="num">95%</td><td class="num">5%</td></tr><tr><td>Low</td><td class="num">70%</td><td class="num">0.5%</td></tr></table></div>', opts:[
        {k:'C', t:'Low', d:'Beeps rarely.'},
        {k:'A', t:'High', d:'Misses almost nothing.'},
        {k:'B', t:'Medium', d:'The seller’s setting.'}]},
      {id:'where', title:'Which packets go through it?', tag:'Base rate', context:'<p>Last month’s returns, by packing line:</p><div class="tbl"><table><tr><th>Line</th><th class="num">Packets a shift</th><th class="num">Leaky</th></tr><tr><td>Line 3</td><td class="num">2,000</td><td class="num">about 80</td></tr><tr><td>All the other lines</td><td class="num">8,000</td><td class="num">about 20</td></tr></table></div>', opts:[
        {k:'A', t:'Every packet', d:'10,000 checks.'},
        {k:'C', t:'One in ten, from all lines', d:'A fair sample of 1,000.'},
        {k:'B', t:'Only Line 3', d:'2,000 checks.'}]},
      {id:'act', title:'After a beep', tag:'A second test', context:function(level, c){ var m = cur(c, level);
        return '<p>With your settings, expect about <strong>' + N(m.beeps) + ' beeps</strong> in a shift. What happens to each packet that beeps?</p>'; }, opts:[
        {k:'A', t:'Throw it away', d:'No second look.'},
        {k:'C', t:'A worker squeezes it under water', d:'₹4 a packet. Finds 92% of leaks; wrongly fails 4% of good packets.'},
        {k:'B', t:'Pass it through the machine again', d:'₹0.50 a packet. Throw it away if it beeps twice.'}]},
      {id:'invest', title:'The manager offers money', tag:'Better test or fewer faults', levels:['PG'], context:'<p>The budget allows one change. Costs are per shift.</p>', opts:[
        {k:'C', t:'Lease a better machine, ₹1,900', d:'It beeps for 99% of leaks and only 1% of good packets. Replaces the dial.'},
        {k:'A', t:'Change nothing', d:'The system already works.'},
        {k:'B', t:'Repair Line 3’s sealing head, ₹500', d:'Line 3’s leaks fall from 4% to 0.5%.'}]},
      {id:'alarm', title:'When is a beep count strange?', tag:'Standard deviation', levels:['PG'], context:function(level, c){ var m = cur(c, level);
        return '<p>On a normal shift you now expect about <strong>' + N(m.beeps) + '</strong> beeps, with a standard deviation of about <strong>' + N(m.sd) + '</strong>. On about one shift in twenty, something really breaks and leaks jump. Stopping the line to look costs ₹4,000.</p><p>When should the supervisor stop the line?</p>'; }, opts:[
        {k:'A', t:'When the count passes the average by 1 standard deviation', d:'Act early.'},
        {k:'B', t:'When it passes by 3 standard deviations', d:'Act when it is hard to call it luck.'},
        {k:'C', t:'Never', d:'Counts go up and down.'}]}
    ],
    model:function(c, level){
      var m = C.sim(c, level).m, t = TH[level], sound = c.belief === 'C', ix = [], v, pg = level === 'PG', lease = pg && c.invest === 'C';
      ix.push(sound ? {id:'saw-it', bad:false} : {id:'base-rate', bad:true});
      if (c.act === 'B') ix.push({id:'same-eye', bad:true});
      if (c.act === 'C') ix.push({id:'fresh-eye', bad:false});
      if (c.where === 'B' && !(pg && c.invest === 'B')) ix.push({id:'where-rare', bad:false});
      if (c.where === 'C') ix.push({id:'sampled', bad:true});
      if (c.dial === 'A' && c.where === 'A' && !lease) ix.push({id:'jumpy', bad:true});
      if (c.dial === 'C' && !lease && !(pg && c.invest === 'B')) ix.push({id:'deaf', bad:true});
      if (pg){
        if (c.invest === 'B') ix.push({id:'cause-fixed', bad:false});
        if (c.invest === 'C') ix.push({id:'dear-machine', bad:true});
        if (c.alarm === 'A') ix.push({id:'over-steer', bad:true});
        if (c.alarm === 'C') ix.push({id:'never-look', bad:true});
      }
      if (m.total <= t[0] && sound) v = [1, 'Clear Eye', 'You knew what a beep was worth, and spent the second look where it helped.'];
      else if (m.total <= t[0]) v = [3, 'Right Cost, Wrong Reason', 'Cheap rules, but your reading of the first beep would mislead you on the next machine.'];
      else if (m.total <= t[1]) v = [2, 'Sound Shift', 'A good shift. One setting still cost more than it saved.'];
      else if (m.costGood > m.costOut) v = [5, 'Good Packets in the Bin', 'You threw away more value in good packets than the leaks would have cost.'];
      else if (m.out > m.leaks * 0.5) v = [6, 'Leaks in the Shops', 'Most leaky packets went out of the gate.'];
      else v = [4, 'Costly Shift', 'The leaks were mostly found, at a high price.'];
      var adds = [['Good packets thrown away: ' + N(m.thrown), R(m.costGood)], ['Leaky packets that reached shops: ' + N(m.out), R(m.costOut)], ['Running the machine: ' + N(m.checked) + ' checks', R(m.run)]];
      if (m.second) adds.push(['Second look at each beep', R(m.second)]);
      if (m.invCost) adds.push([c.invest === 'B' ? 'Repair of the sealing head' : 'Lease of the better machine', R(m.invCost)]);
      if (pg) adds.push(['Stops, and breakdowns found late (average)', R(m.stop)]);
      adds.push(Object.assign(['Total cost of the shift', R(m.total)], {tot:true}));
      return {score:-m.total - (sound ? 0 : c.belief === 'B' ? 400 : 500), m:m, verdict:{rank:v[0], title:v[1], line:v[2]},
        chips:[['A beep is right', pc(m.post) + ' of the time'], ['Leaks caught', pc(m.caught / m.leaks)], ['First belief', sound ? 'Sound' : 'Off']],
        kpis:[['Total cost of the shift', R(m.total)], ['Beeps', N(m.beeps)], ['Good packets thrown', N(m.thrown), m.thrown > 50 ? 'neg' : ''], ['Leaks that got out', N(m.out), m.out > 40 ? 'neg' : '']],
        chart:grid(m),
        tables:[{title:'What a beep was worth', note:'Count packets, not percentages. This is Bayes’ theorem without the formula: real leaks that beep, divided by everything that beeps.', head:['', 'Packets', 'Beeped'], rows:[['Leaky packets checked', N(m.tp / m.d.s), N(m.tp)], ['Good packets checked', N(m.fp / m.d.f), N(m.fp)], Object.assign(['A beep is a real leak', '', N(m.tp) + ' of ' + N(m.beeps) + ' = ' + pc(m.post)], {tot:true})].concat(c.act === 'A' ? [] : [['After the second look, a failed packet is a real leak', '', pc(m.post2)]])},
          {title:'How the cost adds up', head:['', '₹'], rows:adds}],
        interactions:ix.map(function(i){ return {id:i.id, bad:i.bad, t:IX[i.id]}; })};
    },
    compare:[{l:'Total cost', get:function(r){ return r.m.total; }, fmt:R, better:-1}, {l:'A beep is right', get:function(r){ return r.m.post * 100; }, fmt:function(x){ return Math.round(x) + '%'; }}, {l:'Good packets thrown', get:function(r){ return r.m.thrown; }, fmt:N, better:-1}, {l:'Leaks that got out', get:function(r){ return r.m.out; }, fmt:N, better:-1}],
    why:{
      belief:{concept:'the base rate and Bayes’ theorem', opts:{
        A:'This mixes up two questions. “If it leaks, will it beep?” is 95%. “If it beeps, does it leak?” depends also on how rare leaks are. Mixing them is called the <strong>base-rate fallacy</strong>.',
        C:'In 10,000 packets, 100 leak and 95 of them beep. Of the 9,900 good ones, 5% beep: 495. So 95 of 590 beeps are real: <strong>16%</strong>.',
        B:'Right to doubt the 95%. But count: 495 false beeps against 95 real ones is far from even.'}},
      dial:{concept:'sensitivity and specificity', opts:{
        C:'Few false beeps, and 30% of leaks missed. It suits a line where leaks are very rare.',
        A:'Nearly every leak beeps, along with 12% of good packets. Useful only if the second look is very cheap.',
        B:'You cannot lower both mistakes by turning a dial. Medium suits a place where leaks are fairly common and a second look is available.'}},
      where:{concept:'the prior probability', opts:{
        A:'Finds the most leaks. But 8,000 of the packets hold only 20 leaks, and they produce about 400 false beeps at the medium setting.',
        C:'Sampling answers “how many leak?”. It is the wrong tool for “stop the leaky ones”.',
        B:'On Line 3 the chance of a leak before any test is 4%, not 1%. The same beep is now right 44% of the time. <strong>The test did not change; the starting point did.</strong>'}},
      act:{concept:'updating with independent evidence', opts:{
        A:'You treat every beep as proof. At the medium setting most of what you throw away is good.',
        C:'The worker’s mistakes have nothing to do with the machine’s. The 16% or 44% becomes the new starting point, and the second test lifts it above 80%.',
        B:'Looks like confirmation. The errors are <strong>not independent</strong>, so a second beep adds almost no information.'}},
      invest:{concept:'changing the test or changing the base rate', opts:{
        C:'Better on paper. But when leaks are rare, even 1% of 9,900 is 99 false beeps.',
        A:'Fair, if nothing cheap is on offer. Here something was.',
        B:'Four leaks in five came from one worn part. Fewer faults beats better detection, and it changes which dial and which lines make sense.'}},
      alarm:{concept:'the empirical rule', opts:{
        A:'About 16% of normal shifts pass one standard deviation above average. You would stop a healthy line about one shift in six.',
        B:'Luck alone passes three standard deviations about once in 700 shifts. When it happens, look for a cause.',
        C:'Saves every false stop, and lets the real breakdown run all shift.'}}
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
