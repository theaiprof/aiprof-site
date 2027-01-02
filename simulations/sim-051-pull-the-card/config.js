/* SIM-051 Pull the Card: content for the shared engine. Fictional business and figures. Content CC BY-NC-SA 4.0, code MIT. */
(function(root){
  var C = root.PULL, P = C.P, TH = {UG:[3800, 2900], PG:[4230, 3300]};
  function N(x){ return Math.round(Math.abs(x)).toLocaleString('en-IN'); }
  function R(x){ return (x < -0.5 ? '−' : '') + '₹' + N(x); }
  function curve(){
    var w = 300, h = 90, pts = []; for (var t = 0; t <= 480; t += 10) pts.push((10 + t / 480 * (w - 20)).toFixed(1) + ',' + (h - 20 - C.rate(Math.min(t, 479)) / 3 * 60).toFixed(1));
    return '<svg viewBox="0 0 300 92" style="width:100%;max-width:420px;display:block;margin:10px 0" role="img" aria-label="Buyers through the day: steady until two o’clock, rising after that, busiest from half past three to five, then falling"><polyline points="' + pts.join(' ') + '" fill="none" stroke="#0C0C0C" stroke-width="3"/><path d="M10 72H290" stroke="#0C0C0C" stroke-width="1"/><g font-size="11" fill="#55575C"><text x="8" y="87">10 am</text><text x="150" y="87" text-anchor="middle">2 pm</text><text x="292" y="87" text-anchor="end">6 pm</text></g></svg><p class="note">Samosas asked for through the day. Busiest from 3:30 to 5.</p>';
  }
  var IX = {
    'cards-ignored':'<strong>The cards did nothing.</strong> Filling followed the morning plan, so nobody waited for a tray to come back. A limit works only if the station before it must obey it.',
    'starved':'<strong>One tray was too few.</strong> Each time one station stopped, the next had nothing to work on, and the lost minutes never came back.',
    'hidden':'<strong>The stock hid the salt.</strong> Many samosas stood between filling and the person who tasted them. By the time anyone knew, all of those were bad too.',
    'big-tray':'<strong>Big trays are stock in disguise.</strong> Nobody can fold the first samosa of a tray until the last one is filled. The card count looked small, but each card stood for 60.',
    'quick-find':'<strong>Short line, quick news.</strong> Little stood between the stations and each one checked its tray, so a bad batch was found while it was small.',
    'early-idle':'<strong>The early start bought little.</strong> You paid for 45 minutes before opening, but the cards soon stopped the kitchen because the counter was full.',
    'cold':'<strong>Made before anyone asked.</strong> Samosas fried in the slow hours went cold and were thrown away. Work that no buyer is waiting for is waste, even when everyone looks busy.',
    'helper-wrong':'<strong>Help at the wrong place.</strong> Filling was already the fastest step. Speeding it only sent more trays to wait for folding.',
    'cause-gone':'<strong>You removed a cause.</strong> The measured salt scoop prevented one bad batch. Nothing had to be found, because nothing went wrong.',
    'double-check':'<strong>Two people looking for the same thing.</strong> The inspector and the stations both checked every tray. You paid twice to find the same fault.'
  };
  root.SIM = {
    id:'SIM-051', title:'Pull the Card', tag:'Operations Management · Lean and the kanban card', version:'1.0', resultTag:'Tara’s kitchen, 6 pm',
    intro:'<p><strong>Tara’s Kitchen</strong> in Indore sells samosas from one counter. Three people stand in a row: one <strong>fills</strong>, one <strong>folds</strong>, one <strong>fries</strong>. You set the rules for one day, then the kitchen runs by them from 10 to 6.</p>' + curve()
      + '<div class="tbl"><table><tr><th>Station</th><th class="num">Seconds a samosa</th></tr><tr><td>Fill</td><td class="num">12</td></tr><tr><td>Fold</td><td class="num">about 22</td></tr><tr><td>Fry</td><td class="num">13</td></tr></table></div><p class="note">A samosa sells for ₹15 and uses ₹5 of ingredients. After 45 minutes on the counter it is cold and is thrown away. Small things go wrong in any day: someone steps out, a gas cylinder is changed, and sometimes the salt goes in twice.</p>',
    levels:{UG:'Four decisions: what starts work, how many trays may wait, tray size, and where to taste. Push and pull, kanban, batch size, waste.', PG:'Adds where to put a helper, and whether to find faults or prevent them. Bottleneck, and quality at the source.'},
    minutes:{UG:'20–25 min', PG:'25–35 min'},
    tierLine:{UG:'Tiers (UG): top = profit of ₹3,800 or more for the day · good = ₹2,900 or more.', PG:'Tiers (PG): top = profit of ₹4,230 or more for the day · good = ₹3,300 or more.'},
    verdicts:['Flowing Kitchen', 'Good Day', 'Busy, Not Better', 'Salt in the Queue', 'Starved Line', 'Loss-Making Day'],
    levers:[
      {id:'signal', title:'What tells the first station to start?', tag:'Push or pull', context:'<p>Ravi fills. He is the fastest of the three. What should make him begin the next tray?</p>', opts:[
        {k:'A', t:'The morning plan: 1,100 samosas', d:'He fills without waiting until the plan is done.'},
        {k:'B', t:'An empty tray coming back', d:'No empty tray, no filling.'},
        {k:'C', t:'An empty tray, but begin 45 minutes before opening', d:'Costs ₹200 in extra pay.'}]},
      {id:'tray', title:'How many samosas on a tray?', tag:'Batch size', context:'<p>A tray moves to the next station only when it is full. Picking up and setting down a tray takes each person <strong>one minute</strong>, whatever its size.</p>', opts:[
        {k:'C', t:'60', d:'Fewest trips.'},
        {k:'A', t:'10', d:'Six times as many trips as with 60.'},
        {k:'B', t:'30', d:'In between.'}]},
      {id:'cards', title:'How many trays may wait between two stations?', tag:'Kanban cards', context:function(level, c){ var q = P.Q[c.tray] || 30;
        return '<p>Each tray carries a card. When all the cards between two stations are in use, the station before must stop and wait.</p><p>Your trays hold <strong>' + q + '</strong>. So one card means up to ' + q + ' samosas waiting at each step, four cards mean ' + 4 * q + ', and twelve mean ' + 12 * q + '.</p>'; }, opts:[
        {k:'A', t:'One', d:'Almost nothing waits.'},
        {k:'C', t:'Twelve', d:'Nobody ever stands idle.'},
        {k:'B', t:'Four', d:'A small cushion.'}]},
      {id:'taste', title:'Who tastes, and when?', tag:'Finding faults', context:'<p>On a bad day the filling is over-salted, sometimes more than once. Every samosa filled after that is bad, until someone notices and the mix is changed.</p>', opts:[
        {k:'A', t:'The fryer tastes from each tray at the end', d:'No extra time.'},
        {k:'C', t:'Tara tastes at 10 am, 2 pm and 5 pm', d:'The owner’s own check.'},
        {k:'B', t:'Each person checks the tray before starting on it', d:'Takes 40 seconds a tray at every station.'}]},
      {id:'help', title:'A helper for the day?', tag:'The slowest step', levels:['PG'], context:'<p>Tara’s nephew is free today and costs <strong>₹450</strong>. He can speed up one station by about a quarter.</p>', opts:[
        {k:'B', t:'Put him with Ravi at filling', d:'The first step feeds everyone.'},
        {k:'C', t:'Put him at folding', d:'The slowest step.'},
        {k:'A', t:'Do not hire him', d:'Keep the ₹450.'}]},
      {id:'fix', title:'The salt problem', tag:'Quality at the source', levels:['PG'], context:'<p>The first bad batch of the day usually comes from guessing the salt by hand. Other causes are harder to name.</p>', opts:[
        {k:'C', t:'Pay an inspector ₹700 to stand at folding', d:'Every tray looked at by a second person.'},
        {k:'A', t:'Spend nothing', d:'You already have a tasting rule.'},
        {k:'B', t:'Buy a set of measured scoops, ₹250 a day on hire', d:'Same amount of salt every time.'}]}
    ],
    model:function(c, level){
      var r = C.sim(c, level), m = r.m, t = TH[level], v, ix = [], per = m.K * m.q;
      if (m.push) ix.push({id:'cards-ignored', bad:true});
      if (!m.push && per <= 10) ix.push({id:'starved', bad:true});
      if (m.scrap >= 250) ix.push({id:'hidden', bad:true});
      if (c.tray === 'C') ix.push({id:'big-tray', bad:true});
      if (!m.push && per > 10 && per <= 120 && c.taste === 'B' && m.scrap <= 180) ix.push({id:'quick-find', bad:false});
      if (c.signal === 'C' && per <= 40) ix.push({id:'early-idle', bad:true});
      if (m.cold >= 100) ix.push({id:'cold', bad:true});
      if (level === 'PG'){
        if (c.help === 'B') ix.push({id:'helper-wrong', bad:true});
        if (c.fix === 'B') ix.push({id:'cause-gone', bad:false});
        if (c.fix === 'C' && c.taste === 'B') ix.push({id:'double-check', bad:true});
      }
      if (m.profit >= t[0]) v = [1, 'Flowing Kitchen', 'Little waited, faults showed early, and the counter still had samosas at the rush.'];
      else if (m.profit >= t[1]) v = [2, 'Good Day', 'A sound day. One rule still let work pile up or run dry.'];
      else if (m.profit < 0) v = [6, 'Loss-Making Day', 'The day’s sales did not pay for what was made and for the people who made it.'];
      else if (m.scrap >= 250) v = [4, 'Salt in the Queue', 'Too much was waiting when the bad batch was found.'];
      else if (!m.push && m.K === 1) v = [5, 'Starved Line', 'Each small stop upstream became an empty counter.'];
      else v = [3, 'Busy, Not Better', 'Everyone worked. Too much of the work was not wanted, or not at that hour.'];
      var rows = [['Made and filled', N(m.made), R(-m.made * P.ing)], ['Sold', N(m.sold), R(m.sold * P.price)], ['Thrown: too salty', N(m.scrap), 'in the cost above'], ['Thrown: cold', N(m.cold), 'in the cost above'], ['Left at closing', N(m.left), 'in the cost above'], ['Pay and hire', '', R(-m.pay)], Object.assign(['Profit for the day', '', R(m.profit)], {tot:true})];
      var tot = Math.max(1, m.made), bar = function(n, col, l){ return n > 0 ? '<i title="' + l + '" style="display:block;height:100%;width:' + (n / tot * 100) + '%;background:' + col + '"></i>' : ''; };
      return {score:m.profit, m:m, verdict:{rank:v[0], title:v[1], line:v[2]},
        chips:[['Waiting at each step', m.push ? 'No limit' : 'Up to ' + N(per)], ['Filling to sale counter', N(m.wait) + ' min'], ['Thrown away', N(m.wasted)]],
        kpis:[['Profit for the day', R(m.profit), m.profit < 0 ? 'neg' : 'pos'], ['Sold', N(m.sold)], ['Buyers sent away', N(m.lost), m.lost > 150 ? 'neg' : ''], ['Too salty', N(m.scrap), m.scrap ? 'neg' : '']],
        chart:'<p class="note" style="margin:14px 0 4px">Where every samosa went: green sold, red salty, grey cold, yellow left over.</p><div style="display:flex;height:22px;border-radius:5px;overflow:hidden;background:#ECECE8" role="img" aria-label="Sold ' + m.sold + ', salty ' + m.scrap + ', cold ' + m.cold + ', left over ' + m.left + '">' + bar(m.sold, '#0C0C0C', 'sold') + bar(m.scrap, '#9B2C2C', 'salty') + bar(m.cold, '#55575C', 'cold') + bar(m.left, '#FF4F1F', 'left') + '</div>',
        tables:[{title:'The day in numbers', note:'The day is run tray by tray. The same rules always give the same day.', head:['', 'Samosas', '₹'], rows:rows}],
        interactions:ix.map(function(i){ return {id:i.id, bad:i.bad, t:IX[i.id]}; })};
    },
    compare:[{l:'Profit', get:function(r){ return r.m.profit; }, fmt:R}, {l:'Sold', get:function(r){ return r.m.sold; }, fmt:N}, {l:'Thrown or left over', get:function(r){ return r.m.wasted; }, fmt:N, better:-1}, {l:'Buyers sent away', get:function(r){ return r.m.lost; }, fmt:N, better:-1}],
    why:{
      signal:{concept:'push and pull', opts:{
        A:'A <strong>push</strong>: work starts because the plan says so. It keeps Ravi busy and builds stock that buyers have not asked for. It is simple, and with small trays it can still give a fair day.',
        B:'A <strong>pull</strong>: work starts because the next person has used something up. The empty tray is the order. Pull needs sensible cards and trays; with too few it starves.',
        C:'Pull with a head start. It helps only if there is room to hold what is made early and buyers arrive before it goes cold.'}},
      tray:{concept:'batch size and flow', opts:{
        C:'Saves trips, but the next person waits for 60 to be ready, and a fault spoils 60 at a time.',
        A:'Small batches flow. The price is more handling, which matters most at the slowest step.',
        B:'Fewer trips than 10, less waiting than 60. Better here if folding were the only problem.'}},
      cards:{concept:'kanban and work in process', opts:{
        A:'The least stock, and the least protection. One pause anywhere stops everyone after it.',
        C:'Nobody waits, so nobody sees the problem either. Lean writers compare stock to water that <strong>hides the rocks</strong>.',
        B:'Enough to ride out a short pause. Count samosas, not cards: the cushion is cards multiplied by tray size.'}},
      taste:{concept:'where a fault is found', opts:{
        A:'Free, but news of a fault must travel the whole line. The cost is everything in between.',
        C:'Three looks a day. A fault that starts just after one look runs until the next.',
        B:'The next person is the first customer. It costs seconds on each tray and stops a fault one step later.'}},
      help:{concept:'the bottleneck', opts:{
        B:'Filling had time to spare already. A faster non-bottleneck makes more stock, not more sales.',
        C:'The right place: the slowest step sets the pace. Whether it pays depends on how many buyers you were sending away.',
        A:'Reasonable when folding can nearly keep up with the day. The queue at the rush is short, and ₹450 is the profit on 45 samosas.'}},
      fix:{concept:'prevention or detection', opts:{
        C:'Finds faults soon, but finds the same kind every day, and is paid every day.',
        A:'Your tasting rule limits the harm. It does not stop the next batch.',
        B:'Removes one cause. <strong>Prevention</strong> is usually cheaper than finding and throwing. One fault of the day remains, because its cause is different.'}}
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
