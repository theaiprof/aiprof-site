/* SIM-055 Three Numbers: content for the shared engine. Fictional business and figures. Content CC BY-NC-SA 4.0, code MIT. */
(function(root){
  var C = root.THREE, P = C.P, F = C.FIG, TH = {UG:[12000, 30000], PG:[16500, 21000]};
  function N(x){ return Math.round(Math.abs(x)).toLocaleString('en-IN'); }
  function R(x){ return (x < -0.5 ? '−' : '') + '₹' + N(x); }
  function line(k, shop, from, seen, cap){
    var v = C.D[k].map(function(r){ return r[shop]; }), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), W = 300, H = 70;
    function X(i){ return (8 + i / 27 * (W - 16)).toFixed(1); } function Y(y){ return (H - 8 - (y - lo) / (hi - lo) * (H - 18)).toFixed(1); }
    return '<div style="margin:10px 0"><p class="note" style="margin:0 0 2px"><b>' + cap + '</b></p><svg viewBox="0 0 300 82" style="width:100%;max-width:460px;display:block;background:#fff;border:1px solid #DEDEDA;border-radius:6px" role="img" aria-label="' + cap + ', daily for 28 days. Trouble began on day ' + from + '; you acted on day ' + seen + '"><rect x="' + X(from - 1) + '" y="4" width="' + Math.max(0, X(seen - 1) - X(from - 1)) + '" height="' + (H - 8) + '" fill="#F6DCDC"/><polyline points="' + v.map(function(y, i){ return X(i) + ',' + Y(y); }).join(' ') + '" fill="none" stroke="#0C0C0C" stroke-width="2"/><g font-size="10" fill="#55575C"><text x="8" y="79">day 1</text><text x="' + Math.min(250, X(from - 1)) + '" y="79">began day ' + from + '</text></g></svg></div>';
  }
  var IX = {
    'festival':'<strong>The festival covered the trouble.</strong> Sales rose in every shop from day 9 to day 19. Anyone watching sales saw good news while regular buyers were leaving Katargam.',
    'drowned':'<strong>One average for six shops.</strong> A serious problem in one shop moved the average of six by very little. Five healthy shops hid the sick one.',
    'late-truth':'<strong>True, and too late.</strong> Monthly profit is the most complete figure of all. It arrived after the month was over.',
    'pretty':'<strong>A pleasant number.</strong> The app rating or the count of new sign-ups went on looking fine. Neither would have told you to do anything.',
    'lead':'<strong>People leave before money does.</strong> The count of regular buyers began to fall before it showed anywhere else you could trust.',
    'exception':'<strong>Silence on ordinary days.</strong> You heard only from shops outside their usual range, so a message meant something.',
    'too-much':'<strong>Eighteen figures in ten minutes.</strong> Everything was on the page, and it took you days to notice. Having information is not the same as being informed.',
    'cry-wolf':'<strong>The alarm cried wolf.</strong> Ordinary ups and downs set it off so often that you went to shops with nothing wrong, and began to take alarms less seriously.',
    'deaf-limit':'<strong>A limit too wide to hear.</strong> Only a disaster could pass it.',
    'typing':'<strong>Fast and wrong.</strong> Figures typed in at 6 am carried mistakes, and each large mistake looked like a problem.',
    'weekly':'<strong>Once a week.</strong> A problem that began on day 10 waited until day 14 to be looked at.',
    'all-three':'<strong>Each number had a job.</strong> Money, milk and people: each of your three could see something that the other two could not.'
  };
  root.SIM = {
    id:'SIM-055', title:'Three Numbers', tag:'Management Information Systems · Information for decisions', version:'1.0', resultTag:'Surabhi Milk, after four weeks',
    intro:'<p><strong>Surabhi Milk</strong> has six small shops in Surat. You manage all six. Each morning you have <strong>ten minutes</strong> before the phone starts. An app can send you figures at 7 am, but you will read only <strong>three</strong>: one about money, one about milk, one about people.</p><p>Choose them now. Then four weeks pass. Things will go wrong in some shops, and <strong>nobody will ring to tell you</strong>. What your report does not show, you will learn when the month’s accounts are done.</p><p class="note">The simulation makes a daily figure for each shop and really checks your report against it, day by day. A problem goes on costing money until you notice it.</p>',
    levels:{UG:'Four decisions: a money figure, a milk figure, a people figure, and how the report shows them. Relevance, timeliness, aggregation, exception reporting.', PG:'Adds how far is too far, and how fast or how clean the figures should be. Control limits, false alarms, accuracy against speed.'},
    minutes:{UG:'15–20 min', PG:'20–30 min'},
    tierLine:{UG:'Tiers (UG): top = total cost of ₹12,000 or less over four weeks · good = ₹30,000 or less.', PG:'Tiers (PG): top = total cost of ₹16,500 or less over four weeks · good = ₹21,000 or less.'},
    verdicts:['Ten Good Minutes', 'Well Informed', 'Half in the Dark', 'Buried in Figures', 'Too Many Alarms', 'News at Month End'],
    levers:[
      {id:'money', title:'One number about money', tag:'What to measure', context:'<p>Each figure is for yesterday unless it says otherwise.</p>', opts:[
        {k:'C', t:'Profit for the month', d:'The whole picture, from the accountant on the last day.'},
        {k:'B', t:'Cash short', d:'Cash that should have come from the milk sold, minus the cash received.'},
        {k:'A', t:'Sales in rupees', d:'What everyone asks about first.'}]},
      {id:'stock', title:'One number about milk', tag:'What to measure', context:'<p>Milk spoils quickly. Each shop has a small cold room.</p>', opts:[
        {k:'B', t:'Litres thrown away', d:''},
        {k:'A', t:'Litres left at closing', d:''},
        {k:'C', t:'Litres ordered for today', d:''}]},
      {id:'people', title:'One number about people', tag:'What to measure', context:'<p>About 180 households buy from each shop most days.</p>', opts:[
        {k:'A', t:'App rating', d:'Average stars, from 1 to 5.'},
        {k:'C', t:'New sign-ups', d:''},
        {k:'B', t:'Regular buyers who came', d:''}]},
      {id:'view', title:'How should the report look?', tag:'How to show it', context:'<p>Three figures from six shops make eighteen numbers a day.</p>', opts:[
        {k:'C', t:'Show a shop only when a figure is outside its usual range', d:'On an ordinary day the page is blank.'},
        {k:'B', t:'A table of all eighteen, every day', d:'Nothing is hidden from you.'},
        {k:'A', t:'One average for each figure across the six shops', d:'Three numbers. Quick to read.'}]},
      {id:'limit', title:'How far is “outside the usual range”?', tag:'Control limits', levels:['PG'], context:'<p>Every figure moves a little each day. The app knows the usual daily wobble (one standard deviation) for each. In a table or an average, it will colour a figure that passes your limit.</p>', opts:[
        {k:'C', t:'5 times the usual wobble', d:'Only when it is beyond doubt.'},
        {k:'A', t:'1 times the usual wobble', d:'Hear about everything early.'},
        {k:'B', t:'2.5 times the usual wobble', d:''}]},
      {id:'when', title:'Fast or clean?', tag:'Timeliness and accuracy', levels:['PG'], context:'<p>Shop staff type the figures on a phone, and sometimes they mistype.</p>', opts:[
        {k:'A', t:'Send what they type at 6 am', d:'Free and immediate. About one figure in seventeen is wrong.'},
        {k:'C', t:'Send one checked report each Sunday', d:'Saves work on the other days.'},
        {k:'B', t:'Have a clerk check before 7 am', d:'₹110 a day.'}]}
    ],
    model:function(c, level){
      var m = C.sim(c, level).m, t = TH[level], pg = level === 'PG', ix = [], v;
      if (c.money === 'A') ix.push({id:'festival', bad:true});
      if (c.money === 'C') ix.push({id:'late-truth', bad:true});
      if (c.people !== 'B') ix.push({id:'pretty', bad:true});
      if (c.people === 'B' && m.rows[1].seen && /Regular/.test(m.rows[1].via)) ix.push({id:'lead', bad:false});
      if (c.view === 'A') ix.push({id:'drowned', bad:true});
      if (c.view === 'B') ix.push({id:'too-much', bad:true});
      if (c.view === 'C' && m.falseN <= 5 && m.seen >= 2) ix.push({id:'exception', bad:false});
      if (c.money === 'B' && c.stock === 'B' && c.people === 'B') ix.push({id:'all-three', bad:false});
      if (pg){
        if (c.limit === 'A' && c.view === 'C') ix.push({id:'cry-wolf', bad:true});
        if (c.limit === 'C') ix.push({id:'deaf-limit', bad:true});
        if (c.when === 'A') ix.push({id:'typing', bad:true});
        if (c.when === 'C') ix.push({id:'weekly', bad:true});
      }
      if (m.total <= t[0]) v = [1, 'Ten Good Minutes', 'Little to read, and each line told you to do something.'];
      else if (m.total <= t[1]) v = [2, 'Well Informed', 'You heard about most of it in time. One choice cost you days.'];
      else if (m.visits >= 7000) v = [5, 'Too Many Alarms', 'You spent the month visiting shops where nothing was wrong.'];
      else if (m.seen === 0) v = [6, 'News at Month End', 'Three problems ran until the accounts were done. Your report never mentioned them.'];
      else if (c.view === 'B') v = [4, 'Buried in Figures', 'The answer was on the page on some days. Finding it took too long.'];
      else v = [3, 'Half in the Dark', 'Your three numbers could see some of the trouble and not the rest.'];
      var rows = m.rows.map(function(r){ return [r.n + ', day ' + r.from, (r.day >= P.days ? 'Month end' : 'Day ' + r.day) + ', from ' + r.via.replace(/, .*/, '').toLowerCase(), R(r.lost)]; });
      var q = [['thrown', 3, 0, 'Udhna: litres thrown away'], ['regs', 1, 1, 'Katargam: regular buyers who came'], ['cash', 5, 2, 'Piplod: cash short']];
      return {score:-m.total, m:m, verdict:{rank:v[0], title:v[1], line:v[2]},
        chips:[['Problems your report showed', m.seen + ' of 3'], ['Minutes to read', m.minutes], ['False alarms', c.view === 'B' ? 'Read past' : N(m.falseN)]],
        kpis:[['Total cost over four weeks', R(m.total), m.total > t[1] ? 'neg' : 'pos'], ['Lost before you acted', R(m.lost)], ['Wasted visits', R(m.visits), m.visits > 3000 ? 'neg' : ''], ['Cost of the report', R(m.run)]],
        chart:'<p class="note" style="margin:14px 0 0">What really happened. Pink shows the days between the start of the trouble and the day you acted.</p>' + q.map(function(x){ var r = m.rows[x[2]]; return line(x[0], x[1], r.from, r.day, x[3]); }).join(''),
        tables:[{title:'When you found out', note:'Each problem cost money every day until you acted.', text:true, head:['What went wrong', 'You acted', 'Lost'], rows:rows}],
        interactions:ix.map(function(i){ return {id:i.id, bad:i.bad, t:IX[i.id]}; })};
    },
    compare:[{l:'Total cost', get:function(r){ return r.m.total; }, fmt:R, better:-1}, {l:'Lost before you acted', get:function(r){ return r.m.lost; }, fmt:R, better:-1}, {l:'Problems shown', get:function(r){ return r.m.seen; }, fmt:function(x){ return String(Math.round(x)); }}],
    why:{
      money:{concept:'relevance and timeliness', opts:{
        C:'Complete and accurate, but it comes when the decisions have been made. Good for judging a month, useless for running one.',
        B:'Dull on most days: it should be close to zero. That is why it is useful. When it moves, there is one likely reason and one thing to do.',
        A:'Sales mix good and bad news in one figure. A festival lifts it, a lost customer lowers it, and you cannot tell which.'}},
      stock:{concept:'a figure that points to an action', opts:{
        B:'Milk is thrown away for few reasons, and each is worth a visit.',
        A:'Little milk left may mean good sales or sour milk. A figure with two opposite meanings needs another figure beside it.',
        C:'This tells you what the shop <em>decided</em>, not what happened to it.'}},
      people:{concept:'leading and vanity measures', opts:{
        A:'It moves slowly, and those who stop coming rarely stop to rate you.',
        C:'New names can rise while old buyers walk out. It feels like growth.',
        B:'Regular buyers are most of the business. Their number falls early, before the month’s money does: a <strong>leading</strong> measure.'}},
      view:{concept:'exception reporting', opts:{
        C:'<strong>Management by exception</strong>: ordinary days are quiet, so attention goes where it is needed. It depends on a sensible idea of “usual”.',
        B:'Complete, and tiring. This is <strong>information overload</strong>: the more you must read, the later you notice.',
        A:'Adding up hides differences. Here the difference between shops <em>was</em> the information.'}},
      limit:{concept:'signal and noise', opts:{
        C:'Hardly ever wrong, and often silent when it should speak.',
        A:'On an ordinary day, about one figure in three is more than one standard deviation from its average. With eighteen figures, that is an alarm every morning.',
        B:'Ordinary days stay inside it nearly always; the three problems do not.'}},
      when:{concept:'speed against accuracy', opts:{
        A:'Fast figures with errors send you to the wrong shop. Speed helps only when you can trust what arrives.',
        C:'Accurate, but a daily loss needs a daily look. The right speed depends on how fast harm grows.',
        B:'₹110 a day bought trust in every alarm. Compare it with the cost of one wasted visit: ₹350.'}}
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
