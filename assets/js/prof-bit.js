/* Prof Bit, The AI Prof's guide. Plain SVG + vanilla JS, no library. MIT licence (code); artwork all rights reserved.
   Usage: <div data-prof-bit="welcome" data-follow></div>  then  ProfBit.mood(el, 'happy', 'optional line')
   Moods: neutral, welcome, think, idea, happy, encourage, surprised, chai. Respects prefers-reduced-motion.
   Talking: ProfBit.talk(el, true) while speech plays, ProfBit.talk(el, false) when it ends (mouth moves, head nods; static glow if reduced motion). */
(function(){
  if (window.ProfBit) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CSS = '.pb svg{width:100%;height:auto;overflow:visible;display:block}.pb svg *{transform-box:view-box}'
  + '.pb .pb-all.hop{animation:pbHop .7s ease 2}@keyframes pbHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-16px)}70%{transform:translateY(2px)}}'
  + '.pb .pb-armR{transform-origin:150px 166px}.pb.wave .pb-armR{animation:pbWave 1.4s ease 1}'
  + '@keyframes pbWave{0%,100%{transform:rotate(0)}20%,60%{transform:rotate(-150deg)}40%,80%{transform:rotate(-120deg)}}'
  + '.pb .pb-armL{transform-origin:70px 166px;transition:transform .4s}.pb.chai .pb-armL{transform:rotate(-28deg)}'
  + '.pb .pb-head{transform-origin:110px 150px;transition:transform .5s}.pb.encourage .pb-head{transform:rotate(-7deg)}.pb.think .pb-head{transform:rotate(5deg)}'
  + '.pb .pb-look{transition:transform .15s ease-out}.pb .pb-open{transform-origin:110px 92px;animation:pbBlink 5s infinite}'
  + '@keyframes pbBlink{0%,95%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}'
  + '.pb .pb-glow{opacity:0}.pb.idea .pb-glow{animation:pbGlow 1s ease-in-out 3}@keyframes pbGlow{50%{opacity:.75}}.pb.idea .pb-bulb{fill:#FFD27A}'
  + '.pb .pb-st{opacity:0;transition:opacity .2s}.pb .pb-open{opacity:1}.pb.happy .pb-arcs,.pb.happy .pb-cheeks,.pb.chai .pb-cheeks{opacity:1}.pb.happy .pb-open{opacity:0}'
  + '.pb.surprised .pb-open{transform:scale(1.25);animation:none}.pb .pb-chai{opacity:0;transition:opacity .3s}.pb.chai .pb-chai{opacity:1}'
  + '.pb .pb-steam{animation:pbSteam 2.2s ease-in-out infinite}.pb .pb-steam+.pb-steam{animation-delay:1.1s}'
  + '@keyframes pbSteam{0%{opacity:0;transform:translateY(4px)}50%{opacity:.8}100%{opacity:0;transform:translateY(-10px)}}'
  + '.pb.talking .pb-head{animation:pbNod .9s ease-in-out infinite}@keyframes pbNod{0%,100%{transform:rotate(0)}50%{transform:rotate(-2deg) translateY(-1px)}}'
  + '.pb .pb-voice{opacity:0;transition:opacity .2s}.pb.talking .pb-voice{opacity:.9}'
  + '@media (prefers-reduced-motion:reduce){.pb *{animation:none!important;transition:none!important}}';
  var SVG = '<svg viewBox="0 0 220 262" role="img" aria-label="Prof Bit, a friendly robot professor with round spectacles and a saffron vest">'
  + '<ellipse cx="110" cy="250" rx="60" ry="7" fill="#000" opacity=".15"/><g class="pb-all">'
  + '<rect x="86" y="212" width="16" height="26" rx="7" fill="#174837"/><rect x="118" y="212" width="16" height="26" rx="7" fill="#174837"/>'
  + '<ellipse cx="92" cy="240" rx="16" ry="7" fill="#17202A"/><ellipse cx="128" cy="240" rx="16" ry="7" fill="#17202A"/>'
  + '<rect x="68" y="148" width="84" height="74" rx="26" fill="#1E5A47"/><path d="M80 162Q110 153 140 162L144 208Q110 219 76 208Z" fill="#E39B2D"/>'
  + '<path d="M110 160V212" stroke="#B8761A" stroke-width="2"/><rect x="92" y="149" width="36" height="12" rx="5" fill="#C9821F"/>'
  + '<circle cx="117" cy="175" r="3" fill="#17202A"/><circle cx="117" cy="189" r="3" fill="#17202A"/><circle cx="117" cy="203" r="3" fill="#17202A"/>'
  + '<g class="pb-armL"><path d="M72 166C52 174 47 192 54 206" stroke="#1E5A47" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="55" cy="208" r="9" fill="#2C7A61"/>'
  + '<g class="pb-chai"><path d="M42 182H66L63 210H45Z" fill="#F1EFE8" stroke="#B4B2A9" stroke-width="1.5"/><path d="M43.5 190H64.5L63 210H45Z" fill="#BA7517"/><path d="M48 196V208M54 196V209M60 196V208" stroke="#854F0B" stroke-width="1.2"/>'
  + '<path class="pb-steam" d="M50 176q-4-6 0-11t0-11" stroke="#B4B2A9" stroke-width="2" fill="none" stroke-linecap="round"/><path class="pb-steam" d="M58 176q4-6 0-11t0-11" stroke="#B4B2A9" stroke-width="2" fill="none" stroke-linecap="round"/></g></g>'
  + '<g class="pb-armR"><path d="M148 166C168 174 173 192 166 206" stroke="#1E5A47" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="165" cy="208" r="9" fill="#2C7A61"/></g>'
  + '<g class="pb-head"><path d="M110 40V22" stroke="#17202A" stroke-width="4" stroke-linecap="round"/><circle class="pb-glow" cx="110" cy="16" r="17" fill="#FFD27A"/><circle class="pb-bulb" cx="110" cy="16" r="8" fill="#E39B2D"/>'
  + '<rect x="33" y="78" width="15" height="38" rx="6" fill="#E39B2D"/><rect x="172" y="78" width="15" height="38" rx="6" fill="#E39B2D"/>'
  + '<rect x="42" y="38" width="136" height="116" rx="38" fill="#1E5A47"/><path d="M62 50Q80 42 100 42" stroke="#3E8F73" stroke-width="5" stroke-linecap="round" fill="none"/>'
  + '<rect x="57" y="54" width="106" height="84" rx="24" fill="#17202A"/><g class="pb-look">'
  + '<g class="pb-open pb-st"><ellipse cx="88" cy="92" rx="7" ry="9" fill="#7FD8B4"/><ellipse cx="132" cy="92" rx="7" ry="9" fill="#7FD8B4"/><circle cx="90.5" cy="88.5" r="2" fill="#E9FFF6"/><circle cx="134.5" cy="88.5" r="2" fill="#E9FFF6"/></g>'
  + '<g class="pb-arcs pb-st"><path d="M80 95Q88 84 96 95M124 95Q132 84 140 95" stroke="#7FD8B4" stroke-width="4" stroke-linecap="round" fill="none"/></g></g>'
  + '<g class="pb-cheeks pb-st"><rect x="70" y="108" width="12" height="6" rx="3" fill="#E8876B"/><rect x="138" y="108" width="12" height="6" rx="3" fill="#E8876B"/></g>'
  + '<path class="pb-mouth" d="M98 116Q110 124 122 116" stroke="#7FD8B4" stroke-width="4" stroke-linecap="round" fill="none"/>'
  + '<g class="pb-voice" stroke="#E39B2D" stroke-width="4" stroke-linecap="round" fill="none"><path d="M192 60q10 10 0 20"/><path d="M200 52q16 18 0 36"/></g>'
  + '<g stroke="#F2C66D" stroke-width="3.5" fill="none"><circle cx="88" cy="92" r="17"/><circle cx="132" cy="92" r="17"/><path d="M105 89Q110 84 115 89"/></g></g></g></svg>';
  var MOUTH = {neutral:['M98 116Q110 124 122 116','none'], smile:['M95 113Q110 128 125 113','none'], grin:['M94 112Q110 132 126 112Z','#7FD8B4'],
    flat:['M101 119L119 116','none'], o:['M104 119a6 7 0 1 0 12 0a6 7 0 1 0-12 0','#7FD8B4'], soft:['M100 117Q110 122 120 117','none']};
  var MOODS = {neutral:['neutral',''], welcome:['smile','wave'], think:['flat','think',[5,-4]], idea:['smile','idea'], happy:['grin','happy',null,1],
    encourage:['soft','encourage'], surprised:['o','surprised'], chai:['smile','chai happy']};
  var all = [];
  function q(el, c){ return el.querySelector('.' + c); }
  function look(el, x, y){ var g = q(el, 'pb-look'); if (g) g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
  function mood(el, k, line){
    var m = MOODS[k] || MOODS.neutral, mo = MOUTH[m[0]], p = q(el, 'pb-mouth');
    if (el._tk){ clearInterval(el._tk); el._tk = null; } el._mood = MOODS[k] ? k : 'neutral';
    el.className = 'pb ' + m[1] + (el.dataset.extra ? ' ' + el.dataset.extra : '');
    p.setAttribute('d', mo[0]); p.setAttribute('fill', mo[1]);
    el._lock = m[2] || null; if (m[2]) look(el, m[2][0], m[2][1]);
    if (m[3] && !reduce){ var a = q(el, 'pb-all'); a.classList.remove('hop'); void a.getBBox(); a.classList.add('hop'); }
    if (line && el.dataset.say){ var s = document.getElementById(el.dataset.say); if (s) s.textContent = line; }
  }
  var TALK = ['smile','soft','o','grin','flat','smile'];
  function talk(el, on){
    if (!el || !q(el, 'pb-mouth')) return;
    if (el._tk){ clearInterval(el._tk); el._tk = null; }
    var p = q(el, 'pb-mouth');
    if (!on){
      el.classList.remove('talking');
      var m = MOODS[el._mood] || MOODS.neutral, mo = MOUTH[m[0]]; p.setAttribute('d', mo[0]); p.setAttribute('fill', mo[1]); return;
    }
    el.classList.add('talking');
    if (reduce) return;
    var i = 0;
    el._tk = setInterval(function(){
      if (!document.body.contains(el)){ clearInterval(el._tk); el._tk = null; return; }
      var k = TALK[(i += 1 + (i % 3 === 0 ? 1 : 0)) % TALK.length], mo = MOUTH[k]; p.setAttribute('d', mo[0]); p.setAttribute('fill', mo[1]);
    }, 130);
  }
  function follow(px, py){
    all.forEach(function(el){
      if (el._lock || !el.hasAttribute('data-follow')) return;
      var r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      var dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height * .35), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
      look(el, dx / d * 6 * k, dy / d * 4.5 * k);
    });
  }
  function mount(el){
    el.innerHTML = SVG; el.dataset.extra = el.className; all.push(el);
    if (el.getAttribute('aria-hidden') === 'true') el.firstChild.removeAttribute('role');
    var start = el.getAttribute('data-prof-bit') || 'neutral';
    if (start === 'welcome' && 'IntersectionObserver' in window){
      mood(el, 'neutral');
      var io = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ mood(el, 'welcome'); io.disconnect(); } }, {threshold: .5});
      io.observe(el);
    } else mood(el, start);
  }
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  window.ProfBit = {mood: mood, mount: mount, talk: talk};
  function init(){
    Array.prototype.forEach.call(document.querySelectorAll('[data-prof-bit]'), mount);
    addEventListener('pointermove', function(e){ follow(e.clientX, e.clientY); }, {passive: true});
    addEventListener('pointerdown', function(e){ follow(e.clientX, e.clientY); }, {passive: true});
    document.addEventListener('focusin', function(e){ var r = e.target.getBoundingClientRect(); follow(r.left + r.width / 2, r.top + r.height / 2); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
