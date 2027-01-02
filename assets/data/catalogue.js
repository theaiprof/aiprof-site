/* The AI Prof simulation catalogue: the single source for the library page and Prof Bit's chat.
   To add a simulation: add one object to SIMS (keep ids unique), with subjects, keywords, teaches and stage filled in,
   and add its id to at least one paper in PAPERS (tools/seo.py stops if either is missing).
   stage is how hard it is: Basic (one core idea, no earlier paper needed), Mid (apply a framework and make trade-offs),
   Advanced (judge under uncertainty, with rivals or clashing goals). level (UG/PG) is the course it is written for.
   Paths are relative to the site root. MIT licence. */
(function(){
  var SUBJECTS = [
    {k:'Marketing', d:'Customers, pricing, positioning, services and brands', areas:['Services Marketing','Marketing Management','Consumer Behaviour','Retail','Digital Marketing']},
    {k:'Finance', d:'Investing, markets, valuation and money decisions', areas:['Investments','Corporate Finance','Financial Markets','Banking']},
    {k:'Strategy', d:'Competition, positioning and big business choices', areas:['Business Strategy','Entrepreneurship']},
    {k:'Operations', d:'Capacity, queues, supply chains and quality', areas:['Service Operations','Supply Chain','Operations Management']},
    {k:'HR and OB', d:'People, teams, motivation and organisations', areas:['Human Resources','Organisational Behaviour']},
    {k:'Economics', d:'Markets, demand, game theory and policy', areas:['Microeconomics','Managerial Economics']},
    {k:'Accounting', d:'Costs, statements and control', areas:['Cost Accounting','Financial Accounting']},
    {k:'Analytics and statistics', d:'Probability, data, models and what they can’t tell you', areas:['Business Statistics','Business Analytics']},
    {k:'Law and ethics', d:'Contracts, risk, fairness and the rules of business', areas:['Business Law','Business Ethics']},
    {k:'IT and systems', d:'Information, reports and systems that people use', areas:['Management Information Systems']}
  ];
  var SIMS = [
    {id:'SIM-002', title:'Zero-Sum Trading', href:'simulations/sim-002-zero-sum-trading/', play:'simulations/sim-002-zero-sum-trading/play.html',
     subjects:['Finance','Strategy'], area:'Investments', level:['UG','PG'], stage:'Advanced', status:'Pilot', runtime:'browser', minutes:'60–75 min per round', players:'Class teams; solo practice available',
     thumb:'assets/img/card-thumb-sim002.webp?v=20270103', thumbAlt:'Cumulative standings table from a real Zero-Sum Trading session',
     summary:"Fund or Divest a company before and after a team pitch; the losing side's stakes are paid to the winning side, in proportion.",
     teaches:['investment thesis','position sizing','belief revision','zero-sum markets','parimutuel scoring'],
     courses:['Investment Analysis','Security Analysis and Portfolio Management','Financial Markets','Business Strategy'],
     keywords:['trading','stock','stocks','shares','investing','investment','fund','divest','pitch','stake','betting market','prediction market','parimutuel','zero sum','portfolio','risk','conviction','behavioural finance','capital markets','valuation','startup pitch']},
    {id:'SIM-003', title:"Empty Rooms Don't Keep", href:'simulations/sim-003-empty-rooms/', play:'simulations/sim-003-empty-rooms/play.html',
     subjects:['Marketing','Operations'], area:'Services Marketing', level:['UG','PG'], stage:'Mid', status:'New', runtime:'browser', minutes:'25–35 min', players:'Solo or teams',
     thumb:'assets/img/card-thumb-sim003.webp?v=20270103', thumbAlt:'Monthly demand against 40 rooms at a fictional Udaipur heritage hotel',
     summary:'Run a 40-room heritage hotel in Udaipur for a year: price the season, build monsoon demand, handle the winter peak and staff for the swings.',
     teaches:['perishability','demand and capacity','yield management','rate fences','overbooking','chase vs level staffing'],
     courses:['Marketing of Services (DU DSE-2), Units 1, 3, 4','Services Marketing','Hospitality Management','Service Operations'],
     keywords:['hotel','hospitality','tourism','pricing','dynamic pricing','revenue management','yield','seasonality','off season','peak season','capacity','demand','overbooking','no shows','staffing','perishable','services','mos','marketing of services','occupancy','revpar']},
    {id:'SIM-004', title:'Mind the Gap', href:'simulations/sim-004-mind-the-gap/', play:'simulations/sim-004-mind-the-gap/play.html',
     subjects:['Marketing','Operations'], area:'Services Marketing', level:['UG','PG'], stage:'Mid', status:'New', runtime:'browser', minutes:'30–40 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim004.webp?v=20270103', thumbAlt:'SERVQUAL expectation and perception scores for a fictional diagnostics lab',
     summary:'Diagnose why a home-collection diagnostics lab is losing customers with SERVQUAL data and the Gaps Model, then spend ₹50 lakh to close the gaps.',
     teaches:['SERVQUAL','Gaps Model','service quality','customer-defined standards','managing expectations','importance weighting'],
     courses:['Marketing of Services (DU DSE-2), Units 3, 4','Services Marketing','Quality Management','Customer Relationship Management'],
     keywords:['servqual','gaps model','gap model','service quality','quality','nps','net promoter score','customer satisfaction','complaints','expectations','perceptions','reliability','responsiveness','assurance','empathy','tangibles','healthcare','diagnostics','lab','standards','services','mos','marketing of services','customer experience','budget allocation']},
    {id:'SIM-005', title:'Seven Ps, One Promise', href:'simulations/sim-005-seven-ps/', play:'simulations/sim-005-seven-ps/play.html',
     subjects:['Marketing','Strategy'], area:'Services Marketing', level:['UG','PG'], stage:'Basic', status:'New', runtime:'browser', minutes:'25–35 min', players:'Solo or teams',
     thumb:'assets/img/card-thumb-sim005.webp?v=20270103', thumbAlt:'Market map of three fictional fitness rivals by price and personal attention',
     summary:'Position a new fitness studio in Gurugram against three rivals and design all seven Ps. See where customers place you and which P breaks the promise.',
     teaches:['7 Ps of services','positioning','differentiation','perceptual map','servicescape','consistency of the mix'],
     courses:['Marketing of Services (DU DSE-2), Units 1, 3, 4','Marketing Management','Services Marketing'],
     keywords:['7ps','7 ps','seven ps','marketing mix','services mix','4ps','4 ps','product','price','place','promotion','people','process','physical evidence','positioning','differentiation','perceptual map','positioning map','stp','gym','fitness','startup','competition','servicescape','gig economy','brand promise','services','mos','marketing of services']},
    {id:'SIM-006', title:'Chai Cart Economics', href:'simulations/sim-006-chai-cart/', play:'simulations/sim-006-chai-cart/play.html',
     subjects:['Economics','Marketing'], area:'Microeconomics', level:['UG','PG'], stage:'Basic', status:'New', runtime:'browser', minutes:'25–45 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim006.svg', thumbAlt:'A demand curve for chai with a price point and a dashed capacity line',
     summary:'Run a chai cart outside a college for a semester: choose what to sell, what to charge, how big a setup to run and where to stand. PG adds a rival cart and price discrimination.',
     teaches:['demand and elasticity','fixed and variable cost','contribution and break-even','capacity','price war (game theory)','price discrimination'],
     courses:['Business Economics / Microeconomics','Managerial Economics (MBA)','Principles of Marketing: pricing'],
     keywords:['economics','micro','microeconomics','managerial economics','business economics','demand','supply','elasticity','price elasticity','pricing','price','cost','fixed cost','variable cost','marginal cost','break even','breakeven','contribution','capacity','economies of scale','market structure','competition','game theory','prisoners dilemma','price war','oligopoly','price discrimination','peak load pricing','chai','tea','street vendor','small business','unit economics']},
    {id:'SIM-007', title:'The Kirana Ledger', href:'simulations/sim-007-kirana-ledger/', play:'simulations/sim-007-kirana-ledger/play.html',
     subjects:['Accounting','Finance'], area:'Financial Accounting', level:['UG','PG'], stage:'Basic', status:'New', runtime:'browser', minutes:'25–45 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim007.svg', thumbAlt:'A two-sided ledger with balanced columns',
     summary:'Keep the books of a kirana store through its festival month: funding, stock, credit sales and the owner\'s own spending flow into a real P&L and balance sheet. PG adds inventory valuation and working capital.',
     teaches:['accrual vs cash','final accounts','capital vs revenue expenditure','drawings','provision for doubtful debts','net realisable value','FIFO vs weighted average','liquidity ratios'],
     courses:['Financial Accounting','Corporate Accounting / Accounting for Managers (MBA)','Financial Management: working capital'],
     keywords:['accounting','accounts','financial accounting','bookkeeping','journal','ledger','trial balance','final accounts','profit and loss','p and l','balance sheet','accrual','cash basis','depreciation','drawings','capital expenditure','revenue expenditure','debtors','creditors','khata','credit sales','bad debts','provision','inventory','stock','closing stock','fifo','weighted average','as 2','ind as 2','nrv','net realisable value','prudence','working capital','current ratio','quick ratio','liquidity','cash flow','kirana','retail','shop']},
    {id:'SIM-008', title:'Capital Call', href:'simulations/sim-008-capital-call/', play:'simulations/sim-008-capital-call/play.html',
     subjects:['Finance','Strategy'], area:'Corporate Finance', level:['UG','PG'], stage:'Mid', status:'New', runtime:'browser', minutes:'25–45 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim008.svg', thumbAlt:'Bars showing the net present value of four projects, one negative',
     summary:'Decide how a family pickle business invests ₹50 lakh across four projects: which forecast, which discount rate, which rule, how to finance. PG adds capital rationing and real options.',
     teaches:['payback','NPV','IRR','cost of capital','forecast bias','tax shield of debt','debt service cover','capital rationing','real options'],
     courses:['Financial Management','Corporate Finance (MBA)','Project Appraisal'],
     keywords:['finance','financial management','corporate finance','capital budgeting','investment appraisal','investment decision','npv','net present value','irr','internal rate of return','payback','discounting','time value of money','discount rate','cost of capital','wacc','hurdle rate','cash flow forecast','optimism bias','debt','loan','leverage','capital structure','tax shield','dscr','debt service','capital rationing','real options','option to expand','option to wait','project','family business']},
    {id:'SIM-009', title:'First Team', href:'simulations/sim-009-first-team/', play:'simulations/sim-009-first-team/play.html',
     subjects:['HR and OB'], area:'Organisational Behaviour', level:['UG','PG'], stage:'Basic', status:'New', runtime:'browser', minutes:'20–40 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim009.svg', thumbAlt:'Six team members connected, with one strained link',
     summary:'Lead a six-person support team through your first quarter as a manager: goals, rewards, feedback and a long-running dispute. PG adds situational leadership and a pay-equity grievance.',
     teaches:['goal-setting theory','reward design','feedback','conflict-handling styles','situational leadership','equity theory','procedural justice'],
     courses:['Management Principles and Applications','Organisational Behaviour','Human Resource Management'],
     keywords:['hr','hrm','human resources','human resource management','ob','organisational behaviour','organizational behavior','management','principles of management','motivation','goal setting','smart goals','rewards','incentives','bonus','recognition','feedback','performance management','appraisal','conflict','conflict management','thomas kilmann','leadership','situational leadership','team','teamwork','engagement','attrition','retention','equity theory','fairness','pay','justice','new manager','people management']},
    {id:'SIM-010', title:'Last Berth', href:'simulations/sim-010-last-berth/', play:'simulations/sim-010-last-berth/play.html',
     subjects:['Marketing','Economics','Operations'], area:'Services Marketing', level:['UG','PG'], stage:'Advanced', status:'New', runtime:'browser', minutes:'25–50 min', players:'Solo or teams',
     thumb:'assets/img/card-thumb-sim010.webp?v=20270103', thumbAlt:'Fare rising as berths sell on a premium train, from the Last Berth simulation',
     summary:'A real case: as Indian Railways\' pricing directorate in 2016, write the one fare rule for 140 premium trains, play it on a busy and a lean route, then defend it to the CAG auditor. Calibrated against CAG Report No. 5 of 2018.',
     teaches:['perishability','yield management','dynamic pricing','cross-price substitution','fairness in public-service pricing','consumer surplus'],
     courses:['Marketing of Services (DU DSE-2)','Services Marketing','Managerial Economics: pricing','Public policy and regulation'],
     keywords:['real case','case study','indian railways','railways','train','rajdhani','shatabdi','duronto','flexi fare','flexi-fare','surge pricing','dynamic pricing','yield management','revenue management','perishability','perishable','capacity','occupancy','tatkal','cag','audit','comptroller and auditor general','public sector','government','fairness','consumer surplus','pricing','price','services','mos','marketing of services','transport','travel','airline pricing']},
    {id:'SIM-011', title:'The Stranger Test', href:'simulations/sim-011-stranger-test/', play:'simulations/sim-011-stranger-test/team.html',
     subjects:['Strategy'], area:'Business Strategy', level:['UG','PG'], stage:'Basic', status:'New', runtime:'browser', minutes:'60 min in class; solo 15–35 min a night', players:'Class teams, or solo',
     thumb:'assets/img/card-thumb-sim011.svg', thumbAlt:'Intended and built gauges side by side, from The Stranger Test simulation',
     summary:'Each team writes a vision and mission for an invented dairy group, then another team runs the company from that card alone. The gap between the company you meant and the company a stranger built shows what a mission is for. Solo mode, The Night Shift, plays one night a day.',
     teaches:['vision and mission','mission as a decision tool','corporate, business and functional levels','emergent strategy','strategic management process','delegation and policy'],
     courses:['Business Strategies (DU DSC 16), Unit 1','Strategic Management','Business Policy','Principles of Management: planning'],
     keywords:['vision','mission','mission statement','vision statement','strategic intent','levels of strategy','corporate level','business level','functional level','emergent strategy','deliberate strategy','mintzberg','strategic management process','delegation','policy','dairy','cooperative','board','bms','business strategies','dsc 16','classroom game','team game']},
    {id:'SIM-012', title:'Initiating Coverage', href:'simulations/sim-012-initiating-coverage/', play:'simulations/sim-012-initiating-coverage/fingerprints.html',
     subjects:['Strategy'], area:'Business Strategy', level:['UG','PG'], stage:'Mid', status:'New', runtime:'browser', minutes:'60 min in class; solo 15–25 min a file', players:'Class desks, or solo',
     thumb:'assets/img/card-thumb-sim012.svg', thumbAlt:'A five-rung profit ladder beside a value chain of boxes joined by strands, one cut, from Initiating Coverage',
     summary:'Desks of equity analysts rank five unnamed industries by profit, trace real news to the force it moves, tie wool between a real company’s value-chain facts, then defend the strand that invented rivals cannot copy. Solo mode, Fingerprints, deals a new file each time.',
     teaches:['Porter’s five forces','PESTEL and the macro environment','value chain and linkages','resources, capabilities and core competence','core rigidity','Porter’s Diamond'],
     courses:['Business Strategies (DU DSC 16), Unit 2','Strategic Management','Business Policy','Industry Analysis'],
     keywords:['five forces','porter','industry analysis','industry attractiveness','pestel','pest','macro environment','external environment','internal analysis','value chain','linkages','activity system','resources','capabilities','core competence','core rigidity','leonard barton','vrio','competitive advantage','porters diamond','diamond model','clusters','etop','equity research','analyst','bms','business strategies','dsc 16','classroom game','team game']},
    {id:'SIM-013', title:'Tint War', href:'simulations/sim-013-tint-war/', play:'simulations/sim-013-tint-war/eightquarters.html',
     subjects:['Strategy'], area:'Business Strategy', level:['UG','PG'], stage:'Advanced', status:'New', runtime:'browser', minutes:'60 min in class; solo sheets of about 12 min', players:'Markets of two teams, or solo',
     thumb:'assets/img/card-thumb-sim013.svg', thumbAlt:'Two rows of face-up move cards in quarter lanes beside a U-shaped curve, from Tint War',
     summary:'Two invented paint companies fight a face-up war on a printed mat: one firm moves, the other replies, and a hidden prediction of the reply makes a move Prepared. They bid for a squeezed rival, rate CAGE distance for three real countries and commit one corporate move. Solo mode, Eight Quarters, has you draw what a move does over eight quarters.',
     teaches:['Porter’s generic strategies','offensive and defensive moves','growth, stability and renewal strategies','integration and diversification','international entry modes and CAGE distance','retrenchment and turnaround','introduction to M&A and the winner’s curse'],
     courses:['Business Strategies (DU DSC 16), Unit 3','Strategic Management','Business Policy','Competitive Strategy'],
     keywords:['generic strategies','cost leadership','differentiation','focus','stuck in the middle','offensive moves','defensive moves','frontal attack','flank attack','guerrilla','bypass','pre-emptive','retaliation','fighting brand','signalling','price war','growth strategy','stability strategy','renewal','concentrated growth','product development','backward integration','forward integration','horizontal integration','diversification','related diversification','unrelated diversification','international strategy','multi domestic','franchising','licensing','joint venture','subsidiary','entry mode','cage','cage distance','ghemawat','retrenchment','turnaround','acquisition','mergers and acquisitions','m and a','winners curse','auction','valuation','paint','bms','business strategies','dsc 16','unit 3','classroom game','team game']},
    {id:'SIM-014', title:'Review Cycle', href:'simulations/sim-014-review-cycle/', play:'simulations/sim-014-review-cycle/earlywarning.html',
     subjects:['Strategy'], area:'Business Strategy', level:['UG','PG'], stage:'Advanced', status:'New', runtime:'browser', minutes:'60 min in class; solo shifts of about 15 min', players:'6 Divisions and 4 to 9 Planning Cells, or solo',
     thumb:'assets/img/card-thumb-sim014.svg', thumbAlt:'A value bridge falling from aspiration to result beside five mandate cards, from Review Cycle',
     summary:'An invented Indian group holds its annual portfolio review. Planning Cells size the gap, read BCG under two market definitions and vote a mandate per business; Divisions with sealed agendas contest it; then every Cell buys sensors and triggers before a year of quarters plays out on the phones. Solo mode, Early Warning, has you watch a business month by month and raise the alarm only when something is really wrong.',
     teaches:['strategic gap analysis','portfolio analysis: BCG, GE, Hofer, ADL, experience curve','grand strategy selection matrix','behavioural considerations in strategic choice','functional strategies and their fit with mandates','structure, culture and leadership in implementation','strategic control and evaluation'],
     courses:['Business Strategies (DU DSC 16), Unit 4','Strategic Management','Business Policy','Corporate Strategy'],
     keywords:['strategic analysis','strategic choice','gap analysis','strategic gap','portfolio analysis','bcg','bcg matrix','growth share matrix','question mark','cash cow','star','dog','ge matrix','ge nine cell','mckinsey matrix','hofer','product market evolution','adl','life cycle matrix','experience curve','grand strategy','grand strategy selection matrix','behavioural considerations','role of past strategy','internal politics','power','mandate','build','hold','harvest','divest','demerge','functional strategy','functional fit','structure','culture','leadership','strategy implementation','strategic control','premise control','implementation control','milestone','strategic surveillance','special alert','budget','mis','early warning','portfolio review','diversified group','conglomerate','bms','business strategies','dsc 16','unit 4','classroom game','team game']},
    {id:'SIM-015', title:'Trace', href:'simulations/sim-015-trace/', play:'simulations/sim-015-trace/play.html',
     subjects:['Marketing'], area:'Principles of Marketing', level:['UG'], stage:'Basic', status:'New', runtime:'browser', minutes:'45–50 min in class; about 15 min alone', players:'Teams of 3 to 5, or solo',
     thumb:'assets/img/card-thumb-sim015.svg', thumbAlt:'A line travelling from an outer ring of forces, through one messenger, to the firm at the centre, from Trace',
     summary:'You are the new marketing manager, and messages keep arriving. Trace each one to the person who brought it and the bigger force behind it, then name the marketing philosophy behind four managers’ replies. In teams, everyone votes in secret before anyone argues.',
     teaches:['marketing environment','micro and macro environment','environmental scanning','marketing philosophies','holistic and societal marketing'],
     courses:['Principles of Marketing (DU BMS DSC 6), Unit 1','Principles of Marketing','Marketing Management'],
     keywords:['principles of marketing','marketing environment','micro environment','macro environment','demographic','economic','natural environment','technological','political legal','socio cultural','suppliers','intermediaries','publics','competitors','pestel','marketing philosophies','marketing concepts','company orientations','production concept','product concept','selling concept','marketing concept','societal marketing','holistic marketing','bms','bcom','ba programme','dsc 6','unit 1','classroom game','team game','solo']},
    {id:'SIM-016', title:'Cut the Crowd', href:'simulations/sim-016-cut-the-crowd/', play:'simulations/sim-016-cut-the-crowd/play.html',
     subjects:['Marketing'], area:'Principles of Marketing', level:['UG'], stage:'Basic', status:'New', runtime:'browser', minutes:'about 50 min in class; about 15 min alone', players:'2 to 12 teams of 3 to 5, or solo',
     thumb:'assets/img/card-thumb-sim016.svg', thumbAlt:'A crowd of small figures on a green cutting mat, divided by two dashed cuts, with one group picked out, from Cut the Crowd',
     summary:'Cut a crowd of 120 people by facts such as age, income, area or outlook, ask a few of them what they want, then choose a target, one promise and one price. In round 2 the people stay the same and the product changes. In teams, every team sells to the same crowd at once.',
     teaches:['segmentation','bases for segmentation','targeting','positioning','positioning statement','undifferentiated and differentiated marketing'],
     courses:['Principles of Marketing (DU BMS DSC 6), Unit 2','Principles of Marketing','Marketing Management'],
     keywords:['principles of marketing','stp','segmentation','market segmentation','bases for segmentation','demographic segmentation','geographic segmentation','psychographic segmentation','behavioural segmentation','targeting','target market','positioning','positioning statement','differentiation','mass marketing','niche marketing','market research','sampling','pricing','bms','bcom','ba programme','dsc 6','unit 2','classroom game','team game','solo']},
    {id:'SIM-017', title:'Ripple', href:'simulations/sim-017-ripple/', play:'simulations/sim-015-trace/play.html',
     subjects:['Marketing'], area:'Principles of Marketing', level:['UG'], stage:'Mid', status:'New', runtime:'browser', minutes:'60 min in class; practise alone with Trace (SIM-015)', players:'3 to 5 Firm teams and 4 to 11 Actor teams, 30 to 90 students',
     thumb:'assets/img/card-thumb-sim017.svg', thumbAlt:'A milk pouch at the centre of ripple rings, with five stance tracks and paper clips, from Ripple',
     summary:'The class becomes the marketing environment around rival Indore dairies: actors receive sealed macro forces and pass them on as ripples, firms answer with marketing-mix cards and watch their ring of suppliers, intermediaries, customers and publics warm or cool, and the year\'s plays are decoded into the five marketing philosophies. For practice alone it pairs with Trace (SIM-015).',
     teaches:['meaning, scope and importance of marketing','production, product, selling, marketing and societal marketing concepts','marketing mix for goods and for services','micro environment: company, suppliers, marketing intermediaries, customers, competitors, publics','macro environment: demographic, economic, natural, technological, political-legal, socio-cultural','environmental scanning'],
     courses:['Principles of Marketing (DU BMS DSC 6), Unit 1','Principles of Marketing (DU B.Com/BA Prog DSC 3.1), Unit 1','Principles of Marketing','Marketing Management'],
     keywords:['principles of marketing','pom','marketing','unit 1','marketing environment','micro environment','macro environment','environmental scanning','pestle','pest','suppliers','marketing intermediaries','resellers','physical distribution','financial intermediaries','publics','media public','government public','internal public','competitors','company','demographic','economic','natural','technological','political legal','socio cultural','marketing philosophies','marketing concepts','production concept','product concept','selling concept','marketing concept','societal marketing concept','marketing myopia','marketing mix','4ps','7ps','services marketing mix','people process physical evidence','dairy','milk','dahi','lassi','indore','gst','quick commerce','lean season','flush season','b.com','du','ugcf','semester 3','classroom game','team game','role play']},
    {id:'SIM-018', title:'Kaun Lega? The Room Is the Market', href:'simulations/sim-018-kaun-lega/', play:'simulations/sim-018-kaun-lega/shadow.html',
     subjects:['Marketing'], area:'Principles of Marketing', level:['UG'], stage:'Mid', status:'New', runtime:'browser', minutes:'60 min in class; solo plays of 10 to 15 min', players:'Teams of 4 to 6, 30 to 90 students, or solo',
     thumb:'assets/img/card-thumb-sim018.svg', thumbAlt:'One electric scooter beside a grid of numbered buyer badges, each marked with the team it bought from or a wall such as old, family or not yet, from Kaun Lega?',
     summary:'Every student secretly becomes a buyer of the household\u2019s next two-wheeler; teams interview the room, segment it, choose a target and a position for the same electric scooter, and then watch the room walk to the brand it buys. Solo mode, Shadow, follows one buyer at a time through a real purchase: place each moment on the stage track, find the four influences, and name what really decided it.',
     teaches:['importance of consumer behaviour','stages of the buying decision process','cultural, social, personal and psychological factors','family buying roles','stated versus revealed reasons','segmentation and its bases','tests of a usable segment','targeting','positioning statements and bases','positioning errors','post-purchase satisfaction'],
     courses:['Principles of Marketing (DU BMS DSC 6), Unit 2','Principles of Marketing (DU B.Com/BA Prog DSC 3.1), Unit 2','Principles of Marketing','Marketing Management'],
     keywords:['principles of marketing','pom','marketing','unit 2','classroom game','team game','consumer behaviour','consumer behavior','buying decision process','buyer decision process','problem recognition','information search','evaluation of alternatives','purchase decision','post-purchase behaviour','post-purchase dissonance','factors influencing buying','cultural factors','social factors','personal factors','psychological factors','buying roles','reference groups','segmentation','segmentation bases','benefit segmentation','demographic segmentation','behavioural segmentation','psychographic segmentation','targeting','target market','positioning','positioning statement','positioning bases','over-positioning','stp','electric scooter','two-wheeler','role play','fieldwork','shadow','solo']},
    {id:'SIM-019', title:'Shelf Life', href:'simulations/sim-019-shelf-life/', play:'simulations/sim-019-shelf-life/unboxed.html',
     subjects:['Marketing'], area:'Principles of Marketing', level:['UG'], stage:'Mid', status:'New', runtime:'browser', minutes:'60 min in class; solo plays of about 12 to 15 min', players:'Teams of 4 to 6 (6 to 18 teams), or solo',
     thumb:'assets/img/card-thumb-sim019.svg', thumbAlt:'A three-ring product board with torn tiles beside a folded paper box on a shelf under a life-cycle line, from Shelf Life',
     summary:'Build a product by hand ring by ring, name it, fold and label its box, put it on the shelf, and live through eight years of its life cycle as the market changes its mind. Solo mode, Unboxed, takes finished products apart layer by layer.',
     teaches:['product concept','product levels: core, actual, augmented','consumer and industrial product classification','branding types and qualities of a good brand name','packaging and labelling: Legal Metrology declarations','product mix: width, length, depth, consistency','product support services','product life cycle and stage strategies','new product development'],
     courses:['Principles of Marketing (DU BMS DSC 6), Unit 2','Principles of Marketing (DU B.Com/BA Prog DSC 3.1), Unit 3','Principles of Marketing','Marketing Management'],
     keywords:['product','product concept','core product','actual product','augmented product','product levels','convenience product','shopping product','specialty product','unsought product','industrial product','materials and parts','capital items','accessory equipment','supplies','product mix','width','length','depth','consistency','line extension','line stretching','cannibalisation','branding','brand name','umbrella brand','family brand','sub-brand','individual brand','private label','trademark','packaging','labelling','legal metrology','mrp','support services','warranty','product life cycle','plc','introduction','growth','maturity','decline','fad','scalloped','harvest','new product development','concept test','principles of marketing','pom','marketing','du','ugcf','semester 3','unit 3','unit 3a','classroom game','team game']},
    {id:'SIM-020', title:'Gate to Galli', href:'simulations/sim-020-gate-to-galli/', play:'simulations/sim-020-gate-to-galli/ratelist.html',
     subjects:['Marketing'], area:'Principles of Marketing', level:['UG'], stage:'Advanced', status:'New', runtime:'browser', minutes:'60 min in class; solo shifts of 12 to 18 min', players:'Teams of 4 to 6, 30 to 90 students, or solo',
     thumb:'assets/img/card-thumb-sim020.svg', thumbAlt:'A paper study lamp with a price trail strip travelling from a factory gate past a godown and a shop to a village hut, beside two trays, from Gate to Galli',
     summary:'Paper lamps travel from two rival makers through godowns, wholesalers and shops to households holding buyer cards; every seller writes its price on the lamp, every lost buyer is sorted into Too dear or Not on the shelf, and the debrief turns the class\'s own lamps into a rupee split, two launch price paths and a cut-the-godown count. Solo mode, Rate List, has you build a channel and an MRP path for launch files and watch buyers flow through them.',
     teaches:['pricing objectives','factors affecting price','price skimming and penetration pricing','cost-plus and retail-minus (value-based) pricing','MRP and price structure','distribution channels: zero, one, two and three level','functions of intermediaries','wholesaling and retailing (store and non-store)','distribution logistics: transport, lead time, storage, stock-outs','pricing ethics: price fixing, selling above MRP, fake discounts, exclusive dealing'],
     courses:['Principles of Marketing (DU BMS DSC 6), Unit 3','Principles of Marketing (DU B.Com/BA Prog DSC 3.1), Unit 3','Principles of Marketing','Marketing Management'],
     keywords:['principles of marketing','pom','marketing','unit 3','unit 3b','classroom game','team game','market simulation','role play','pricing','pricing objectives','factors affecting price','skimming','price skimming','penetration pricing','cost plus pricing','markup','value based pricing','perceived value','going rate pricing','mrp','maximum retail price','trade margin','retailer margin','distributor margin','rate list','price structure','channel of distribution','distribution channels','channel levels','zero level','one level','two level','three level','intermediaries','middlemen','wholesaler','retailer','wholesaling','retailing','kirana','modern trade','e-commerce','online marketplace','super stockist','distributor','rural distribution','haat','logistics','physical distribution','lead time','stock out','inventory','transport cost','credit','bulk breaking','channel functions','price fixing','cartel','competition commission','legal metrology','consumer protection','unfair trade practice','exclusive dealing','place','4ps','b.com','du','ugcf','semester 3']},
    {id:'SIM-021', title:'Cut Through', href:'simulations/sim-021-cut-through/', play:'simulations/sim-021-cut-through/thumbstop.html',
     subjects:['Marketing'], area:'Principles of Marketing', level:['UG'], stage:'Mid', status:'New', runtime:'browser', minutes:'60 min in class; solo plays of 10 to 14 min', players:'6 to 15 brand houses of 4 to 6 (30 to 90 students), or solo',
     thumb:'assets/img/card-thumb-sim021.svg', thumbAlt:'A row of hoardings on a road, a radio, and recall sticky notes beside a ladder of bars that shrinks from Exposed to Acted, from Cut Through',
     summary:'Your class becomes a distracted district town and its villages in festival launch week. Brand teams encode one idea for a hoarding, radio spot, haat wall or reel, classmates under lens rules decode it on recall stickies, and each team reads its own ladder from Exposed to Acted before fixing it with the promotion mix. Solo mode, Thumb Stop, puts you in the receiver\u2019s seat in a fast feed of ads, then at a fix desk.',
     teaches:['communication process: sender, encoding, message, media, decoding, receiver, feedback, noise','importance of promotion','promotion mix: advertising, personal selling, sales promotion, public relations, direct marketing','integrated marketing communication','rural marketing','digital marketing','social marketing','sustainable marketing and green claims'],
     courses:['Principles of Marketing (DU BMS DSC 6), Unit 3','Principles of Marketing (DU B.Com/BA Prog DSC 3.1), Unit 4','Principles of Marketing','Marketing Management'],
     keywords:['principles of marketing','pom','marketing','unit 4','promotion','promotion mix','promotion decisions','communication process','encoding','decoding','noise','clutter','field of experience','brand linkage','recall test','advertising','personal selling','sales promotion','coupons','public relations','publicity','press release','direct marketing','imc','integrated marketing communication','one voice','rural marketing','wall painting','haat','digital marketing','reels','social marketing','social media','sustainable marketing','green marketing','greenwashing','asci','b.com','dsc 3.1','classroom game','team game']},
    {id:'SIM-022', title:'Costing Floor', href:'simulations/sim-022-costing-floor/', play:'simulations/sim-022-costing-floor/play.html',
     subjects:['Accounting','Operations'], area:'Cost Accounting', level:['UG','PG'], stage:'Mid', status:'New', runtime:'browser', minutes:'20–40 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim022.svg', thumbAlt:'A steel tiffin under a press beside three bars of unequal height, from Costing Floor',
     summary:'Run one month at a steel tiffin factory where the press does not have enough minutes. Decide on a product that “loses money”, who goes first, whether to buy lids, and a hotel order priced below full cost. PG adds activity-based costing and buying extra press time.',
     teaches:['contribution','key factor','relevant cost','opportunity cost','make or buy','special order pricing','dropping a product','activity-based costing','shadow price'],
     courses:['Cost and Management Accounting (DU DSC 4), Units 2 and 5','Management Accounting','Cost Accounting','Quantitative Techniques: shadow price'],
     keywords:['cost accounting','management accounting','costing','marginal costing','absorption costing','full cost','contribution','key factor','limiting factor','bottleneck','theory of constraints','relevant cost','avoidable cost','sunk cost','opportunity cost','make or buy','outsourcing','special order','export order','dropping a product line','shut down','product profitability','product mix','activity based costing','abc','cost driver','set up cost','cross subsidy','overtime','capacity','shadow price','factory','tiffin','manufacturing','dsc 4','cma']},
    {id:'SIM-051', guide:'email', title:'Pull the Card', href:'simulations/sim-051-pull-the-card/', play:'simulations/sim-051-pull-the-card/play.html',
     subjects:['Operations'], area:'Operations Management', level:['UG','PG'], stage:'Basic', status:'New', runtime:'browser', minutes:'20–35 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim051.svg', thumbAlt:'Three kitchen stations with a card between each, one samosa marked red, from Pull the Card',
     summary:'Set the rules for a three-person samosa kitchen in Indore: what starts work, how big a tray is, how many trays may wait and who tastes. Then the day runs, tray by tray, and the salt goes wrong. PG adds a helper and a way to prevent the fault.',
     teaches:['push and pull', 'kanban', 'lean production', 'work in process', 'batch size', 'waste', 'quality at the source', 'bottleneck'],
     courses:['Operations Management (DU DSC 18), Unit 1', 'Production and Operations Management'],
     keywords:['operations management', 'pom', 'production', 'lean', 'lean production', 'kanban', 'two card kanban', 'pull system', 'pull logic', 'push system', 'just in time', 'jit', 'work in process', 'wip', 'batch size', 'lot size', 'waste', 'muda', 'toyota production system', 'bottleneck', 'quality', 'quality at the source', 'defect', 'prevention', 'inspection', 'kitchen', 'samosa', 'food', 'dsc 18']},
    {id:'SIM-052', guide:'email', title:'The Rare Fault', href:'simulations/sim-052-rare-fault/', play:'simulations/sim-052-rare-fault/play.html',
     subjects:['Analytics and statistics', 'Operations'], area:'Business Statistics', level:['UG','PG'], stage:'Basic', status:'New', runtime:'browser', minutes:'15–30 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim052.svg', thumbAlt:'A beeping machine beside 48 packets, a few marked red, from The Rare Fault',
     summary:'A machine that is 95% accurate beeps at a packet of chilli powder. Is it really leaking? Read the beep, set the dial, choose which packets to check and decide on a second look. PG adds the count of beeps and a choice between a better machine and a repair.',
     teaches:['conditional probability', 'Bayes theorem', 'base rate', 'sensitivity and specificity', 'false alarms', 'independent evidence', 'empirical rule'],
     courses:['Statistics for Business Decisions (DU DSC 2), Unit 3', 'Business Statistics', 'Quantitative Methods'],
     keywords:['statistics', 'business statistics', 'probability', 'conditional probability', 'bayes', 'bayes theorem', 'prior probability', 'posterior probability', 'base rate', 'base rate fallacy', 'false positive', 'false negative', 'false alarm', 'sensitivity', 'specificity', 'binomial', 'standard deviation', 'empirical rule', 'z score', 'quality control', 'testing', 'factory', 'packing', 'spices', 'dsc 2']},
    {id:'SIM-053', guide:'email', title:'Groups That Were Not There', href:'simulations/sim-053-groups-not-there/', play:'simulations/sim-053-groups-not-there/play.html',
     subjects:['Analytics and statistics', 'Marketing'], area:'Business Analytics', level:['UG','PG'], stage:'Mid', status:'New', runtime:'browser', minutes:'20–35 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim053.svg', thumbAlt:'One scatter chart with three clear groups and one with none, from Groups That Were Not There',
     summary:'Group the members of a Nagpur bookshop with k-means that really runs on your phone. Choose the scale, the number of groups and the offers. Then meet a second list that has no groups in it. PG adds random starts and a comparison group.',
     teaches:['clustering', 'k-means', 'standardising', 'choosing k', 'cluster stability', 'acting on segments', 'comparison group'],
     courses:['Business Analytics (DU DSC 7), Unit 4', 'Marketing Analytics', 'Data Mining'],
     keywords:['analytics', 'business analytics', 'clustering', 'cluster analysis', 'k means', 'kmeans', 'machine learning', 'unsupervised learning', 'segmentation', 'customer segmentation', 'distance', 'euclidean distance', 'scaling', 'normalisation', 'standardisation', 'elbow method', 'number of clusters', 'stability', 'random data', 'a b test', 'control group', 'incrementality', 'local optimum', 'loyalty', 'bookshop', 'data mining', 'dsc 7']},
    {id:'SIM-054', guide:'email', title:'When the Truck Turned Over', href:'simulations/sim-054-truck-turned-over/', play:'simulations/sim-054-truck-turned-over/play.html',
     subjects:['Law and ethics', 'Operations'], area:'Business Law', level:['UG','PG'], stage:'Mid', status:'New', runtime:'browser', minutes:'20–35 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim054.svg', thumbAlt:'An overturned truck of mangoes beside a signed contract, from When the Truck Turned Over',
     summary:'Write the contract for a truck of mangoes from Devgad to Pune: when ownership passes, who bears the risk, whose name is on the receipt, and insurance. Then the load is lost at six different points. PG adds payment terms and a bankrupt buyer.',
     teaches:['passing of property', 'risk', 'right of disposal', 'Sale of Goods Act 1930', 'insurance', 'unpaid seller', 'stoppage in transit'],
     courses:['Legal Aspects of Business (DU DSC 14), Unit 2', 'Business Laws', 'Legal Environment of Business'],
     keywords:['law', 'business law', 'legal aspects', 'sale of goods', 'sale of goods act', 'contract', 'contract of sale', 'passing of property', 'transfer of ownership', 'title', 'risk', 'right of disposal', 'carrier', 'transporter', 'delivery', 'insurance', 'unpaid seller', 'lien', 'stoppage in transit', 'resale', 'perishable goods', 'insolvency', 'bankrupt', 'cheque', 'agriculture', 'mango', 'farmers', 'dsc 14']},
    {id:'SIM-055', guide:'email', title:'Three Numbers', href:'simulations/sim-055-three-numbers/', play:'simulations/sim-055-three-numbers/play.html',
     subjects:['IT and systems', 'Operations'], area:'Management Information Systems', level:['UG','PG'], stage:'Basic', status:'New', runtime:'browser', minutes:'15–30 min', players:'Solo or pairs',
     thumb:'assets/img/card-thumb-sim055.svg', thumbAlt:'Six small shops, one marked red, and a phone with three figures, from Three Numbers',
     summary:'Manage six milk shops in Surat with ten minutes a day to read a report. Choose three figures and how the report shows them. Four weeks pass, three things go wrong, and nobody rings to tell you. PG adds limits, and speed against accuracy.',
     teaches:['relevance of information', 'timeliness', 'exception reporting', 'information overload', 'aggregation', 'leading measures', 'false alarms'],
     courses:['Management Information Systems (DU DSC 20), Unit 1', 'Management Control Systems'],
     keywords:['mis', 'management information system', 'information', 'information for decision making', 'report', 'reporting', 'dashboard', 'kpi', 'key performance indicator', 'metrics', 'exception report', 'management by exception', 'information overload', 'relevance', 'timeliness', 'accuracy', 'average', 'aggregation', 'leading indicator', 'vanity metric', 'alert', 'control limits', 'retail', 'milk', 'dairy', 'dsc 20']},
    {id:'SIM-001', title:'Reality Engine', href:'simulations/', play:null,
     subjects:['Strategy','Finance'], area:'Business Strategy', level:['PG'], stage:'Advanced', status:'Coming soon', runtime:'prompt', minutes:'', players:'Teams',
     thumb:null, thumbAlt:'',
     summary:'Teams pitch a market strategy; a red team attacks it; an AI adjudicator returns a binary Fund or Divest verdict. This one genuinely runs on AI.',
     teaches:['strategic argument','stress-testing a plan','red teaming'],
     courses:['Business Strategy','Strategic Management'],
     keywords:['ai','red team','debate','adjudication','strategy pitch','buy','short','market strategy']}
  ];
  var STAGES = ['Basic', 'Mid', 'Advanced'];
  // The subject dropdown, grouped by subject. k is used in links (?paper=). A paper with no ids is shown as coming,
  // with `related` sims from other papers. `also` holds other names a student may search for.
  function P(k, name, o){ o = o || {}; return {k:k, name:name, code:o.code || '', ids:o.ids || [], units:o.units || null, related:o.related || [], also:o.also || []}; }
  var PAPERS = [
    ['Marketing', [
      P('dsc6', 'Principles of Marketing', {code:'DSC 6', ids:['SIM-015','SIM-016','SIM-017','SIM-018','SIM-019','SIM-020','SIM-021'], units:[['Unit 1',['SIM-015','SIM-017']],['Unit 2',['SIM-016','SIM-018','SIM-019']],['Unit 3',['SIM-020','SIM-021']]], also:['dsc 3.1','marketing for beginners']}),
      P('services', 'Services Marketing', {ids:['SIM-005','SIM-003','SIM-004','SIM-010'], also:['marketing of services','dse 2','mos']}),
      P('dsc15', 'New Age Marketing', {code:'DSC 15', also:['digital marketing']})]],
    ['Strategy', [
      P('dsc16', 'Business Strategies', {code:'DSC 16', ids:['SIM-011','SIM-012','SIM-013','SIM-014'], units:[['Unit 1',['SIM-011']],['Unit 2',['SIM-012']],['Unit 3',['SIM-013']],['Unit 4',['SIM-014']]], also:['business strategy']})]],
    ['Finance', [
      P('dsc11', 'Financial Management', {code:'DSC 11', ids:['SIM-008','SIM-007']}),
      P('investment', 'Investment Analysis', {ids:['SIM-002']}),
      P('dsc17', 'Financial Institutions and Markets', {code:'DSC 17', related:['SIM-002'], also:['financial institutions','financial markets','money market','money markets','banking']})]],
    ['Accounting', [
      P('dsc3', 'Financial Accounting', {code:'DSC 3', ids:['SIM-007']}),
      P('dsc4', 'Cost and Management Accounting', {code:'DSC 4', ids:['SIM-022'], related:['SIM-006'], also:['cost accounting','management accounting']})]],
    ['Economics', [
      P('dsc5', 'Microeconomics', {code:'DSC 5', ids:['SIM-006','SIM-010']}),
      P('dsc8', 'Macroeconomics', {code:'DSC 8', also:['inflation']})]],
    ['HR and OB', [
      P('dsc9', 'Organisational Behaviour', {code:'DSC 9', ids:['SIM-009'], also:['organizational behaviour','organizational behavior']}),
      P('dsc12', 'Human Resource Management', {code:'DSC 12', ids:['SIM-009'], also:['hrm']})]],
    ['Operations', [
      P('dsc18', 'Operations Management', {code:'DSC 18', ids:['SIM-051'], related:['SIM-022','SIM-003','SIM-010'], also:['forecasting','scheduling','kanban','lean production']})]],
    ['Management basics', [
      P('dsc1', 'Fundamentals of Management', {code:'DSC 1', ids:['SIM-009','SIM-011'], also:['principles of management']})]],
    ['Analytics and statistics', [
      P('dsc2', 'Statistics for Business Decisions', {code:'DSC 2', ids:['SIM-052'], also:['statistics','business statistics']}),
      P('dsc7', 'Business Analytics', {code:'DSC 7', ids:['SIM-053'], also:['analytics']}),
      P('dsc10', 'Quantitative Techniques', {code:'DSC 10', related:['SIM-022'], also:['operations research']})]],
    ['Law and ethics', [
      P('dsc13', 'Business Ethics and Governance', {code:'DSC 13', also:['business ethics','ethics','corporate governance']}),
      P('dsc14', 'Legal Aspects of Business', {code:'DSC 14', ids:['SIM-054'], also:['business law','law']})]],
    ['Entrepreneurship and IT', [
      P('dsc19', 'Start-up Development', {code:'DSC 19', also:['entrepreneurship','startup development']}),
      P('dsc20', 'Management Information Systems', {code:'DSC 20', ids:['SIM-055'], also:['mis']})]]
  ];
  var STOP = ' a an the of in on for to and or with about me my i we you your do does have has is are any some show find give list want need looking search simulation simulations sim sims game games topic topics something related teach teaching course class subject please can could tell what which there ';
  var SYN = {'7p':'7ps','sevenps':'seven ps','hr':'hr and ob','ob':'hr and ob','stocks':'stock','hotels':'hotel','markets':'market','prices':'pricing','price':'pricing','mktg':'marketing','fin':'finance','ops':'operations','econ':'economics','servqal':'servqual'};
  function norm(s){ return String(s||'').toLowerCase().replace(/₹/g,' ').replace(/[^a-z0-9\s-]/g,' ').replace(/-/g,' ').replace(/\s+/g,' ').trim(); }
  function tokens(q){ return norm(q).split(' ').filter(function(t){ return t && STOP.indexOf(' '+t+' ')<0; }).map(function(t){ return SYN[t]||t; }); }
  SIMS.forEach(function(s){
    s.hayTitle = norm(s.title);
    s.hayKey = norm(s.keywords.concat(s.teaches, s.subjects, [s.area]).join(' | '));
    s.hayAll = norm([s.title, s.summary, s.courses.join(' '), s.id, s.level.join(' '), s.stage, s.players].join(' ')) + ' ' + s.hayKey;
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
  var ALL_PAPERS = PAPERS.reduce(function(a, g){ return a.concat(g[1]); }, []);
  function byId(id){ return SIMS.filter(function(s){ return s.id === id; })[0]; }
  // The paper a query names outright, by code ("DSC 17") or name ("operations management"). A unit number is ignored.
  function paperFor(q){
    var n = (' ' + norm(q) + ' ').replace(/ units? ?[1-9] /, ' ').replace(/ (paper|course|subject|syllabus|simulations?|sims?) /g, ' ').trim();
    if (!n) return null;
    return ALL_PAPERS.filter(function(p){
      var c = norm(p.code);
      return n === norm(p.name) || (c && (n === c || n === c.replace(' ', ''))) || p.also.some(function(a){ return n === norm(a); });
    })[0] || null;
  }
  function scored(ts, list){
    var out = [];
    list.forEach(function(s){
      var score = 0, n = 0;
      ts.forEach(function(t){
        var w = hit(s.hayTitle,t) ? 3 : hit(s.hayKey,t) ? 2 : hit(s.hayAll,t) ? 1 : 0;
        if (w){ score += w; n++; }
      });
      if (n) out.push({s:s, score:score, all:n===ts.length});
    });
    return out;
  }
  function ranked(a){
    a.sort(function(x,y){ return y.score - x.score || (x.s.status==='Coming soon') - (y.s.status==='Coming soon'); });
    return a.map(function(r){ return r.s; });
  }
  function keep(s, opt){
    return !(opt.subject && s.subjects.indexOf(opt.subject) < 0) && !(opt.level && s.level.indexOf(opt.level) < 0) &&
      !(opt.stage && s.stage !== opt.stage) && !(opt.runtime && s.runtime !== opt.runtime);
  }
  // Only sims that match every word. A partial match is never passed off as a result; see related().
  function search(q, opt){
    opt = opt || {}; var u = unitAsk(q), p = paperFor(q);
    var list = SIMS.filter(function(s){ return keep(s, opt); });
    // With a topic and no course ("pricing unit 3") the topic words decide.
    if (u && !u.course && u.rest.length && !p){ q = u.rest.join(' '); u = null; }
    if (u && (u.course || !p)) return list.filter(function(s){ return hasUnit(s, u); });
    if (p) return p.ids.map(byId).filter(function(s){ return keep(s, opt); });
    var ts = tokens(q);
    if (!ts.length) return list;
    return ranked(scored(ts, list).filter(function(r){ return r.all; }));
  }
  // What to offer, labelled as related, when search() finds nothing.
  var GENERIC = ' dsc dse management business unit units and 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 ';
  function related(q){
    var p = paperFor(q);
    if (p) return p.related.map(byId);
    var ts = tokens(q).filter(function(t){ return GENERIC.indexOf(' ' + t + ' ') < 0 && t.length > 2; });
    return ts.length ? ranked(scored(ts, SIMS)).slice(0, 3) : [];
  }
  window.AIPROF = {subjects:SUBJECTS, stages:STAGES, papers:PAPERS, sims:SIMS, search:search, related:related, paperFor:paperFor, byId:byId, unitAsk:unitAsk, tokens:tokens, norm:norm};
})();
