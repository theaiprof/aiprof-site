/* The AI Prof simulation engine. One config (window.SIM, from config.js) drives three things:
   the play page, the teaching note, and the every-path test (tests run the same core in Node).
   Config: id, title, tag, version, intro, levels{UG,PG}, minutes{UG,PG}, levers[], model(c, level),
   compare[] (raw metrics), verdicts[] (rank order), tierLine{UG,PG}, why{}, teach{}.
   No library, no network. Progress kept in localStorage only (wrapped). MIT licence. */
(function(root){
  function core(S){
    function levers(level){ return S.levers.filter(function(l){ return !l.levels || l.levels.indexOf(level) >= 0; }); }
    function paths(level){
      var ls = levers(level), out = [];
      (function rec(i, acc){
        if (i === ls.length){ out.push(Object.assign({}, acc)); return; }
        ls[i].opts.forEach(function(o){ acc[ls[i].id] = o.k; rec(i + 1, acc); });
      })(0, {});
      return out;
    }
    function run(c, level){ return S.model(c, level); }
    function all(level){ return paths(level).map(function(c){ return {c:c, r:run(c, level)}; }); }
    function stats(level){
      var A = all(level), dist = {}, ix = {}, best = null;
      A.forEach(function(x){
        dist[x.r.verdict.title] = (dist[x.r.verdict.title] || 0) + 1;
        (x.r.interactions || []).forEach(function(i){ ix[i.id] = (ix[i.id] || 0) + 1; });
        if (!best || x.r.score > best.r.score) best = x;
      });
      var impact = {};
      levers(level).forEach(function(l){
        impact[l.id] = l.opts.map(function(o){
          var sub = A.filter(function(x){ return x.c[l.id] === o.k; });
          var row = {k:o.k, t:o.t, n:sub.length, top:sub.filter(function(x){ return x.r.verdict.rank <= 2; }).length / sub.length};
          row.avg = S.compare.map(function(m){ return sub.reduce(function(s, x){ return s + m.get(x.r); }, 0) / sub.length; });
          return row;
        });
      });
      var topCount = A.filter(function(x){ return x.r.verdict.rank === 1; }).length;
      return {n:A.length, dist:dist, ix:ix, best:best, impact:impact, topCount:topCount, all:A};
    }
    return {levers:levers, paths:paths, run:run, all:all, stats:stats};
  }
  root.SimEngine = {core:core};
  if (typeof document === 'undefined') return;

  var S = root.SIM, E = core(S), KEY = 'aiprof-' + S.id, base = '../../';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  var Store = {get:function(){ try { return JSON.parse(localStorage.getItem(KEY)); } catch(e){ return null; } },
               set:function(v){ try { localStorage.setItem(KEY, JSON.stringify(v)); } catch(e){} },
               del:function(){ try { localStorage.removeItem(KEY); } catch(e){} }};
  function optOf(l, k){ return l.opts.filter(function(o){ return o.k === k; })[0]; }
  function ctx(l, st){ return typeof l.context === 'function' ? l.context(st.level, st.c) : (l.context || ''); }
  function bit(id, mood, line){
    var el = $(id); if (!el) return;
    if (root.ProfBit && el.firstChild) root.ProfBit.mood(el, mood);
    var say = $(id + '-say'); if (say && line) say.textContent = line;
  }
  /* Listen: Prof Bit reads its own line aloud (and the verdict on the result page) in the device's voice; the mouth moves while it speaks. */
  function addListen(){
    var PB = root.ProfBit; if (!PB || !PB.canSpeak) return;
    Array.prototype.forEach.call(document.querySelectorAll('.pbsay'), function(say){
      if (say.parentNode.className === 'pbwrap') return;
      var id = say.id.replace(/-say$/, ''), wrap = document.createElement('div'); wrap.className = 'pbwrap';
      say.parentNode.insertBefore(wrap, say); wrap.appendChild(say);
      var row = document.createElement('div'); row.className = 'pbtools noprint';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pblisten'; b.textContent = 'Listen'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Read this aloud');
      var sl = document.createElement('button'); sl.type = 'button'; sl.className = 'pblisten'; sl.textContent = 'Slow'; sl.setAttribute('aria-pressed', PB.slow() ? 'true' : 'false'); sl.setAttribute('aria-label', 'Read more slowly');
      function reset(){ b.setAttribute('aria-pressed', 'false'); b.textContent = 'Listen'; }
      b.onclick = function(){
        if (b.getAttribute('aria-pressed') === 'true'){ PB.stop(); return; }
        var txt = say.textContent, v = id === 'pb3' ? document.querySelector('#s-result .verdict') : null; if (v) txt += ' ' + v.textContent.replace(/\s+/g, ' ');
        if (PB.speak(txt, $(id), reset)){ b.setAttribute('aria-pressed', 'true'); b.textContent = 'Stop'; }
      };
      sl.onclick = function(){ var on = !PB.slow(); PB.slow(on); Array.prototype.forEach.call(document.querySelectorAll('.pblisten'), function(x){ if (x.textContent === 'Slow') x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); };
      row.appendChild(b); row.appendChild(sl); wrap.appendChild(row);
    });
  }
  window.addEventListener('pagehide', function(){ if (root.ProfBit && root.ProfBit.stop) root.ProfBit.stop(); });
  function ensureBit(){ if (!root.ProfBit) return; setTimeout(addListen, 0); Array.prototype.forEach.call(document.querySelectorAll('[data-pb]'), function(el){ if (!el.firstChild){ el.setAttribute('data-prof-bit', el.getAttribute('data-pb')); root.ProfBit.mount(el); } }); }

  /* ---------- play page ---------- */
  function renderPlay(main){
    var st = Store.get() || {level:'UG', step:-1, c:{}};
    main.innerHTML =
      '<section class="card" id="s-intro"><div class="pbrow"><div class="pbm" id="pb1" data-pb="welcome" aria-hidden="true"></div><p class="pbsay" id="pb1-say">Namaste! I’m Prof Bit. I’ll walk beside you. The decisions, and the reasoning, are yours.</p></div>'
      + '<p class="tag" style="margin-top:14px">' + esc(S.tag) + '</p><h1 style="margin-top:8px">' + esc(S.title) + '</h1>' + S.intro
      + '<h3>Choose your level</h3><div class="levels" role="radiogroup" aria-label="Level">'
      + ['UG', 'PG'].map(function(L){ return '<label class="lvl' + (st.level === L ? ' sel' : '') + '"><input type="radio" name="lvl" value="' + L + '"' + (st.level === L ? ' checked' : '') + '><span><b>' + (L === 'UG' ? 'Undergraduate' : 'Postgraduate') + '</b> · ' + E.levers(L).length + ' decisions · ' + esc(S.minutes[L]) + '<br><span class="note">' + esc(S.levels[L]) + '</span></span></label>'; }).join('')
      + '</div><h3>How it works</h3><ol><li>Make each decision in turn. It locks when you confirm it, as in real life.</li><li>Then see your result, how your choices interacted, and what each decision teaches.</li><li>Test one change at a time with “What if?”, write a short reflection, and print or save it as a PDF.</li></ol>'
      + '<p class="note">A fixed-rule model, not AI: the same choices always give the same result. Nothing you do is sent anywhere; progress stays in this browser so you can resume. All businesses and figures are fictional.</p>'
      + '<div class="row"><button class="primary" id="btn-start">Start</button><button id="btn-resume" class="hidden">Resume where I left off</button></div></section>'
      + '<section class="card hidden" id="s-decide"><div class="progress" id="prog"></div><div class="pbrow" style="margin-top:14px"><div class="pbm" id="pb2" data-pb="neutral" aria-hidden="true" style="width:56px"></div><div><p class="tag" id="d-tag"></p><h2 style="margin-top:6px" id="d-title"></h2></div></div>'
      + '<div id="d-context"></div><div class="opts" id="d-opts" role="radiogroup"></div><div class="row"><button class="primary" id="btn-lock" disabled>Lock this decision</button><span class="note">Locked decisions cannot be changed.</span></div><div class="locked hidden" id="d-locked"></div></section>'
      + '<section class="hidden" id="s-result"></section>';
    if (st.step >= 0) $('btn-resume').classList.remove('hidden');
    Array.prototype.forEach.call(main.querySelectorAll('input[name=lvl]'), function(i){
      i.addEventListener('change', function(){ st.level = i.value; main.querySelectorAll('.lvl').forEach(function(x){ x.classList.toggle('sel', x.contains(i)); }); });
    });
    $('btn-start').onclick = function(){ st = {level:st.level, step:0, c:{}}; Store.set(st); decide(); };
    $('btn-resume').onclick = function(){ st.step >= E.levers(st.level).length ? result() : decide(); };
    function show(id){ ['s-intro', 's-decide', 's-result'].forEach(function(s){ $(s).classList.toggle('hidden', s !== id); }); $('hud-step') && ($('hud-step').textContent = st.step < 0 ? 0 : Math.min(st.step + 1, E.levers(st.level).length)); window.scrollTo(0, 0); }
    function decide(){
      var ls = E.levers(st.level), l = ls[st.step], pick = null;
      $('hud-total') && ($('hud-total').textContent = ls.length);
      $('prog').innerHTML = ls.map(function(_, i){ return '<span class="' + (i < st.step ? 'done' : i === st.step ? 'now' : '') + '"></span>'; }).join('');
      $('d-tag').textContent = 'Decision ' + (st.step + 1) + ' of ' + ls.length + ' · ' + l.tag;
      $('d-title').textContent = l.title; $('d-context').innerHTML = ctx(l, st);
      $('d-opts').innerHTML = l.opts.map(function(o){ return '<label class="opt"><input type="radio" name="o" value="' + o.k + '"><span><b>' + esc(o.t) + '</b><span class="d">' + o.d + '</span></span></label>'; }).join('');
      Array.prototype.forEach.call($('d-opts').querySelectorAll('input'), function(inp){
        inp.addEventListener('change', function(){ pick = inp.value; $('btn-lock').disabled = false; $('d-opts').querySelectorAll('.opt').forEach(function(x){ x.classList.toggle('sel', x.contains(inp)); }); });
        inp.parentNode.addEventListener('pointerenter', function(){ bit('pb2', 'think'); });
      });
      $('btn-lock').disabled = true;
      var done = ls.slice(0, st.step);
      $('d-locked').classList.toggle('hidden', !done.length);
      $('d-locked').innerHTML = '<b>Locked so far</b><ol>' + done.map(function(x){ return '<li>' + esc(x.title) + ': ' + esc(optOf(x, st.c[x.id]).t) + '</li>'; }).join('') + '</ol>';
      $('btn-lock').onclick = function(){ if (!pick) return; st.c[l.id] = pick; st.step++; Store.set(st); st.step >= ls.length ? result() : decide(); };
      show('s-decide'); ensureBit(); bit('pb2', 'neutral');
    }
    function result(){
      var r = E.run(st.c, st.level), ls = E.levers(st.level), sec = $('s-result'), bad = (r.interactions || []).filter(function(i){ return i.bad; }).length;
      sec.innerHTML = '<div class="card"><div class="pbrow"><div class="pbm" id="pb3" data-pb="neutral" aria-hidden="true"></div><p class="pbsay" id="pb3-say"></p></div>'
        + '<p class="tag" style="margin-top:14px">' + esc(S.resultTag || 'Your result') + ' · ' + st.level + '</p><div class="verdict"><h2>' + esc(r.verdict.title) + '</h2><p>' + esc(r.verdict.line) + '</p></div>'
        + '<div class="chips">' + (r.chips || []).map(function(c){ return '<span class="chip">' + esc(c[0]) + ': <b>' + esc(c[1]) + '</b></span>'; }).join('') + '</div>'
        + '<p class="tierline">' + esc(S.tierLine[st.level]) + '</p>'
        + '<div class="kpi">' + r.kpis.map(function(k){ return '<div><span>' + esc(k[0]) + '</span><b class="' + (k[2] || '') + '">' + esc(k[1]) + '</b></div>'; }).join('') + '</div>'
        + (r.chart || '')
        + '<div class="locked"><b>Your locked decisions</b><ol>' + ls.map(function(l){ return '<li>' + esc(l.title) + ': ' + esc(optOf(l, st.c[l.id]).t) + '</li>'; }).join('') + '</ol></div></div>'
        + (r.tables || []).map(function(t){ return '<div class="card"><h2>' + esc(t.title) + '</h2>' + (t.note ? '<p class="note">' + t.note + '</p>' : '') + '<div class="tbl"><table><tr>' + t.head.map(function(h, i){ return '<th' + (i && !t.text ? ' class="num"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr>' + t.rows.map(function(row){ return '<tr' + (row.tot ? ' class="tot"' : '') + '>' + row.map(function(c, i){ return '<td' + (i && !t.text ? ' class="num"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div></div>'; }).join('')
        + '<div class="card"><h2>How your choices interacted</h2>' + ((r.interactions || []).length ? r.interactions.map(function(i){ return '<div class="ixbox' + (i.bad ? '' : ' good') + '">' + i.t + '</div>'; }).join('') : '<p class="note">No interaction effects fired: each decision worked on its own.</p>') + '</div>'
        + '<div class="card"><h2>Why: the concepts behind each decision</h2><p class="note">Unlocked because you committed every decision. Your choice is marked.</p>'
        + ls.map(function(l){ var w = S.why[l.id]; return '<div class="why"><h3>' + esc(l.title) + ': ' + w.concept + '</h3><ul>' + l.opts.map(function(o){ return '<li><b>' + esc(o.t) + '</b>' + (st.c[l.id] === o.k ? '<span class="yours">your choice</span>' : '') + '<br>' + w.opts[o.k] + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>'
        + '<div class="card noprint"><h2>What if?</h2><p class="note">Change one or more decisions and compare with the result you committed. Your committed result does not change.</p><div class="whatif">'
        + ls.map(function(l){ return '<div><label for="wi-' + l.id + '">' + esc(l.title) + '</label><select id="wi-' + l.id + '">' + l.opts.map(function(o){ return '<option value="' + o.k + '"' + (st.c[l.id] === o.k ? ' selected' : '') + '>' + esc(o.t) + '</option>'; }).join('') + '</select></div>'; }).join('')
        + '</div><div id="wi-out" style="margin-top:12px"></div></div>'
        + '<div class="card"><h2>Reflection</h2><p class="note">Write 150–250 words before you print: which single decision did the most work in your result, and what would you change first? Use at least two concepts from the “Why” section and one number from your result. Your text stays on this device.</p><textarea id="refl" aria-label="Your reflection" placeholder="Type here…"></textarea>'
        + '<div class="row noprint"><button class="primary" onclick="window.print()">Print or save as PDF</button><button id="btn-restart">Start again</button></div></div>';
      show('s-result'); ensureBit();
      var top = r.verdict.rank === 1, good = r.verdict.rank <= 2;
      bit('pb3', good ? 'happy' : bad ? 'surprised' : 'encourage', top ? 'That is a coherent strategy: your decisions pulled in the same direction. Now check the “Why” section to be sure you can explain it.' : good ? 'Solid work. The interactions and “What if?” show where the last gains are.' : bad ? 'Some of your choices worked against each other. The interactions below show exactly where.' : 'Not the result you hoped for. Let’s see why: that is where the learning is.');
      $('refl').value = st.refl || '';
      $('refl').addEventListener('input', function(){ st.refl = $('refl').value; Store.set(st); });
      $('btn-restart').onclick = function(){ Store.del(); location.reload(); };
      function wi(){
        var c2 = {}; ls.forEach(function(l){ c2[l.id] = $('wi-' + l.id).value; });
        var r2 = E.run(c2, st.level), same = ls.every(function(l){ return c2[l.id] === st.c[l.id]; });
        $('wi-out').innerHTML = same ? '<p class="note">Change a decision above to compare.</p>' : '<div class="tbl"><table><tr><th></th><th class="num">Your result</th><th class="num">What if</th><th class="num">Change</th></tr><tr><td>Verdict</td><td class="num">' + esc(r.verdict.title) + '</td><td class="num">' + esc(r2.verdict.title) + '</td><td></td></tr>'
          + S.compare.map(function(m){ var a = m.get(r), b = m.get(r2), d = b - a; return '<tr><td>' + esc(m.l) + '</td><td class="num">' + esc(m.fmt(a)) + '</td><td class="num">' + esc(m.fmt(b)) + '</td><td class="num ' + (d * (m.better || 1) > 0 ? 'pos' : d * (m.better || 1) < 0 ? 'neg' : '') + '">' + (d > 0 ? '+' : d < 0 ? '−' : '') + esc(m.fmt(Math.abs(d))) + '</td></tr>'; }).join('') + '</table></div>';
      }
      ls.forEach(function(l){ $('wi-' + l.id).addEventListener('change', wi); }); wi();
    }
    ensureBit();
  }

  /* ---------- teaching note ---------- */
  function pct(x){ return Math.round(x * 100) + '%'; }
  function renderTeach(main){
    var T = S.teach, h = '<div class="tn">';
    h += '<p class="warn noprint">For teachers. This note contains the answers: keep it away from students until after the debrief.</p>';
    h += '<h2>1 Objective</h2><p>' + T.objective + '</p><h3>Learning outcomes</h3><ol>' + T.los.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ol>';
    h += '<h3>Fits these courses</h3><ul>' + T.courses.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>';
    h += '<h2>2 Two levels, one simulation</h2><div class="tbl"><table><tr><th>Level</th><th>Decisions</th><th>Time</th><th>What changes</th></tr>' + ['UG', 'PG'].map(function(L){ return '<tr><td><b>' + L + '</b></td><td>' + E.levers(L).map(function(l){ return esc(l.title); }).join(', ') + '</td><td>' + esc(S.minutes[L]) + '</td><td>' + esc(S.levels[L]) + '</td></tr>'; }).join('') + '</table></div>';
    h += '<h2>3 Running the session</h2>' + ['UG', 'PG'].map(function(L){ return '<h3>' + L + ' (' + esc(T.session[L].total) + ')</h3><div class="tbl"><table><tr><th>Time</th><th>What happens</th></tr>' + T.session[L].steps.map(function(s){ return '<tr><td style="white-space:nowrap">' + s[0] + '</td><td>' + s[1] + '</td></tr>'; }).join('') + '</table></div>'; }).join('');
    h += '<h2>4 The levers: purpose, impact and learning points</h2><p>Impact figures are averages over every possible combination of the other decisions at that level, so they show what each option does on its own. “Top results” is the share of those combinations that reach one of the two best verdicts.</p>';
    ['UG', 'PG'].forEach(function(L){
      var st = E.stats(L);
      h += '<h3 style="margin-top:1.4rem">' + L + ' level · ' + st.n + ' possible paths</h3>';
      E.levers(L).forEach(function(l, idx){
        if (L === 'PG' && E.levers('UG').some(function(u){ return u.id === l.id; })) return;
        var tl = T.levers[l.id], w = S.why[l.id];
        h += '<div class="lever"><p class="tag">Lever ' + (idx + 1) + ' · ' + esc(l.tag) + (L === 'PG' ? ' · PG only' : '') + '</p><h3 style="margin-top:6px">' + esc(l.title) + '</h3>'
          + '<p><b>Purpose:</b> ' + tl.purpose + '</p><p><b>Concept:</b> ' + w.concept + '</p>'
          + '<div class="tbl"><table><tr><th>Option</th>' + S.compare.map(function(m){ return '<th class="num">Avg ' + esc(m.l.toLowerCase()) + '</th>'; }).join('') + '<th class="num">Top results</th></tr>'
          + st.impact[l.id].map(function(o){ return '<tr><td><b>' + esc(o.k) + '</b> ' + esc(o.t) + '</td>' + o.avg.map(function(v, i){ return '<td class="num">' + esc(S.compare[i].fmt(v)) + '</td>'; }).join('') + '<td class="num">' + pct(o.top) + '</td></tr>'; }).join('') + '</table></div>'
          + '<p><b>What each option does</b></p><ul>' + l.opts.map(function(o){ return '<li><b>' + esc(o.t) + ':</b> ' + w.opts[o.k] + '</li>'; }).join('') + '</ul>'
          + '<p><b>Learning points</b></p><ul>' + tl.learning.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>'
          + '<p><b>Ask the class</b></p><ul>' + tl.ask.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
      });
    });
    h += '<h2>5 Interactions: where levers meet</h2><p>These fire only for certain combinations. They are the heart of the debrief: choices that are sensible alone can undercut each other.</p><div class="tbl"><table><tr><th>Interaction</th><th>When it fires</th><th>Teaching point</th><th class="num">UG paths</th><th class="num">PG paths</th></tr>';
    var sU = E.stats('UG'), sP = E.stats('PG');
    T.interactions.forEach(function(i){ h += '<tr><td><b>' + i.name + '</b></td><td>' + i.when + '</td><td>' + i.lesson + '</td><td class="num">' + (sU.ix[i.id] || 0) + ' / ' + sU.n + '</td><td class="num">' + (sP.ix[i.id] || 0) + ' / ' + sP.n + '</td></tr>'; });
    h += '</table></div>';
    h += '<h2>6 Results across every path</h2>' + [['UG', sU], ['PG', sP]].map(function(p){
      var L = p[0], st = p[1], ls = E.levers(L);
      return '<h3>' + L + ' · ' + st.n + ' paths</h3><div class="tbl"><table><tr><th>Verdict</th><th class="num">Paths</th><th class="num">Share</th></tr>' + S.verdicts.filter(function(v){ return st.dist[v]; }).map(function(v){ return '<tr><td>' + esc(v) + '</td><td class="num">' + st.dist[v] + '</td><td class="num">' + pct(st.dist[v] / st.n) + '</td></tr>'; }).join('') + '</table></div>'
        + '<div class="best"><b>Best path (' + L + '):</b> ' + ls.map(function(l){ return esc(l.title) + ' → ' + esc(optOf(l, st.best.c[l.id]).t); }).join('; ') + '. Result: <b>' + esc(st.best.r.verdict.title) + '</b>, ' + S.compare.map(function(m){ return esc(m.l) + ' ' + esc(m.fmt(m.get(st.best.r))); }).join(', ') + '.<br>' + T.bestWhy[L] + '</div>';
    }).join('');
    h += '<h2>7 Debrief questions</h2><ol>' + T.debrief.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ol>';
    h += '<h2>8 Common mistakes to listen for</h2><ul>' + T.mistakes.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>';
    h += '<h2>9 Connect it to reality</h2><p>' + T.reality + '</p>';
    h += '<h2>10 The model, in full</h2>' + T.model + '<p class="note">Every path above was computed by the same engine the students play; the figures update automatically if the model changes.</p>';
    if (T.reading) h += '<h3>Further reading</h3><ul class="note">' + T.reading.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>';
    main.innerHTML = h + '</div>';
  }

  function boot(){
    var m = document.getElementById('sim-main'); if (!m) return;
    if (m.dataset.mode === 'teach') renderTeach(m); else renderPlay(m);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(typeof window !== 'undefined' ? window : globalThis);
