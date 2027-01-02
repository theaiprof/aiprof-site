"""Draws the visual version of CASE-002. Our own drawings, no words inside the pictures, so the text can be translated.
Run: python3 tools/visual/four_point_six_stars.py  ->  cases/four-point-six-stars/visual.html   Code MIT; drawings and text CC BY-NC-SA 4.0."""
import html, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
INK, LED, MAR, PAP, SOFT, MUT, RED, WH = '#0C0C0C', '#0C0C0C', '#FF4F1F', '#F4F4F1', '#DEDEDA', '#55575C', '#9B2C2C', '#fff'
R = lambda x, y, w, h, f, r=0, s='', o='': f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}"' + (f' stroke="{s}" stroke-width="4"' if s else '') + o + '/>'
C = lambda x, y, r, f, o='': f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"{o}/>'
P = lambda d, f='none', s=INK, w=4, o='': f'<path d="{d}" fill="{f}"' + (f' stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if s else '') + o + '/>'
def star(x, y, r, f=MAR):
    import math
    pts = ' '.join(f'{x + (r if i % 2 == 0 else r * .45) * math.sin(i * math.pi / 5):.1f},{y - (r if i % 2 == 0 else r * .45) * math.cos(i * math.pi / 5):.1f}' for i in range(10))
    return f'<polygon points="{pts}" fill="{f}"/>'
def person(who, x, y, k=1.0, mood='calm', look=0, arm='', flip=False):
    """Half figure. Origin: chin centre. mood: calm, worry, firm, sad, smile. arm: chin, scratch, stop, hold"""
    skin, hair, top = {'meher': ('#B97A4E', '#1B1416', MAR), 'dev': ('#9A623C', '#141414', LED), 'aniket': ('#C48A5C', '#231A17', '#2B3A4E'), 'user': ('#A86C44', '#1B1416', '#7A4B6B')}[who]
    g = ''
    if who == 'meher': g += P('M-46 -62 C-56 -10 -52 36 -40 52 L40 52 C52 36 56 -10 46 -62Z', hair, '') + C(0, -122, 21, hair)
    if who == 'user': g += P('M-46 -62 C-54 0 -50 40 -44 60 L44 60 C50 40 54 0 46 -62Z', hair, '')
    g += P('M-92 170 C-92 74 -62 46 -20 38 L20 38 C62 46 92 74 92 170Z', top, '')
    g += P('M-17 -16 L-17 40 Q0 58 17 40 L17 -16Z', skin, '') + P('M-17 4 Q0 20 17 4 L17 14 Q0 30 -17 14Z', '#000', '', o=' opacity=".12"')
    if who == 'aniket': g += P('M-20 38 L0 74 L20 38 L30 44 L6 112 L-6 112 L-30 44Z', WH, '') + P('M-34 44 L-8 118 M34 44 L8 118', s=INK, w=4)
    if who == 'dev': g += P('M-24 38 Q0 64 24 38', s=WH, w=5) + P('M-62 58 L-54 168 M62 58 L54 168', s=INK, w=9)
    if who == 'meher': g += P('M-26 40 Q0 78 26 40', s=WH, w=5) + P('M-64 52 C-30 90 -20 130 -26 170 L-62 170 C-60 120 -70 90 -78 66Z', LED, '')
    g += C(-43, -46, 9, skin) + C(43, -46, 9, skin)
    g += P('M-42 -58 C-42 -20 -26 0 0 0 C26 0 42 -20 42 -58 C42 -92 24 -104 0 -104 C-24 -104 -42 -92 -42 -58Z', skin, '')
    if who == 'aniket': g += P('M-42 -52 C-42 -12 -26 4 0 4 C26 4 42 -12 42 -52 C36 -36 28 -32 16 -32 Q0 -38 -16 -32 C-28 -32 -36 -36 -42 -52Z', hair, '')
    g += {'meher': P('M-45 -54 C-50 -104 -22 -114 0 -112 C22 -114 50 -104 45 -54 C40 -78 24 -90 -4 -92 C-24 -88 -38 -76 -45 -54Z', hair, '') + C(-44, -34, 4, MAR) + C(44, -34, 4, MAR),
          'dev': ''.join(C(a, b, 15, hair) for a, b in ((-34, -88), (-18, -102), (2, -106), (22, -101), (36, -87), (-42, -72), (42, -72))),
          'aniket': P('M-44 -56 C-48 -104 -20 -116 6 -112 C36 -110 48 -88 44 -56 C38 -76 30 -84 18 -86 C-2 -82 -26 -84 -36 -76Z', hair, ''),
          'user': P('M-46 -50 C-50 -104 -20 -114 0 -110 C22 -114 50 -104 46 -50 C40 -76 18 -88 0 -90 C-18 -88 -40 -76 -46 -50Z', hair, '')}[who]
    ex = look * 4
    for s in (-1, 1):
        g += f'<ellipse cx="{s*17}" cy="-52" rx="8" ry="6.5" fill="#fff"/>' + C(s * 17 + ex, -52, 4.2, INK)
        a, b = {'worry': (-68, -76), 'sad': (-68, -76), 'firm': (-74, -66), 'calm': (-71, -71), 'smile': (-73, -74)}[mood]
        g += P(f'M{s*27} {a} L{s*9} {b}', s=hair, w=4.5)
    g += P(f'M{ex*.6} -46 q4 12 -3 14', s='#000', w=2.5, o=' opacity=".35"')
    m = {'calm': 'M-9 -19 L9 -19', 'worry': 'M-10 -16 Q0 -22 10 -16', 'sad': 'M-11 -14 Q0 -24 11 -14', 'firm': 'M-10 -18 L10 -20', 'smile': 'M-12 -22 Q0 -10 12 -22'}[mood]
    g += P(m, s='#5B1F1F' if who != 'aniket' else '#E9C9B0', w=4)
    if who == 'dev': g += P('M-29 -60 h23 v17 h-23Z M6 -60 h23 v17 h-23Z M-6 -54 h12', s=WH, w=3)
    hand = lambda a, b: C(a, b, 15, skin)
    if arm == 'chin': g += P('M78 150 Q74 90 24 14', s=top, w=30) + hand(18, 6)
    if arm == 'scratch': g += P('M84 150 Q104 40 46 -72', s=top, w=28) + hand(42, -80) + P('M24 -94 l-9 -13 M36 -103 l-4 -15 M50 -105 l4 -14', s=RED, w=4)
    if arm == 'stop': g += P('M80 150 Q120 110 124 56', s=top, w=30) + P('M112 50 v-30 M122 48 v-38 M132 48 v-36 M142 52 v-26', s=skin, w=9) + R(107, 36, 40, 28, skin, 10)
    if arm == 'hold': g += P('M-80 150 Q-60 118 -22 112 M80 150 Q60 118 22 112', s=top, w=28) + hand(-20, 110) + hand(20, 110)
    return f'<g transform="translate({x} {y}) scale({-k if flip else k} {k})">{g}</g>'
def bottle(x, y, k=1): return f'<g transform="translate({x} {y}) scale({k})">' + R(-14, -92, 28, 22, INK, 5) + R(-10, -72, 20, 14, SOFT) + R(-30, -60, 60, 100, LED, 12) + R(-30, -30, 60, 40, PAP) + P('M0 6 C-16 -6 -10 -22 0 -26 C10 -22 16 -6 0 6Z', LED, '') + '</g>'
def room(wall, floor='#CFC7B6'): return R(0, 0, 480, 360, wall) + R(0, 292, 480, 68, floor)
def phone(x, y, w, h, inner=''): return R(x, y, w, h, INK, 22) + R(x + 9, y + 14, w - 18, h - 28, WH, 10) + inner
stars = lambda x, y, n, r=13, gap=30, f=MAR: ''.join(star(x + i * gap, y, r, f) for i in range(n))
def cal(x, y):  # nine days left, shown as squares
    g = R(x, y, 116, 104, WH, 6, INK) + R(x, y, 116, 24, RED, 6)
    for i in range(12): g += R(x + 12 + (i % 4) * 24, y + 34 + (i // 4) * 22, 17, 15, MAR if i == 11 else SOFT if i > 1 else '#8d96a0', 3)
    return g
A = {}
A['desk'] = ('Meher at her desk, looking worried at a laptop. A calendar on the wall has nine days left before a marked date.',
    room('#EFE6D2') + cal(40, 40) + R(330, 46, 104, 120, '#BFD3CB', 6, INK) + P('M382 46 v120 M330 106 h104') + person('meher', 246, 176, 1, 'worry', -1) + bottle(404, 288, .8) + R(0, 306, 480, 54, '#8A5A34') + P('M96 306 L112 226 H238 L222 306Z', '#2B3A4E', '') + R(80, 302, 160, 9, INK, 4))
A['page'] = ('A phone shows a hair oil with a row of stars. A dashed line marks the level needed, just below the top star bar.',
    R(0, 0, 480, 360, '#DCE6E0') + phone(56, 26, 176, 308, bottle(144, 168, 1.05) + stars(84, 246, 4, 14) + star(204, 246, 14, SOFT) + f'<clipPath id="h"><rect x="190" y="230" width="17" height="32"/></clipPath><g clip-path="url(#h)">{star(204, 246, 14)}</g>' + R(82, 278, 124, 26, MAR, 6))
    + R(300, 60, 54, 244, WH, 8, INK) + R(303, 92, 48, 209, LED) + P('M284 104 H440', s=RED, w=5, o=' stroke-dasharray="12 9"') + P('M404 176 V122 M388 140 L404 120 L420 140', s=INK, w=6))
A['offer'] = ('A shadowy hand offers a bag spilling five-pointed stars, with coins beside it.',
    R(0, 0, 480, 360, '#2B3A4E') + P('M480 250 C400 230 330 214 268 214 C240 214 238 240 262 246 L330 262 C380 290 430 312 480 316Z', '#0C0C0C', '') + P('M150 130 C96 176 92 276 160 292 H262 C322 276 318 176 268 130Z', MAR, '') + P('M150 130 C180 110 240 110 268 130 C240 146 180 146 150 130Z', '#B97716', '') + ''.join(star(a, b, r, '#FFE2A6') for a, b, r in ((190, 112, 20), (232, 92, 24), (268, 120, 16), (150, 84, 14), (300, 72, 15), (110, 128, 12), (206, 54, 13))) + star(208, 214, 34, PAP) + ''.join(R(48 - i % 2 * 4, 306 - i * 13, 66, 11, '#C9CED4', 5) for i in range(5)))
A['dev'] = ('Dev, a young intern in glasses, stands at the door holding a laptop, looking nervous. Meher turns towards him.',
    room('#EFE6D2') + R(272, 40, 172, 320, '#8A5A34') + R(286, 54, 144, 306, '#F9EFD9') + person('dev', 358, 206, .92, 'worry', -1, 'hold') + R(306, 300, 104, 50, '#2B3A4E', 6, INK) + C(340, 308, 11, '#9A623C') + C(378, 308, 11, '#9A623C') + person('meher', 112, 196, 1.05, 'calm', 1))
A['nights'] = ('A bar chart of reviews by night. Most nights are low; three nights in a row shoot up, coloured red.',
    R(0, 0, 480, 360, '#0C0C0C') + R(28, 26, 424, 290, WH, 10) + P('M62 280 H424 M62 280 V54', s=MUT) + ''.join(R(76 + i * 26, 280 - h, 17, h, RED if h > 100 else LED, 3) for i, h in enumerate((12, 18, 10, 16, 14, 206, 224, 190, 15, 20, 13, 18, 14))) + C(236, 40, 0, RED) + P('M196 60 C176 48 176 300 196 292 M292 60 C312 48 312 300 292 292', s=RED, w=4, o=' stroke-dasharray="8 8"') + C(382, 96, 20, '#F3E3C3') + P('M382 80 A20 20 0 1 0 398 108 A26 26 0 0 1 382 80Z', MAR, ''))
A['invoice'] = ('An old paper invoice pulled from a file, with a row of stars and a paid stamp.',
    R(0, 0, 480, 360, '#CFC7B6') + P('M40 130 H190 L212 156 H440 V336 H40Z', '#B97716', '') + '<g transform="rotate(-5 240 160)">' + R(118, 14, 244, 262, WH, 4, INK) + R(140, 36, 96, 14, INK, 3) + ''.join(R(140, 66 + i * 20, w, 8, SOFT, 3) for i, w in enumerate((190, 164, 178))) + stars(156, 144, 5, 13, 32) + R(140, 170, 200, 3, INK) + R(262, 182, 78, 14, INK, 3) + '</g><g transform="rotate(-18 200 250)">' + R(158, 178, 96, 42, 'none', 8, RED) + P('M186 200 l11 11 l28 -24', s=RED, w=7) + '</g>' + P('M40 232 H440 V336 H40Z', MAR, ''))
A['buried'] = ('A tall stack of cards with stars presses down on a few cards marked with red exclamation signs at the bottom.',
    R(0, 0, 480, 360, '#DCE6E0') + ''.join(R(108 + (i % 3) * 6, 26 + i * 34, 252, 40, WH, 8, INK) + stars(136 + (i % 3) * 6, 46 + i * 34, 5, 10, 24) for i in range(6)) + ''.join(R(96 + i * 14, 252 + i * 30, 270, 36, '#F4D9D6', 8, RED) + P(f'M{120 + i*14} {260 + i*30} v7', s=RED, w=5) + C(120 + i * 14, 276 + i * 30, 3, RED) + R(146 + i * 14, 262 + i * 30, 170, 7, '#D59C97', 3) for i in range(3)) + P('M420 60 V214 M400 192 L420 216 L440 192', s=RED, w=7))
A['rash'] = ('A customer with a red patch near her hairline scratches her head. The oil bottle stands beside her.',
    room('#E9D9DF') + R(262, 20, 180, 250, '#F7F1F3', 90, INK) + person('user', 216, 190, 1.15, 'sad', 1, 'scratch') + P('M238 92 c10 -8 22 -2 22 8 c-2 10 -18 12 -24 4Z', '#C6463F', '', o=' opacity=".75"') + bottle(394, 302, 1) + R(330, 338, 130, 22, '#8A5A34'))
A['door'] = ('Aniket, the founder, closes the glass door of his office. Meher stands inside with him.',
    room('#D9DEE4') + R(20, 24, 186, 270, '#BFD3CB', 4, INK) + P('M50 250 L120 70 M90 260 L160 90', s=WH, w=7, o=' opacity=".7"') + R(192, 24, 14, 270, INK) + C(182, 214, 8, MAR) + person('aniket', 214, 192, 1, 'calm', 1) + person('meher', 372, 196, 1, 'worry', -1))
A['wait'] = ('Aniket raises an open palm, looking firm. Behind him, eleven small figures stand in a row.',
    R(0, 0, 480, 360, '#C9D3DC') + ''.join(C(36 + i * 41, 58, 11, '#7F93A8') + P(f'M{20 + i*41} 100 C{20 + i*41} 72 {52 + i*41} 72 {52 + i*41} 100Z', '#7F93A8', '') for i in range(11)) + person('aniket', 214, 240, 1.15, 'firm', 0, 'stop'))
A['silence'] = ('Dev sits alone behind glass, looking down at his closed laptop, while two figures talk in the lit office behind.',
    R(0, 0, 480, 360, '#3A4656') + R(254, 40, 196, 190, '#F2D9A6', 4, INK) + '<g opacity=".85">' + person('aniket', 304, 145, .5, 'firm', 1) + person('meher', 400, 145, .5, 'worry', -1) + '</g>' + P('M352 40 v190', s=INK) + person('dev', 134, 196, 1.08, 'sad', 0) + R(0, 312, 480, 48, '#222B36') + R(74, 300, 130, 13, '#8D96A0', 5))
A['choice'] = ('Night. Meher sits thinking, chin on hand, before four doors of different colours.',
    R(0, 0, 480, 360, '#1D2833') + ''.join(R(26 + i * 116, 40, 80, 150, f, 5, PAP) + C(94 + i * 116, 118, 5, PAP) for i, f in enumerate((RED, MUT, LED, MAR))) + R(0, 190, 480, 170, '#2B3A4E') + person('meher', 240, 284, .72, 'worry', 0, 'chin'))
PANELS = [
 ('desk', 'Pune. Nine days to the festive sale.', [('Narrator', 'Meher Contractor runs marketing at Ritham Botanics. It sells one product well: a herbal hair oil at ₹449.')]),
 ('page', 'Only products rated 4.5 or higher go on the sale’s front page.', [('Narrator', 'The oil shows 4.6. On the front page, the team expects 9,000 orders. Off it, 3,500.')]),
 ('offer', 'Monday. A message from an agency called ReviewLift.', [('ReviewLift', '1,200 new five-star reviews. ₹110 each. From real accounts, spread over a week.')]),
 ('dev', 'She is about to delete it when the intern knocks.', [('Dev', 'Ma’am, can I speak to you alone?')]),
 ('nights', 'Dev has been sorting reviews for a college project.', [('Dev', '900 five-star reviews came on the same few nights in March. Many have the same spelling mistakes.')]),
 ('invoice', 'An old invoice explains it.', [('Meher', 'The last marketing head bought them. From ReviewLift.')]),
 ('buried', 'There are 1,100 genuine reviews too.', [('Dev', '44 of them talk about itching or a rash. You can’t see them. The five-star ones push them down.')]),
 ('rash', 'Somewhere, someone is still using the oil.', [('A genuine review', 'Smells nice. But my scalp has been itching since the second week.')]),
 ('door', 'Meher takes it to Aniket, the founder. He closes the door.', [('Aniket', 'Everybody does this. We didn’t order those reviews. The last person did.')]),
 ('wait', 'Eleven people are on salary. Investors are looking at that 4.6 next month.', [('Aniket', 'Don’t buy new ones. Leave the old ones alone. After the sale, we clean up quietly.')]),
 ('silence', 'He pauses.', [('Aniket', 'And please ask Dev to finish his project on something else.')]),
 ('choice', 'That night, Meher lists four choices.', [('Narrator', 'Buy. Wait. Come clean. Dilute. Every door costs someone something.')]),
]
CHOICES = [('A', 'Buy', 'Take ReviewLift’s offer and secure the front page.'), ('B', 'Wait', 'Say nothing now. Clean up after the sale.'), ('C', 'Come clean', 'Report the 900 reviews to the marketplace now, and look into the rash complaints.'), ('D', 'Dilute', 'Offer every past buyer ₹50 off for an honest review, good or bad, and say so openly.')]
e = html.escape
def panel(i, k, cap, say):
    alt, art = A[k]
    s = ''.join(f'<p class="say {"nar" if w == "Narrator" else ""}">' + ('' if w == 'Narrator' else f'<b>{e(w)}</b> ') + f'{e(t)}</p>' for w, t in say)
    return f'<figure class="pn" id="p{i}"><p class="cap"><span>{i}</span>{e(cap)}</p><svg viewBox="0 0 480 360" role="img" aria-label="{e(alt, quote=True)}">{art}</svg>{s}</figure>'
page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Four point six stars: visual case — The AI Prof</title>
<meta name="description" content="A business ethics case told in twelve pictures: bought reviews, hidden complaints and a founder who wants to wait. Free, no login.">
<link rel="icon" type="image/svg+xml" href="../../assets/img/logo-mark.svg?v=20270103">
<link rel="stylesheet" href="../../assets/sim.css?v=20270104">
<style>
header,main,footer{{max-width:1000px}}main{{padding-bottom:28px}}
.strip{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;margin:18px 0}}
.pn{{margin:0;background:#fff;border:3px solid var(--ink);border-radius:6px;overflow:hidden;display:flex;flex-direction:column}}
.pn svg{{display:block;width:100%;height:auto;border-block:3px solid var(--ink)}}
.cap{{margin:0;padding:9px 12px;background:#FBEFD6;font-weight:600;line-height:1.35;display:flex;gap:10px;flex:0 0 auto}}
.cap span{{flex:none;color:var(--ledger);font-variant-numeric:tabular-nums}}
.say{{margin:12px;padding:10px 14px;border:2px solid var(--ink);border-radius:16px;line-height:1.45}}
.say b{{display:block;font-size:.82rem;color:var(--ledger)}}.say.nar{{border:0;padding:0 2px}}
.ch{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px;margin:12px 0}}
.ch label{{display:block;background:#fff;border:2px solid var(--muted);border-radius:8px;padding:12px 14px;cursor:pointer}}
.ch label:has(input:checked){{border-color:var(--ledger);background:#FFF3EF;box-shadow:inset 0 0 0 1px var(--ledger)}}.ch label:has(input:focus-visible){{outline:3px solid var(--marigold);outline-offset:2px}}
.ch input{{width:18px;height:18px;accent-color:var(--ledger);vertical-align:-3px;margin:0 6px 0 0}}.ch b{{font-size:1.05rem}}.ch span{{display:block;margin-top:4px}}
main li{{margin-bottom:8px}}textarea{{width:100%;min-height:90px;font:inherit;padding:10px;border:1px solid var(--muted);border-radius:4px}}
@media print{{.noprint{{display:none!important}}.strip{{grid-template-columns:1fr 1fr 1fr;gap:10px}}.pn{{break-inside:avoid;font-size:10pt}}}}
</style>
</head>
<body>
<header><a class="wm" href="../../">The AI Prof</a>
<p class="sub"><a href="../">Cases</a> / <a href="./">CASE-002, text version</a> · <button class="noprint" style="min-height:44px;padding:0 14px" onclick="window.print()">Print</button></p>
<h1 style="width:100%;margin-top:8px">Four point six stars</h1></header>
<main>
<p><span class="tag">Invented company</span> <span class="tag">Dilemma case</span> <span class="tag">Visual version</span></p>
<p class="note">Read time: about 4 minutes. Ritham Botanics, ReviewLift, the people and the numbers are invented.</p>
<div class="strip">
{"".join(panel(i + 1, *p) for i, p in enumerate(PANELS))}
</div>
<h2>What should Meher do?</h2>
<p>Choose before you talk to anyone.</p>
<div class="ch" role="radiogroup" aria-label="Meher’s four choices">{"".join(f'<label><input type="radio" name="c" value="{k}"><b>{k}. {e(t)}</b><span>{e(d)}</span></label>' for k, t, d in CHOICES)}</div>
<label for="why"><b>Your reason, in two sentences</b></label>
<textarea id="why"></textarea>
<p class="note">Nothing here is saved or sent. Print the page if your teacher wants a copy.</p>
<h2>Questions</h2>
<ol>
<li>900 of the 2,000 reviews are fake, and each gives five stars. The page shows 4.6. What do genuine buyers give the oil?</li>
<li>Who is harmed if Meher waits until after the sale? Point to the panel that shows it.</li>
<li>Aniket gives three reasons. Which is the strongest? Answer it.</li>
<li>“The last person did it.” Is that a defence? The rules are in the <a href="./">text version</a>, Exhibit 3.</li>
<li>What does the company owe Dev?</li>
<li>Draw or describe panel 13: the next morning.</li>
</ol>
<p class="note"><b>Fits:</b> DSC 13 Business Ethics and Governance, Units 1 and 2 · DSC 14 Legal Aspects of Business, Unit 4 · DSC 15 New Age Marketing, Unit 3. <b>Cite as:</b> The AI Prof, “Four point six stars”, CASE-002, visual version, 2026. Story and drawings licensed <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. Any likeness to a real business or person is by chance. Not legal advice.</p>
<p class="noprint"><a href="../">All cases</a> · Teacher? <a href="teaching-note.html">Teaching plan and resources</a> (teacher code needed)</p>
</main>
<footer>The AI Prof · aiprof.org.in</footer>
</body>
</html>
'''
open(os.path.join(ROOT, 'cases/four-point-six-stars/visual.html'), 'w').write(page); print(len(page) // 1024, 'KB')
