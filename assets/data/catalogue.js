/* The AI Prof simulation catalogue: the single source for the library page and Prof Bit's chat.
   To add a simulation: add one object to SIMS (keep ids unique), with subjects, keywords and teaches filled in.
   Paths are relative to the site root. MIT licence. */
(function(){
  var SUBJECTS = [
    {k:'Marketing', d:'Customers, pricing, positioning, services and brands', areas:['Services Marketing','Marketing Management','Consumer Behaviour','Retail','Digital Marketing']},
    {k:'Finance', d:'Investing, markets, valuation and money decisions', areas:['Investments','Corporate Finance','Financial Markets','Banking']},
    {k:'Strategy', d:'Competition, positioning and big business choices', areas:['Business Strategy','Entrepreneurship']},
    {k:'Operations', d:'Capacity, queues, supply chains and quality', areas:['Service Operations','Supply Chain']},
    {k:'HR and OB', d:'People, teams, motivation and organisations', areas:['Human Resources','Organisational Behaviour']},
    {k:'Economics', d:'Markets, demand, game theory and policy', areas:['Microeconomics','Managerial Economics']},
    {k:'Accounting', d:'Costs, statements and control', areas:['Cost Accounting','Financial Accounting']}
  ];
  var SIMS = [
    {id:'SIM-002', title:'Zero-Sum Trading', href:'simulations/sim-002-zero-sum-trading/', play:'simulations/sim-002-zero-sum-trading/play.html',
     subjects:['Finance','Strategy'], area:'Investments', level:['UG','PG'], status:'Pilot', runtime:'browser', minutes:'60–75 min per round', players:'Class teams; solo practice available',
     thumb:'assets/img/card-thumb-sim002.webp', thumbAlt:'Cumulative standings table from a real Zero-Sum Trading session',
     summary:"Fund or Divest a company before and after a team pitch; the losing side's stakes are paid to the winning side, in proportion.",
     teaches:['investment thesis','position sizing','belief revision','zero-sum markets','parimutuel scoring'],
     courses:['Investment Analysis','Security Analysis and Portfolio Management','Financial Markets','Business Strategy'],
     keywords:['trading','stock','stocks','shares','investing','investment','fund','divest','pitch','stake','betting market','prediction market','parimutuel','zero sum','portfolio','risk','conviction','behavioural finance','capital markets','valuation','startup pitch']},
    {id:'SIM-003', title:"Empty Rooms Don't Keep", href:'simulations/sim-003-empty-rooms/', play:'simulations/sim-003-empty-rooms/play.html',
     subjects:['Marketing','Operations'], area:'Services Marketing', level:['UG','PG'], status:'New', runtime:'browser', minutes:'25–35 min', players:'Solo or teams',
     thumb:'assets/img/card-thumb-sim003.webp', thumbAlt:'Monthly demand against 40 rooms at a fictional Udaipur heritage hotel',
     summary:'Run a 40-room heritage hotel in Udaipur for a year: price the season, build monsoon demand, handle the winter peak and staff for the swings.',
     teaches:['perishability','demand and capacity','yield management','rate fences','overbooking','chase vs level staffing'],
     courses:['Marketing of Services (DU DSE-2), Units 1, 3, 4','Services Marketing','Hospitality Management','Service Operations'],
     keywords:['hotel','hospitality','tourism','pricing','dynamic pricing','revenue management','yield','seasonality','off season','peak season','capacity','demand','overbooking','no shows','staffing','perishable','services','mos','marketing of services','occupancy','revpar']},
    {id:'SIM-004', title:'Mind the Gap', href:'simulations/sim-004-mind-the-gap/', play:'simulations/sim-004-mind-the-gap/play.html',
     subjects:['Marketing','Operations'], area:'Services Marketing', level:['UG','PG'], status:'New', runtime:'browser', minutes:'30–40 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim004.webp', thumbAlt:'SERVQUAL expectation and perception scores for a fictional diagnostics lab',
     summary:'Diagnose why a home-collection diagnostics lab is losing customers with SERVQUAL data and the Gaps Model, then spend ₹50 lakh to close the gaps.',
     teaches:['SERVQUAL','Gaps Model','service quality','customer-defined standards','managing expectations','importance weighting'],
     courses:['Marketing of Services (DU DSE-2), Units 3, 4','Services Marketing','Quality Management','Customer Relationship Management'],
     keywords:['servqual','gaps model','gap model','service quality','quality','nps','net promoter score','customer satisfaction','complaints','expectations','perceptions','reliability','responsiveness','assurance','empathy','tangibles','healthcare','diagnostics','lab','standards','services','mos','marketing of services','customer experience','budget allocation']},
    {id:'SIM-005', title:'Seven Ps, One Promise', href:'simulations/sim-005-seven-ps/', play:'simulations/sim-005-seven-ps/play.html',
     subjects:['Marketing','Strategy'], area:'Services Marketing', level:['UG','PG'], status:'New', runtime:'browser', minutes:'25–35 min', players:'Solo or teams',
     thumb:'assets/img/card-thumb-sim005.webp', thumbAlt:'Market map of three fictional fitness rivals by price and personal attention',
     summary:'Position a new fitness studio in Gurugram against three rivals and design all seven Ps. See where customers place you and which P breaks the promise.',
     teaches:['7 Ps of services','positioning','differentiation','perceptual map','servicescape','consistency of the mix'],
     courses:['Marketing of Services (DU DSE-2), Units 1, 3, 4','Marketing Management','Services Marketing'],
     keywords:['7ps','7 ps','seven ps','marketing mix','services mix','4ps','4 ps','product','price','place','promotion','people','process','physical evidence','positioning','differentiation','perceptual map','positioning map','stp','gym','fitness','startup','competition','servicescape','gig economy','brand promise','services','mos','marketing of services']},
    {id:'SIM-001', title:'Reality Engine', href:'simulations/', play:null,
     subjects:['Strategy','Finance'], area:'Business Strategy', level:['PG'], status:'Coming soon', runtime:'prompt', minutes:'', players:'Teams',
     thumb:null, thumbAlt:'',
     summary:'Teams pitch a market strategy; a red team attacks it; an AI adjudicator returns a binary Fund or Divest verdict. This one genuinely runs on AI.',
     teaches:['strategic argument','stress-testing a plan','red teaming'],
     courses:['Business Strategy','Strategic Management'],
     keywords:['ai','red team','debate','adjudication','strategy pitch','buy','short','market strategy']}
  ];
  var STOP = ' a an the of in on for to and or with about me my i we you your do does have has is are any some show find give list want need looking search simulation simulations sim sims game games topic topics something related teach teaching course class subject please can could tell what which there ';
  var SYN = {'7p':'7ps','sevenps':'seven ps','hr':'hr and ob','ob':'hr and ob','stocks':'stock','hotels':'hotel','markets':'market','prices':'pricing','price':'pricing','mktg':'marketing','fin':'finance','ops':'operations','econ':'economics','servqal':'servqual'};
  function norm(s){ return String(s||'').toLowerCase().replace(/₹/g,' ').replace(/[^a-z0-9\s-]/g,' ').replace(/-/g,' ').replace(/\s+/g,' ').trim(); }
  function tokens(q){ return norm(q).split(' ').filter(function(t){ return t && STOP.indexOf(' '+t+' ')<0; }).map(function(t){ return SYN[t]||t; }); }
  SIMS.forEach(function(s){
    s.hayTitle = norm(s.title);
    s.hayKey = norm(s.keywords.concat(s.teaches, s.subjects, [s.area]).join(' | '));
    s.hayAll = norm([s.title, s.summary, s.courses.join(' '), s.id, s.level.join(' '), s.players].join(' ')) + ' ' + s.hayKey;
  });
  function hit(hay, t){ return (' '+hay).indexOf(' '+t) >= 0; }
  function search(q, opt){
    opt = opt || {}; var ts = tokens(q), out = [];
    SIMS.forEach(function(s){
      if (opt.subject && s.subjects.indexOf(opt.subject) < 0) return;
      if (opt.level && s.level.indexOf(opt.level) < 0) return;
      if (opt.runtime && s.runtime !== opt.runtime) return;
      if (!ts.length){ out.push({s:s, score:0, all:true}); return; }
      var score = 0, n = 0;
      ts.forEach(function(t){
        var w = hit(s.hayTitle,t) ? 3 : hit(s.hayKey,t) ? 2 : hit(s.hayAll,t) ? 1 : 0;
        if (w){ score += w; n++; }
      });
      if (n) out.push({s:s, score:score + (n===ts.length?10:0), all:n===ts.length});
    });
    if (out.some(function(r){ return r.all; })) out = out.filter(function(r){ return r.all; });
    out.sort(function(a,b){ return b.score - a.score || (a.s.status==='Coming soon') - (b.s.status==='Coming soon'); });
    return out.map(function(r){ return r.s; });
  }
  window.AIPROF = {subjects:SUBJECTS, sims:SIMS, search:search, tokens:tokens, norm:norm};
})();
