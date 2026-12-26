"""Prof Bit's Railway: stations are cities, firms are the invented businesses already used in our simulations and cases."""
import html
e = html.escape
INK, LED, MAR, PAP, SOFT, MUT, RED, WH, SKY, SAND = '#17202A', '#1E5A47', '#E39B2D', '#F6F3EC', '#D8D2C4', '#5A6270', '#9B2C2C', '#fff', '#DCE6E0', '#EFE0BF'
r = lambda x, y, w, h, f, q=0: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{q}" fill="{f}"/>'
c = lambda x, y, q, f: f'<circle cx="{x}" cy="{y}" r="{q}" fill="{f}"/>'
p = lambda d, f='none', s='', w=4: f'<path d="{d}" fill="{f}"' + (f' stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if s else '') + '/>'
base = lambda sky=SKY: r(0, 0, 400, 150, sky) + r(0, 122, 400, 28, '#CFC7B6')
win = lambda x, y, n, g, f=SKY: ''.join(r(x + i * g, y, 14, 18, f, 2) for i in range(n))
ART = {
 'delhi': base() + r(70, 40, 120, 82, WH, 4) + r(70, 40, 120, 14, LED, 4) + win(84, 64, 4, 26) + r(118, 92, 24, 30, INK, 2) + p('M258 122 V70 h70 v52', RED) + r(258, 60, 70, 14, INK, 3) + p('M276 98 h34 M276 90 v16 M310 90 v16', s=WH, w=6) + r(270, 88, 8, 20, MAR, 2) + r(308, 88, 8, 20, MAR, 2),
 'moradabad': base(SAND) + p('M50 122 V70 l40 22 V70 l40 22 V70 l40 22 V122Z', MUT) + r(56, 24, 16, 60, INK) + c(70, 18, 10, WH) + c(84, 10, 7, WH) + r(240, 88, 60, 34, SOFT, 8) + r(240, 58, 60, 34, SOFT, 8) + p('M240 92 h60 M270 58 v-14 h0 M252 58 q18 -26 36 0', s=INK),
 'jaipur': base('#F3D9CF') + r(60, 46, 150, 76, '#C97B63', 4) + ''.join(p(f'M{76 + i * 34} 122 V84 q12 -18 24 0 V122Z', '#F6E7DD') for i in range(4)) + ''.join(p(f'M{66 + i * 36} 46 q12 -22 24 0Z', '#C97B63') for i in range(4)) + p('M262 60 h22 q14 12 28 0 h22 l14 24 -16 8 v30 h-56 v-30 l-16 -8Z', LED) + p('M298 68 v50', s=MAR),
 'udaipur': base() + r(0, 122, 400, 28, '#9CC1C9') + r(90, 60, 200, 62, WH, 3) + ''.join(p(f'M{100 + i * 46} 122 V92 q14 -20 28 0 V122Z', '#9CC1C9') for i in range(4)) + p('M130 60 q20 -34 40 0Z M210 60 q20 -34 40 0Z', MAR) + p('M20 136 q14 -8 28 0 t28 0 M310 138 q14 -8 28 0 t28 0', s=WH, w=3),
 'bhopal': base(SAND) + r(90, 44, 190, 78, WH, 4) + ''.join(r(90 + i * 24, 44, 24, 22, RED if i % 2 == 0 else WH) for i in range(8)) + ''.join(c(114 + i * 26, 92, 9, f) for i, f in enumerate((MAR, LED, RED, MAR, LED, MUT))) + r(98, 104, 174, 18, '#8A5A34') + r(300, 74, 40, 48, MUT, 6) + r(310, 62, 20, 12, INK, 3),
 'rajkot': base('#E8EBD3') + ''.join(r(80 + i * 76, 62, 56, 60, f, 10) + r(86 + i * 76, 48, 44, 16, INK, 4) + r(80 + i * 76, 82, 56, 22, PAP) for i, f in enumerate((MAR, LED, RED))) + c(330, 104, 18, '#7FA34A') + p('M330 86 q6 -14 16 -12', s=LED),
 'indore': base() + p('M80 122 V82 q0 -12 12 -14 V52 h26 v16 q12 2 12 14 v40Z', SOFT) + p('M150 122 V82 q0 -12 12 -14 V52 h26 v16 q12 2 12 14 v40Z', WH) + p('M262 122 V76 h44 v46Z M306 88 q22 0 22 16 t-22 12', '#7FA3AD') + p('M256 76 h56', s=INK, w=6) + c(284, 98, 12, WH),
 'pune': base('#F6E3C0') + r(70, 74, 110, 40, LED, 4) + p('M62 74 L84 44 H166 L188 74Z', MAR) + c(92, 122, 12, INK) + c(158, 122, 12, INK) + r(104, 84, 14, 14, WH, 2) + r(130, 84, 14, 14, WH, 2) + p('M110 40 q-6 -8 0 -16 M136 40 q-6 -8 0 -16', s=MUT, w=3) + r(238, 60, 34, 62, LED, 7) + r(246, 46, 18, 14, INK, 3) + r(238, 78, 34, 20, PAP) + p('M300 122 V88 q0 -8 8 -10 V64 h22 v14 q8 2 8 10 v34Z', SOFT),
 'bengaluru': base() + r(80, 24, 60, 98, INK, 3) + win(90, 36, 3, 15, MAR) + win(90, 64, 3, 15, SKY) + win(90, 92, 3, 15, MAR) + r(150, 54, 64, 68, LED, 3) + win(160, 66, 3, 16, SAND) + p('M262 78 h86 l-10 44 h-66Z', MAR) + p('M282 78 q22 -36 46 0', s=INK) + c(292, 68, 9, RED) + c(316, 66, 10, '#7FA34A'),
 'bhoomipur': base('#F3E2C6') + r(60, 60, 130, 62, '#D9A066', 3) + p('M50 60 L125 28 L200 60Z', RED) + r(76, 76, 98, 26, WH, 2) + p('M250 122 V62 M250 66 l54 -20 v44Z', LED, INK) + p('M304 56 l26 -10 M306 68 h28 M304 80 l26 10', s=MAR, w=5),
 'yard': r(0, 0, 400, 150, '#2B3A4E') + r(0, 122, 400, 28, INK) + ''.join(r(40 + i * 86, 66, 74, 46, f, 6) + c(56 + i * 86, 118, 8, SOFT) + c(98 + i * 86, 118, 8, SOFT) for i, f in enumerate((LED, MAR, RED, MUT))),
}
S = 'simulations/'
ST = [
 ('delhi', 'Delhi', 'Two services that must keep their promises.', [
  ('Nidaan Labs', 'Home blood tests. Its customers have stopped recommending it.', [('Marketing', 'Mind the Gap', S + 'sim-004-mind-the-gap/')], 'People: why do its collection staff leave?'),
  ('Dhadkan', 'A new gym in Gurugram with three rivals close by.', [('Marketing', 'Seven Ps, One Promise', S + 'sim-005-seven-ps/')], 'Finance: will the yearly fees cover the machines?')]),
 ('moradabad', 'Moradabad', 'One press, too many orders.', [
  ('Roshan Tiffins', 'Steel lunch boxes, and never enough press time.', [('Accounting', 'Costing Floor', S + 'sim-022-costing-floor/'), ('Operations', 'Costing Floor, postgraduate level', S + 'sim-022-costing-floor/')], 'Finance: a loan for a second press')]),
 ('jaipur', 'Jaipur', 'An export order before Diwali.', [
  ('Leher Stitchworks', '48 operators, a full month, and a buyer in Rotterdam.', [('Accounting', 'Case: The 6,000-kurta order', 'cases/the-6000-kurta-order/'), ('People', 'The same case, question 6', 'cases/the-6000-kurta-order/')], 'Law: the buyer’s contract arrives')]),
 ('udaipur', 'Udaipur', 'Full in winter, half empty in the rains.', [
  ('Haveli Neelkamal', 'A 40-room heritage hotel. A room unsold tonight is gone.', [('Marketing', 'Empty Rooms Don’t Keep', S + 'sim-003-empty-rooms/'), ('Operations', 'The same hotel: staff and capacity', S + 'sim-003-empty-rooms/')], 'Economics: what a new airport would change')]),
 ('rajkot', 'Rajkot', 'A family, some savings and four good ideas.', [
  ('Kesar Foods', 'Pickles. ₹50 lakh to invest, and everyone has a favourite.', [('Finance', 'Capital Call', S + 'sim-008-capital-call/')], 'People: who takes over the business?')]),
 ('bhopal', 'Bhopal', 'A festival month in the bazaar.', [
  ('Mehta General Store', 'A kirana that shows a profit. Where is the cash?', [('Accounting', 'The Kirana Ledger', S + 'sim-007-kirana-ledger/'), ('Finance', 'The same shop: working capital', S + 'sim-007-kirana-ledger/')], 'Operations: how much to stock for the rains')]),
 ('indore', 'Indore', 'A price letter from the milk society.', [
  ('A dairy year', 'The whole city plays: farmers, shops, families and the bank.', [('Marketing', 'Ripple, a class game', S + 'sim-017-ripple/')], 'Economics: when milk prices are fixed')]),
 ('pune', 'Pune', 'Chai, milk and a bottle of hair oil.', [
  ('Kadak Corner', 'A chai cart outside a college gate.', [('Economics', 'Chai Cart Economics', S + 'sim-006-chai-cart/')], 'Strategy: one cart or ten?'),
  ('Varnoli Dairy Group', 'A board writes its mission. Then strangers must use it.', [('Strategy', 'The Stranger Test', S + 'sim-011-stranger-test/')], 'Finance: how to pay for a new plant'),
  ('Ritham Botanics', 'A 4.6 rating that is not what it seems.', [('Ethics and law', 'Case: Four point six stars', 'cases/four-point-six-stars/'), ('Marketing', 'The same case in pictures', 'cases/four-point-six-stars/visual.html')], 'Ethics: what the board should have asked')]),
 ('bengaluru', 'Bengaluru', 'Your first day as a manager.', [
  ('Ghar Basket', 'An online grocery. Six people are waiting to see how you lead.', [('People', 'First Team', S + 'sim-009-first-team/')], 'Operations: orders that arrive late')]),
 ('bhoomipur', 'Bhoomipur', 'An invented town where one message must get through.', [
  ('Launch week', 'A crowded road, one wall, ten seconds.', [('Marketing', 'Cut Through', S + 'sim-021-cut-through/')], 'Statistics: did anyone really notice?')]),
 ('yard', 'The yard', 'Not every firm lives in one city.', [
  ('Tint War', 'Two paint companies fight face up.', [('Strategy', 'Tint War', S + 'sim-013-tint-war/')], ''),
  ('Tamrakshi Group', 'Six businesses, one yearly review.', [('Strategy', 'Review Cycle', S + 'sim-014-review-cycle/')], ''),
  ('Kalrav Devices', 'A small maker of audio gear.', [('Marketing', 'Shelf Life', S + 'sim-019-shelf-life/')], ''),
  ('More to play', 'Real trains, blind research desks, crowds and lamps.', [('Economics', 'Last Berth, about real train fares', S + 'sim-010-last-berth/'), ('Strategy', 'Initiating Coverage', S + 'sim-012-initiating-coverage/'), ('Marketing', 'Cut the Crowd', S + 'sim-016-cut-the-crowd/'), ('Marketing', 'Kaun Lega?', S + 'sim-018-kaun-lega/'), ('Marketing', 'Gate to Galli', S + 'sim-020-gate-to-galli/'), ('Marketing', 'Trace', S + 'sim-015-trace/'), ('Finance', 'Zero-Sum Trading', S + 'sim-002-zero-sum-trading/')], '')]),
]
SUBS = ['All', 'Marketing', 'Strategy', 'Finance', 'Accounting', 'Economics', 'People', 'Operations', 'Ethics and law']
ENGINE = '<svg viewBox="0 0 64 84" width="64" height="84" aria-hidden="true">' + r(8, 20, 48, 54, LED, 12) + r(15, 27, 34, 22, INK, 7) + '<circle cx="25" cy="38" r="4" fill="#7FD8B4"/><circle cx="39" cy="38" r="4" fill="#7FD8B4"/>' + p('M27 44 q5 4 10 0', s='#7FD8B4', w=2.4) + r(14, 55, 36, 8, MAR, 4) + r(6, 72, 52, 7, INK, 3) + p('M32 20 V10', s=INK, w=3) + c(32, 7, 5, MAR) + '</svg>'
def body():
    h = '<section><p class="kicker">All aboard</p><h1 style="font-size:2.1rem">Prof Bit’s Railway</h1><p class="lede narrow">Every station has a business with a problem. Get down where you like. You are the one who decides.</p><p class="muted narrow">The firms, people and numbers are invented, and so is this line: it does not follow a real route.</p><div class="chips noprint" role="group" aria-label="Ride by subject">' + ''.join(f'<button type="button" data-sub="{s}" aria-pressed="{"true" if s == "All" else "false"}">{s}</button>' for s in SUBS) + '</div><p class="muted" id="n" aria-live="polite"></p></section><div class="line"><div class="track" aria-hidden="true"><div class="eng">' + ENGINE + '</div></div><ol class="stops">'
    for k, city, line, firms in ST:
        h += f'<li class="stop" id="{k}"><span class="dot" aria-hidden="true"></span><div class="plat"><svg viewBox="0 0 400 150" aria-hidden="true">{ART[k]}</svg><div class="sign"><h2>{e(city)}</h2><p>{e(line)}</p></div>'
        for firm, what, go, nxt in firms:
            h += f'<div class="firm"><h3>{e(firm)}</h3><p>{e(what)}</p><ul>' + ''.join(f'<li data-s="{e(s)}"><a href="../{u}"><b>{e(s)}</b> {e(t)}</a></li>' for s, t, u in go) + '</ul>' + (f'<p class="nx"><b>Talk about:</b> {e(nxt)}</p>' if nxt else '') + '</div>'
        h += '</div></li>'
    return h + '</ol></div>'
CSS = '''.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.chips button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--ledger);background:#fff;color:var(--ledger);font:inherit;font-weight:600;cursor:pointer}.chips button[aria-pressed=true]{background:var(--ledger);color:#fff}
.line{display:grid;grid-template-columns:64px minmax(0,1fr);gap:14px;max-width:760px;padding-bottom:40px}.track{position:relative;background:linear-gradient(90deg,transparent 18px,#17202A 18px 23px,transparent 23px 41px,#17202A 41px 46px,transparent 46px),repeating-linear-gradient(180deg,#B08A5B 0 7px,transparent 7px 26px);background-size:100% 100%,44px 100%;background-position:0 0,10px 0;background-repeat:no-repeat}
.eng{position:sticky;top:90px;margin-top:20px;filter:drop-shadow(0 4px 5px rgba(23,32,42,.35))}.stops{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:26px}.stop{margin:0;scroll-margin-top:80px;transition:opacity .2s}.stop[hidden]{display:none}
.plat{background:#fff;border:1px solid var(--rule);border-radius:12px;overflow:hidden}.plat>svg{display:block;width:100%;height:auto}.sign{background:#F7D35B;color:#17202A;border-block:3px solid #17202A;padding:8px 18px}.sign h2{margin:0;font-size:1.45rem}.sign p{margin:0}
.firm{padding:14px 18px;border-top:1px solid var(--rule)}.sign+.firm{border-top:0}.firm h3{margin:0 0 2px}.firm p{margin:0}.firm ul{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}.firm li{margin:0}.firm li a{display:block;min-height:44px;padding:10px 14px;border:1px solid var(--ledger);border-radius:8px;text-decoration:none;line-height:1.35}.firm li a:hover{background:#F1F6F3}.firm li b{display:block;font-size:.82rem;color:var(--muted);font-weight:600}.nx{margin-top:10px!important;font-size:.92rem;color:var(--muted)}
@media (max-width:480px){.line{grid-template-columns:44px minmax(0,1fr);gap:10px}.track{background-size:100% 100%,34px 100%;background-position:0 0,5px 0;background-image:linear-gradient(90deg,transparent 11px,#17202A 11px 15px,transparent 15px 29px,#17202A 29px 33px,transparent 33px),repeating-linear-gradient(180deg,#B08A5B 0 7px,transparent 7px 26px)}.eng svg{width:44px;height:58px}}@media print{.track{display:none}.line{display:block}}'''
JS = '''<script>(function(){var B=document.querySelectorAll('[data-sub]');function go(s){var n=0;document.querySelectorAll('.stop').forEach(function(st){var any=false;st.querySelectorAll('.firm').forEach(function(f){var k=0;f.querySelectorAll('li').forEach(function(l){var on=s==='All'||l.dataset.s===s;l.hidden=!on;if(on){k++;n++}});f.hidden=!k;if(k)any=true});st.hidden=!any});document.getElementById('n').textContent=s==='All'?'':n+(n===1?' stop':' stops')+' for '+s+'.'}
B.forEach(function(b){b.onclick=function(){B.forEach(function(x){x.setAttribute('aria-pressed',x===b)});go(b.dataset.sub)}})})();</script>'''
