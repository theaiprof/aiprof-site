/* Prof Bit chat: a rule-based guide that runs entirely in the visitor's browser.
   It matches what people type to the simulation catalogue (assets/data/catalogue.js), a short concept glossary and site FAQs.
   No server, no API key, nothing typed is sent anywhere. Floating launcher by default; renders inline into #pb-chat-inline if present.
   Voice (optional, only where the browser supports it):
   - Listen: each answer has a button that reads it aloud with the device's own speech voices (speechSynthesis). Nothing leaves the device.
   - Speak: a mic button uses the browser's speech recognition. In Chrome, Edge, Safari and some others the browser sends the audio to its
     maker (for example Google or Apple) to turn it into text, unless the browser can do it on the device. A short note says so before the
     first use, and the mic stays off until the person turns it on. This site receives and stores nothing; typing keeps everything on the device.
   MIT licence. */
(function(){
  if (window.ProfBitChat) return;
  var me = document.currentScript, base = me ? me.src.replace(/assets\/js\/prof-bit-chat\.js.*$/, '') : '/';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(src, cb){ var s = document.createElement('script'); s.src = base + src; s.onload = cb; s.onerror = cb; document.head.appendChild(s); }
  function ready(cb){ var n = 0; function done(){ if (++n === 2) cb(); }
    if (window.AIPROF) done(); else load('assets/data/catalogue.js?v=20270103b', done);
    if (window.ProfBit) done(); else load('assets/js/prof-bit.js?v=20270103', done); }

  var GLOSS = [
    {k:['perishability','perishable'], t:"Perishability means a service can't be stored. An empty hotel room tonight or an unsold seat on today's flight is lost for good, so firms shape demand (price, promotions) and flex capacity to match it.", s:['SIM-003', 'SIM-010']},
    {k:['yield management','revenue management','dynamic pricing'], t:'Yield (revenue) management prices the same capacity differently depending on when demand arrives and how much customers value it, so busy dates earn more and quiet dates still fill.', s:['SIM-003', 'SIM-010']},
    {k:['rate fence','rate fences','fences'], t:"Rate fences are conditions (non-refundable, minimum stay, advance purchase) that stop high-value customers from trading down to a lower price meant for someone else.", s:['SIM-003']},
    {k:['overbooking','no show','no shows'], t:"Overbooking means accepting more bookings than capacity because some guests won't turn up. Too little leaves rooms empty; too much 'walks' guests to another hotel, which damages loyalty.", s:['SIM-003']},
    {k:['chase','level strategy','chase strategy','staffing'], t:'A level strategy keeps the same staff all year; a chase strategy adds and removes capacity as demand rises and falls. Most services mix a permanent core with seasonal staff.', s:['SIM-003']},
    {k:['servqual'], t:'SERVQUAL measures service quality as the gap between what customers expect and what they perceive, across five dimensions: reliability, responsiveness, assurance, empathy and tangibles.', s:['SIM-004']},
    {k:['gaps model','gap model','service gaps','listening gap','performance gap','communication gap'], t:"The Gaps Model traces the customer's quality gap to four company gaps: not knowing what customers expect (listening), not setting the right standards (design), not delivering to standard (performance), and promising more than you deliver (communication).", s:['SIM-004']},
    {k:['nps','net promoter'], t:'Net Promoter Score is the share of customers who would recommend you (promoters) minus the share who would warn others off (detractors). It shows that something is wrong, not why.', s:['SIM-004']},
    {k:['7 ps','7ps','seven ps','services mix','extended marketing mix'], t:'The services marketing mix adds People, Process and Physical evidence to the classic 4 Ps (Product, Price, Place, Promotion). The test is whether all seven keep the same promise.', s:['SIM-005']},
    {k:['4 ps','4ps','marketing mix'], t:'The marketing mix is the set of choices a firm controls: Product, Price, Place and Promotion. Services add People, Process and Physical evidence.', s:['SIM-005']},
    {k:['generic strategies','generic strategy','cost leadership','differentiation strategy','focus strategy'], t:'Porter\u2019s generic strategies are the basic ways to win: cost leadership (lowest cost in the industry), differentiation (something buyers will pay extra for) and focus (either of these in a narrow segment). Trying to do all at once risks being stuck in the middle.', s:['SIM-013']},
    {k:['segmentation','market segmentation','stp'], t:'Segmentation divides a market into groups of buyers who have similar needs and respond in similar ways. Targeting then picks which groups to serve, and positioning decides what the offer should mean to them.', s:['SIM-016','SIM-018']},
    {k:['positioning','differentiation'], t:'Positioning is the place you want to hold in customers’ minds relative to rivals. It only works if it is distinct, valued and delivered consistently by every part of the mix.', s:['SIM-005']},
    {k:['perceptual map','positioning map'], t:'A perceptual (positioning) map plots brands on two attributes customers care about, such as price and personal attention, to show where the gaps and the crowded spots are.', s:['SIM-005']},
    {k:['servicescape','physical evidence'], t:'The servicescape is the physical setting of a service (space, layout, signs, cleanliness). Customers read it as evidence of quality they cannot see.', s:['SIM-005']},
    {k:['elasticity','price elasticity','elastic','inelastic'], t:'Price elasticity measures how much the quantity people buy changes when price changes. Elastic demand (above 1): a price rise loses more sales than it gains in price, so revenue falls. Inelastic (below 1): revenue rises.', s:['SIM-006']},
    {k:['key factor','limiting factor','bottleneck','scarce resource'], t:'A key factor is whatever is in shortest supply: machine hours, skilled labour, material. When it limits output, rank products by contribution per unit of the key factor, not per piece.', s:['SIM-022']},
    {k:['relevant cost','avoidable cost','make or buy','special order','full cost'], t:'A relevant cost is one that changes with the decision. Fixed cost that stays either way is not relevant, but the contribution lost by using scarce time is: that is an opportunity cost.', s:['SIM-022']},
    {k:['activity based costing','abc costing','cost driver','set-up cost'], t:'Activity-based costing traces overhead to the activities that cause it, such as set-ups or deliveries, and then to the products or orders that use them. It shows costs that averages hide.', s:['SIM-022']},
    {k:['kanban', 'pull system', 'push and pull', 'lean production'], t:'In a pull system, work starts only when the next step has used something up. A kanban card is the signal, and the number of cards limits how much can wait between two steps.', s:['SIM-051']},
    {k:['bayes', 'bayes theorem', 'base rate', 'conditional probability', 'false positive'], t:'Bayes’ theorem updates a chance when evidence arrives. The result depends on the base rate: when a fault is rare, most alarms can be false even if the test is usually right.', s:['SIM-052']},
    {k:['clustering', 'k means', 'cluster analysis'], t:'Clustering puts similar cases together without being told the groups. K-means needs you to choose the number of groups, and it will return that many even from random data, so check whether the groups come back in new data.', s:['SIM-053']},
    {k:['passing of property', 'sale of goods', 'stoppage in transit', 'unpaid seller'], t:'Under the Sale of Goods Act, 1930, risk normally follows ownership unless the contract says otherwise. An unpaid seller may stop goods in transit if the buyer is insolvent. This is for learning, not legal advice.', s:['SIM-054']},
    {k:['exception reporting', 'management by exception', 'information overload'], t:'An exception report shows only what is outside its usual range. It saves attention, as long as the limits are sensible. Too much information can make a manager notice later, not sooner.', s:['SIM-055']},
    {k:['break even','breakeven','break-even'], t:'Break-even is the volume at which total contribution just covers fixed costs: fixed costs \u00f7 contribution per unit. Above it you make a profit.', s:['SIM-006']},
    {k:['contribution','fixed cost','variable cost','fixed and variable'], t:'Variable costs rise with each unit (ingredients, cups); fixed costs don\u2019t (rent, equipment). Contribution = price minus variable cost per unit: what each sale adds towards fixed costs and profit.', s:['SIM-006']},
    {k:['price war','prisoners dilemma','prisoner s dilemma','game theory'], t:'A price war is a prisoner\u2019s dilemma: each firm gains by cutting price if the other doesn\u2019t, but when both cut, both earn less. Differentiation is the usual way out.', s:['SIM-006']},
    {k:['price discrimination','peak load pricing','off peak'], t:'Price discrimination charges different prices to different buyers (students vs others) or at different times (off-peak), for the same product. It works when groups can be separated and have different price sensitivity.', s:['SIM-006']},
    {k:['accrual','accrual basis','profit vs cash','profit and cash'], t:'Under the accrual principle, income and expenses are recorded in the period they relate to, not when cash moves. That is why a business can show a profit and still run out of cash.', s:['SIM-007']},
    {k:['depreciation','capital expenditure','revenue expenditure','capex'], t:'Capital expenditure buys an asset that lasts (a fridge): it goes on the balance sheet and is charged to profit gradually as depreciation. Revenue expenditure (salaries, a bonus) is charged to profit in full when incurred.', s:['SIM-007']},
    {k:['drawings'], t:'Drawings are money the owner takes out for personal use. They reduce capital and cash, but they are not an expense, so they never reduce profit.', s:['SIM-007']},
    {k:['fifo','weighted average','inventory valuation','closing stock','nrv','net realisable value','as 2'], t:'Closing stock is valued at the lower of cost and net realisable value (AS 2 / Ind AS 2). Cost can be measured by FIFO or weighted average; when prices rise, FIFO reports a slightly higher profit. Stock is never valued at selling price.', s:['SIM-007']},
    {k:['working capital','current ratio','quick ratio','liquidity'], t:'Working capital is current assets minus current liabilities. The current ratio compares them; the quick ratio leaves out stock. Both show whether a business can pay what falls due soon.', s:['SIM-007']},
    {k:['npv','net present value'], t:'Net present value is the value today of a project\u2019s future cash flows, discounted at the cost of capital, minus its cost. Positive NPV means the project creates value.', s:['SIM-008']},
    {k:['irr','internal rate of return'], t:'IRR is the discount rate at which a project\u2019s NPV is zero. It is a percentage, so it can favour small, quick projects over larger ones that create more value in rupees.', s:['SIM-008']},
    {k:['payback','payback period'], t:'Payback is how long a project takes to earn back its cost. Simple and liquidity-focused, but it ignores the time value of money and everything after the cut-off.', s:['SIM-008']},
    {k:['cost of capital','wacc','discount rate','hurdle rate'], t:'The cost of capital is the return investors could earn elsewhere at the same risk: the right discount rate for a project\u2019s cash flows. Too low accepts bad projects; too high rejects good ones.', s:['SIM-008']},
    {k:['real option','real options','option to expand','option to wait','capital rationing'], t:'Real options are the value of being able to decide later: pilot first and expand only if demand is strong, or wait. Capital rationing is a budget limit that forces a choice among good projects.', s:['SIM-008']},
    {k:['tax shield','leverage','capital structure','dscr','debt service'], t:'Interest on debt is tax-deductible, so borrowing creates a tax shield. But debt must be serviced: lenders look at debt service cover (cash flow \u00f7 instalment), which limits how much a firm can borrow.', s:['SIM-008']},
    {k:['goal setting','smart goals','goal-setting'], t:'Goal-setting theory: specific, challenging goals that people accept lead to higher performance than vague \u201cdo your best\u201d goals, especially with feedback on progress.', s:['SIM-009']},
    {k:['situational leadership'], t:'Situational leadership matches the leader\u2019s style to each person\u2019s readiness: directing and coaching for newcomers, supporting and delegating for experienced people.', s:['SIM-009']},
    {k:['equity theory','procedural justice','pay equity','fairness'], t:'Equity theory: people compare what they get for what they give with others. Procedural justice: people accept outcomes better when the process behind them is transparent and fair.', s:['SIM-009']},
    {k:['conflict','thomas kilmann','conflict styles','conflict management'], t:'The Thomas\u2013Kilmann model describes five ways to handle conflict: competing, collaborating, compromising, avoiding and accommodating. Each suits different situations; avoiding work conflicts usually lets them grow.', s:['SIM-009']},
    {k:['motivation','expectancy','herzberg','rewards','incentives'], t:'Motivation depends on whether effort leads to performance and performance to a valued reward (expectancy theory). Reward design has side-effects: individual prizes can undermine teamwork.', s:['SIM-009']},
    {k:['flexi fare','flexi-fare','surge pricing'], t:'Indian Railways\u2019 flexi fare (2016) raised the base fare 10% for every 10% of berths sold on Rajdhani, Shatabdi and Duronto trains. The CAG found earnings up \u20b9552 crore but passengers down 2.65%, and the scheme was later withdrawn from 15 low-occupancy trains.', s:['SIM-010']},
    {k:['swot','swot analysis','tows'], t:'SWOT lists a firm\u2019s Strengths and Weaknesses (inside the firm) and the Opportunities and Threats around it (outside). It is useful when each point leads to a choice, not just a list.', s:['SIM-012']},
    {k:['bcg','bcg matrix','growth share matrix','boston matrix'], t:'The BCG matrix sorts a company\u2019s businesses by market growth and relative market share: stars (high, high), cash cows (low growth, high share), question marks (high growth, low share) and dogs (low, low). The answer depends on how you define the market.', s:['SIM-014']},
    {k:['mission','mission statement','vision','vision statement'], t:'A mission says what the organisation does, for whom and by what principles. A vision says where it wants to be in future. A useful mission helps someone decide what to do when you are not in the room.', s:['SIM-011']},
    {k:['five forces','porter s five forces','porters five forces'], t:'Porter\u2019s five forces explain how attractive an industry is: rivalry among existing firms, the threat of new entrants, the threat of substitutes, and the bargaining power of buyers and of suppliers.', s:['SIM-012']},
    {k:['value chain'], t:'Porter\u2019s value chain splits a firm into primary activities (inbound logistics, operations, outbound logistics, marketing and sales, service) and support activities (infrastructure, people, technology, procurement), to show where value and cost arise.', s:['SIM-012']},
    {k:['porter','porter s','porters'], t:'Michael Porter is known for the five forces (industry analysis), generic strategies (how to compete), the value chain (inside the firm) and the Diamond (why some nations lead in an industry). Ask me about any one of them.', s:['SIM-012','SIM-013']},
    {k:['distribution channel','distribution channels','channel levels','marketing channel','marketing channels'], t:'A distribution channel is the path a product takes from maker to buyer. A zero-level channel sells direct; one, two and three levels add intermediaries such as retailers, wholesalers and agents.', s:['SIM-020']},
    {k:['zero sum','zero-sum'], t:"In a zero-sum game one side's gain is exactly the other side's loss; the total stays the same. Short-term trading against each other works this way.", s:['SIM-002']},
    {k:['parimutuel'], t:'Parimutuel scoring pools all stakes and pays the winning side from the losing side, in proportion to what each staked.', s:['SIM-002']},
    {k:['position sizing','conviction'], t:'Position sizing is deciding how much to stake, not just which way. A good thesis with an oversized bet can still ruin you.', s:['SIM-002']}
  ];
  var DEFAULT_CHIPS = ['Find a simulation', 'Marketing', 'Finance', 'Is it free?', 'How do I run one in class?'];

  var CSS = '.pbc-launch{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:center;gap:8px;min-height:52px;padding:6px 16px 6px 8px;border-radius:999px;border:2px solid #0C0C0C;background:#fff;color:#0C0C0C;font:600 15px/1 Archivo,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:0 8px 20px -10px rgba(0,0,0,.45);cursor:pointer}'
  + '.pbc-launch:active{transform:translateY(2px);box-shadow:none}.pbc-launch:focus-visible,.pbc button:focus-visible,.pbc input:focus-visible{outline:3px solid #FF4F1F;outline-offset:2px}'
  + '.pbc{font:15px/1.5 Archivo,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans",sans-serif;color:#0C0C0C;background:#F4F4F1;display:flex;flex-direction:column;border:2px solid #0C0C0C;border-radius:20px;overflow:hidden}'
  + '.pbc.float{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:61;width:min(390px,calc(100vw - 32px));height:min(600px,calc(100vh - 32px));box-shadow:0 18px 40px -18px rgba(0,0,0,.45)}'
  + '@media (max-width:520px){.pbc-launch{right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));padding:6px;gap:0;font-size:0}body{padding-bottom:72px}.pbc.float{inset:0;width:auto;height:auto;border-radius:0;border:0}}'
  + '.pbc.inline{height:min(620px,80vh)}'
  + '.pbc-h{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#0C0C0C;color:#fff}.pbc-h .pbc-face{width:42px;flex:none}.pbc-h b{display:block;font-size:16px}.pbc-h small{color:#FFD9CC;font-size:12px}'
  + '.pbc-h .pbc-lang{margin-left:auto;font-size:14px;font-weight:600;padding:0 10px;border:1px solid rgba(255,255,255,.5);min-height:36px;min-width:44px}.pbc-h .pbc-lang+button{margin-left:0}'
  + '.pbc-h button{margin-left:auto;min-width:44px;min-height:44px;border:0;background:transparent;color:#fff;font-size:24px;cursor:pointer;border-radius:10px}'
  + '.pbc-log{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}'
  + '.pbc-m{max-width:88%;padding:10px 13px;border-radius:16px;white-space:pre-line;overflow-wrap:anywhere}.pbc-m.bot{background:#fff;border:1px solid #DEDEDA;border-top-left-radius:4px}.pbc-m.you{align-self:flex-end;background:#0C0C0C;color:#fff;border-top-right-radius:4px}'
  + '.pbc-m a{color:#0C0C0C;font-weight:600}.pbc-cards{display:grid;gap:8px;margin-top:8px}.pbc-card{display:block;text-decoration:none;color:inherit;border:1px solid #DEDEDA;border-radius:12px;padding:9px 11px;background:#F4F4F1}.pbc-card:hover{border-color:#0C0C0C}'
  + '.pbc-card b{display:block;color:#0C0C0C}.pbc-card span{font-size:13px;color:#55575C}.pbc-card i{font-style:normal;font-size:11px;font-weight:700;background:#FF4F1F;color:#0C0C0C;border-radius:999px;padding:1px 7px;margin-left:6px}'
  + '.pbc-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;border-top:1px solid #DEDEDA;background:#F4F4F1}.pbc-chips button{flex:none;min-height:36px;padding:0 12px;border-radius:999px;border:1.5px solid #0C0C0C;background:#fff;color:#0C0C0C;font:inherit;font-size:13px;cursor:pointer}'
  + '.pbc-f{display:flex;gap:8px;padding:10px 12px;background:#fff;border-top:1px solid #DEDEDA}.pbc-f input{flex:1;min-height:44px;font:inherit;font-size:16px;padding:0 12px;border:1.5px solid #55575C;border-radius:12px;background:#fff;color:#0C0C0C}'
  + '.pbc-f button{min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#FF4F1F;color:#0C0C0C;font:inherit;font-weight:700;cursor:pointer}'
  + '.pbc-dots{display:inline-flex;gap:4px}.pbc-dots span{width:7px;height:7px;border-radius:50%;background:#55575C;animation:pbcDot 1s infinite}.pbc-dots span:nth-child(2){animation-delay:.15s}.pbc-dots span:nth-child(3){animation-delay:.3s}'
  + '.pbc-say{display:inline-flex;align-items:center;gap:5px;margin-top:8px;min-height:36px;padding:0 12px 0 9px;border-radius:999px;border:1.5px solid #0C0C0C;background:#fff;color:#0C0C0C;font:inherit;font-size:13px;font-weight:600;cursor:pointer}'
  + '.pbc-say[aria-pressed="true"]{background:#0C0C0C;color:#fff}.pbc-say svg{width:16px;height:16px;flex:none}'
  + '.pbc-slow{margin-left:8px}'
  + '.pbc-f .pbc-mic{flex:none;width:44px;min-height:44px;padding:0;border-radius:12px;border:1.5px solid #0C0C0C;background:#fff;color:#0C0C0C;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}.pbc-f .pbc-mic svg{width:22px;height:22px}'
  + '.pbc-f .pbc-mic.on{background:#B3261E;border-color:#B3261E;color:#fff;animation:pbcRing 1.2s ease-out infinite}@keyframes pbcRing{0%{box-shadow:0 0 0 0 rgba(179,38,30,.5)}100%{box-shadow:0 0 0 10px rgba(179,38,30,0)}}'
  + '.pbc-live{display:none;align-items:center;gap:8px;padding:6px 12px;background:#FDECEA;color:#7A1C16;font-size:13px;font-weight:600;border-top:1px solid #DEDEDA}.pbc-live.on{display:flex}.pbc-live i{width:10px;height:10px;border-radius:50%;background:#B3261E;flex:none}'
  + '.pbc-note{padding:12px;background:#FFF3EF;border-top:2px solid #FF4F1F;font-size:14px}.pbc-note p{margin:0 0 10px}.pbc-note div{display:flex;gap:8px;flex-wrap:wrap}'
  + '.pbc-note button{min-height:44px;padding:0 14px;border-radius:12px;font:inherit;font-weight:700;cursor:pointer;border:1.5px solid #0C0C0C;background:#fff;color:#0C0C0C}.pbc-note button.go{background:#0C0C0C;color:#fff}'
  + '@keyframes pbcDot{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){.pbc *{animation:none!important}}';
  var MARK = '<svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true"><path d="M32 12V5" stroke="#0C0C0C" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="4" fill="#FF4F1F"/><rect x="6" y="12" width="52" height="46" rx="16" fill="#0C0C0C"/><rect x="13" y="19" width="38" height="32" rx="10" fill="#0C0C0C"/><circle cx="24" cy="34" r="3.5" fill="#7FD8B4"/><circle cx="40" cy="34" r="3.5" fill="#7FD8B4"/><g stroke="#FFB199" stroke-width="2.4" fill="none"><circle cx="24" cy="34" r="7"/><circle cx="40" cy="34" r="7"/></g></svg>';

  var SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var STOP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
  var MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

  /* Read aloud: on-device speechSynthesis. */
  var TTS = ('speechSynthesis' in window) && typeof window.SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : null;
  var sayBtn = null, sayRun = 0;
  function pickVoice(lang){
    var vs = []; try { vs = TTS.getVoices() || []; } catch (e) {}
    function lg(v){ return String(v.lang || '').replace('_', '-').toLowerCase(); }
    var order = lang === 'hi' ? ['hi-in', 'hi'] : ['en-in', 'en-gb', 'en-us', 'en'];
    for (var i = 0; i < order.length; i++){
      var hit = vs.filter(function(v){ return lg(v) === order[i] || lg(v).indexOf(order[i] + '-') === 0; });
      if (hit.length) return hit.filter(function(v){ return v.localService; })[0] || hit[0];
    }
    return null;
  }
  function spoken(m){
    var t = m.text || '';
    if (m.sims && m.sims.length && window.AIPROF) t += ' ' + m.sims.map(function(id){ var s = simById(id); return s ? s.title + '.' : ''; }).join(' ');
    return t.replace(/\u2022/g, '').replace(/[“”]/g, '').replace(/\s*\n\s*/g, '. ').replace(/\.\s*\./g, '.').replace(/\s+/g, ' ').trim();
  }
  function chunks(t){
    var out = [], parts = t.match(/[^.!?:;]+[.!?:;]*\s*/g) || [t], cur = '';
    parts.forEach(function(p){ if ((cur + p).length > 180 && cur){ out.push(cur.trim()); cur = ''; } cur += p; });
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function talking(on, text, rate){ if (face && window.ProfBit && window.ProfBit.talk && face.firstChild) window.ProfBit.talk(face, on, text ? {text: text, rate: rate} : null); }
  function slowOn(){ return !!(window.ProfBit && window.ProfBit.slow && window.ProfBit.slow()); }
  function sayReset(){ talking(false); if (sayBtn){ sayBtn.setAttribute('aria-pressed', 'false'); sayBtn.innerHTML = SPK + 'Listen'; sayBtn.setAttribute('aria-label', 'Read this answer aloud'); } sayBtn = null; }
  function sayStop(){ sayRun++; try { TTS.cancel(); } catch (e) {} sayReset(); }
  function say(m, btn){
    if (!TTS) return;
    var same = btn && btn === sayBtn; sayStop(); if (same) return;
    var text = spoken(m); if (!text) return;
    var run = sayRun, lang = /[\u0900-\u097F]/.test(text) ? 'hi' : 'en', v = pickVoice(lang), list = chunks(text);
    if (btn){ sayBtn = btn; btn.setAttribute('aria-pressed', 'true'); btn.innerHTML = STOP + 'Stop'; btn.setAttribute('aria-label', 'Stop reading'); }
    setTimeout(function(){
      if (run !== sayRun) return;
      list.forEach(function(c, i){
        var u = new SpeechSynthesisUtterance(c);
        if (v){ u.voice = v; u.lang = v.lang; } else u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
        u.rate = slowOn() ? .8 : 1;
        u.onstart = (function(ch, r){ return function(){ if (run === sayRun) talking(true, ch, r); }; })(c, u.rate);
        u.onboundary = function(e){ if (run === sayRun && e && typeof e.charIndex === 'number' && window.ProfBit && window.ProfBit.sync) window.ProfBit.sync(face, e.charIndex); };
        if (i === list.length - 1){ u.onend = u.onerror = function(){ if (run === sayRun) sayReset(); }; }
        TTS.speak(u);
      });
      talking(true, list[0], slowOn() ? .8 : 1);
    }, 60);
  }
  if (TTS){ try { TTS.getVoices(); } catch (e) {} }

  /* Speak to it: the browser's speech recognition. Off until the person turns it on after reading the note. */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var VKEY = 'aiprof-pb-voice-note', rec = null, listening = false, micBtn, liveEl, noteEl, localSR = false, voiceAsked = false;
  function noteSeen(){ try { return sessionStorage.getItem(VKEY) === '1'; } catch (e) { return false; } }
  if (SR && typeof SR.available === 'function'){
    try { SR.available({langs:['en-IN'], processLocally:true}).then(function(st){ localSR = st === 'available'; }, function(){}); } catch (e) {}
  }
  function showNote(){
    if (noteEl){ noteEl.querySelector('button.go').focus(); return; }
    noteEl = el('div', 'pbc-note'); noteEl.setAttribute('role', 'group'); noteEl.setAttribute('aria-label', 'Before you use the mic');
    var p = el('p'); p.appendChild(el('b', null, 'Before you speak: '));
    p.appendChild(document.createTextNode(localSR && !hiMode
      ? 'this browser can turn your speech into text on this device, so your voice stays here. This site receives and stores nothing.'
      : 'in Chrome, Edge, Safari and some other browsers, your voice is sent to the browser maker (for example Google or Apple) to turn it into text. This site receives and stores nothing. Only typing keeps everything on this device.'));
    var row = el('div'), ok = el('button', 'go', 'Turn on the mic'), no = el('button', null, 'Keep typing');
    ok.type = no.type = 'button';
    ok.onclick = function(){ try { sessionStorage.setItem(VKEY, '1'); } catch (e) {} hideNote(); listen(); };
    no.onclick = function(){ hideNote(); input.focus(); };
    row.appendChild(ok); row.appendChild(no); noteEl.appendChild(p); noteEl.appendChild(row);
    root.insertBefore(noteEl, root.querySelector('.pbc-f')); ok.focus(); log.scrollTop = log.scrollHeight;
  }
  function hideNote(){ if (noteEl){ noteEl.remove(); noteEl = null; } }
  function setListening(on, msg){
    listening = on; micBtn.classList.toggle('on', on); micBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    micBtn.setAttribute('aria-label', on ? 'Stop listening' : 'Ask by voice');
    liveEl.classList.toggle('on', !!(on || msg)); liveEl.lastChild.textContent = on ? 'Listening… speak now. Tap the mic to stop.' : (msg || '');
    input.placeholder = on ? (hiMode ? 'सुन रहा हूँ…' : 'Listening…') : (hiMode ? 'विषय, अवधारणा या कोर्स पूछिए' : 'Ask about a topic, concept or course');
    if (!on && msg) setTimeout(function(){ if (!listening && liveEl.lastChild.textContent === msg) liveEl.classList.remove('on'); }, 5000);
  }
  function listen(){
    if (listening){ try { rec.stop(); } catch (e) {} return; }
    if (!noteSeen()){ showNote(); return; }
    sayStop();
    try { rec = new SR(); } catch (e) { setListening(false, 'Voice input is not available in this browser. Please type.'); return; }
    rec.lang = hiMode ? 'hi-IN' : 'en-IN'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    if (localSR && !hiMode){ try { rec.processLocally = true; } catch (e) {} }
    var final = '', failed = '';
    rec.onresult = function(e){
      if (rec && rec._cancel) return;
      var interim = ''; final = '';
      for (var i = 0; i < e.results.length; i++){ var r = e.results[i]; if (r.isFinal) final += r[0].transcript; else interim += r[0].transcript; }
      input.value = (final + interim).trim();
    };
    rec.onerror = function(e){
      var c = e && e.error;
      failed = c === 'not-allowed' || c === 'service-not-allowed' ? 'The microphone is blocked. Allow it in your browser’s site settings, or type instead.'
        : c === 'no-speech' ? 'I didn’t hear anything. Tap the mic and try again, or type.'
        : c === 'network' ? 'Voice needs an internet connection in this browser. Please type instead.'
        : c === 'audio-capture' ? 'No microphone found. Please type instead.'
        : c === 'aborted' ? '' : 'Voice input stopped. Please try again or type.';
    };
    var me = rec;
    rec.onend = function(){
      if (me._cancel){ setListening(false); rec = null; return; }
      setListening(false, failed);
      var said = (final || input.value).trim();
      rec = null;
      if (!failed && said){ voiceAsked = true; send(said); }
    };
    try { rec.start(); setListening(true); } catch (e) { setListening(false, 'Voice input could not start. Please type.'); }
  }
  function cancelRec(){ if (rec){ rec._cancel = true; try { rec.abort(); } catch (e) {} } }
  function stopAll(){ if (listening) cancelRec(); hideNote(); if (TTS) sayStop(); }

  /* Hindi (हिन्दी): typed or spoken Devanagari gets Hindi replies. Same rule-based approach, same honesty; wording to be reviewed by a Hindi-speaking teacher. */
  var DEV = /[\u0900-\u097F]/, hiMode = false;
  try { hiMode = sessionStorage.getItem('aiprof-pb-lang') === 'hi'; } catch (e) {}
  var HI_CHIPS = ['सिमुलेशन खोजें', 'मूल्य निर्धारण', 'सेवा गुणवत्ता', 'क्या यह मुफ़्त है?', 'कक्षा में कैसे चलाएँ?'];
  var HI_TOPIC = [ // Hindi words -> English search terms used by the catalogue
    [/मूल्य|कीमत|दाम|प्राइसिंग/, 'pricing'], [/सेवा गुणवत्ता|सर्विस क्वालिटी|सेवा की गुणवत्ता/, 'service quality'],
    [/निवेश|इन्वेस्ट/, 'investing'], [/शेयर|स्टॉक|बाज़ार|बाजार/, 'stock market'], [/लेखा|हिसाब|अकाउंट/, 'accounting'],
    [/वित्त|फाइनेंस|पूंजी|पूँजी/, 'finance'], [/विपणन|मार्केटिंग/, 'marketing'], [/रणनीति|स्ट्रैटेजी/, 'strategy'],
    [/टीम|समूह/, 'team'], [/मानव संसाधन|एचआर|प्रबंधन|ओबी/, 'hr'], [/अर्थशास्त्र|इकोनॉमिक्स|माँग|मांग|आपूर्ति/, 'economics'],
    [/संचालन|ऑपरेशन/, 'operations'], [/पोज़िशनिंग|पोजिशनिंग|स्थिति निर्धारण/, 'positioning'], [/चाय|कैश|नकदी/, 'cash']
  ];
  var HI_GLOSS = [
    [/नाशवंत|नश्वर|पेरिशेबिलिटी/, 'सेवाओं की नाशवंतता (perishability) का मतलब है कि सेवा को जमा करके नहीं रखा जा सकता। आज रात का खाली होटल कमरा या आज की उड़ान की खाली सीट हमेशा के लिए खो जाती है। इसलिए कंपनियाँ मूल्य और प्रचार से माँग को सँभालती हैं।', ['SIM-003']],
    [/ब्रेक.?ईवन|समविच्छेद|सम.?विच्छेद/, 'ब्रेक-ईवन वह बिक्री मात्रा है जहाँ कुल योगदान स्थिर लागत के बराबर हो जाता है: स्थिर लागत ÷ प्रति इकाई योगदान। इससे ऊपर बिक्री पर मुनाफ़ा होता है।', ['SIM-006']],
    [/लोच|इलास्टिसिटी/, 'माँग की मूल्य-लोच बताती है कि दाम बदलने पर खरीदी गई मात्रा कितनी बदलती है। लोचदार माँग में दाम बढ़ाने पर बिक्री ज़्यादा घटती है; बेलोचदार माँग में कम।', ['SIM-006']],
    [/उपचय|एक्रूअल/, 'उपचय (accrual) सिद्धांत में आय और खर्च उस अवधि में दर्ज होते हैं जिससे वे जुड़े हैं, चाहे नकद तब आए-गए हों या नहीं। इसीलिए मुनाफ़े वाला व्यवसाय भी नकदी की कमी में फँस सकता है।', ['SIM-007']],
    [/सर्वक्वाल|servqual/i, 'SERVQUAL सेवा गुणवत्ता को ग्राहक की अपेक्षा और अनुभव के अंतर से मापता है, पाँच आयामों पर: विश्वसनीयता, प्रतिक्रियाशीलता, आश्वासन, सहानुभूति और भौतिक साक्ष्य।', ['SIM-004']],
    [/7 ?पी|सात ?पी|सेवा विपणन मिश्रण/, 'सेवा विपणन मिश्रण में 4 P (उत्पाद, मूल्य, स्थान, प्रचार) के साथ तीन और P जुड़ते हैं: लोग, प्रक्रिया और भौतिक साक्ष्य।', ['SIM-005']]
  ];
  var HI_FAQ = [
    [/नमस्ते|नमस्कार|हेलो|हैलो|हाय|प्रणाम/, 'नमस्ते! कोई विषय, अवधारणा या कोर्स बताइए, मैं उसके लिए सिमुलेशन खोज दूँगा। या पूछिए कि "नाशवंतता" जैसी अवधारणा का क्या मतलब है।', 'welcome'],
    [/धन्यवाद|शुक्रिया|थैंक/, 'आपका स्वागत है। मैं मुख्य पन्नों के कोने में रहता हूँ, जब चाहें पूछिए।', 'happy'],
    [/कौन हो|आप कौन|तुम कौन|क्या हो तुम|नाम/, 'मैं Prof Bit हूँ, The AI Prof का सहायक। मैं एक सरल नियम-आधारित सहायक हूँ: आपके शब्दों को इस साइट के सिमुलेशन, कुछ अवधारणाओं और आम सवालों से मिलाता हूँ। मैं कोई सामान्य AI नहीं हूँ, और शिक्षक की जगह नहीं लेता।', 'neutral'],
    [/मुफ़्त|मुफ्त|फ्री|शुल्क|कीमत क्या|पैसे|फीस/, 'यहाँ सब कुछ मुफ़्त है: हर सिमुलेशन, गाइड, ब्रीफ़ और रूब्रिक। कोई शुल्क नहीं, कोई लॉगिन नहीं, कोई खाता नहीं।', 'happy'],
    [/लॉगिन|लॉग इन|रजिस्टर|खाता|पासवर्ड|गोपनीयता|प्राइवेसी|डेटा|ट्रैक/, 'कोई लॉगिन या खाता नहीं है और कोई ट्रैकिंग नहीं है। सिमुलेशन आपकी प्रगति सिर्फ़ आपके अपने ब्राउज़र में रखते हैं, और यह चैट भी आपके ब्राउज़र में चलती है: यहाँ जो लिखते हैं वह कहीं नहीं भेजा जाता। माइक इसका अपवाद है: Chrome जैसे ब्राउज़र आपकी आवाज़ को शब्दों में बदलने के लिए अपने निर्माता (जैसे Google) को भेजते हैं। यह साइट कुछ नहीं लेती या रखती। टाइप करने पर सब कुछ आपके डिवाइस पर रहता है।', 'neutral'],
    [/आवाज़|आवाज|बोल|माइक|सुन|ऑडियो/, 'किसी भी जवाब के नीचे "Listen" दबाइए, मैं आपके फ़ोन की अपनी आवाज़ में उसे पढ़कर सुनाऊँगा; यह आपके डिवाइस पर ही रहता है। बोलकर पूछने के लिए माइक दबाइए (ऊपर "हिन्दी" चुनने पर हिंदी में)। ध्यान रहे, ज़्यादातर ब्राउज़र में आपकी आवाज़ ब्राउज़र निर्माता को जाती है। हिंदी आवाज़ आपके फ़ोन में उपलब्ध होने पर ही सुनाई देगी।', 'neutral'],
    [/फ़ोन|फोन|मोबाइल|ऑफ़लाइन|ऑफलाइन|इंटरनेट|नेटवर्क|धीमा/, 'हर सिमुलेशन फ़ोन के ब्राउज़र में चलता है और पन्ने हल्के हैं, धीमे नेटवर्क के लिए बनाए गए हैं। पन्ना एक बार खुल जाए तो बिना इंटरनेट के भी चलता रहता है। कोई ऐप इंस्टॉल नहीं करना।', 'neutral'],
    [/कक्षा|क्लास|शिक्षक|अध्यापक|फैसिलिटेट|चलाएँ|चलाएं|कैसे चला/, 'कोई सिमुलेशन चुनिए और उसका पन्ना खोलिए। हर सिमुलेशन के साथ संचालक गाइड (समय, भूमिकाएँ, चर्चा के सवाल), विद्यार्थियों के लिए ब्रीफ़ और अंकन रूब्रिक मिलता है, सब प्रिंट करने योग्य। विद्यार्थी अपने फ़ोन पर खेल सकते हैं।', 'neutral'],
    [/सुझाव|अनुरोध|योगदान|बनवाना|बनाओ|साझेदारी/, 'हमें आपकी बात सुनकर खुशी होगी। विषय या अपने पाठ्यक्रम की एक पंक्ति hey@aiprof.org.in पर भेजिए। आपके पास कोई सिमुलेशन है जो कक्षा में काम करता है, तो हम गाइड और रूब्रिक के साथ उसे आपके नाम से जोड़ देंगे।', 'neutral']
  ];
  function hiSimsFor(q){ var C = window.AIPROF; return C.search(q).filter(function(x, i, a){ return a.indexOf(x) === i; }).filter(function(x){ return x.status !== 'Coming soon'; }).slice(0, 4).map(function(x){ return x.id; }); }
  function hindi(raw){
    var t = raw.replace(/[?।!.,]/g, ' ');
    for (var i = 0; i < HI_GLOSS.length; i++) if (HI_GLOSS[i][0].test(t)) return [{text: HI_GLOSS[i][1] + '\nयहाँ अभ्यास करें:', sims: HI_GLOSS[i][2]}, 'idea'];
    if (/सिमुलेशन खोजें/.test(t)) return [{text:'कोई विषय, अवधारणा या कोर्स बताइए। जैसे: मूल्य निर्धारण, सेवा गुणवत्ता, निवेश, शेयर बाज़ार, या बस "वित्त"।', chips: HI_CHIPS}, 'neutral'];
    for (var j = 0; j < HI_FAQ.length; j++) if (HI_FAQ[j][0].test(t)) return [{text: HI_FAQ[j][1]}, HI_FAQ[j][2]];
    var terms = HI_TOPIC.filter(function(x){ return x[0].test(t); }).map(function(x){ return x[1]; });
    if (terms.length){
      var ids = hiSimsFor(terms.join(' '));
      if (ids.length) return [{text: 'इस विषय के लिए ' + ids.length + (ids.length === 1 ? ' सिमुलेशन' : ' सिमुलेशन') + ' मिले:', sims: ids}, 'idea'];
    }
    return [{text:'मैं आपकी बात को अभी किसी सिमुलेशन या विषय से नहीं मिला पाया। एक-दो मुख्य शब्द आज़माइए (मूल्य, सेवा गुणवत्ता, निवेश, लेखा), या अंग्रेज़ी में लिखिए। नया विषय चाहिए तो hey@aiprof.org.in पर बताइए।', links:[['विषय का अनुरोध','mailto:hey@aiprof.org.in?subject=' + encodeURIComponent('Simulation request')]]}, 'encourage'];
  }
  function setLang(on){
    hiMode = on; try { sessionStorage.setItem('aiprof-pb-lang', on ? 'hi' : 'en'); } catch (e) {}
    if (langBtn){ langBtn.textContent = on ? 'English' : 'हिन्दी'; langBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); langBtn.setAttribute('aria-label', on ? 'Switch voice and suggestions to English' : 'हिन्दी में बोलें और सुझाव देखें'); }
    if (input) input.placeholder = on ? 'विषय, अवधारणा या कोर्स पूछिए' : 'Ask about a topic, concept or course';
    if (chipsEl) chips(on ? HI_CHIPS : null);
  }
  var langBtn = null;

  var KEY = 'aiprof-pb-chat', hist = [];
  try { hist = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) { hist = []; }
  function save(){ try { sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-40), function(k, v){ return k === '_btn' ? undefined : v; })); } catch (e) {} }
  var root, log, face, input, chipsEl, launcher, isFloat;

  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function simById(id){ return window.AIPROF.sims.filter(function(s){ return s.id === id; })[0]; }
  function mood(k){ if (face && window.ProfBit && face.firstChild) window.ProfBit.mood(face, k); }

  function render(m){
    var b = el('div', 'pbc-m ' + m.who); if (m.text && DEV.test(m.text)) b.lang = 'hi';
    if (m.text) b.appendChild(document.createTextNode(m.text));
    if (m.sims && m.sims.length){
      var g = el('div', 'pbc-cards');
      m.sims.forEach(function(id){
        var s = simById(id); if (!s) return;
        var a = el('a', 'pbc-card'); a.href = base + s.href;
        var t = el('b', null, s.title); if (s.status !== 'Pilot') t.appendChild(el('i', null, s.status)); a.appendChild(t);
        a.appendChild(el('span', null, s.stage + ' · ' + s.area + (s.minutes ? ' · ' + s.minutes : '') + ' · ' + s.level.join('/')));
        g.appendChild(a);
      });
      b.appendChild(g);
    }
    if (m.links && m.links.length){
      var p = el('div'); p.style.marginTop = '8px';
      m.links.forEach(function(l, i){ var a = el('a', null, l[0]); a.href = /^mailto:|^https?:/.test(l[1]) ? l[1] : base + l[1]; if (i) p.appendChild(document.createTextNode(' · ')); p.appendChild(a); });
      b.appendChild(p);
    }
    if (m.who === 'bot' && TTS && m.text){
      var sb = el('button', 'pbc-say'); sb.type = 'button'; sb.setAttribute('aria-pressed', 'false'); sb.setAttribute('aria-label', 'Read this answer aloud'); sb.innerHTML = SPK + 'Listen';
      sb.onclick = function(){ say(m, sb); }; m._btn = sb;
      var br = el('div'); br.appendChild(sb);
      var sl = el('button', 'pbc-say pbc-slow', 'Slow'); sl.type = 'button'; sl.setAttribute('aria-pressed', slowOn() ? 'true' : 'false'); sl.setAttribute('aria-label', 'Read more slowly');
      sl.onclick = function(){ var on = !slowOn(); if (window.ProfBit && window.ProfBit.slow) window.ProfBit.slow(on); Array.prototype.forEach.call(document.querySelectorAll('.pbc-slow'), function(x){ x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); };
      br.appendChild(sl); b.appendChild(br);
    }
    log.appendChild(b); log.scrollTop = log.scrollHeight;
  }
  function chips(list){
    chipsEl.innerHTML = '';
    (list || (hiMode ? HI_CHIPS : DEFAULT_CHIPS)).forEach(function(c){ var b = el('button', null, c); b.type = 'button'; b.onclick = function(){ send(c); }; chipsEl.appendChild(b); });
  }
  function bot(m, md){ m.who = 'bot'; hist.push(m); save(); render(m); chips(m.chips); mood(md || 'neutral');
    if (voiceAsked){ voiceAsked = false; if (TTS) say(m, m._btn); } }

  function has(t, re){ return re.test(t); }
  function answer(raw){
    if (DEV.test(raw)) return hindi(raw);
    var C = window.AIPROF, t = ' ' + raw.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9₹' ]+/g, ' ') + ' ', n = C.norm(raw), toks = C.tokens(raw);
    var live = C.sims.filter(function(s){ return s.status !== 'Coming soon'; });
    if (!n) return null;
    if (has(t, / (who are you|what are you|are you (an? )?(ai|bot|robot|human|real|chatgpt|gpt)|your name) /))
      return [{text:"I'm Prof Bit, The AI Prof's guide. I'm a simple rule-based helper: I match your words to this site's simulation library, a short glossary of the concepts they teach, and common questions. I'm not a general AI, so I can't hold open conversations yet. Everything runs in your browser and nothing you type is sent anywhere. If you use the mic, your browser may send your voice to its maker to turn it into text."}, 'welcome'];
    if (toks.length <= 2 && has(t, / (hi|hello|hey|namaste|namaskar|hola|good (morning|afternoon|evening)|yo) /))
      return [{text:'Namaste! Tell me a topic, concept or course, and I’ll find a simulation for it. Or ask me what a concept like SERVQUAL or perishability means.'}, 'welcome'];
    if (has(t, / (thanks|thank you|thx|great|awesome|cool|bye|goodbye) /) && toks.length <= 3)
      return [{text:'Happy to help. Come back any time: I’m in the corner of the main pages.'}, 'happy'];
    if (has(t, / (free|cost|costs|fee|fees|charge|charges|paid|pay|subscription|money to use) /) && !has(t, / (pricing|equity|gap|salary|salaries|wage|wages|bonus) /))
      return [{text:'Everything here is free: every simulation, brief and rubric, and the teaching notes for registered teachers. No fees, and no login to play. The AI Prof is an initiative to make practice-based business education available to classrooms that can’t pay for commercial simulations.', links:[['About the initiative','about/']]}, 'happy'];
    if (has(t, / (login|log in|sign ?up|signup|register|account|password|privacy|my data|your data|personal data|track|tracking|cookies?) /))
      return [{text:'No login or account, ever. There is no tracking. Simulations save your progress only in your own browser, and this chat runs in your browser too: nothing you type here is sent anywhere. The mic is the one exception: when you speak to me, your browser may send the audio to its maker (such as Google) to turn it into text. Typing keeps everything on your device.', links:[['Privacy note','about/#privacy']]}, 'neutral'];
    if (has(t, / (voice|speak|speaking|talk|mic|microphone|read aloud|read out|listen|audio|hindi voice) /) && toks.length <= 8)
      return [{text:'Tap Listen under any answer and I’ll read it aloud with your phone’s own voice; that stays on your device. Tap the mic to ask by voice. In Chrome and most browsers your voice goes to the browser maker (such as Google) to turn it into text, so I show a short note before the first use. Typing keeps everything on your device.'}, 'happy'];
    if (has(t, / (phone|mobile|android|offline|internet|network|3g|4g|slow|data pack|laptop|computer) /))
      return [{text:'Every simulation runs in a phone browser and the pages are small, built for slow connections. Once a simulation page has loaded, it keeps running without the internet. No app to install.'}, 'neutral'];
    if (has(t, / (how (do|can|to) .*(run|use|conduct|play)|in (my )?class|classroom|teacher|faculty|facilitat|guide|rubric|brief|debrief|assess|grading|marks) /))
      return [{text:'Pick a simulation and open its page. Each one has a student brief to hand out and a marking rubric. The teaching note (timing, answers, debrief questions) is free for registered teachers: ask for a teacher code on the Teachers page. Students play on their phones or in a lab; you run the debrief. The Teachers page has a 30-minute playbook for your first class.', links:[['Teachers playbook','teachers/'],['Browse simulations','simulations/']]}, 'idea'];
    if (has(t, / (contribute|suggest|request|build (a|one|me)|make (a|one) for|add (a|my)|collaborat|partner|volunteer) /))
      return [{text:'We’d love to hear it. Email the topic or a line from your syllabus to hey@aiprof.org.in. If you already have a simulation that works in your class, we package it with a guide and rubric and credit you.', links:[['Contribute','about/#contribute'],['hey@aiprof.org.in','mailto:hey@aiprof.org.in?subject=Simulation%20request']]}, 'happy'];
    if (has(t, / (how long|duration|minutes|time does|how much time) /))
      return [{text:'Times per simulation:\n' + live.map(function(s){ return '• ' + s.title + ': ' + s.minutes; }).join('\n')}, 'neutral'];
    if (has(t, / (all|every|list|how many|what do you have|what all|catalog|catalogue|library|available|show me everything|find a simulation) /) && toks.length <= 3){
      if (has(t, / find a simulation /)) return [{text:'Tell me a topic, concept, course or subject. For example: pricing, service quality, 7 Ps, stock market, Marketing of Services, or just “finance”.', chips:['Pricing','Service quality','Positioning','Investing','Marketing of Services']}, 'think'];
      return [{text:'There are ' + live.length + ' simulations live, with more on the way. By subject: ' + C.subjects.map(function(x){ var c = live.filter(function(s){ return s.subjects.indexOf(x.k) >= 0; }).length; return c ? x.k + ' (' + c + ')' : null; }).filter(Boolean).join(', ') + '.', sims:live.map(function(s){ return s.id; }), links:[['Open the library','simulations/']]}, 'happy'];
    }
    var named = C.sims.filter(function(s){ return n.indexOf(C.norm(s.title)) >= 0 || n.indexOf(C.norm(s.id)) >= 0 || n.indexOf(C.norm(s.id).replace(' ', '')) >= 0; })[0];
    if (named) return [{text:named.title + (named.status === 'Coming soon' ? ' (coming soon)' : '') + ': ' + named.summary + '\nTeaches: ' + named.teaches.join(', ') + '.\nFits: ' + named.courses.join('; ') + '.' + (named.minutes ? '\nTime: ' + named.minutes + '. ' + named.players + '.' : ''), sims:[named.id], links:named.play ? [['Play now', named.play]] : []}, 'happy'];
    var asks = has(t, / (what is|what are|what's|whats|explain|define|definition|meaning|mean|means|tell me about) /);
    var g = GLOSS.filter(function(x){ return x.k.some(function(k){ return (' ' + n + ' ').indexOf(' ' + k + ' ') >= 0; }); })[0];
    if (g && (asks || toks.length <= 3)) return [{text:g.t + '\nPractise it here:', sims:g.s}, 'idea'];
    var subj = C.subjects.filter(function(x){ return toks.indexOf(C.norm(x.k)) >= 0 || (' ' + n + ' ').indexOf(' ' + C.norm(x.k) + ' ') >= 0 || x.areas.some(function(a){ return (' ' + n + ' ').indexOf(' ' + C.norm(a) + ' ') >= 0; }); })[0];
    var found = C.search(raw).filter(function(s, i, a){ return a.indexOf(s) === i; });
    if (found.length){
      var nlive = found.filter(function(s){ return s.status !== 'Coming soon'; }).length, nsoon = found.length - nlive;
      var said = raw.trim().split(/\s+/).length <= 4 ? raw.trim() : toks.join(' ');
      return [{text:(nlive ? 'Here ' + (nlive === 1 ? 'is 1 simulation' : 'are ' + nlive + ' simulations') + ' for “' + said + '”' + (nsoon ? ', plus ' + nsoon + ' coming soon' : '') : 'Nothing live yet for “' + said + '”, but this one is coming') + ':', sims:found.slice(0, 6).map(function(s){ return s.id; }), links:[['See them in the library', 'simulations/?q=' + encodeURIComponent(said)]]}, 'happy'];
    }
    var paper = C.paperFor(raw), rel = C.related(raw);
    if (paper && !paper.ids.length) return [{text:'No simulation for ' + paper.name + ' yet. It is on the list to build.' + (rel.length ? ' These are related, from other papers:' : ''), sims:rel.map(function(s){ return s.id; }), links:[['Request this topic','mailto:hey@aiprof.org.in?subject=' + encodeURIComponent('Simulation request: ' + paper.name)],['See what exists','simulations/']]}, 'encourage'];
    var u = C.unitAsk(raw);
    if (u && (u.course || !u.rest.length)) return [{text:'No simulation for that unit yet. Requests help us decide what to build next.', links:[['Request this topic','mailto:hey@aiprof.org.in?subject=' + encodeURIComponent('Simulation request: ' + raw.trim())],['See what exists','simulations/']], chips:['Find a simulation','Marketing','Strategy']}, 'encourage'];
    if (rel.length) return [{text:'Nothing matches all of “' + raw.trim() + '” yet. These are the closest:', sims:rel.map(function(s){ return s.id; }), links:[['Request this topic','mailto:hey@aiprof.org.in?subject=' + encodeURIComponent('Simulation request: ' + raw.trim())]]}, 'encourage'];
    if (subj) return [{text:'No ' + subj.k + ' simulation yet. It is on the list, and requests help us decide what to build next.', links:[['Request one','mailto:hey@aiprof.org.in?subject=' + encodeURIComponent('Simulation request: ' + subj.k)],['See what exists','simulations/']], chips:['Find a simulation','Marketing','Finance']}, 'encourage'];
    return [{text:'I couldn’t match “' + raw.trim() + '” to a simulation or topic yet. Try one or two key words (pricing, quality, investing, positioning), pick a subject, or ask us to build it.', links:[['Request this topic','mailto:hey@aiprof.org.in?subject=' + encodeURIComponent('Simulation request: ' + raw.trim())]], chips:['Find a simulation','Marketing','Finance','Strategy']}, 'encourage'];
  }

  function send(text){
    text = String(text || '').trim().slice(0, 200); if (!text){ voiceAsked = false; return; }
    var m = {who:'you', text:text}; hist.push(m); save(); render(m);
    input.value = ''; mood('think');
    var typing = el('div', 'pbc-m bot'); typing.innerHTML = '<span class="pbc-dots" aria-label="Prof Bit is typing"><span></span><span></span><span></span></span>'; log.appendChild(typing); log.scrollTop = log.scrollHeight;
    setTimeout(function(){ typing.remove(); var r = answer(text); if (r) bot(r[0], r[1]); }, reduce ? 50 : 420);
  }

  function build(host, inline){
    root = el('section', 'pbc ' + (inline ? 'inline' : 'float'));
    root.setAttribute('aria-label', 'Chat with Prof Bit'); if (!inline){ root.setAttribute('role', 'dialog'); root.hidden = true; }
    var h = el('div', 'pbc-h'); face = el('div', 'pbc-face'); face.setAttribute('aria-hidden', 'true'); h.appendChild(face);
    var who = el('div'); who.appendChild(el('b', null, 'Prof Bit')); who.appendChild(el('small', null, 'Finds simulations and explains concepts')); h.appendChild(who);
    langBtn = el('button', 'pbc-lang', 'हिन्दी'); langBtn.type = 'button'; langBtn.setAttribute('aria-pressed', 'false'); langBtn.setAttribute('aria-label', 'हिन्दी में बोलें और सुझाव देखें'); langBtn.onclick = function(){ setLang(!hiMode); }; h.appendChild(langBtn);
    if (!inline){ var x = el('button', null, '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close chat'); x.onclick = close; h.appendChild(x); }
    log = el('div', 'pbc-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
    chipsEl = el('div', 'pbc-chips');
    var f = el('form', 'pbc-f'); input = el('input'); input.type = 'text'; input.placeholder = 'Ask about a topic, concept or course'; input.setAttribute('aria-label', 'Message Prof Bit'); input.maxLength = 200; input.autocomplete = 'off';
    var go = el('button', null, 'Send'); go.type = 'submit'; f.appendChild(input);
    liveEl = el('div', 'pbc-live'); liveEl.setAttribute('role', 'status'); liveEl.setAttribute('aria-live', 'polite'); liveEl.appendChild(el('i')); liveEl.appendChild(el('span'));
    if (SR){ micBtn = el('button', 'pbc-mic'); micBtn.type = 'button'; micBtn.innerHTML = MIC; micBtn.setAttribute('aria-label', 'Ask by voice'); micBtn.setAttribute('aria-pressed', 'false'); micBtn.onclick = listen; f.appendChild(micBtn); }
    f.appendChild(go);
    f.onsubmit = function(e){ e.preventDefault(); if (listening) cancelRec(); send(input.value); };
    root.appendChild(h); root.appendChild(log); root.appendChild(chipsEl); root.appendChild(liveEl); root.appendChild(f); host.appendChild(root);
    window.addEventListener('pagehide', stopAll);
    document.addEventListener('visibilitychange', function(){ if (document.hidden) stopAll(); });
    if (window.ProfBit) window.ProfBit.mount(face);
    if (hiMode) setLang(true);
    if (hist.length){ hist.forEach(render); chips(hiMode ? HI_CHIPS : null); mood('neutral'); }
    else bot({text:'Namaste! I’m Prof Bit. Tell me a topic, concept or course and I’ll find a simulation for it, or ask me what a concept means. Everything here is free, with no login.'}, 'welcome');
    root.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !inline) close(); });
  }
  function open(){ if (!root) build(document.body, false); root.hidden = false; launcher.hidden = true; setTimeout(function(){ input.focus(); log.scrollTop = log.scrollHeight; }, 30); }
  function close(){ stopAll(); root.hidden = true; launcher.hidden = false; launcher.focus(); }

  function init(){
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var host = document.getElementById('pb-chat-inline');
    if (host){ ready(function(){ build(host, true); }); return; }
    launcher = el('button', 'pbc-launch'); launcher.type = 'button'; launcher.innerHTML = MARK; launcher.appendChild(document.createTextNode('Ask Prof Bit'));
    launcher.setAttribute('aria-haspopup', 'dialog'); launcher.setAttribute('aria-label', 'Ask Prof Bit');
    launcher.onclick = function(){ launcher.disabled = true; ready(function(){ launcher.disabled = false; open(); }); };
    document.body.appendChild(launcher);
  }
  window.ProfBitChat = {send: function(t){ if (root) send(t); }};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
