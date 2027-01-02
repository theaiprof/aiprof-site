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

  /* The hotel decision (invented: 40 rooms, 900 rupees to serve a room, 60,000 rupees a day to run). */
  var hotel = $('#hotel');
  if (hotel) {
    var MOVES = {
      cut: {d:'M700 282C880 290 1100 296 1440 296', r:'You now lose ₹13,800 a day.', w:'Six more rooms filled, but every room earned ₹1,000 less. The lower price for everyone cost you more than the new guests brought in.'},
      hold: {d:'M700 282C880 282 1100 282 1440 282', r:'You still lose ₹10,400 a day.', w:'You protected your price, and 24 rooms stayed empty. An empty room tonight cannot be sold tomorrow.'},
      corp: {d:'M700 282C880 268 1060 215 1440 215', r:'You now make ₹6,200 a day.', w:'The company pays ₹2,800 a room. You lose two regular guests and fill twelve rooms. Different buyers paying different prices is called a rate fence.'}
    };
    var line = $('.chosen', hotel), open = $('.open', hotel);
    $$('.moves button', hotel).forEach(function(b){
      b.addEventListener('click', function(){
        var m = MOVES[b.getAttribute('data-move')];
        $$('.moves button', hotel).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        open.setAttribute('visibility', 'hidden');
        line.classList.remove('draw'); void line.getBoundingClientRect();
        line.setAttribute('d', m.d); line.classList.add('draw');
        $('#hotel-result', hotel).textContent = m.r;
        $('#hotel-why', hotel).textContent = m.w;
        $('#hotel-next', hotel).hidden = false;
      });
    });
  }

  /* Students | Teachers. #students and #teachers open the matching side. */
  var tabs = $$('.who-tabs button');
  if (tabs.length) {
    var pick = function(k){
      tabs.forEach(function(b){ var on = b.getAttribute('data-who') === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      $$('.who-panel').forEach(function(p){ p.hidden = p.getAttribute('data-who') !== k; });
    };
    tabs.forEach(function(b, i){
      b.addEventListener('click', function(){ pick(b.getAttribute('data-who')); });
      b.addEventListener('keydown', function(e){
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var n = tabs[(i + 1) % tabs.length]; pick(n.getAttribute('data-who')); n.focus();
      });
    });
    var fromHash = function(){ var h = location.hash.slice(1); if (h === 'students' || h === 'teachers') pick(h); };
    pick('students'); fromHash(); window.addEventListener('hashchange', fromHash);
  }

  var C = window.AIPROF;
  var live = C ? C.sims.filter(function(s){ return s.play && s.status !== 'Coming soon'; }) : [];
  $$('[data-sim-count]').forEach(function(el){ if (live.length) el.textContent = live.length; });
  $$('[data-stage-count]').forEach(function(el){
    var n = live.filter(function(s){ return s.stage === el.getAttribute('data-stage-count'); }).length;
    if (n) el.textContent = n + (n === 1 ? ' simulation' : ' simulations');
  });

  /* Subjects, each drawn as the chart that subject is known by. */
  var K = 'fill="currentColor"', O = 'fill="#FF4F1F"';
  function dots(x, ys, f){ return ys.map(function(y){ return '<circle cx="' + x + '" cy="' + y + '" r="8" ' + f + '/>'; }).join(''); }
  var ys = [20, 48, 76, 104];
  var SHAPE = {
    'Marketing': dots(12, ys, K) + dots(40, ys, K) + dots(86, ys, O) + dots(114, ys, O) + dots(160, ys, K),
    'Strategy': '<path d="M8 62h150M83 8v108" stroke="currentColor" stroke-width="5"/><circle cx="42" cy="90" r="14" ' + K + '/><circle cx="122" cy="34" r="20" ' + O + '/>',
    'Finance': '<path d="M8 76h168" stroke="currentColor" stroke-width="4"/><path d="M14 42h28v34H14zM98 54h28v22H98zM140 78h28v30h-28z" ' + K + '/><path d="M56 12h28v64H56z" ' + O + '/>',
    'Operations': '<path d="M8 40h170" stroke="currentColor" stroke-width="5" stroke-dasharray="12 8"/><path d="M10 112C52 112 62 16 96 16s46 96 82 96" fill="none" stroke="#FF4F1F" stroke-width="8" stroke-linecap="round"/>',
    'HR and OB': '<path d="M92 28v34M28 98V62h128v36M92 62v36" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="92" cy="22" r="16" ' + O + '/><circle cx="28" cy="102" r="14" ' + K + '/><circle cx="92" cy="102" r="14" ' + K + '/><circle cx="156" cy="102" r="14" ' + K + '/>',
    'Economics': '<path d="M16 14c40 58 90 86 158 94" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><path d="M16 108c50-6 106-38 150-94" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><circle cx="88" cy="77" r="13" ' + O + '/>',
    'Accounting': '<path d="M8 18h172M94 18v96" stroke="currentColor" stroke-width="6"/><path d="M20 44h60M20 70h44M20 96h54" stroke="currentColor" stroke-width="10"/><path d="M108 44h60M108 70h44M108 96h54" stroke="#FF4F1F" stroke-width="10"/>',
    'Analytics and statistics': '<path d="M8 108h172" stroke="currentColor" stroke-width="4"/><path d="M10 104c46-2 50-90 84-90s38 88 84 90" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path d="M132 66v42" stroke="#FF4F1F" stroke-width="8"/>',
    'Law and ethics': '<path d="M92 14v92M60 110h64M30 30h124" stroke="currentColor" stroke-width="6" fill="none"/><path d="M30 32L10 74h40zM154 32l-20 42h40z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 74a22 14 0 0 0 44 0z" ' + O + '/><path d="M132 74a22 14 0 0 0 44 0z" ' + K + '/>',
    'IT and systems': '<path d="M10 14h50v40H10zM72 14h50v40H72zM134 14h40v40h-40zM10 66h112v44H10z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M134 66h40v44h-40z" ' + O + '/><path d="M22 96l24-16 22 8 40-18" fill="none" stroke="#FF4F1F" stroke-width="6"/>'
  };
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
      return '<a class="card" href="' + esc(s.href) + '">' + (s.thumb ? '<div class="thumb"><img src="' + esc(s.thumb) + '" alt="' + esc(s.thumbAlt || '') + '" width="900" height="333" loading="lazy"></div>' : '')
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
