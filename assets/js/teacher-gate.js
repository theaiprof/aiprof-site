/* Opens teacher-only pages. The page content is encrypted (AES-256-GCM); a personal teacher code unlocks it in
   the browser. Nothing typed here is sent anywhere. MIT licence. */
(function(){
  var me = document.currentScript, root = me.dataset.root, rel = me.dataset.path, KEY = 'aiprof-teacher';
  var $ = function(id){ return document.getElementById(id); }, te = new TextEncoder(), S = window.crypto && crypto.subtle;
  function un64(s){ var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function to64(a){ var s = ''; for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
  function store(w){ try { return window[w]; } catch(e){ return null; } }
  function read(){ var a = store('sessionStorage'), b = store('localStorage'), v = null; try { v = (a && a.getItem(KEY)) || (b && b.getItem(KEY)); return v ? JSON.parse(v) : null; } catch(e){ return null; } }
  function forget(){ ['sessionStorage', 'localStorage'].forEach(function(w){ try { store(w).removeItem(KEY); } catch(e){} }); }
  function dec(raw, data, aad){
    return S.importKey('raw', raw, 'AES-GCM', false, ['decrypt']).then(function(k){
      var b = un64(data); return S.decrypt({name:'AES-GCM', iv:b.slice(0, 12), additionalData:te.encode(aad)}, k, b.slice(12)); }).then(function(x){ return new Uint8Array(x); });
  }
  function msg(t){ $('gate-msg').textContent = t; $('gate-go').disabled = false; $('gate-go').textContent = 'Open'; }
  function show(key, no){
    // data-reveal: the page itself is not encrypted. The sign-in is proved against a locked page (data-path), then the tool is shown.
    var reveal = me.dataset.reveal;
    var data = reveal ? fetch(root + rel).then(function(r){ return r.text(); }).then(function(t){ return new DOMParser().parseFromString(t, 'text/html').getElementById('locked').textContent; })
                      : Promise.resolve($('locked').textContent);
    return data.then(function(d){ return dec(key, d, rel); }).then(function(bytes){
      if (reveal){ $('gate').hidden = true; $(reveal).hidden = false; return; }
      var html = new TextDecoder().decode(bytes), hash = location.hash;
      var bar = '<div id="teacher-bar" style="background:#17202A;color:#fff;font:14px/1.5 sans-serif;padding:8px 16px;display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;justify-content:space-between"><span>Teacher copy ' + (no ? 'no. ' + no : '(owner)') + '. Contains answers: please do not share with students.</span><span><a style="color:#fff" href="' + root + 'teachers/notes/">All teaching notes</a> · <a style="color:#fff" href="#" onclick="try{sessionStorage.removeItem(\'' + KEY + '\');localStorage.removeItem(\'' + KEY + '\')}catch(e){}location.reload();return false">Sign out</a></span></div>';
      html = html.replace(/<body[^>]*>/, function(m){ return m + bar; });
      function put(){
        document.open(); document.write(html); document.close();
        if (hash) setTimeout(function(){ var t = document.getElementById(hash.slice(1)) || document.getElementById(hash.slice(1) + '1'); if (t) t.scrollIntoView(); }, 300);
      }
      /* wait for the sign-in page to finish loading, or the note would be added below it instead of replacing it */
      if (document.readyState === 'complete') put(); else window.addEventListener('load', function(){ setTimeout(put, 0); });
    });
  }
  if (!S || !window.TextDecoder){ msg('This browser is too old to open teacher pages. Please update it, or use another one.'); return; }
  var saved = read();
  if (saved && saved.k){ $('gate-go').disabled = true; $('gate-go').textContent = 'Opening…'; show(un64(saved.k), saved.n).catch(function(){ forget(); msg('Your saved sign-in has expired. Please type your code again.'); }); }
  $('gate-form').addEventListener('submit', function(ev){
    ev.preventDefault();
    var code = $('gate-code').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 12){ msg('A teacher code has 12 letters and numbers.'); return; }
    $('gate-msg').textContent = ''; $('gate-go').disabled = true; $('gate-go').textContent = 'Checking…';
    fetch(root + 'assets/data/teacher-keys.json', {cache:'no-cache'}).then(function(r){ if (!r.ok) throw new Error('net'); return r.json(); }, function(){ throw new Error('net'); }).then(function(ring){
      return S.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveBits']).then(function(k){
        return S.deriveBits({name:'PBKDF2', hash:'SHA-512', salt:un64(ring.salt), iterations:ring.iter}, k, 512); }).then(function(bits){
        var d = new Uint8Array(bits), id = Array.prototype.map.call(d.slice(0, 8), function(x){ return ('0' + x.toString(16)).slice(-2); }).join('');
        if (!ring.keys[id]) throw new Error('code');
        return dec(d.slice(32), ring.keys[id], id);
      });
    }).then(function(w){
      var key = w.slice(0, 32), no = w[32] * 256 + w[33], v = JSON.stringify({k:to64(key), n:no});
      forget(); try { ($('gate-keep').checked ? localStorage : sessionStorage).setItem(KEY, v); } catch(e){}
      return show(key, no);
    }).catch(function(e){ msg(e.message === 'net' ? 'Could not reach the site. Check your connection and try again.' : e.message === 'code' ? 'That code is not active. Check it, or write to hey@aiprof.org.in.' : 'Something went wrong opening this page. Reload and try again.'); });
  });
})();
