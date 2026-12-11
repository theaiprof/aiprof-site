/* Reality feed (internal name Pulse): swipe cards, search, filters, Read more sheet, in-card quiz and the Name the Lens game.
   No library, no server, no tracking. Progress (cards seen, quiz results, best streak) is kept only in this
   browser's localStorage under "aiprof-pulse", and can be cleared from the last card. Data: window.PULSE,
   built by tools/build_pulse.py. Full card text is fetched from data/<id>.json only when a reader opens it. */
(function () {
  var D = window.PULSE; if (!D) return;
  var $ = function (id) { return document.getElementById(id); };
  var feed = $('feed'), sheet = $('sheet'), game = $('game');
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BATCH = 5, KEY = 'aiprof-pulse';

  // ---------- storage (this browser only) ----------
  var store = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  store.seen = store.seen || {}; store.quiz = store.quiz || {}; store.lens = store.lens || { best: 0, played: 0 };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }

  // ---------- helpers ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fdate(d) { var p = d.split('-'); return (p[2] ? (+p[2]) + ' ' : '') + MON[+p[1] - 1] + ' ' + p[0]; }
  function fresh(d) {
    var p = d.split('-'), t = Date.UTC(+p[0], +p[1] - 1, +(p[2] || 1)), days = (Date.now() - t) / 864e5;
    return days < 92 ? 'new' : days < 366 ? 'recent' : 'past';
  }
  var FRESH = { new: 'New', recent: 'Recent', past: 'Past example' };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var STOP = ' a an the of in on for to and or with about me my i show find give want need card cards pulse news ';
  var SYN = { 'm&a': 'mergers', 'ma': 'mergers', 'jv': 'joint', 'bcg': 'bcg', 'ge': 'ge', 'pestel': 'environment', 'pestle': 'environment', 'diamond': 'diamond', 'porter': 'porter', 'ev': 'electric', 'evs': 'electric', 'ipo': 'share sale', 'demerge': 'demerger', 'spin': 'demerger', 'spinoff': 'demerger' };
  function norm(s) { return String(s || '').toLowerCase().replace(/[₹€$]/g, ' ').replace(/[^a-z0-9\s-]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim(); }
  function tokens(q) { return norm(q).split(' ').filter(function (t) { return t && STOP.indexOf(' ' + t + ' ') < 0; }).map(function (t) { return SYN[t] || t; }); }
  var cards = D.cards.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  cards.forEach(function (c) {
    c.fresh = fresh(c.date);
    c.hayTitle = norm(c.title + ' ' + c.company);
    c.hayKey = norm(c.theories.map(function (t) { return (D.theories[t] || {}).name + ' ' + t; }).join(' ') + ' ' + c.typeLabel + ' ' + c.sector);
    c.hayAll = norm(c.summary + ' ' + c.units.map(function (u) { return 'unit ' + u; }).join(' ') + ' dsc 16 business strategies ' + c.subjects.join(' ') + ' ' + c.id) + ' ' + c.hayKey;
  });
  function hit(h, t) { return (' ' + h).indexOf(' ' + t) >= 0; }

  // ---------- state from the address bar ----------
  var url = new URLSearchParams(location.search);
  var st = { q: url.get('q') || '', unit: url.get('unit') || '', fresh: url.get('fresh') || '', theory: url.get('theory') || '', card: url.get('card') || '' };
  function writeUrl() {
    var p = new URLSearchParams();
    ['q', 'unit', 'fresh', 'theory', 'card'].forEach(function (k) { if (st[k]) p.set(k, st[k]); });
    var s = p.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  }
  function filtered() {
    var ts = tokens(st.q), out = [];
    cards.forEach(function (c) {
      if (st.unit && c.units.indexOf(+st.unit) < 0) return;
      if (st.fresh && c.fresh !== st.fresh) return;
      if (st.theory && c.theories.indexOf(st.theory) < 0) return;
      if (!ts.length) { out.push({ c: c, s: 0, all: true }); return; }
      var s = 0, n = 0;
      ts.forEach(function (t) { var w = hit(c.hayTitle, t) ? 3 : hit(c.hayKey, t) ? 2 : hit(c.hayAll, t) ? 1 : 0; if (w) { s += w; n++; } });
      if (n) out.push({ c: c, s: s + (n === ts.length ? 10 : 0), all: n === ts.length });
    });
    if (ts.length) { if (out.some(function (r) { return r.all; })) out = out.filter(function (r) { return r.all; }); out.sort(function (a, b) { return b.s - a.s; }); }
    return out.map(function (r) { return r.c; });
  }

  // ---------- layout: keep the card exactly one screen tall under the sticky bars ----------
  var tools = $('pf-tools'); tools.hidden = false; $('pf-static').hidden = true;
  function measure() {
    var h = document.querySelector('header.site').offsetHeight;
    root.style.setProperty('--pf-hdr', h + 'px');
    root.style.setProperty('--pf-top', (h + tools.offsetHeight) + 'px');
  }
  measure(); window.addEventListener('resize', measure);
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(measure); ro.observe(document.querySelector('header.site')); ro.observe(tools); }

  // ---------- filters UI ----------
  function chip(row, label, key, val) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pf-chip'; b.textContent = label;
    b.setAttribute('aria-pressed', String(st[key] === val));
    b.addEventListener('click', function () { st[key] = val; st.card = ''; sync(); });
    b.dataset.key = key; b.dataset.val = val; $(row).appendChild(b);
  }
  chip('pf-units', 'All', 'unit', ''); [1, 2, 3, 4].forEach(function (u) { chip('pf-units', 'Unit ' + u, 'unit', String(u)); });
  chip('pf-fresh', 'Any time', 'fresh', ''); chip('pf-fresh', 'New', 'fresh', 'new'); chip('pf-fresh', 'Recent', 'fresh', 'recent'); chip('pf-fresh', 'Past example', 'fresh', 'past');
  var sel = $('pf-theory');
  Object.keys(D.theories).sort(function (a, b) { return D.theories[a].unit - D.theories[b].unit || D.theories[a].name.localeCompare(D.theories[b].name); }).forEach(function (k) {
    var o = document.createElement('option'); o.value = k; o.textContent = 'Unit ' + D.theories[k].unit + ': ' + D.theories[k].name; sel.appendChild(o);
  });
  sel.value = st.theory; sel.addEventListener('change', function () { st.theory = sel.value; st.card = ''; sync(); });
  var ft = $('pf-ftoggle');
  ft.addEventListener('click', function () { var f = $('pf-filters'); f.hidden = !f.hidden; ft.setAttribute('aria-expanded', String(!f.hidden)); measure(); });
  var qi = $('pf-q'), qt = null; qi.value = st.q; $('pf-clear').hidden = !st.q;
  qi.addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(function () { st.q = qi.value.trim(); st.card = ''; $('pf-clear').hidden = !st.q; sync(); }, 220); });
  $('pf-form').addEventListener('submit', function (ev) { ev.preventDefault(); qi.blur(); });
  $('pf-clear').addEventListener('click', function () { qi.value = ''; st.q = ''; this.hidden = true; sync(); qi.focus(); });
  $('pf-theme').addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') === 'dark' || (!root.getAttribute('data-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var t = dark ? 'light' : 'dark'; root.setAttribute('data-theme', t); try { localStorage.setItem('aiprof-theme', t); } catch (e) {}
  });

  // ---------- feed rendering (lazy, in batches) ----------
  var list = [], shown = 0, sentinel = null, active = null;
  function cardHtml(c, i, n) {
    var tags = c.theories.slice(0, 2).map(function (t) { return '<a class="p-chip" href="theory/' + esc(t) + '/">' + esc(D.theories[t].name) + '</a>'; }).join('');
    var more = c.nsrc > 1 ? ' and ' + (c.nsrc - 1) + ' more' : '';
    return '<div class="pc-in">' +
      '<figure class="pc-cover" style="background:' + c.color + '"><img src="covers/' + c.id.toLowerCase() + '.svg" alt="' + esc(c.alt) + '" width="800" height="450"' + (i < 2 ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"></figure>' +
      '<div class="pc-body">' +
      '<p class="pc-kick"><span class="pc-badge ' + c.fresh + '">' + FRESH[c.fresh] + '</span>Unit ' + c.units.join(', ') + ' · ' + esc(c.typeLabel) + ' · ' + fdate(c.date) + '</p>' +
      '<h2 id="h-' + c.id + '">' + esc(c.title) + '</h2>' +
      '<p class="pc-sum">' + esc(c.summary) + '</p>' +
      '<p class="pc-src">Source: ' + esc(c.src.publisher) + ', ' + fdate(c.src.date) + more + '</p>' +
      '<div class="pc-tags">' + tags + '</div>' +
      '<div class="pc-act"><button type="button" class="pc-more" data-act="read">Read more</button><button type="button" data-act="quiz">Quiz me</button><button type="button" data-act="share" aria-label="Share this card">Share</button></div>' +
      '</div><span class="pc-n">' + (i + 1) + ' / ' + n + '</span>' + (store.seen[c.id] ? '<span class="pc-seen">Seen</span>' : '') + '</div>';
  }
  function renderMore(upto) {
    var end = Math.min(list.length, Math.max(shown + BATCH, upto || 0));
    var frag = document.createDocumentFragment();
    for (; shown < end; shown++) {
      var c = list[shown], a = document.createElement('article');
      a.className = 'pc'; a.id = 'c-' + c.id; a.dataset.id = c.id; a.setAttribute('aria-labelledby', 'h-' + c.id);
      a.setAttribute('aria-posinset', shown + 1); a.setAttribute('aria-setsize', list.length);
      a.innerHTML = cardHtml(c, shown, list.length); frag.appendChild(a); seenObs.observe(a);
    }
    if (sentinel) sentinel.remove();
    feed.appendChild(frag);
    if (shown < list.length) { sentinel = document.createElement('div'); sentinel.style.height = '1px'; feed.appendChild(sentinel); moreObs.observe(sentinel); }
    else { sentinel = null; feed.appendChild(endCard()); }
  }
  function endCard() {
    var a = document.createElement('article'); a.className = 'pc pc-end'; a.id = 'c-end';
    var n = Object.keys(store.seen).length;
    a.innerHTML = '<div class="pc-in">' + (list.length ?
      '<h2>You are all caught up</h2><p>You have seen ' + Math.min(n, cards.length) + ' of ' + cards.length + ' cards. New cards come in batches through the term.</p><button type="button" class="cta" data-act="play">Play Name the Lens</button>' :
      '<h2>No cards match</h2><p>Try another word, or clear the filters.</p><button type="button" class="cta" data-act="clear">Clear search and filters</button>') +
      '<p class="p-muted" style="font-size:.85rem">Your progress stays in this browser only. <button type="button" class="pf-chip" data-act="forget">Clear my progress</button></p>' +
      '<nav aria-label="Footer"><a href="../about/#licence">Licence</a><a href="../about/#privacy">Privacy</a><a href="../about/#contribute">Contribute</a><a href="mailto:hey@aiprof.org.in?subject=Pulse">Suggest a card</a></nav></div>';
    seenObs.observe(a);
    return a;
  }
  var moreObs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { moreObs.unobserve(e.target); renderMore(); } }); }, { rootMargin: '150% 0px' });
  var seenTimer = null;
  var seenObs = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) { e.target.classList.remove('on'); return; }
      e.target.classList.add('on'); active = e.target;
      var sum = e.target.querySelector('.pc-sum'); if (sum) sum.classList.toggle('clip', sum.scrollHeight > sum.clientHeight + 2);
      var id = e.target.dataset.id, i = id ? list.findIndex(function (c) { return c.id === id; }) : list.length;
      $('pf-bar').style.width = (list.length ? Math.min(100, ((i + 1) / list.length) * 100) : 0) + '%';
      hideHint();
      clearTimeout(seenTimer);
      if (id) seenTimer = setTimeout(function () { if (!store.seen[id]) { store.seen[id] = 1; save(); } st.card = id; writeUrl(); }, 1200);
    });
  }, { threshold: 0.6 });
  function sync() {
    document.querySelectorAll('.pf-chip[data-key]').forEach(function (b) { b.setAttribute('aria-pressed', String(st[b.dataset.key] === b.dataset.val)); });
    sel.value = st.theory;
    $('pf-fdot').hidden = !(st.unit || st.fresh || st.theory);
    seenObs.disconnect(); moreObs.disconnect();
    list = filtered(); shown = 0; feed.innerHTML = ''; sentinel = null;
    $('pf-count').textContent = list.length + (list.length === 1 ? ' card' : ' cards') + (st.q || st.unit || st.fresh || st.theory ? ' match' : ' in all');
    var at = st.card ? list.findIndex(function (c) { return c.id === st.card; }) : -1;
    renderMore(at + 1);
    writeUrl();
    if (at > 0) requestAnimationFrame(function () { $('c-' + st.card).scrollIntoView({ block: 'start' }); });
    else window.scrollTo(0, 0);
  }

  // ---------- card actions ----------
  feed.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]'); if (!b) return;
    var art = b.closest('.pc'), id = art && art.dataset.id, c = id && cards.find(function (x) { return x.id === id; });
    var act = b.dataset.act;
    if (act === 'read') openCard(c, false);
    else if (act === 'quiz') openCard(c, true);
    else if (act === 'share') share(c, b);
    else if (act === 'play') startGame();
    else if (act === 'clear') { st = { q: '', unit: '', fresh: '', theory: '', card: '' }; qi.value = ''; $('pf-clear').hidden = true; sync(); }
    else if (act === 'forget') { store = { seen: {}, quiz: {}, lens: { best: 0, played: 0 } }; try { localStorage.removeItem(KEY); } catch (e) {} b.textContent = 'Cleared'; }
  });
  function cardUrl(c) { return location.origin + location.pathname.replace(/[^/]*$/, '') + c.slug + '/'; }
  function share(c, b) {
    var u = cardUrl(c);
    if (navigator.share) { navigator.share({ title: c.title, text: c.title + ' (Reality, The AI Prof)', url: u }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Link copied'; }).catch(function () { b.textContent = 'Copy failed'; })
      .finally(function () { setTimeout(function () { b.textContent = 'Share'; }, 2000); });
  }

  // ---------- Read more sheet (fetches the full card only now) ----------
  var cache = {};
  function getCard(id) {
    if (cache[id]) return Promise.resolve(cache[id]);
    return fetch('data/' + id.toLowerCase() + '.json').then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (j) { cache[id] = j; return j; });
  }
  function openDialog(d) { if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', ''); }
  function closeDialog(d) { if (d.close) d.close(); else d.removeAttribute('open'); }
  [sheet, game].forEach(function (d) {
    d.addEventListener('click', function (ev) { if (ev.target === d || ev.target.closest('[data-close]')) closeDialog(d); });
  });
  function openCard(c, toQuiz) {
    $('sheet-title').textContent = c.typeLabel + ' · ' + fdate(c.date);
    var body = $('sheet-body'); body.innerHTML = '<p class="ps-loading">Loading the full card…</p>';
    openDialog(sheet); body.parentNode.scrollTop = 0;
    getCard(c.id).then(function (f) {
      body.innerHTML = fullHtml(f);
      body.querySelectorAll('.pq').forEach(function (el, i) { wireQuiz(el, f, i); });
      if (toQuiz) { var q = $('ps-quiz'); if (q) q.scrollIntoView({ block: 'start' }); }
    }).catch(function () { body.innerHTML = '<p>This card could not load. Check your connection, or <a href="' + esc(c.slug) + '/">open its page</a>.</p>'; });
  }
  function fullHtml(f) {
    var h = '<h2>' + esc(f.title) + '</h2><p class="p-muted" style="font-size:.9rem">' + esc(f.company) + ' · ' + esc(f.sector) + ' · ' + esc(f.region) + '</p>';
    h += '<div class="p-chips">' + f.theories.map(function (t) { return '<a class="p-chip" href="theory/' + esc(t) + '/">' + esc(f.theory_names[t]) + '</a>'; }).join('') + '</div>';
    h += '<p><b>' + esc(f.summary_short) + '</b></p>' + f.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    if (f.quote) { var s = f.sources[f.quote.source]; h += '<blockquote class="p-quote"><p>“' + esc(f.quote.text) + '”</p><footer>' + esc(f.quote.who) + ', quoted in <a href="' + esc(s.url) + '" rel="noopener" target="_blank">' + esc(s.publisher) + '</a></footer></blockquote>'; }
    h += '<h3>Where the theory stops fitting</h3><p>' + esc(f.fit_limits) + '</p>';
    if (f.parallels.length) h += '<h3>Then and now</h3><ul class="p-parallels">' + f.parallels.map(function (p) { return '<li><b>' + p.year + '</b><span>' + esc(p.text) + '</span></li>'; }).join('') + '</ul>';
    h += '<h3>Classic case</h3><p>' + esc(f.classic_case) + '</p>';
    h += '<h3 id="ps-quiz">Check yourself</h3>' + f.quiz.map(function (q, i) { return '<div class="pq" data-i="' + i + '"></div>'; }).join('') + '<p class="pq-score" id="pq-score" aria-live="polite"></p>';
    var sims = f.links.sims || [];
    if (sims.length) h += '<h3>Practise the idea</h3><ul>' + sims.map(function (x) { return '<li><a href="../' + esc(x) + '">' + esc(f.sim_titles[x]) + '</a>, a free simulation</li>'; }).join('') + '</ul>';
    h += '<h3>Sources</h3><ol class="p-sources">' + f.sources.map(function (s) { return '<li><a href="' + esc(s.url) + '" rel="noopener" target="_blank">' + esc(s.title) + '</a>, ' + esc(s.publisher) + ', ' + fdate(s.date) + '</li>'; }).join('') + '</ol>';
    h += '<p class="p-muted p-note">Written in our own words from the sources above. Past parallels and classic cases are general background. <a href="' + esc(f.slug) + '/">Open the full page</a> · <a href="mailto:hey@aiprof.org.in?subject=Pulse%20' + f.id + '">Report an error</a></p>';
    return h;
  }
  function wireQuiz(el, f, i) {
    var q = f.quiz[i], order = shuffle([0, 1, 2, 3]);
    el.innerHTML = '<p class="q">' + (i + 1) + '. ' + esc(q.q) + '</p>' + order.map(function (k) { return '<button type="button" data-k="' + k + '">' + esc(q.options[k]) + '</button>'; }).join('') + '<p class="why" hidden></p>';
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-k]'); if (!b || el.dataset.done) return;
      el.dataset.done = '1'; var right = +b.dataset.k === q.answer;
      el.querySelectorAll('button').forEach(function (x) { x.disabled = true; if (+x.dataset.k === q.answer) x.classList.add('ok'); });
      if (!right) b.classList.add('no');
      var w = el.querySelector('.why'); w.hidden = false; w.textContent = (right ? 'Right. ' : 'Not quite. ') + q.why;
      var r = store.quiz[f.id] || []; r[i] = right ? 1 : 0; store.quiz[f.id] = r; save();
      var done = document.querySelectorAll('#sheet-body .pq[data-done]').length;
      if (done === f.quiz.length) { var sc = 0; for (var k = 0; k < f.quiz.length; k++) sc += r[k] || 0; $('pq-score').textContent = 'You got ' + sc + ' of ' + f.quiz.length + '.'; }
    });
  }

  // ---------- Name the Lens: pick the theory that best explains the move ----------
  var g = null;
  $('pf-play').addEventListener('click', startGame);
  function startGame() {
    var pool = filtered(); if (pool.length < 3) pool = cards;
    g = { deck: shuffle(pool).slice(0, 10), i: 0, score: 0, streak: 0 };
    openDialog(game); roundGame();
  }
  function stats() {
    return '<div class="pg-stats"><div><b>' + g.score + '/' + g.deck.length + '</b><span>Score</span></div><div><b>' + g.streak + '</b><span>Streak</span></div><div><b>' + (store.lens.best || 0) + '</b><span>Best streak</span></div></div>';
  }
  function roundGame() {
    var c = g.deck[g.i], body = $('game-body'), q = c.lens, order = shuffle([0, 1, 2, 3]);
    $('game-title').textContent = 'Name the Lens · ' + (g.i + 1) + ' of ' + g.deck.length;
    body.innerHTML = stats() + '<div class="pg-card"><h3>' + esc(c.title) + '</h3><p>' + esc(c.summary) + '</p></div>' +
      '<div class="pq"><p class="q">' + esc(q.q) + '</p>' + order.map(function (k) { return '<button type="button" data-k="' + k + '">' + esc(q.options[k]) + '</button>'; }).join('') + '<p class="why" hidden></p></div>' +
      '<button type="button" class="ps-btn primary" id="pg-next" hidden>' + (g.i + 1 < g.deck.length ? 'Next card' : 'See my score') + '</button>';
    body.parentNode.scrollTop = 0;
    var box = body.querySelector('.pq');
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-k]'); if (!b || box.dataset.done) return;
      box.dataset.done = '1'; var right = +b.dataset.k === q.answer;
      box.querySelectorAll('button').forEach(function (x) { x.disabled = true; if (+x.dataset.k === q.answer) x.classList.add('ok'); });
      if (!right) b.classList.add('no');
      if (right) { g.score++; g.streak++; } else g.streak = 0;
      if (g.streak > (store.lens.best || 0)) store.lens.best = g.streak;
      save();
      var w = box.querySelector('.why'); w.hidden = false; w.textContent = (right ? 'Right. ' : 'Not quite. ') + q.why;
      body.querySelector('.pg-stats').outerHTML = stats();
      var n = $('pg-next'); n.hidden = false; n.focus();
      n.addEventListener('click', function () { g.i++; if (g.i < g.deck.length) roundGame(); else endGame(); });
    });
  }
  function endGame() {
    store.lens.played = (store.lens.played || 0) + 1; save();
    $('game-title').textContent = 'Name the Lens · done';
    $('game-body').innerHTML = stats() + '<p>You named ' + g.score + ' of ' + g.deck.length + ' lenses. Each card\'s Read more shows where its theory stops fitting, which is where a good answer in an exam goes further.</p>' +
      '<button type="button" class="ps-btn primary" id="pg-again">Play again</button><button type="button" class="ps-btn" data-close>Back to the cards</button>';
    $('pg-again').addEventListener('click', startGame);
  }

  // ---------- keyboard ----------
  document.addEventListener('keydown', function (ev) {
    if (sheet.open || game.open) return;
    var t = ev.target.tagName; if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return;
    var items = Array.prototype.slice.call(feed.querySelectorAll('.pc')), i = items.indexOf(active);
    if (['ArrowDown', 'PageDown', 'j'].indexOf(ev.key) >= 0 && i < items.length - 1) { ev.preventDefault(); items[i + 1].scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' }); }
    else if (['ArrowUp', 'PageUp', 'k'].indexOf(ev.key) >= 0 && i > 0) { ev.preventDefault(); items[i - 1].scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' }); }
    else if (ev.key === 'Enter' && active && active.dataset.id && t !== 'BUTTON' && t !== 'A') { var c = cards.find(function (x) { return x.id === active.dataset.id; }); if (c) openCard(c, false); }
  });

  // ---------- first-visit hint ----------
  var hint = null;
  if (!store.hinted) { hint = document.createElement('p'); hint.className = 'pf-hint'; hint.textContent = 'Swipe up for the next card'; document.body.appendChild(hint); store.hinted = 1; save(); }
  var scrolled = false;
  window.addEventListener('scroll', function () { if (!scrolled && window.scrollY > 40) { scrolled = true; hideHint(); } }, { passive: true });
  function hideHint() { if (hint && scrolled) { hint.remove(); hint = null; } }
  setTimeout(function () { scrolled = true; hideHint(); }, 6000);

  sync();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
})();
