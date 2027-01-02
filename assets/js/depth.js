/* Depth and motion for the main pages. Every page reads fully without it, and motion stops
   when the device asks for less. Nothing is stored or sent. MIT licence. */
(function(){
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* Each subject, drawn as the chart that subject is known by. */
  var K = 'fill="currentColor"', O = 'fill="#FF4F1F"';
  function dots(x, ys, f){ return ys.map(function(y){ return '<circle cx="' + x + '" cy="' + y + '" r="8" ' + f + '/>'; }).join(''); }
  var ys = [20, 48, 76, 104];
  var SHAPE = window.APSHAPE = {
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
  /* A layered cover for a card that has no picture of its own. */
  window.APCOVER = function(subject){
    return '<div class="cover" aria-hidden="true"><svg viewBox="0 0 188 122">' + (SHAPE[subject] || SHAPE.Strategy) + '</svg></div>';
  };

  var io = null;
  if (!reduce && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(function(list){
      list.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {rootMargin: '0px 0px -6% 0px'});
  }
  /* Lift elements into place as they arrive. Only those still below the fold are touched. */
  window.APREVEAL = function(els){
    if (!io) return;
    Array.prototype.forEach.call(els, function(el, i){
      if (el.classList.contains('rise') || el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('rise'); el.style.setProperty('--d', (i % 4) * 70 + 'ms'); io.observe(el);
    });
  };

  function start(){
    /* A line under the header that moves as you read. */
    var head = document.querySelector('header.site');
    if (head) {
      var bar = document.createElement('span'); bar.className = 'scroll-line'; bar.setAttribute('aria-hidden', 'true'); head.appendChild(bar);
      var wait = false;
      var move = function(){
        wait = false;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
      };
      window.addEventListener('scroll', function(){ if (!wait) { wait = true; window.requestAnimationFrame(move); } }, {passive: true});
      move();
    }
    /* Each page heading stands on its own chart line. */
    var LINES = {
      students: 'M0 150C90 150 120 110 200 112S320 60 400 20', teachers: 'M0 130H70V96H240V62H400V28',
      simulations: 'M0 120L60 90L120 112L190 54L250 82L320 40L400 22', cases: 'M0 60C80 60 110 140 200 140S300 60 400 40',
      about: 'M0 140C120 138 160 100 220 90S340 40 400 30'
    };
    Array.prototype.forEach.call(document.querySelectorAll('.depth-head[data-line]'), function(h){
      var d = LINES[h.getAttribute('data-line')]; if (!d) return;
      h.insertAdjacentHTML('afterbegin', '<svg class="head-line" viewBox="0 0 400 170" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="' + d + '"/></svg>');
    });
    window.APREVEAL(document.querySelectorAll('[data-rise], .cards > *, .shapes > a, .steps > div, .three > div, .hour li, .desk .tile, .ladder > a'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
