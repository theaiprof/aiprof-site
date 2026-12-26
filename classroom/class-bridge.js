/* Class version of a simulation: starts an attempt, saves it when the student finishes, retries if the network drops. MIT licence. */
(function(){
  var C = window.__CLASS, OWN = 'aiprof.class.owner', Q = 'aiprof.class.queue', key = null, no = 0, max = 0, t0 = Date.now(), away = 0, hid = 0, ready;
  function get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
  function set(k, v){ try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){} }
  /* a shared computer must not show the last student's game */
  if (get(OWN) !== String(C.u)) { try { Object.keys(localStorage).forEach(function(k){ if (k !== Q && k !== 'aiprof-class-me') localStorage.removeItem(k); }); } catch(e){} set(OWN, String(C.u)); }
  function api(p, b){ return fetch('/api/' + p, {method:'POST', headers:{'content-type':'application/json', 'x-class':'1'}, body:JSON.stringify(b)}).then(function(r){ return r.json().then(function(j){ if (!r.ok) { var e = new Error(j.error); e.status = r.status; throw e; } return j; }); }); }
  function queue(){ try { return JSON.parse(get(Q)) || []; } catch(e){ return []; } }
  function drop(k){ var l = queue().filter(function(x){ return x.key !== k; }); set(Q, l.length ? JSON.stringify(l) : null); }
  function flush(){ return queue().filter(function(x){ return x.m === C.m; }).reduce(function(p, x){ return p.then(function(){ return api('attempt/submit', x).then(function(r){ drop(x.key); return r; }, function(e){ if (e.status && e.status !== 401 && e.status < 500) drop(x.key); throw e; }); }); }, Promise.resolve()); }
  function start(){ return api('attempt/start', {assignment:C.a}).then(function(r){ key = r.key || null; no = r.no; max = r.max; t0 = Date.now(); away = 0; return r; }); }
  var bar;
  function say(t, tone){
    if (!document.body) return document.addEventListener('DOMContentLoaded', function(){ say(t, tone); });
    if (!bar) { bar = document.createElement('div'); bar.id = 'class-bar'; bar.setAttribute('role', 'status'); bar.style.cssText = 'position:sticky;top:0;z-index:50;color:#fff;font:15px/1.45 system-ui,sans-serif;padding:10px 16px;display:flex;gap:8px 18px;flex-wrap:wrap;justify-content:space-between'; document.body.insertBefore(bar, document.body.firstChild); }
    bar.style.background = tone === 'warn' ? '#8A4B00' : '#17202A'; bar.textContent = '';
    var s = document.createElement('span'), a = document.createElement('a'); s.textContent = t; a.textContent = C.t ? 'Back to simulations' : 'Back to my class'; a.href = C.t ? '/#/sims' : '/#/s/' + C.c; a.style.cssText = 'color:#fff;font-weight:700'; bar.appendChild(s); bar.appendChild(a);
  }
  function head(){ say(no ? (no === 1 ? 'First attempt.' : 'Attempt ' + no + ' of ' + max + '.') + (C.o ? ' Your teacher sees only that you finished, and the time taken.' : ' Feedback opens when you finish.') : 'You have used all ' + max + ' attempts. This play is practice and is not saved.', no ? '' : 'warn'); }
  /* simulations without a class score: the moment that opens the learning note is the finish */
  function hook(fn){ var N, last = 0; Object.defineProperty(window, 'AIPROFNote', {configurable:true, get:function(){ return N; }, set:function(v){ var d = v.done; v.done = function(){ var r = d.apply(v, arguments); if (Date.now() - last > 30000) { last = Date.now(); fn(); } return r; }; N = v; }}); }
  if (C.t) { say('You are trying this as a student. Nothing is saved.'); window.AIPROFClass = {submit:function(){ say('Finished. This is where a student sees feedback. Nothing was saved.'); }}; if (C.o) hook(window.AIPROFClass.submit); return; }
  ready = flush().catch(function(){}).then(start).then(head, function(e){ say(e.status ? e.message : 'No connection. Your result will be kept on this device and sent later, if the attempt had already started.', 'warn'); });
  document.addEventListener('visibilitychange', function(){ if (document.hidden) hid = Date.now(); else if (hid) { away += Date.now() - hid; hid = 0; } });
  window.addEventListener('online', function(){ flush().catch(function(){}); });
  window.AIPROFClass = {submit:function(r){
    ready = ready.then(function(){ return key ? null : start().catch(function(){}); }).then(function(){
      if (!key) { if (!no) head(); return; }
      var x = {m:C.m, assignment:C.a, key:key, score:r.score, parts:r.parts, seconds:Math.round((Date.now() - t0 - away) / 1000), finished_at:Math.floor(Date.now() / 1000)}, mine = no, l = queue();
      key = null; t0 = Date.now(); away = 0; l.push(x); set(Q, JSON.stringify(l));
      return flush().then(function(){ say((mine === 1 ? 'First attempt' : 'Attempt ' + mine) + ' saved. Read your feedback below. ' + (mine < max ? 'You can try again; it is recorded separately.' : 'That was your last attempt.')); },
        function(e){ say(e.status ? 'Not saved: ' + e.message : 'No connection. Your result is kept on this device and will be sent when you are online.', 'warn'); });
    });
  }};
  if (C.o) hook(function(){ window.AIPROFClass.submit({}); });
})();
