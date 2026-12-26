/* The student's learning note: opens only after an attempt (or with the word a teacher gives a class that played in teams).
   Play pages call AIPROFNote.done(). Sim pages have <div id="student-note">. Kept on this device only. MIT licence. */
(function(){
  var base = location.pathname.replace(/[^\/]*$/, ''), sim = (/(sim-\d{3})/.exec(base) || [])[1], KEY = 'aiprof-note-' + sim;
  var data = null, pending = null, box = null;
  function has(){ try { return !!localStorage.getItem(KEY); } catch(e){ return false; } }
  function mark(){ try { localStorage.setItem(KEY, '1'); } catch(e){} }
  function load(){ return pending || (pending = fetch('student-note.json').then(function(r){ if (!r.ok) throw new Error('note'); return r.json(); }).then(function(d){ data = d; return d; }, function(e){ pending = null; throw e; })); }
  var css = '#aiprof-note{max-width:820px;margin:16px auto;padding:0 16px;box-sizing:border-box}#student-note #aiprof-note{padding:0;margin:0}#aiprof-note .sn{background:#fff;color:#17202A;border:1px solid #1E5A47;border-radius:8px;padding:0 20px;line-height:1.6;font-size:1rem}#aiprof-note summary{cursor:pointer;font:700 1.2rem/1.3 "Iowan Old Style",Charter,Georgia,serif;padding:14px 0;min-height:48px;box-sizing:border-box}#aiprof-note .sn-b{padding-bottom:18px}#aiprof-note h3{font-size:1.05rem;margin:1.1rem 0 .3rem}#aiprof-note ul{margin:0;padding-left:20px}#aiprof-note li{margin-bottom:7px}#aiprof-note .idea{border-left:4px solid #E39B2D;padding-left:14px;font-size:1.05rem;margin:0}#aiprof-note details details{border:1px solid #D8D2C4;border-radius:6px;margin:8px 0;padding:0 12px}#aiprof-note details details summary{font:inherit;padding:10px 0}#aiprof-note details details p{margin:0 0 12px}#aiprof-note :focus-visible{outline:3px solid #E39B2D;outline-offset:2px}#aiprof-note .sn-l{padding:16px 20px;border-color:#D8D2C4}#aiprof-note .sn-l p{margin:0 0 10px}#aiprof-note input{min-height:48px;box-sizing:border-box;padding:0 12px;font:inherit;border:1px solid #5A6270;border-radius:4px;max-width:100%}#aiprof-note button{min-height:48px;padding:0 18px;border-radius:4px;border:1px solid #1E5A47;background:#fff;color:#1E5A47;font:inherit;font-weight:700;cursor:pointer}@media print{#aiprof-note .sn{border:none;padding:0}}';
  function shell(){
    if (box) return box;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    box = document.createElement('section'); box.id = 'aiprof-note'; box.setAttribute('aria-label', 'Your learning note');
    var host = document.getElementById('student-note');
    if (host) host.appendChild(box); else { var m = document.querySelector('main'); m.parentNode.insertBefore(box, m.nextSibling); }
    return box;
  }
  function html(d, open){
    return '<details class="sn"' + (open ? ' open' : '') + '><summary>Your learning note: what this was really about</summary><div class="sn-b"><p class="idea">' + d.idea + '</p>'
      + '<h3>Points to take away</h3><ul>' + d.points.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>'
      + '<h3>Check yourself</h3>' + d.check.map(function(c){ return '<details><summary>' + c[0] + '</summary><p>' + c[1] + '</p></details>'; }).join('')
      + '<h3>Find it in real life</h3><p style="margin:0">' + d.apply + '</p><h3>If you play again</h3><p style="margin:0">' + d.retry + '</p></div></details>';
  }
  function show(open){
    var b = shell();
    return load().then(function(d){ b.innerHTML = html(d, open); }, function(){ b.innerHTML = '<div class="sn sn-l"><p>Your learning note could not load. Connect to the internet and open this page again.</p></div>'; });
  }
  function locked(){
    var b = shell();
    b.innerHTML = '<div class="sn sn-l"><p><b>Opens after you play.</b> It explains the ideas behind the simulation, with questions to check yourself. It is kept closed so that you decide first.</p>'
      + '<form><label for="sn-w">Played in class on a shared phone? Type the word your teacher gives you at the end.</label><br><input id="sn-w" autocomplete="off" autocapitalize="none" spellcheck="false" style="margin:8px 8px 0 0"><button type="submit" style="margin-top:8px">Open</button><p role="alert" id="sn-m" style="margin:8px 0 0"></p></form></div>';
    b.querySelector('form').addEventListener('submit', function(ev){
      ev.preventDefault(); var w = document.getElementById('sn-w').value.trim().toLowerCase(), m = document.getElementById('sn-m');
      if (!w) return;
      load().then(function(d){ return crypto.subtle.digest('SHA-256', new TextEncoder().encode(w)).then(function(h){
        var x = Array.prototype.map.call(new Uint8Array(h).slice(0, 8), function(v){ return ('0' + v.toString(16)).slice(-2); }).join('');
        if (x === d.word){ mark(); show(true); } else m.textContent = 'That is not the word. Check the spelling with your teacher.'; }); }).catch(function(){ m.textContent = 'Could not check the word. Try again with internet.'; });
    });
  }
  window.AIPROFNote = {done:function(){ mark(); show(true); }};
  function boot(){
    var host = document.getElementById('student-note');
    if (host) { if (has()) show(true); else locked(); }
    else { if (has()) show(false); else load().catch(function(){}); }   /* fetched early so that it still opens offline */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
