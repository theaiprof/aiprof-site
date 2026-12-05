/* SIM-009 First Team: content and rules for the shared engine. Fictional company and people. Content CC BY-NC-SA 4.0, code MIT. */
(function(root){
  var T = root.TEAM;
  var TH = {UG:[140, 85, 125, 70], PG:[150, 95, 130, 75]};
  function sg(x){ return (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x); }
  var IX = {
    'goals-feedback':'<strong>Goals plus feedback.</strong> Specific goals work best when people can see their progress. Weekly one-to-ones turned the targets into a running conversation.',
    'burnout':'<strong>Burnout.</strong> Near-impossible targets, tracked on a public screen every day. Performance rose at first, then fell as people tired and stopped caring.',
    'sabotage':'<strong>Rivals, not teammates.</strong> A bonus for only the top performer, plus a public daily ranking: people stopped helping each other and grabbed the easy tickets.',
    'free-rider':'<strong>Team bonus, unsettled feud.</strong> With the rota dispute left to fester, Meera and Rohan each felt they were carrying the other for the shared bonus.',
    'cohesion':'<strong>One team, one reward.</strong> A team bonus, plus a rota the two of them designed together: the dispute became a shared problem, solved.',
    'what-counts':'<strong>What counts?</strong> A bonus for the “top performer” against vague goals: nobody knew what was measured, so people argued about the numbers instead.',
    'shortcuts':'<strong>Shortcuts.</strong> Impossible targets and a prize for the top individual: some tickets were closed without being solved, and customers came back angrier.',
    'growth':'<strong>Room to grow.</strong> Flexible hours and a learning budget, plus a weekly conversation about what each person is learning, made growth part of the job.',
    'drift':'<strong>Drift.</strong> No clear goals and no guidance: the team did what it had always done, and the new joiners floundered.',
    'coaching':'<strong>The right support for each person.</strong> Close coaching for Kavya, freedom for Meera, and a weekly check-in to keep both on track.',
    'micromanaged':'<strong>Watched all day.</strong> Close supervision plus a daily public leaderboard: experienced people felt mistrusted.',
    'pay-match':'<strong>Pay matched, budget broken.</strong> Raising the veterans’ pay removed the grievance, but cost ₹2.4 lakh a year that wasn’t in the budget, and set a precedent.',
    'fair-process':'<strong>A fair process, twice.</strong> You explained pay openly and settled the rota by agreement. People trust a lead whose decisions are transparent.'
  };
  var LEVER_NAMES = {goals:'Goals', reward:'Rewards', feedback:'Feedback', conflict:'The rota dispute', style:'Leadership style', equity:'The pay discovery'};
  root.SIM = {
    id:'SIM-009', title:'First Team', tag:'Organisational Behaviour and HRM · Motivation, feedback, conflict, leadership', version:'1.0', resultTag:'Your first quarter as team lead',
    intro:'<p>You have just been promoted to lead the six-person customer-support team at <strong>Ghar Basket</strong>, an online grocery in Bengaluru. Last quarter the team was average: tickets resolved on time, customer ratings middling, morale flat.</p><div class="tbl"><table><tr><th>Person</th><th>Who they are</th></tr>'
      + [['Meera', '6 years in, the most experienced. Wants more say in how things are done.'], ['Arjun', '4 years. Competitive; money matters to him.'], ['Rohan', '3 years. In a long-running dispute with Meera over the weekend rota.'], ['Tenzin', '2 years. Quiet; the best in the team on quality.'], ['Kavya', 'Joined 2 months ago. Still learning the systems.'], ['Divya', 'Joined 6 months ago from a rival. A high performer.']].map(function(p){ return '<tr><td><b>' + p[0] + '</b></td><td>' + p[1] + '</td></tr>'; }).join('')
      + '</table></div><p>Your quarter is judged on three things: <strong>team performance</strong> (last quarter = 100), <strong>engagement</strong> (the team pulse survey, out of 100; last quarter 60), and <strong>how many people are likely to leave</strong>.</p>',
    levels:{UG:'Four decisions: goals, rewards, feedback and a conflict. Goal-setting theory, expectancy theory, feedback, conflict-handling styles, teamwork.', PG:'Adds how you lead each person and a pay-equity problem. Situational leadership, equity theory, procedural justice.'},
    minutes:{UG:'20–30 min', PG:'30–40 min'},
    tierLine:{UG:'Tiers (UG): top = performance ≥ 140, engagement ≥ 85 and nobody likely to leave · strong = performance ≥ 125, engagement ≥ 70, at most one likely to leave.', PG:'Tiers (PG): top = performance ≥ 150, engagement ≥ 95, nobody likely to leave and within the pay budget · strong = performance ≥ 130, engagement ≥ 75, at most one likely to leave.'},
    verdicts:['High-Performing Team', 'Strong Team', 'Results at a Cost', 'Happy but Drifting', 'Getting By', 'Fractured Team', 'Team in Trouble'],
    levers:[
      {id:'goals', title:'Setting goals', tag:'Goal-setting', context:'<p>Head office wants faster, better service. How do you set the team’s goals for the quarter?</p>', opts:[
        {k:'C', t:'A stretch target: 100% of tickets in 12 hours', d:'Very hard. Anyone who misses it twice gets a warning.'},
        {k:'A', t:'“Do your best”', d:'Trust the team. No numbers, no pressure.'},
        {k:'B', t:'Specific, challenging targets agreed with the team', d:'90% of tickets resolved within 24 hours and a 4.3 customer rating, agreed in a team meeting.'}]},
      {id:'reward', title:'Rewards', tag:'Motivation and rewards', context:'<p>You have a small budget for rewards this quarter.</p>', opts:[
        {k:'A', t:'A monthly bonus for the top performer', d:'One person, the best numbers, wins each month.'},
        {k:'C', t:'Flexible hours and a learning budget', d:'No cash: choose your shifts within limits, and ₹5,000 each for courses.'},
        {k:'B', t:'A team bonus, and public thanks for good work', d:'Everyone gets the bonus if the team hits its targets; you call out good work in the weekly meeting.'}]},
      {id:'feedback', title:'Feedback', tag:'Performance feedback', context:'<p>How will people know how they’re doing?</p>', opts:[
        {k:'B', t:'Weekly one-to-ones', d:'Fifteen minutes each, every week: progress, problems, help needed.'},
        {k:'C', t:'A daily leaderboard on the office screen', d:'Everyone’s numbers, ranked, updated every morning.'},
        {k:'A', t:'The quarterly review', d:'Feedback once, at the end of the quarter, as the company does.'}]},
      {id:'conflict', title:'The rota dispute', tag:'Conflict handling', context:'<p>Meera and Rohan have argued for months over who works weekends. It is starting to split the team.</p>', opts:[
        {k:'C', t:'Decide the rota yourself', d:'You’re the lead: you draw up the rota and announce it.'},
        {k:'B', t:'Sit down with both and agree a rota together', d:'An hour with both of them, working out a fair rota that each can accept.'},
        {k:'A', t:'Stay out of it', d:'They’re adults. Let them sort it out themselves.'}]},
      {id:'style', title:'How you lead each person', tag:'Situational leadership', levels:['PG'], context:'<p>Kavya is new and still unsure of the systems. Meera has done the job for six years. How do you lead them?</p>', opts:[
        {k:'A', t:'The same close supervision for everyone', d:'Check everyone’s work daily. Fair and consistent.'},
        {k:'C', t:'Hands-off for everyone', d:'Trust everyone to get on with it.'},
        {k:'B', t:'Adapt to each person', d:'Direct and coach Kavya closely; give Meera ownership of the rota and quality checks.'}]},
      {id:'equity', title:'The pay discovery', tag:'Equity and fairness', levels:['PG'], context:'<p>Meera and Arjun have found out that Divya, hired six months ago, is paid 15% more than they are. She was hired at the market rate; their pay has risen slowly. They are upset.</p>', opts:[
        {k:'B', t:'Explain the pay criteria openly, with a path for them', d:'Explain how pay is set, admit the gap, and set out what they need to do, and when, for a review at the next cycle.'},
        {k:'A', t:'Say nothing', d:'Pay is confidential. It will blow over.'},
        {k:'C', t:'Raise their pay to match now', d:'Get approval for an immediate raise: about ₹2.4 lakh a year, outside the budget.'}]}
    ],
    model:function(c, level){
      var r = T.sim(c, level), m = r.m, t = TH[level], v, ids = r.ix.map(function(i){ return i.id; });
      if (m.perf >= t[0] && m.eng >= t[1] && m.quit === 0 && !m.cost) v = [1, 'High-Performing Team', 'Clear goals, a shared reward, honest feedback and a feud resolved: the team pulled together and stayed.'];
      else if (m.perf >= t[2] && m.eng >= t[3] && m.quit <= 1) v = [2, 'Strong Team', 'A good quarter. One decision held the team back: find it in “What if?”.'];
      else if (m.perf >= 115 && (m.eng < 55 || m.quit >= 3)) v = [3, 'Results at a Cost', 'The numbers went up, but you are burning through goodwill and people.'];
      else if (m.eng >= 70 && m.perf < 115) v = [4, 'Happy but Drifting', 'People like working here, but the work isn’t getting much better.'];
      else if (m.eng < 55 && (ids.indexOf('sabotage') >= 0 || ids.indexOf('free-rider') >= 0 || c.conflict === 'A')) v = [6, 'Fractured Team', 'The team is splitting into camps.'];
      else if (m.perf >= 105) v = [5, 'Getting By', 'Slightly better than last quarter. Nothing broke; nothing really changed.'];
      else v = [7, 'Team in Trouble', 'Performance and morale are both falling.'];
      var rows = [['Start (last quarter)', '100', '60']];
      Object.keys(m.parts).forEach(function(k){ var opt = this.levers.filter(function(l){ return l.id === k; })[0].opts.filter(function(o){ return o.k === c[k]; })[0]; rows.push([LEVER_NAMES[k] + ': ' + opt.t, sg(m.parts[k][0]), sg(m.parts[k][1])]); }, this);
      r.ix.filter(function(i){ return i.dp !== undefined; }).forEach(function(i){ rows.push(['Interaction: ' + IX[i.id].replace(/<[^>]+>/g, '').split('.')[0], sg(i.dp), sg(i.de)]); });
      rows.push(Object.assign(['Your quarter', String(m.perf), String(m.eng) + (m.eng === 100 || m.eng === 0 ? ' (capped)' : '')], {tot:true}));
      var risk = m.risk.length ? m.risk.map(function(x){ return [x[0], x[1]]; }) : [['Nobody', 'engagement is high and no one has a reason to go']];
      return {score:m.score, m:m, verdict:{rank:v[0], title:v[1], line:v[2]}, chips:[['Performance', m.perf >= t[0] ? 'Top' : m.perf >= t[2] ? 'Strong' : m.perf >= 115 ? 'Up' : 'Flat']], kpis:[
          ['Team performance', String(m.perf), m.perf >= 100 ? 'pos' : 'neg'], ['Engagement (of 100)', String(m.eng), m.eng < 50 ? 'neg' : 'pos'], ['Likely to leave', m.quit + ' of 6', m.quit >= 2 ? 'neg' : '']].concat(level === 'PG' ? [['Extra pay cost', m.cost ? '₹' + m.cost + ' lakh a year' : 'none', m.cost ? 'neg' : '']] : []),
        tables:[{title:'Where your numbers came from', note:'Each decision moves performance and engagement; interactions add or subtract on top. The directions follow well-established research; the sizes are illustrative.', head:['', 'Performance', 'Engagement'], rows:rows},
          {title:'Who might leave', text:true, head:['Person', 'Why'], rows:risk}],
        interactions:r.ix.map(function(i){ return {id:i.id, bad:i.bad, t:IX[i.id]}; })};
    },
    compare:[{l:'Performance', get:function(r){ return r.m.perf; }, fmt:function(x){ return String(Math.round(x)); }}, {l:'Engagement', get:function(r){ return r.m.eng; }, fmt:function(x){ return String(Math.round(x)); }}, {l:'Likely to leave', get:function(r){ return r.m.quit; }, fmt:function(x){ return (Math.round(x * 10) / 10).toString(); }, better:-1}],
    why:{
      goals:{concept:'goal-setting theory', opts:{
        A:'“Do your best” sounds kind, but research consistently finds that <strong>specific, challenging goals</strong> lead to better performance than vague ones: people know what to aim for.',
        B:'Specific and challenging, and <strong>agreed</strong> with the team: the conditions goal-setting theory identifies, especially commitment and clarity.',
        C:'Goals that are seen as impossible stop motivating. With penalties attached, they bring stress, and the temptation to game the numbers.'}},
      reward:{concept:'motivation and reward design', opts:{
        A:'A <strong>tournament</strong> reward: strong motivation for the few who think they can win, discouragement for the rest, and a reason not to help colleagues.',
        B:'A <strong>team reward</strong> links pay to what the team must achieve together; public recognition costs nothing and is a powerful motivator.',
        C:'<strong>Intrinsic and growth rewards</strong>: autonomy and learning build engagement, but on their own give little direct push towards the team’s targets.'}},
      feedback:{concept:'feedback and performance', opts:{
        A:'Feedback once a quarter arrives too late to change anything that quarter.',
        B:'<strong>Frequent, private, two-way</strong> feedback helps people adjust and lets the lead remove obstacles: the best-supported way to make goals work.',
        C:'Public ranking motivates the top few and shames the rest. It can raise effort briefly, at a cost in trust and cooperation.'}},
      conflict:{concept:'conflict-handling styles (Thomas–Kilmann)', opts:{
        A:'<strong>Avoiding</strong>: conflicts about work arrangements rarely resolve themselves; they spread.',
        B:'<strong>Collaborating</strong>: working out a solution that meets both people’s concerns takes time, but both own the result.',
        C:'<strong>Competing (forcing)</strong>: quick, and sometimes needed, but the person who loses often disengages.'}},
      style:{concept:'situational leadership', opts:{
        A:'One style for everyone ignores readiness: close supervision helps a newcomer and insults an expert.',
        B:'Match the style to the person: <strong>directing and coaching</strong> for low readiness, <strong>delegating</strong> for high readiness.',
        C:'Delegating to everyone works for experts and leaves newcomers without the help they need.'}},
      equity:{concept:'equity theory and procedural justice', opts:{
        A:'People compare their reward-to-effort ratio with others’. A gap left unexplained feels unfair, and fairness is one of the strongest drivers of whether people stay.',
        B:'<strong>Procedural justice</strong>: when the process is transparent and there is a credible path, people accept outcomes they don’t love.',
        C:'Fixing the outcome removes the grievance, but at a cost outside the budget, and without fixing the process the next hire may reopen it.'}}
    },
    teach:{
      objective:'Students make the everyday people decisions of a first-time manager and see how motivation, feedback and conflict choices reinforce or undermine each other. PG students add leading individuals differently and handling a perceived pay injustice.',
      los:['Apply goal-setting theory: specific, challenging, accepted goals.', 'Compare individual, team and intrinsic rewards, and predict their side-effects.', 'Explain why frequent private feedback outperforms annual or public feedback.', 'Choose a conflict-handling style and anticipate its consequences.', 'PG: Apply situational leadership to people of different readiness.', 'PG: Use equity theory and procedural justice to handle a pay grievance.'],
      courses:['Principles of Management / Management Principles and Applications (B.Com, BBA)', 'Organisational Behaviour (BBA, MBA): motivation, teams, conflict, leadership', 'Human Resource Management: performance management, rewards, retention'],
      session:{UG:{total:'50–60 minutes', steps:[['0–10 min', 'Ask: “Think of the best and worst boss you’ve had. What did they do differently?” Hand out the brief.'], ['10–35 min', 'Play solo or in pairs (20–30 min).'], ['35–55 min', 'Debrief questions 1–6. Ask students to read out their “Who might leave” table.'], ['55–60 min', 'Reflection.']]},
        PG:{total:'70 minutes', steps:[['0–10 min', 'Same opening; add: “Should pay be secret?”'], ['10–45 min', 'Play.'], ['45–65 min', 'Debrief questions 1–9; role-play the conversation with Meera about pay.'], ['65–70 min', 'Reflection.']]}},
      levers:{
        goals:{purpose:'Tests the most robust finding in work motivation: specific, challenging, accepted goals beat vague ones.', learning:['Specific and challenging goals raise performance; vague goals do not.', 'Goals must be accepted; seen as impossible, they stop motivating and invite gaming.', 'Goals need feedback to work (see the interaction).'], ask:['Why does “do your best” underperform?', 'Where is the line between challenging and impossible?']},
        reward:{purpose:'Contrasts three reward designs and their side-effects on cooperation.', learning:['What you reward is what you get, including the side-effects.', 'Tournament rewards undermine helping; team rewards support it but need fair contribution.', 'Recognition is cheap and powerful.'], ask:['Who in the team would a top-performer bonus motivate? Who would it discourage?', 'What does a team bonus need in order to work?']},
        feedback:{purpose:'Shows feedback frequency and visibility as separate design choices.', learning:['Frequent, private, two-way feedback supports learning and goal attainment.', 'Public ranking motivates a few and costs trust for many.'], ask:['Why is annual feedback too late?', 'When could a public leaderboard work?']},
        conflict:{purpose:'A concrete conflict to apply the Thomas–Kilmann styles to.', learning:['Avoiding lets task conflict turn personal.', 'Collaborating takes time but builds ownership.', 'Forcing is fast but leaves a loser.'], ask:['Which style did you use, and when is each appropriate?', 'How did your conflict choice interact with your reward choice?']},
        style:{purpose:'Introduces matching leadership style to the person.', learning:['No single style is best; readiness matters.', 'Experts experience close supervision as mistrust.'], ask:['How ready is Kavya? Meera? What does each need from you?']},
        equity:{purpose:'A perceived pay injustice: one of the most common reasons good people leave.', learning:['Perceived fairness depends on comparison with others.', 'A transparent process can preserve trust even when the outcome can’t change at once.', 'Fixing outcomes without fixing the process is expensive and temporary.'], ask:['What would you actually say to Meera? Write the first three sentences.', 'Should pay be transparent within a team?']}
      },
      interactions:[
        {id:'goals-feedback', name:'Goals plus feedback', when:'Specific goals and weekly one-to-ones', lesson:'Goals work through feedback on progress.'},
        {id:'cohesion', name:'One team, one reward', when:'Team bonus and a collaboratively agreed rota', lesson:'Team rewards work when the team is not divided.'},
        {id:'growth', name:'Room to grow', when:'Flexible hours and learning budget with weekly one-to-ones', lesson:'Intrinsic rewards need conversation to matter.'},
        {id:'burnout', name:'Burnout', when:'Stretch target and daily public leaderboard', lesson:'Pressure without support burns people out.'},
        {id:'sabotage', name:'Rivals, not teammates', when:'Top-performer bonus and public leaderboard', lesson:'Competition inside a team undermines cooperation.'},
        {id:'shortcuts', name:'Shortcuts', when:'Stretch target and top-performer bonus', lesson:'Impossible goals with individual prizes invite gaming the metric.'},
        {id:'what-counts', name:'What counts?', when:'Vague goals and top-performer bonus', lesson:'A reward needs a clear measure.'},
        {id:'free-rider', name:'Team bonus, unsettled feud', when:'Team bonus while avoiding the dispute', lesson:'Team rewards amplify unresolved conflict.'},
        {id:'coaching', name:'The right support for each person', when:'PG: adapted leadership with weekly one-to-ones', lesson:'Situational leadership needs regular contact.'},
        {id:'micromanaged', name:'Watched all day', when:'PG: close supervision with a public leaderboard', lesson:'Control signals mistrust to experienced staff.'},
        {id:'drift', name:'Drift', when:'PG: hands-off with vague goals', lesson:'Delegation without direction.'},
        {id:'fair-process', name:'A fair process, twice', when:'PG: transparent pay explanation and a collaborative rota', lesson:'Consistency of fair process builds trust.'},
        {id:'pay-match', name:'Pay matched, budget broken', when:'PG: immediate pay raise', lesson:'Outcome fixes cost money and don’t fix the process.'}
      ],
      bestWhy:{UG:'Specific, agreed targets plus weekly one-to-ones (the goals–feedback interaction), a team bonus with public thanks, and a rota agreed with both people (the team reward and the resolved conflict reinforce each other). Flexible hours and a learning budget match it on engagement but give less push on performance.', PG:'The same core, plus adapting your leadership to each person (which pairs with the weekly one-to-ones) and explaining pay openly with a path for the veterans. Matching pay now gives the same performance and engagement but breaks the budget, so it can’t reach the top verdict; saying nothing costs two experienced people.'},
      debrief:['Who reached the top verdict? Was it the same set of choices each time? Why?', 'Which single decision moved performance most in your result? Engagement?', 'Find a decision that helped performance but hurt engagement. Was it worth it?', 'Read your “Who might leave” table. What would you do differently for that person?', 'How did your reward choice interact with your conflict choice?', 'Which conflict style did you use? When would forcing be right?', 'PG: How should you lead Kavya differently from Meera? Why?', 'PG: Role-play the pay conversation with Meera.', 'PG: Should pay be transparent within a team? Argue both sides.'],
      mistakes:['Believing that money alone motivates.', 'Treating “do your best” as supportive and specific goals as pressure.', 'Assuming one leadership style is fair because it’s the same for everyone.', 'Avoiding conflict to “keep the peace”.', 'PG: equating fairness with equal outcomes rather than a fair process.'],
      reality:'Exit surveys in Indian service businesses repeatedly cite the immediate manager, unclear expectations and perceived unfair pay as reasons people leave. Ask students to interview someone who has managed a team for a year or more: what was the hardest people decision they made, and what would they do differently?',
      model:'<p>Performance starts at 100 and engagement at 60. Each option adds or subtracts a fixed amount (shown in the “Where your numbers came from” table on the result screen); interactions add or subtract on top. Engagement is capped at 0–100. People likely to leave: Divya is always at risk (a high performer) unless engagement reaches 75; Meera and Arjun if pay is left unexplained; Meera if supervised closely or if the dispute is avoided; Rohan if the rota is imposed; Kavya if stress builds (stretch target or daily leaderboard, two together); Tenzin if engagement falls below 50; Arjun if below 40. The directions of every effect follow well-established findings; the sizes are illustrative, chosen for teaching, not estimated from data.</p>',
      reading:['Locke, E. A., &amp; Latham, G. P. (2002). Building a practically useful theory of goal setting and task motivation. <em>American Psychologist, 57</em>(9), 705–717.', 'Robbins, S. P., Judge, T. A., &amp; Vohra, N. <em>Organizational Behavior</em>. Pearson: chapters on motivation, conflict and leadership.', 'Colquitt, J. A., et al. (2001). Justice at the millennium. <em>Journal of Applied Psychology, 86</em>(3), 425–445.']
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
