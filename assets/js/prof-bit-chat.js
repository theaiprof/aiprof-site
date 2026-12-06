/* Prof Bit chat: a rule-based guide that runs entirely in the visitor's browser.
   It matches what people type to the simulation catalogue (assets/data/catalogue.js), a short concept glossary and site FAQs.
   No server, no API key, nothing typed is sent anywhere. Floating launcher by default; renders inline into #pb-chat-inline if present.
   MIT licence. */
(function(){
  if (window.ProfBitChat) return;
  var me = document.currentScript, base = me ? me.src.replace(/assets\/js\/prof-bit-chat\.js.*$/, '') : '/';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(src, cb){ var s = document.createElement('script'); s.src = base + src; s.onload = cb; s.onerror = cb; document.head.appendChild(s); }
  function ready(cb){ var n = 0; function done(){ if (++n === 2) cb(); }
    if (window.AIPROF) done(); else load('assets/data/catalogue.js', done);
    if (window.ProfBit) done(); else load('assets/js/prof-bit.js', done); }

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
    {k:['positioning','differentiation'], t:'Positioning is the place you want to hold in customers’ minds relative to rivals. It only works if it is distinct, valued and delivered consistently by every part of the mix.', s:['SIM-005']},
    {k:['perceptual map','positioning map'], t:'A perceptual (positioning) map plots brands on two attributes customers care about, such as price and personal attention, to show where the gaps and the crowded spots are.', s:['SIM-005']},
    {k:['servicescape','physical evidence'], t:'The servicescape is the physical setting of a service (space, layout, signs, cleanliness). Customers read it as evidence of quality they cannot see.', s:['SIM-005']},
    {k:['elasticity','price elasticity','elastic','inelastic'], t:'Price elasticity measures how much the quantity people buy changes when price changes. Elastic demand (above 1): a price rise loses more sales than it gains in price, so revenue falls. Inelastic (below 1): revenue rises.', s:['SIM-006']},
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
    {k:['zero sum','zero-sum'], t:"In a zero-sum game one side's gain is exactly the other side's loss; the total stays the same. Short-term trading against each other works this way.", s:['SIM-002']},
    {k:['parimutuel'], t:'Parimutuel scoring pools all stakes and pays the winning side from the losing side, in proportion to what each staked.', s:['SIM-002']},
    {k:['position sizing','conviction'], t:'Position sizing is deciding how much to stake, not just which way. A good thesis with an oversized bet can still ruin you.', s:['SIM-002']}
  ];
  var DEFAULT_CHIPS = ['Find a simulation', 'Marketing', 'Finance', 'Is it free?', 'How do I run one in class?'];

  var CSS = '.pbc-launch{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:center;gap:8px;min-height:52px;padding:6px 16px 6px 8px;border-radius:999px;border:2px solid #17202A;background:#fff;color:#17202A;font:600 15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:0 4px 0 #17202A;cursor:pointer}'
  + '.pbc-launch:active{transform:translateY(2px);box-shadow:0 2px 0 #17202A}.pbc-launch:focus-visible,.pbc button:focus-visible,.pbc input:focus-visible{outline:3px solid #E39B2D;outline-offset:2px}'
  + '.pbc{font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans",sans-serif;color:#17202A;background:#F6F3EC;display:flex;flex-direction:column;border:2px solid #17202A;border-radius:20px;overflow:hidden}'
  + '.pbc.float{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:61;width:min(390px,calc(100vw - 32px));height:min(600px,calc(100vh - 32px));box-shadow:0 6px 0 #17202A}'
  + '@media (max-width:520px){.pbc.float{inset:0;width:auto;height:auto;border-radius:0;border:0}}'
  + '.pbc.inline{height:min(620px,80vh)}'
  + '.pbc-h{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#1E5A47;color:#fff}.pbc-h .pbc-face{width:42px;flex:none}.pbc-h b{display:block;font-size:16px}.pbc-h small{color:#CFE3DA;font-size:12px}'
  + '.pbc-h button{margin-left:auto;min-width:44px;min-height:44px;border:0;background:transparent;color:#fff;font-size:24px;cursor:pointer;border-radius:10px}'
  + '.pbc-log{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}'
  + '.pbc-m{max-width:88%;padding:10px 13px;border-radius:16px;white-space:pre-line;overflow-wrap:anywhere}.pbc-m.bot{background:#fff;border:1px solid #E2DCCF;border-top-left-radius:4px}.pbc-m.you{align-self:flex-end;background:#1E5A47;color:#fff;border-top-right-radius:4px}'
  + '.pbc-m a{color:#1E5A47;font-weight:600}.pbc-cards{display:grid;gap:8px;margin-top:8px}.pbc-card{display:block;text-decoration:none;color:inherit;border:1px solid #E2DCCF;border-radius:12px;padding:9px 11px;background:#FBF8F1}.pbc-card:hover{border-color:#1E5A47}'
  + '.pbc-card b{display:block;color:#1E5A47}.pbc-card span{font-size:13px;color:#5A6270}.pbc-card i{font-style:normal;font-size:11px;font-weight:700;background:#E39B2D;color:#17202A;border-radius:999px;padding:1px 7px;margin-left:6px}'
  + '.pbc-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;border-top:1px solid #E2DCCF;background:#FBF8F1}.pbc-chips button{flex:none;min-height:36px;padding:0 12px;border-radius:999px;border:1.5px solid #1E5A47;background:#fff;color:#1E5A47;font:inherit;font-size:13px;cursor:pointer}'
  + '.pbc-f{display:flex;gap:8px;padding:10px 12px;background:#fff;border-top:1px solid #E2DCCF}.pbc-f input{flex:1;min-height:44px;font:inherit;font-size:16px;padding:0 12px;border:1.5px solid #5A6270;border-radius:12px;background:#fff;color:#17202A}'
  + '.pbc-f button{min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#E39B2D;color:#17202A;font:inherit;font-weight:700;cursor:pointer}'
  + '.pbc-dots{display:inline-flex;gap:4px}.pbc-dots span{width:7px;height:7px;border-radius:50%;background:#5A6270;animation:pbcDot 1s infinite}.pbc-dots span:nth-child(2){animation-delay:.15s}.pbc-dots span:nth-child(3){animation-delay:.3s}'
  + '@keyframes pbcDot{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){.pbc *{animation:none!important}}';
  var MARK = '<svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true"><path d="M32 12V5" stroke="#17202A" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="5" r="4" fill="#E39B2D"/><rect x="6" y="12" width="52" height="46" rx="16" fill="#1E5A47"/><rect x="13" y="19" width="38" height="32" rx="10" fill="#17202A"/><circle cx="24" cy="34" r="3.5" fill="#7FD8B4"/><circle cx="40" cy="34" r="3.5" fill="#7FD8B4"/><g stroke="#F2C66D" stroke-width="2.4" fill="none"><circle cx="24" cy="34" r="7"/><circle cx="40" cy="34" r="7"/></g></svg>';

  var KEY = 'aiprof-pb-chat', hist = [];
  try { hist = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) { hist = []; }
  function save(){ try { sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-40))); } catch (e) {} }
  var root, log, face, input, chipsEl, launcher, isFloat;

  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function simById(id){ return window.AIPROF.sims.filter(function(s){ return s.id === id; })[0]; }
  function mood(k){ if (face && window.ProfBit && face.firstChild) window.ProfBit.mood(face, k); }

  function render(m){
    var b = el('div', 'pbc-m ' + m.who);
    if (m.text) b.appendChild(document.createTextNode(m.text));
    if (m.sims && m.sims.length){
      var g = el('div', 'pbc-cards');
      m.sims.forEach(function(id){
        var s = simById(id); if (!s) return;
        var a = el('a', 'pbc-card'); a.href = base + s.href;
        var t = el('b', null, s.title); if (s.status !== 'Pilot') t.appendChild(el('i', null, s.status)); a.appendChild(t);
        a.appendChild(el('span', null, s.area + (s.minutes ? ' · ' + s.minutes : '') + ' · ' + s.level.join('/')));
        g.appendChild(a);
      });
      b.appendChild(g);
    }
    if (m.links && m.links.length){
      var p = el('div'); p.style.marginTop = '8px';
      m.links.forEach(function(l, i){ var a = el('a', null, l[0]); a.href = /^mailto:|^https?:/.test(l[1]) ? l[1] : base + l[1]; if (i) p.appendChild(document.createTextNode(' · ')); p.appendChild(a); });
      b.appendChild(p);
    }
    log.appendChild(b); log.scrollTop = log.scrollHeight;
  }
  function chips(list){
    chipsEl.innerHTML = '';
    (list || DEFAULT_CHIPS).forEach(function(c){ var b = el('button', null, c); b.type = 'button'; b.onclick = function(){ send(c); }; chipsEl.appendChild(b); });
  }
  function bot(m, md){ m.who = 'bot'; hist.push(m); save(); render(m); chips(m.chips); mood(md || 'neutral'); }

  function has(t, re){ return re.test(t); }
  function answer(raw){
    var C = window.AIPROF, t = ' ' + raw.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9₹' ]+/g, ' ') + ' ', n = C.norm(raw), toks = C.tokens(raw);
    var live = C.sims.filter(function(s){ return s.status !== 'Coming soon'; });
    if (!n) return null;
    if (has(t, / (who are you|what are you|are you (an? )?(ai|bot|robot|human|real|chatgpt|gpt)|your name) /))
      return [{text:"I'm Prof Bit, The AI Prof's guide. I'm a simple rule-based helper: I match your words to this site's simulation library, a short glossary of the concepts they teach, and common questions. I'm not a general AI, so I can't hold open conversations yet. Everything runs in your browser and nothing you type is sent anywhere."}, 'welcome'];
    if (toks.length <= 2 && has(t, / (hi|hello|hey|namaste|namaskar|hola|good (morning|afternoon|evening)|yo) /))
      return [{text:'Namaste! Tell me a topic, concept or course, and I’ll find a simulation for it. Or ask me what a concept like SERVQUAL or perishability means.'}, 'welcome'];
    if (has(t, / (thanks|thank you|thx|great|awesome|cool|bye|goodbye) /) && toks.length <= 3)
      return [{text:'Happy to help. Come back any time: I’m in the corner of the main pages.'}, 'happy'];
    if (has(t, / (free|cost|costs|fee|fees|charge|charges|paid|pay|subscription|money to use) /) && !has(t, / (pricing|equity|gap|salary|salaries|wage|wages|bonus) /))
      return [{text:'Everything here is free: every simulation, guide, brief and rubric. No fees, no login, no account. The AI Prof is an initiative to make practice-based business education available to classrooms that can’t pay for commercial simulations.', links:[['About the initiative','about/']]}, 'happy'];
    if (has(t, / (login|log in|sign ?up|signup|register|account|password|privacy|my data|your data|personal data|track|tracking|cookies?) /))
      return [{text:'No login or account, ever. There is no tracking. Simulations save your progress only in your own browser, and this chat runs in your browser too: nothing you type here is sent anywhere.', links:[['Privacy note','about/#privacy']]}, 'neutral'];
    if (has(t, / (phone|mobile|android|offline|internet|network|3g|4g|slow|data pack|laptop|computer) /))
      return [{text:'Every simulation runs in a phone browser and the pages are small, built for slow connections. Once a simulation page has loaded, it keeps running without the internet. No app to install.'}, 'neutral'];
    if (has(t, / (how (do|can|to) .*(run|use|conduct|play)|in (my )?class|classroom|teacher|faculty|facilitat|guide|rubric|brief|debrief|assess|grading|marks) /))
      return [{text:'Pick a simulation and open its page. Each one has a facilitator guide (timing, roles, debrief questions), a student brief to hand out, and a marking rubric, all printable. Students play on their phones or in a lab; you run the debrief. The Teachers page has a 30-minute playbook for your first class.', links:[['Teachers playbook','teachers/'],['Browse simulations','simulations/']]}, 'idea'];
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
    if (subj) return [{text:'No ' + subj.k + ' simulation yet. It is on the list, and requests help us decide what to build next.', links:[['Request one','mailto:hey@aiprof.org.in?subject=' + encodeURIComponent('Simulation request: ' + subj.k)],['See what exists','simulations/']], chips:['Find a simulation','Marketing','Finance']}, 'encourage'];
    return [{text:'I couldn’t match “' + raw.trim() + '” to a simulation or topic yet. Try one or two key words (pricing, quality, investing, positioning), pick a subject, or ask us to build it.', links:[['Request this topic','mailto:hey@aiprof.org.in?subject=' + encodeURIComponent('Simulation request: ' + raw.trim())]], chips:['Find a simulation','Marketing','Finance','Strategy']}, 'encourage'];
  }

  function send(text){
    text = String(text || '').trim().slice(0, 200); if (!text) return;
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
    if (!inline){ var x = el('button', null, '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close chat'); x.onclick = close; h.appendChild(x); }
    log = el('div', 'pbc-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
    chipsEl = el('div', 'pbc-chips');
    var f = el('form', 'pbc-f'); input = el('input'); input.type = 'text'; input.placeholder = 'Ask about a topic, concept or course'; input.setAttribute('aria-label', 'Message Prof Bit'); input.maxLength = 200; input.autocomplete = 'off';
    var go = el('button', null, 'Send'); go.type = 'submit'; f.appendChild(input); f.appendChild(go);
    f.onsubmit = function(e){ e.preventDefault(); send(input.value); };
    root.appendChild(h); root.appendChild(log); root.appendChild(chipsEl); root.appendChild(f); host.appendChild(root);
    if (window.ProfBit) window.ProfBit.mount(face);
    if (hist.length){ hist.forEach(render); chips(); mood('neutral'); }
    else bot({text:'Namaste! I’m Prof Bit. Tell me a topic, concept or course and I’ll find a simulation for it, or ask me what a concept means. Everything here is free, with no login.'}, 'welcome');
    root.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !inline) close(); });
  }
  function open(){ if (!root) build(document.body, false); root.hidden = false; launcher.hidden = true; setTimeout(function(){ input.focus(); log.scrollTop = log.scrollHeight; }, 30); }
  function close(){ root.hidden = true; launcher.hidden = false; launcher.focus(); }

  function init(){
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var host = document.getElementById('pb-chat-inline');
    if (host){ ready(function(){ build(host, true); }); return; }
    launcher = el('button', 'pbc-launch'); launcher.type = 'button'; launcher.innerHTML = MARK; launcher.appendChild(document.createTextNode('Ask Prof Bit'));
    launcher.setAttribute('aria-haspopup', 'dialog');
    launcher.onclick = function(){ launcher.disabled = true; ready(function(){ launcher.disabled = false; open(); }); };
    document.body.appendChild(launcher);
  }
  window.ProfBitChat = {send: function(t){ if (root) send(t); }};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
