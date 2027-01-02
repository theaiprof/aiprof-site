/* Home and Students pages. Each block runs only where its element exists. Nothing typed or chosen is stored or sent. MIT licence. */
(function(){
  var $ = function(s, el){ return (el || document).querySelector(s); };
  var $$ = function(s, el){ return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function esc(t){ return String(t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  /* Class or team code: the same rule as /join/. */
  $$('form[data-join]').forEach(function(f){
    f.addEventListener('submit', function(ev){
      ev.preventDefault();
      var up = f.getAttribute('data-join'), v = f.querySelector('input').value, c = v.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (c.length === 6) { location.href = up + 'classroom/#code=' + c; return; }
      var o = window.ClassLock && ClassLock.read(v);
      if (!o) { f.querySelector('.join-msg').textContent = 'That code is not right. Check the screen and try again.'; return; }
      location.href = up + 'simulations/' + ClassLock.GAMES[o.game].path + '#class=' + o.code;
    });
  });

  /* Today's decision: three invented businesses, one a day, and any of them on request. */
  var DAYS = [
    {key:'Hotel', base:282, zero:240, from:62, zeroLabel:'Break-even', note:'An invented hotel. A room costs ₹900 to serve, and the hotel costs ₹60,000 a day to run.',
     ask:'Your 40-room hotel fills 16 rooms at ₹4,000 a night and loses ₹10,400 a day in the monsoon. What do you do?',
     now:[['16 rooms × ₹3,100 (₹4,000 less ₹900)','₹49,600'],['Running cost for the day','−₹60,000'],['Result for the day','−₹10,400']],
     idea:'Perishable capacity and rate fences', idea_p:'An unsold room night is gone for good. A hotel can sell it cheaper to a separate kind of buyer without cutting the price for everyone.',
     sim:['simulations/sim-003-empty-rooms/','Run the whole hotel year'],
     moves:[
       {b:'Cut the price to ₹3,000', y:304, r:'You now lose ₹13,800 a day.', w:'Six more rooms filled, but every room earned ₹1,000 less. The lower price for everyone cost you more than the new guests brought in.', sum:[['22 rooms × ₹2,100 (₹3,000 less ₹900)','₹46,200'],['Running cost for the day','−₹60,000'],['Result for the day','−₹13,800']]},
       {b:'Hold at ₹4,000', y:282, r:'You still lose ₹10,400 a day.', w:'You protected your price, and 24 rooms stayed empty. An empty room tonight cannot be sold tomorrow.', sum:[['16 rooms × ₹3,100','₹49,600'],['Running cost for the day','−₹60,000'],['Result for the day','−₹10,400']]},
       {b:'Sell 12 rooms to a company', y:215, r:'You now make ₹6,200 a day.', w:'The company pays ₹2,800 a room. You lose two regular guests and fill twelve rooms. Different buyers paying different prices is called a rate fence.', sum:[['14 regular rooms × ₹3,100','₹43,400'],['12 company rooms × ₹1,900 (₹2,800 less ₹900)','₹22,800'],['Running cost for the day','−₹60,000'],['Result for the day','₹6,200']]}
     ]},
    {key:'Chai stall', base:150, zero:300, from:60, zeroLabel:'Break-even', note:'An invented stall. A cup costs ₹6 to make, and rent and a helper cost ₹1,200 a day.',
     ask:'Your chai stall sells 200 cups a day at ₹15 and earns ₹600 a day. Would you change the price?',
     now:[['200 cups × ₹9 (₹15 less ₹6)','₹1,800'],['Rent and helper','−₹1,200'],['Result for the day','₹600']],
     idea:'Contribution and price elasticity', idea_p:'What matters is what each sale leaves after its own cost, times how many you sell. Sales and profit can move in opposite directions.',
     sim:['simulations/sim-006-chai-cart/','Run the cart for a semester'],
     moves:[
       {b:'Raise it to ₹18', y:120, r:'You now earn ₹720 a day.', w:'You sell 40 fewer cups and still gain, because each cup now leaves ₹12 instead of ₹9.', sum:[['160 cups × ₹12 (₹18 less ₹6)','₹1,920'],['Rent and helper','−₹1,200'],['Result for the day','₹720']]},
       {b:'Stay at ₹15', y:150, r:'You still earn ₹600 a day.', w:'Nothing changed: 200 cups, and ₹9 left over from each one.', sum:[['200 cups × ₹9','₹1,800'],['Rent and helper','−₹1,200'],['Result for the day','₹600']]},
       {b:'Cut it to ₹12', y:210, r:'Sales jump, and profit falls to ₹360.', w:'You sell 60 more cups, but each one leaves only ₹6 instead of ₹9.', sum:[['260 cups × ₹6 (₹12 less ₹6)','₹1,560'],['Rent and helper','−₹1,200'],['Result for the day','₹360']]}
     ]},
    {key:'Bakery', base:158, zero:320, from:80, zeroLabel:'Break-even', note:'An invented bakery. A loaf costs ₹25 to bake, sells for ₹60 and is thrown away if unsold.',
     ask:'Your bakery bakes 120 loaves a day. Buyers want 40, 80 or 120, each equally often. How many do you bake?',
     now:[['80 loaves sold on average × ₹60','₹4,800'],['120 loaves baked × ₹25','−₹3,000'],['Result on an average day','₹1,800']],
     idea:'The newsvendor problem', idea_p:'Make one more only while the chance of selling it is worth more than the cost of wasting it.',
     sim:['simulations/?subject=Operations','Try the operations simulations'],
     moves:[
       {b:'Bake 40', y:194, r:'Average profit falls to ₹1,400.', w:'You never waste a loaf, and you turn buyers away on two days in three.', sum:[['40 loaves sold × ₹60','₹2,400'],['40 loaves baked × ₹25','−₹1,000'],['Result on an average day','₹1,400']]},
       {b:'Bake 80', y:140, r:'Average profit rises to ₹2,000.', w:'You waste a little on slow days and miss some sales on busy ones. On average, that is the best of the three.', sum:[['About 67 loaves sold × ₹60','₹4,000'],['80 loaves baked × ₹25','−₹2,000'],['Result on an average day','₹2,000']]},
       {b:'Keep baking 120', y:158, r:'Average profit stays at ₹1,800.', w:'You never miss a sale, and you throw bread away on two days in three.', sum:[['80 loaves sold on average × ₹60','₹4,800'],['120 loaves baked × ₹25','−₹3,000'],['Result on an average day','₹1,800']]}
     ]}
  ];
  var hotel = $('#hotel');
  if (hotel) {
    var svg = $('.line-box svg', hotel), line = $('.chosen', hotel), btns = $$('.moves button', hotel);
    var today = Math.floor((Date.now() + 19800000) / 86400000) % DAYS.length, cur = today, D;
    var days = $('#days', hotel);
    days.innerHTML = DAYS.map(function(d, i){ return '<button type="button" data-day="' + i + '" aria-pressed="false">' + d.key + '</button>'; }).join('');
    days.hidden = false;
    var curve = function(from, to, y){ return 'M' + from + ' ' + y[0] + 'C' + (from + 180) + ' ' + (y[0] + (y[1] - y[0]) * .15) + ' ' + (to - 380) + ' ' + y[1] + ' ' + to + ' ' + y[1]; };
    var past = function(d){ var mid = (d.from + d.base) / 2; return 'M0 ' + d.from + 'C130 ' + (d.from + 8) + ' 190 ' + (mid - 22) + ' 320 ' + mid + 'S560 ' + (d.base - 6) + ' 700 ' + d.base; };
    var rows = function(list){
      $('#l-money tbody').innerHTML = list.map(function(r, i){
        var last = i === list.length - 1;
        return '<tr>' + (last ? '<th scope="row">' + esc(r[0]) + '</th>' : '<td>' + esc(r[0]) + '</td>') + '<td>' + esc(r[1]) + '</td></tr>';
      }).join('');
    };
    var replay = function(el){ el.classList.remove('draw'); void el.getBoundingClientRect(); el.classList.add('draw'); };
    var show = function(i){
      cur = i; D = DAYS[i];
      $('#day-label', hotel).textContent = i === today ? 'Today’s decision' : 'Another decision';
      $$('button', days).forEach(function(b){ b.setAttribute('aria-pressed', +b.getAttribute('data-day') === i); });
      $('#ask', hotel).textContent = D.ask;
      btns.forEach(function(b, k){ b.textContent = D.moves[k].b; b.setAttribute('aria-pressed', 'false'); });
      $('.zero', svg).setAttribute('d', 'M0 ' + D.zero + 'h1440');
      $('.past', svg).setAttribute('d', past(D)); $('.past-glow', svg).setAttribute('d', past(D));
      D.moves.forEach(function(m, k){ var o = $('.o' + k, svg); o.setAttribute('d', curve(700, 1440, [D.base, m.y])); o.classList.remove('dim', 'hint'); });
      line.setAttribute('d', ''); replay($('.past', svg));
      var top = (D.base / 360 * 100) + '%';
      $('.dot', hotel).style.top = top; $('.lab-now', hotel).style.top = 'calc(' + top + ' + 16px)';
      $('.lab-zero', hotel).style.top = 'calc(' + (D.zero / 360 * 100) + '% + 6px)';
      $('#hotel-result', hotel).textContent = 'Three choices. Three different futures.';
      $('#hotel-why', hotel).textContent = 'Make your call and watch the line. Then go under it, layer by layer.';
      $('#hotel-note', hotel).textContent = D.note;
      $('#hotel-next', hotel).hidden = true;
      $('#l-move').textContent = 'You have not moved yet.';
      $('#l-move-p').textContent = 'Pick a move above. Until then, the layers below show where the business stands today.';
      rows(D.now);
      $('#l-idea').textContent = D.idea; $('#l-idea-p').textContent = D.idea_p;
      $('#l-sim').href = D.sim[0]; $('#l-sim').textContent = D.sim[1];
    };
    days.addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) show(+b.getAttribute('data-day')); });
    btns.forEach(function(b, k){
      var peek = function(on){ var o = $('.o' + k, svg); o.classList.toggle('hint', on); };
      b.addEventListener('pointerenter', function(){ peek(true); }); b.addEventListener('pointerleave', function(){ peek(false); });
      b.addEventListener('focus', function(){ peek(true); }); b.addEventListener('blur', function(){ peek(false); });
      b.addEventListener('click', function(){
        var m = D.moves[k];
        btns.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        D.moves.forEach(function(_, j){ var o = $('.o' + j, svg); o.classList.remove('hint'); o.classList.toggle('dim', j !== k); });
        line.setAttribute('d', curve(700, 1440, [D.base, m.y])); replay(line);
        $('#hotel-result', hotel).textContent = m.r;
        $('#hotel-why', hotel).textContent = m.w;
        $('#hotel-next', hotel).hidden = false;
        $('#l-move').textContent = m.b + '.';
        $('#l-move-p').textContent = m.r + ' ' + m.w;
        rows(m.sum);
      });
    });
    show(today);
  }

  /* A running line of what is new, from the catalogue and the news index. It can be paused. */
  var tape = $('.tape');
  if (tape) {
    var items = [];
    var sims = window.AIPROF ? window.AIPROF.sims.filter(function(s){ return s.play && s.status !== 'Coming soon'; }) : [];
    sims.slice().sort(function(a, b){ return b.id.localeCompare(a.id); }).slice(0, 4).forEach(function(s){ items.push(['New simulation', s.title, s.href]); });
    var cards = window.PULSE && window.PULSE.cards ? window.PULSE.cards.slice().sort(function(a, b){ return b.date.localeCompare(a.date); }).slice(0, 4) : [];
    cards.forEach(function(c){ items.push(['Real world', c.title, 'reality/' + c.slug + '/']); });
    if (items.length) {
      var li = function(x, copy){ return '<li' + (copy ? ' class="copy" aria-hidden="true"' : '') + '><a href="' + esc(x[2]) + '"' + (copy ? ' tabindex="-1"' : '') + '><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</a></li>'; };
      $('.tape-run', tape).innerHTML = items.map(function(x){ return li(x); }).join('') + items.map(function(x){ return li(x, true); }).join('');
      tape.hidden = false;
      var pb = $('.tape-btn', tape);
      pb.addEventListener('click', function(){
        var on = tape.classList.toggle('paused'); pb.setAttribute('aria-pressed', on); pb.textContent = on ? 'Play' : 'Pause';
      });
    }
  }

  /* Tabs. A visitor can link straight to their own view, e.g. #teachers or #partners. */
  $$('[data-tabs]').forEach(function(set){
    var tabs = $$('[role=tab]', set), panels = $$('[role=tabpanel]', set);
    var pick = function(k){
      tabs.forEach(function(b){ var on = b.getAttribute('data-tab') === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      panels.forEach(function(p){ p.hidden = p.getAttribute('data-tab') !== k; });
    };
    tabs.forEach(function(b, i){
      b.addEventListener('click', function(){ pick(b.getAttribute('data-tab')); });
      b.addEventListener('keydown', function(e){
        var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        var n = tabs[(i + step + tabs.length) % tabs.length]; pick(n.getAttribute('data-tab')); n.focus();
      });
    });
    var fromHash = function(){ var h = location.hash.slice(1); if (tabs.some(function(b){ return b.getAttribute('data-tab') === h; })) pick(h); };
    pick(tabs[0].getAttribute('data-tab')); fromHash(); window.addEventListener('hashchange', fromHash);
  });

  /* Suggestions under the search box, from the same catalogue as the library. */
  var find = $('#find-q');
  if (find && window.AIPROF) {
    var list = $('#find-list');
    find.addEventListener('input', function(){
      var term = find.value.trim();
      var hits = term.length < 3 ? [] : window.AIPROF.search(term, {}).filter(function(s){ return s.play && s.status !== 'Coming soon'; }).slice(0, 4);
      list.innerHTML = hits.map(function(s){ return '<li><a href="' + esc(s.href) + '"><b>' + esc(s.title) + '</b> ' + esc(s.subjects[0]) + '</a></li>'; }).join('')
        || (term.length < 3 ? '' : '<li class="none">No match yet. Try another word, or ask us below.</li>');
    });
  }

  /* Real screens: pick one, or let them turn unless the device asks for less motion. */
  var slider = $('#slider');
  if (slider) {
    var shots = $$('.slides img', slider), dots = $$('.dots button', slider), at = 0, timer = null;
    var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var go = function(i){
      at = (i + shots.length) % shots.length;
      shots.forEach(function(im, k){ im.hidden = k !== at; });
      dots.forEach(function(d, k){ d.setAttribute('aria-pressed', k === at ? 'true' : 'false'); });
    };
    var stop = function(){ if (timer) { window.clearInterval(timer); timer = null; } };
    dots.forEach(function(d, k){ d.addEventListener('click', function(){ stop(); still = true; go(k); }); });
    var run = function(){ stop(); if (!still) timer = window.setInterval(function(){ go(at + 1); }, 6000); };
    slider.addEventListener('mouseenter', stop); slider.addEventListener('mouseleave', run);
    slider.addEventListener('focusin', stop);
    run();
  }

  /* Topic request: writes the mail in the visitor's own app. Nothing is sent from here. */
  var send = $('#ask-send');
  if (send) send.addEventListener('click', function(){
    var note = $('#ask-note').value.trim();
    window.location.href = 'mailto:hey@aiprof.org.in?subject=' + encodeURIComponent('Simulation request')
      + '&body=' + encodeURIComponent((note || '(describe the topic or paste a syllabus line here)') + '\n\nSent from aiprof.org.in');
  });

  var C = window.AIPROF;
  var live = C ? C.sims.filter(function(s){ return s.play && s.status !== 'Coming soon'; }) : [];
  $$('[data-sim-count]').forEach(function(el){ if (live.length) el.textContent = live.length; });
  $$('[data-stage-count]').forEach(function(el){
    var n = live.filter(function(s){ return s.stage === el.getAttribute('data-stage-count'); }).length;
    if (n) el.textContent = n + (n === 1 ? ' simulation' : ' simulations');
  });

  /* Subjects, each drawn as the chart that subject is known by (depth.js). */
  var SHAPE = window.APSHAPE || {};
  var shapes = $('#shapes');
  if (shapes && C) {
    shapes.innerHTML = C.subjects.map(function(s){
      var n = live.filter(function(m){ return m.subjects.indexOf(s.k) >= 0; }).length;
      if (!n) return '';
      return '<a href="simulations/?subject=' + encodeURIComponent(s.k) + '"><svg viewBox="0 0 188 122" preserveAspectRatio="xMinYMid meet" aria-hidden="true">' + (SHAPE[s.k] || '') + '</svg><b>' + esc(s.k) + '</b><span>' + n + (n === 1 ? ' simulation' : ' simulations') + '</span></a>';
    }).join('');
  }

  /* Newest simulations, read from the catalogue. */
  var fresh = $('#fresh');
  if (fresh && live.length) {
    var newest = live.slice().sort(function(a, b){ return b.id.localeCompare(a.id); }).slice(0, 3);
    fresh.innerHTML = newest.map(function(s){
      return '<a class="card" href="' + esc(s.href) + '">' + (s.thumb ? '<div class="thumb"><img src="' + esc(s.thumb) + '" alt="' + esc(s.thumbAlt || '') + '" width="900" height="333" loading="lazy"></div>' : (window.APCOVER ? APCOVER(s.subjects[0]) : ''))
        + '<div class="card-tags"><span class="stage stage-' + s.stage.toLowerCase() + '">' + esc(s.stage) + '</span><span class="meta">' + esc(s.subjects[0]) + ' · ' + esc(s.minutes || '') + '</span></div><h3>' + esc(s.title) + '</h3><p>' + esc(s.summary) + '</p></a>';
    }).join('');
  }

  /* Latest Reality cards, read from the news index. */
  var heads = $('#headlines'), P = window.PULSE;
  if (heads && P && P.cards) {
    var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    heads.innerHTML = P.cards.slice().sort(function(a, b){ return b.date.localeCompare(a.date); }).slice(0, 3).map(function(c){
      var d = c.date.split('-');
      return '<li><small>' + (+d[2]) + ' ' + MONTHS[+d[1] - 1] + ' ' + d[0] + ' · ' + esc(c.typeLabel) + '</small><a href="reality/' + esc(c.slug) + '/">' + esc(c.title) + '</a></li>';
    }).join('');
  }

  /* Counts on the join band, read from the same data. */
  var N = {sims: live.length, subjects: C ? C.subjects.filter(function(s){ return live.some(function(m){ return m.subjects.indexOf(s.k) >= 0; }); }).length : 0, stories: window.PULSE && PULSE.cards ? PULSE.cards.length : 0};
  $$('[data-count]').forEach(function(el){ var n = N[el.getAttribute('data-count')]; if (n) el.textContent = n; });
  if (window.APREVEAL) APREVEAL($$('.shapes > a, .cards > *, .headlines li'));

  /* Students: choosing a level lists its simulations right there. */
  var ladder = $$('.ladder a'), out = $('#level-out');
  if (out && live.length) {
    ladder.forEach(function(a){
      var k = (a.getAttribute('href').split('stage=')[1] || '');
      a.setAttribute('aria-expanded', 'false'); a.setAttribute('aria-controls', 'level-out');
      a.addEventListener('click', function(e){
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        ladder.forEach(function(x){ x.setAttribute('aria-expanded', x === a ? 'true' : 'false'); });
        var list = live.filter(function(s){ return s.stage === k; });
        $('#level-h').textContent = k + ': ' + list.length + ' simulations';
        $('#level-list').innerHTML = list.map(function(s){
          return '<a class="card" href="../' + esc(s.href) + '">' + (window.APCOVER ? APCOVER(s.subjects[0]) : '') + '<span class="meta">' + esc(s.subjects[0]) + (s.minutes ? ' · ' + esc(s.minutes) : '') + '</span><h3>' + esc(s.title) + '</h3><p>' + esc(s.summary) + '</p></a>';
        }).join('');
        $('#level-all').href = a.getAttribute('href'); out.hidden = false; $('#level-h').focus();
      });
    });
  }

  /* Teachers: drag through the suggested hour. */
  var walk = $('#walk');
  if (walk) {
    var steps = $$('.hour li'), r = $('#walk-r'), sec = walk.parentNode;
    var SAY = ['Share the brief and a class code. Students read it; you take questions on the rules only.',
      'Students decide on their phones or in a lab. Watch where they hesitate, and hold the theory back.',
      'Debrief with the teaching note. Ask why they chose it, then grade the reflection with the rubric.'];
    var step = function(){
      var m = +r.value, i = m < 10 ? 0 : m < 40 ? 1 : 2;
      $('#walk-min').textContent = 'Minute ' + m; $('#walk-say').textContent = SAY[i];
      steps.forEach(function(li, k){ li.classList.toggle('on', k === i); });
    };
    walk.hidden = false; step();
    r.addEventListener('input', function(){ sec.classList.add('walking'); step(); });
  }

  /* Students: the manager's desk. All firms and numbers are invented. */
  function inr(n){ return (n < 0 ? '−₹' : '₹') + Math.abs(Math.round(n)).toLocaleString('en-IN'); }
  var credit = $('#credit');
  if (credit) {
    var range = $('input', credit);
    var draw = function(){
      var cr = +range.value, sales = 100000 + 700 * cr, lent = sales * cr / 100;
      var profit = .2 * sales - 8000 - .05 * lent, cash = 15000 + sales - lent - .8 * sales - 8000;
      var px = function(n){ return Math.min(170, Math.max(4, Math.abs(n) / 20000 * 150)) + 'px'; };
      $('output', credit).textContent = cr + '%';
      $('.profit strong', credit).textContent = inr(profit); $('.profit i', credit).style.height = px(profit);
      $('.cash strong', credit).textContent = inr(cash); $('.cash i', credit).style.height = px(cash);
      $('.cash', credit).classList.toggle('neg', cash < 0);
      $('.say', credit).textContent = cash < 0 ? 'The books show a profit, and you still cannot pay your supplier. Profit is not cash.' : 'You can pay everyone this month. Now give more credit.';
    };
    range.addEventListener('input', draw); draw();
  }
  var rival = $('#rival');
  if (rival) {
    var REPLY = {
      match: 'You keep your customers and give up margin. If the rival has lower costs, this is the fight they want.',
      hold: 'Loyal buyers may stay. This works only if they can see why you are worth more.',
      shift: 'You step out of the price war. Porter calls this focus, and it needs a buyer the rival ignores.'
    };
    $$('.picks button', rival).forEach(function(b){
      b.addEventListener('click', function(){
        $$('.picks button', rival).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        $('.say', rival).textContent = REPLY[b.getAttribute('data-reply')];
      });
    });
  }
  var invest = $('#invest');
  if (invest) {
    var btns = $$('.proj button', invest);
    btns.forEach(function(b){
      b.addEventListener('click', function(){
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        var on = btns.filter(function(x){ return x.getAttribute('aria-pressed') === 'true'; });
        var used = on.reduce(function(a, x){ return a + +x.getAttribute('data-cost'); }, 0);
        var npv = on.reduce(function(a, x){ return a + +x.getAttribute('data-npv'); }, 0);
        var bar = $('.budget', invest);
        bar.classList.toggle('over', used > 50); bar.firstElementChild.style.width = Math.min(100, used * 2) + '%';
        $('.say', invest).textContent = !used ? 'Choose projects until the money runs out.'
          : used > 50 ? '₹' + used + ' lakh is over your budget. Drop something.'
          : '₹' + used + ' lakh spent. Value added today (NPV): ' + (npv < 0 ? '−' : '') + '₹' + Math.abs(npv) + ' lakh.' + (npv === 17 ? ' No other mix adds more.' : ' Another mix adds more.');
      });
    });
  }
})();
