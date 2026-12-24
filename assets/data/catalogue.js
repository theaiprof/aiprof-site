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
    {id:'SIM-006', title:'Chai Cart Economics', href:'simulations/sim-006-chai-cart/', play:'simulations/sim-006-chai-cart/play.html',
     subjects:['Economics','Marketing'], area:'Microeconomics', level:['UG','PG'], status:'New', runtime:'browser', minutes:'25–45 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim006.svg', thumbAlt:'A demand curve for chai with a price point and a dashed capacity line',
     summary:'Run a chai cart outside a college for a semester: choose what to sell, what to charge, how big a setup to run and where to stand. PG adds a rival cart and price discrimination.',
     teaches:['demand and elasticity','fixed and variable cost','contribution and break-even','capacity','price war (game theory)','price discrimination'],
     courses:['Business Economics / Microeconomics','Managerial Economics (MBA)','Principles of Marketing: pricing'],
     keywords:['economics','micro','microeconomics','managerial economics','business economics','demand','supply','elasticity','price elasticity','pricing','price','cost','fixed cost','variable cost','marginal cost','break even','breakeven','contribution','capacity','economies of scale','market structure','competition','game theory','prisoners dilemma','price war','oligopoly','price discrimination','peak load pricing','chai','tea','street vendor','small business','unit economics']},
    {id:'SIM-007', title:'The Kirana Ledger', href:'simulations/sim-007-kirana-ledger/', play:'simulations/sim-007-kirana-ledger/play.html',
     subjects:['Accounting','Finance'], area:'Financial Accounting', level:['UG','PG'], status:'New', runtime:'browser', minutes:'25–45 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim007.svg', thumbAlt:'A two-sided ledger with balanced columns',
     summary:'Keep the books of a kirana store through its festival month: funding, stock, credit sales and the owner\'s own spending flow into a real P&L and balance sheet. PG adds inventory valuation and working capital.',
     teaches:['accrual vs cash','final accounts','capital vs revenue expenditure','drawings','provision for doubtful debts','net realisable value','FIFO vs weighted average','liquidity ratios'],
     courses:['Financial Accounting','Corporate Accounting / Accounting for Managers (MBA)','Financial Management: working capital'],
     keywords:['accounting','accounts','financial accounting','bookkeeping','journal','ledger','trial balance','final accounts','profit and loss','p and l','balance sheet','accrual','cash basis','depreciation','drawings','capital expenditure','revenue expenditure','debtors','creditors','khata','credit sales','bad debts','provision','inventory','stock','closing stock','fifo','weighted average','as 2','ind as 2','nrv','net realisable value','prudence','working capital','current ratio','quick ratio','liquidity','cash flow','kirana','retail','shop']},
    {id:'SIM-008', title:'Capital Call', href:'simulations/sim-008-capital-call/', play:'simulations/sim-008-capital-call/play.html',
     subjects:['Finance','Strategy'], area:'Corporate Finance', level:['UG','PG'], status:'New', runtime:'browser', minutes:'25–45 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim008.svg', thumbAlt:'Bars showing the net present value of four projects, one negative',
     summary:'Decide how a family pickle business invests ₹50 lakh across four projects: which forecast, which discount rate, which rule, how to finance. PG adds capital rationing and real options.',
     teaches:['payback','NPV','IRR','cost of capital','forecast bias','tax shield of debt','debt service cover','capital rationing','real options'],
     courses:['Financial Management','Corporate Finance (MBA)','Project Appraisal'],
     keywords:['finance','financial management','corporate finance','capital budgeting','investment appraisal','investment decision','npv','net present value','irr','internal rate of return','payback','discounting','time value of money','discount rate','cost of capital','wacc','hurdle rate','cash flow forecast','optimism bias','debt','loan','leverage','capital structure','tax shield','dscr','debt service','capital rationing','real options','option to expand','option to wait','project','family business']},
    {id:'SIM-009', title:'First Team', href:'simulations/sim-009-first-team/', play:'simulations/sim-009-first-team/play.html',
     subjects:['HR and OB'], area:'Organisational Behaviour', level:['UG','PG'], status:'New', runtime:'browser', minutes:'20–40 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim009.svg', thumbAlt:'Six team members connected, with one strained link',
     summary:'Lead a six-person support team through your first quarter as a manager: goals, rewards, feedback and a long-running dispute. PG adds situational leadership and a pay-equity grievance.',
     teaches:['goal-setting theory','reward design','feedback','conflict-handling styles','situational leadership','equity theory','procedural justice'],
     courses:['Management Principles and Applications','Organisational Behaviour','Human Resource Management'],
     keywords:['hr','hrm','human resources','human resource management','ob','organisational behaviour','organizational behavior','management','principles of management','motivation','goal setting','smart goals','rewards','incentives','bonus','recognition','feedback','performance management','appraisal','conflict','conflict management','thomas kilmann','leadership','situational leadership','team','teamwork','engagement','attrition','retention','equity theory','fairness','pay','justice','new manager','people management']},
    {id:'SIM-010', title:'Last Berth', href:'simulations/sim-010-last-berth/', play:'simulations/sim-010-last-berth/play.html',
     subjects:['Marketing','Economics','Operations'], area:'Services Marketing', level:['UG','PG'], status:'New', runtime:'browser', minutes:'25–50 min', players:'Solo or teams',
     thumb:'assets/img/card-thumb-sim010.webp', thumbAlt:'Fare rising as berths sell on a premium train, from the Last Berth simulation',
     summary:'A real case: as Indian Railways\' pricing directorate in 2016, write the one fare rule for 140 premium trains, play it on a busy and a lean route, then defend it to the CAG auditor. Calibrated against CAG Report No. 5 of 2018.',
     teaches:['perishability','yield management','dynamic pricing','cross-price substitution','fairness in public-service pricing','consumer surplus'],
     courses:['Marketing of Services (DU DSE-2)','Services Marketing','Managerial Economics: pricing','Public policy and regulation'],
     keywords:['real case','case study','indian railways','railways','train','rajdhani','shatabdi','duronto','flexi fare','flexi-fare','surge pricing','dynamic pricing','yield management','revenue management','perishability','perishable','capacity','occupancy','tatkal','cag','audit','comptroller and auditor general','public sector','government','fairness','consumer surplus','pricing','price','services','mos','marketing of services','transport','travel','airline pricing']},
    {id:'SIM-011', title:'The Stranger Test', href:'simulations/sim-011-stranger-test/', play:'simulations/sim-011-stranger-test/team.html',
     subjects:['Strategy'], area:'Business Strategy', level:['UG','PG'], status:'New', runtime:'browser', minutes:'60 min in class; solo 15–35 min a night', players:'Class teams, or solo',
     thumb:'assets/img/card-thumb-sim011.svg', thumbAlt:'Intended and built gauges side by side, from The Stranger Test simulation',
     summary:'Each team writes a vision and mission for an invented dairy group, then another team runs the company from that card alone. The gap between the company you meant and the company a stranger built shows what a mission is for. Solo mode, The Night Shift, plays one night a day.',
     teaches:['vision and mission','mission as a decision tool','corporate, business and functional levels','emergent strategy','strategic management process','delegation and policy'],
     courses:['Business Strategies (DU DSC 16), Unit 1','Strategic Management','Business Policy','Principles of Management: planning'],
     keywords:['vision','mission','mission statement','vision statement','strategic intent','levels of strategy','corporate level','business level','functional level','emergent strategy','deliberate strategy','mintzberg','strategic management process','delegation','policy','dairy','cooperative','board','bms','business strategies','dsc 16','classroom game','team game']},
    {id:'SIM-012', title:'Initiating Coverage', href:'simulations/sim-012-initiating-coverage/', play:'simulations/sim-012-initiating-coverage/fingerprints.html',
     subjects:['Strategy'], area:'Business Strategy', level:['UG','PG'], status:'New', runtime:'browser', minutes:'60 min in class; solo 15–25 min a file', players:'Class desks, or solo',
     thumb:'assets/img/card-thumb-sim012.svg', thumbAlt:'A five-rung profit ladder beside a value chain of boxes joined by strands, one cut, from Initiating Coverage',
     summary:'Desks of equity analysts rank five unnamed industries by profit, trace real news to the force it moves, tie wool between a real company’s value-chain facts, then defend the strand that invented rivals cannot copy. Solo mode, Fingerprints, deals a new file each time.',
     teaches:['Porter’s five forces','PESTEL and the macro environment','value chain and linkages','resources, capabilities and core competence','core rigidity','Porter’s Diamond'],
     courses:['Business Strategies (DU DSC 16), Unit 2','Strategic Management','Business Policy','Industry Analysis'],
     keywords:['five forces','porter','industry analysis','industry attractiveness','pestel','pest','macro environment','external environment','internal analysis','value chain','linkages','activity system','resources','capabilities','core competence','core rigidity','leonard barton','vrio','competitive advantage','porters diamond','diamond model','clusters','etop','equity research','analyst','bms','business strategies','dsc 16','classroom game','team game']},
    {id:'SIM-013', title:'Tint War', href:'simulations/sim-013-tint-war/', play:'simulations/sim-013-tint-war/eightquarters.html',
     subjects:['Strategy'], area:'Business Strategy', level:['UG','PG'], status:'New', runtime:'browser', minutes:'60 min in class; solo sheets of about 12 min', players:'Markets of two teams, or solo',
     thumb:'assets/img/card-thumb-sim013.svg', thumbAlt:'Two rows of face-up move cards in quarter lanes beside a U-shaped curve, from Tint War',
     summary:'Two invented paint companies fight a face-up war on a printed mat: one firm moves, the other replies, and a hidden prediction of the reply makes a move Prepared. They bid for a squeezed rival, rate CAGE distance for three real countries and commit one corporate move. Solo mode, Eight Quarters, has you draw what a move does over eight quarters.',
     teaches:['Porter’s generic strategies','offensive and defensive moves','growth, stability and renewal strategies','integration and diversification','international entry modes and CAGE distance','retrenchment and turnaround','introduction to M&A and the winner’s curse'],
     courses:['Business Strategies (DU DSC 16), Unit 3','Strategic Management','Business Policy','Competitive Strategy'],
     keywords:['generic strategies','cost leadership','differentiation','focus','stuck in the middle','offensive moves','defensive moves','frontal attack','flank attack','guerrilla','bypass','pre-emptive','retaliation','fighting brand','signalling','price war','growth strategy','stability strategy','renewal','concentrated growth','product development','backward integration','forward integration','horizontal integration','diversification','related diversification','unrelated diversification','international strategy','multi domestic','franchising','licensing','joint venture','subsidiary','entry mode','cage','cage distance','ghemawat','retrenchment','turnaround','acquisition','mergers and acquisitions','m and a','winners curse','auction','valuation','paint','bms','business strategies','dsc 16','unit 3','classroom game','team game']},
    {id:'SIM-014', title:'Review Cycle', href:'simulations/sim-014-review-cycle/', play:'simulations/sim-014-review-cycle/earlywarning.html',
     subjects:['Strategy'], area:'Business Strategy', level:['UG','PG'], status:'New', runtime:'browser', minutes:'60 min in class; solo shifts of about 15 min', players:'6 Divisions and 4 to 9 Planning Cells, or solo',
     thumb:'assets/img/card-thumb-sim014.svg', thumbAlt:'A value bridge falling from aspiration to result beside five mandate cards, from Review Cycle',
     summary:'An invented Indian group holds its annual portfolio review. Planning Cells size the gap, read BCG under two market definitions and vote a mandate per business; Divisions with sealed agendas contest it; then every Cell buys sensors and triggers before a year of quarters plays out on the phones. Solo mode, Early Warning, has you watch a business month by month and raise the alarm only when something is really wrong.',
     teaches:['strategic gap analysis','portfolio analysis: BCG, GE, Hofer, ADL, experience curve','grand strategy selection matrix','behavioural considerations in strategic choice','functional strategies and their fit with mandates','structure, culture and leadership in implementation','strategic control and evaluation'],
     courses:['Business Strategies (DU DSC 16), Unit 4','Strategic Management','Business Policy','Corporate Strategy'],
     keywords:['strategic analysis','strategic choice','gap analysis','strategic gap','portfolio analysis','bcg','bcg matrix','growth share matrix','question mark','cash cow','star','dog','ge matrix','ge nine cell','mckinsey matrix','hofer','product market evolution','adl','life cycle matrix','experience curve','grand strategy','grand strategy selection matrix','behavioural considerations','role of past strategy','internal politics','power','mandate','build','hold','harvest','divest','demerge','functional strategy','functional fit','structure','culture','leadership','strategy implementation','strategic control','premise control','implementation control','milestone','strategic surveillance','special alert','budget','mis','early warning','portfolio review','diversified group','conglomerate','bms','business strategies','dsc 16','unit 4','classroom game','team game']},
    {id:'SIM-015', title:'Trace', href:'simulations/sim-015-trace/', play:'simulations/sim-015-trace/play.html',
     subjects:['Marketing'], area:'Principles of Marketing', level:['UG'], status:'New', runtime:'browser', minutes:'45–50 min in class; about 15 min alone', players:'Teams of 3 to 5, or solo',
     thumb:'assets/img/card-thumb-sim015.svg', thumbAlt:'A line travelling from an outer ring of forces, through one messenger, to the firm at the centre, from Trace',
     summary:'You are the new marketing manager, and messages keep arriving. Trace each one to the person who brought it and the bigger force behind it, then name the marketing philosophy behind four managers’ replies. In teams, everyone votes in secret before anyone argues.',
     teaches:['marketing environment','micro and macro environment','environmental scanning','marketing philosophies','holistic and societal marketing'],
     courses:['Principles of Marketing (DU BMS DSC 6), Unit 1','Principles of Marketing','Marketing Management'],
     keywords:['principles of marketing','marketing environment','micro environment','macro environment','demographic','economic','natural environment','technological','political legal','socio cultural','suppliers','intermediaries','publics','competitors','pestel','marketing philosophies','marketing concepts','company orientations','production concept','product concept','selling concept','marketing concept','societal marketing','holistic marketing','bms','bcom','ba programme','dsc 6','unit 1','classroom game','team game','solo']},
    {id:'SIM-016', title:'Cut the Crowd', href:'simulations/sim-016-cut-the-crowd/', play:'simulations/sim-016-cut-the-crowd/play.html',
     subjects:['Marketing'], area:'Principles of Marketing', level:['UG'], status:'New', runtime:'browser', minutes:'about 50 min in class; about 15 min alone', players:'2 to 12 teams of 3 to 5, or solo',
     thumb:'assets/img/card-thumb-sim016.svg', thumbAlt:'A crowd of small figures on a green cutting mat, divided by two dashed cuts, with one group picked out, from Cut the Crowd',
     summary:'Cut a crowd of 120 people by facts such as age, income, area or outlook, ask a few of them what they want, then choose a target, one promise and one price. In round 2 the people stay the same and the product changes. In teams, every team sells to the same crowd at once.',
     teaches:['segmentation','bases for segmentation','targeting','positioning','positioning statement','undifferentiated and differentiated marketing'],
     courses:['Principles of Marketing (DU BMS DSC 6), Unit 2','Principles of Marketing','Marketing Management'],
     keywords:['principles of marketing','stp','segmentation','market segmentation','bases for segmentation','demographic segmentation','geographic segmentation','psychographic segmentation','behavioural segmentation','targeting','target market','positioning','positioning statement','differentiation','mass marketing','niche marketing','market research','sampling','pricing','bms','bcom','ba programme','dsc 6','unit 2','classroom game','team game','solo']},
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
  // "Business Strategies unit 1": a unit number is read from each sim's course line, never matched as a word.
  var COURSES = [['business strateg','business strateg'], ['dsc 16','dsc 16'], ['principles of marketing','principles of marketing'], ['dsc 6','dsc 6'],
    ['marketing of services','marketing of services'], ['services marketing','marketing of services'], ['dse 2','dse 2']];
  var UNIT_FILLER = ' business strategies strategy principles marketing services service dsc dse 2 6 16 du bms bcom sem semester 6th vi paper syllabus unit units ';
  function unitAsk(q){
    var n = ' ' + norm(q) + ' ', m = n.match(/ units? ?([1-9]) /);
    if (!m) return null;
    var course = COURSES.filter(function(c){ return n.indexOf(' ' + c[0]) >= 0; })[0];
    var rest = tokens(n.replace(m[0], ' ')).filter(function(t){ return UNIT_FILLER.indexOf(' ' + t + ' ') < 0; });
    return {unit: +m[1], course: course ? course[1] : null, rest: rest};
  }
  function hasUnit(s, u){
    return s.courses.some(function(c){
      var k = norm(c), m = c.match(/Units? ([0-9][0-9, ]*)/);
      return !!m && (!u.course || k.indexOf(u.course) >= 0) && m[1].split(',').map(Number).indexOf(u.unit) >= 0;
    });
  }
  function search(q, opt){
    opt = opt || {}; var u = unitAsk(q), out = [];
    // With a topic and no course ("pricing unit 3") the topic words decide.
    if (u && !u.course && u.rest.length){ q = u.rest.join(' '); u = null; }
    var ts = u ? [] : tokens(q);
    SIMS.forEach(function(s){
      if (u && !hasUnit(s, u)) return;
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
  window.AIPROF = {subjects:SUBJECTS, sims:SIMS, search:search, unitAsk:unitAsk, tokens:tokens, norm:norm};
})();
