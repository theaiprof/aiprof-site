/* SIM-018 Kaun Lega? Consumer Card renderer (private.md P1.1 layout). Holds no people: it only lays out a card
   from the private pack, which the Host loads on the laptop. Used by host.html ("Print Consumer Cards").
   Each card is two A4 landscape pages: the outside (badge panel left, Look panel right, upside down) and the
   inside (the six answers). Print both sides, flipping on the short edge, then fold in half into a tent. MIT licence. */
(function (G) {
  'use strict';
  var Q = { A: 'Why would you buy an electric scooter?', B: 'What happened that made you start thinking about a new two-wheeler?',
    C: 'Where are you getting information, and whom have you asked?', D: 'When you compare options, what matters most, and what next?',
    E: 'Who else has a say in this purchase?', F: 'When will you buy, and what would make you regret it later?' };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function km(s, k) { return String(s).replace(/\[km\]/g, k); }
  var P = {};
  P.css = '@page{size:A4 landscape;margin:0}' +
    '.kc-page{width:297mm;height:210mm;display:grid;grid-template-columns:1fr 1fr;page-break-after:always;break-after:page;box-sizing:border-box;font-family:Georgia,"Noto Serif",serif;color:#000;background:#fff}' +
    '.kc-panel{position:relative;padding:14mm 14mm 12mm;box-sizing:border-box;height:210mm;overflow:hidden}' +
    '.kc-panel+.kc-panel{border-left:1px dashed #888}' +
    '.kc-no{font-size:28pt;font-weight:800;font-family:Arial,Helvetica,sans-serif;margin:0 0 6mm}' +
    '.kc-name{font-size:18pt;font-weight:700;margin:0 0 5mm}' +
    '.kc-line{font-size:14pt;margin:0 0 2.5mm;font-family:Arial,Helvetica,sans-serif}' +
    '.kc-foot{position:absolute;left:14mm;right:14mm;bottom:9mm;font-size:10pt;font-family:Arial,Helvetica,sans-serif;color:#333}' +
    '.kc-look{transform:rotate(180deg)}' +
    '.kc-h{font-size:15pt;font-weight:700;margin:0 0 5mm;font-family:Arial,Helvetica,sans-serif}' +
    '.kc-look .kc-line{font-size:13pt}' +
    '.kc-q{display:grid;grid-template-columns:12mm 1fr;gap:1mm 3mm;margin:0 0 5mm}' +
    '.kc-q b{font-size:20pt;font-family:Arial,Helvetica,sans-serif;grid-row:span 2}' +
    '.kc-q i{font-size:11pt;color:#333}.kc-q span{font-size:12pt;line-height:1.35}' +
    '.kc-inside .kc-h{margin-bottom:6mm}';
  P.cardHTML = function (c) {
    var badge = '<div class="kc-panel"><p class="kc-no">' + c.badge + '</p><p class="kc-name">' + esc(c.name) + '</p>' +
      '<p class="kc-line">Age ' + c.age + '</p><p class="kc-line">' + (c.g === 'W' ? 'Woman' : 'Man') + '</p>' +
      '<p class="kc-line">' + esc(c.occText) + '</p><p class="kc-line">Lives in ' + esc(c.townText) + '</p>' +
      '<p class="kc-line">Household income a month: ' + esc(c.incText) + '</p>' +
      '<p class="kc-foot">Kaun Lega? Everything on this card is invented.</p></div>';
    var look = '<div class="kc-panel kc-look"><p class="kc-h">' + c.badge + ' &middot; If you followed me for a day</p>' +
      '<p class="kc-line">Kilometres yesterday: ' + c.km + '</p><p class="kc-line">Main use: ' + esc(c.useText) + '</p>' +
      '<p class="kc-line">Two-wheeler at home: ' + esc(c.curText) + '</p><p class="kc-line">What you would see: ' + esc(c.lines.look) + '</p>' +
      '<p class="kc-foot">Show this side for 10 seconds when a Fieldworker says: May I look?</p></div>';
    function q(k) { return '<div class="kc-q"><b>' + k + '</b><i>' + Q[k] + '</i><span>' + esc(km(c.lines[k], c.km)) + '</span></div>'; }
    var inside = '<div class="kc-page kc-inside"><div class="kc-panel"><p class="kc-h">' + c.badge + ' &middot; What is in your head. Show nobody.</p>' + q('A') + q('B') + q('C') + '</div>' +
      '<div class="kc-panel"><p class="kc-h">&nbsp;</p>' + q('D') + q('E') + q('F') +
      '<p class="kc-foot">Answer only from the line for the letter you are asked. Add nothing. Any other question: That is not on my card.</p></div></div>';
    return '<div class="kc-page">' + badge + look + '</div>' + inside;
  };
  G.KLP = P;
})(typeof window !== 'undefined' ? window : globalThis);
