"""Builds Reality (internal name Pulse), the swipeable current-knowledge cards, from reality/cards/*.json and reality/theories.json.
Run after editing any card:  python3 tools/build_pulse.py   (then python3 tools/seo.py)
Writes (all generated, do not edit by hand):
  assets/data/pulse-index.js     feed data: short fields, the Name the Lens question, search fields
  pulse/data/<id>.json           full card, fetched only when a reader taps Read more
  pulse/data/practice.json       the practice games' content (from reality/practice.json plus every card question)
  pulse/covers/<id>.svg          cover image drawn from the card's own data (no photos, no logos)
  pulse/<slug>/index.html        one static page per card, for sharing, search engines and no-JS readers
  pulse/theory/<slug>/index.html one page per theory, listing its cards
  the crawlable card list inside pulse/index.html (between pulse:list markers)
  pulse/sw.js cache version
It stops with an error if a card breaks the rules in check()."""
import datetime, glob, hashlib, html, json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SEC = 'reality'  # the section's folder and URL path; /pulse/ redirects here
LEGACY = 'pulse'
P = lambda *a: os.path.join(ROOT, *a)
SITE = 'https://aiprof.org.in/'

THEORIES = {k: v for k, v in json.load(open(P(SEC, 'theories.json'))).items() if not k.startswith('_')}
CARDS = [json.load(open(f)) for f in sorted(glob.glob(P(SEC, 'cards', '*.json')))]
_PR = json.load(open(P(SEC, 'practice.json'))); PRACTICE = _PR['theories']; ODD_AVOID = _PR.get('odd_avoid', [])
cat = json.loads(subprocess.check_output(['node', '-e', "global.window=global;require('./assets/data/catalogue.js');console.log(JSON.stringify({sims:AIPROF.sims.map(s=>({id:s.id,href:s.href,title:s.title})),papers:AIPROF.papers}))"], cwd=ROOT))
SIMS = {s['href']: s['title'] for s in cat['sims']}
# Every card leads to the Business Strategies (DSC 16) simulation for the unit of its first theory.
_HREF = {s['id']: s['href'] for s in cat['sims']}
_DSC16 = next(p for g in cat['papers'] for p in g[1] if p['k'] == 'dsc16')
UNIT_SIM = {int(label.split()[-1]): _HREF[ids[0]] for label, ids in _DSC16['units']}

def with_course_sim(c):
    h = UNIT_SIM[THEORIES[c['theories'][0]]['unit']]
    return dict(c, links=dict(c['links'], sims=[h] + [x for x in c['links'].get('sims', []) if x != h]))

TYPES = {  # move_type: (label, cover colour)
    'acquisition': ('Acquisition', '#0C0C0C'), 'market-entry': ('Market entry', '#0C0C0C'), 'demerger': ('Demerger', '#0C0C0C'),
    'restructure': ('Restructure', '#0C0C0C'), 'roadmap': ('Roadmap', '#0C0C0C'), 'pricing': ('Pricing move', '#0C0C0C'),
    'turnaround': ('Turnaround', '#0C0C0C'), 'alliance': ('Joint venture', '#0C0C0C'), 'rebrand': ('Rebrand', '#0C0C0C'),
    'supply-shock': ('Supply shock', '#0C0C0C'), 'industry-data': ('Industry data', '#0C0C0C'), 'operating-model': ('Operating model', '#0C0C0C')}
RESERVED = {'cards', 'covers', 'data', 'theory'}
REQUIRED = ['id', 'slug', 'title', 'company', 'sector', 'region', 'move_date', 'move_type', 'subjects', 'courses', 'level', 'theories',
            'summary_short', 'body', 'fit_limits', 'parallels', 'classic_case', 'quiz', 'visual', 'sources', 'links', 'status', 'verified_by']

def check():
    errs, ids, slugs = [], set(), set()
    for c in CARDS:
        n = c.get('id', '?')
        for k in REQUIRED:
            if k not in c: errs.append(f'{n}: missing {k}')
        if errs: continue
        if not re.fullmatch(r'PUL-\d{4}', c['id']): errs.append(f'{n}: id must look like PUL-0001')
        if c['id'] in ids: errs.append(f'{n}: duplicate id')
        if c['slug'] in slugs or c['slug'] in RESERVED or not re.fullmatch(r'[a-z0-9-]+', c['slug']): errs.append(f'{n}: bad or duplicate slug')
        ids.add(c['id']); slugs.add(c['slug'])
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', c['move_date']): errs.append(f'{n}: move_date must be YYYY-MM-DD')
        if c['move_type'] not in TYPES: errs.append(f'{n}: unknown move_type {c["move_type"]}')
        for t in c['theories']:
            if t not in THEORIES: errs.append(f'{n}: unknown theory {t}')
        if not c['theories']: errs.append(f'{n}: needs at least one theory')
        if len(c['summary_short'].split()) > 65: errs.append(f'{n}: summary_short over 65 words')
        if len(c['parallels']) > 3: errs.append(f'{n}: more than 3 past parallels')
        if not c['fit_limits'].strip(): errs.append(f'{n}: every card needs a line on where the theory stops fitting')
        if len(c['quiz']) != 3 or c['quiz'][0]['kind'] != 'lens': errs.append(f'{n}: needs 3 quiz items, the first of kind "lens"')
        for q in c['quiz']:
            if len(q['options']) != 4 or not 0 <= q['answer'] < 4: errs.append(f'{n}: quiz items need 4 options and a valid answer')
        if not c['sources']: errs.append(f'{n}: needs at least one source')
        for s in c['sources']:
            if not s['url'].startswith('https://'): errs.append(f'{n}: source url must be https')
            if not re.fullmatch(r'\d{4}-\d{2}(-\d{2})?', s['date']): errs.append(f'{n}: source date must be YYYY-MM or YYYY-MM-DD')
        if c.get('quote') and not 0 <= c['quote']['source'] < len(c['sources']): errs.append(f'{n}: quote must point at a source')
        for h in c['links'].get('sims', []):
            if h not in SIMS: errs.append(f'{n}: unknown simulation {h}')
        v = c['visual']
        if v['type'] not in ('stat', 'bars', 'timeline', 'tree') or not v.get('alt'): errs.append(f'{n}: visual needs a known type and alt text')
    for t in THEORIES:
        x = PRACTICE.get(t)
        if not x: errs.append(f'practice.json: no practice items for {t}'); continue
        if len(x['keys']) != 4 or any(not k['term'] or not k['def'] for k in x['keys']): errs.append(f'practice.json {t}: needs 4 keywords with definitions')
        if len(x['fill']) < 2: errs.append(f'practice.json {t}: needs at least 2 fill-ins')
        for f in x['fill']:
            if f['text'].count('___') != 1: errs.append(f'practice.json {t}: a fill-in needs exactly one ___ blank')
        for q in x['fill'] + [x['classic']]:
            if len(q['options']) != 4 or len(set(q['options'])) != 4 or not 0 <= q['answer'] < 4: errs.append(f'practice.json {t}: items need 4 different options and a valid answer')
        if not x['classic'].get('q') or not x['classic'].get('why'): errs.append(f'practice.json {t}: classic case question needs q and why')
    for t in PRACTICE:
        if t not in THEORIES: errs.append(f'practice.json: unknown theory {t}')
    for pr in ODD_AVOID:
        if len(pr) != 2 or any(t not in THEORIES for t in pr): errs.append(f'practice.json: bad odd_avoid pair {pr}')
    terms = [k['term'].lower() for x in PRACTICE.values() for k in x['keys']]
    if len(terms) != len(set(terms)): errs.append('practice.json: a keyword appears under two theories, which breaks Odd one out')
    if errs: sys.exit('Pulse check failed:\n  ' + '\n  '.join(errs))

def e(s): return html.escape(str(s), quote=True)
def fdate(d):
    parts = [int(x) for x in d.split('-')]
    dt = datetime.date(parts[0], parts[1], parts[2] if len(parts) > 2 else 1)
    return dt.strftime('%-d %b %Y') if len(parts) > 2 else dt.strftime('%b %Y')
def units(c): return sorted({x['unit'] for x in c['courses']})
def shuffled(card_id, q_i, n=4):  # stable option order for static pages, so the answer is not always first
    h = hashlib.sha1(f'{card_id}-{q_i}'.encode()).digest()
    return sorted(range(n), key=lambda i: h[i])

# ---------- covers ----------
def wrap(text, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        if cur and len(cur) + 1 + len(w) > width: lines.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    if cur: lines.append(cur)
    return lines
def tspans(lines, x, y, lh):
    return ''.join(f'<tspan x="{x}" y="{y + i * lh}">{e(l)}</tspan>' for i, l in enumerate(lines))
def num(v):
    a = abs(v)
    s = f'{a:,.0f}' if a >= 100 else (f'{a:g}')
    return ('-' if v < 0 else '') + s

SERIF = "Archivo, -apple-system, Segoe UI, Roboto, Noto Sans, sans-serif"
SANS = "-apple-system, Segoe UI, Roboto, Noto Sans, sans-serif"
def cover(c):
    label, bg = TYPES[c['move_type']]
    v, d, W, H = c['visual'], c['visual']['data'], 800, 450
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-labelledby="t">',
           f'<title id="t">{e(v["alt"])}</title>', f'<rect width="{W}" height="{H}" fill="{bg}"/>',
           '<g stroke="#fff" stroke-opacity=".06" stroke-width="1">' + ''.join(f'<path d="M{x} 0 L{x - 300} {H}"/>' for x in range(0, W + 300, 28)) + '</g>',
           f'<circle cx="{W - 70}" cy="70" r="150" fill="#FF4F1F" fill-opacity=".12"/>',
           f'<text x="40" y="58" font-family="{SANS}" font-size="20" font-weight="700" letter-spacing="2" fill="#fff" fill-opacity=".8">{e(label.upper())} · {e(fdate(c["move_date"]).upper())}</text>',
           f'<text x="40" y="{H - 34}" font-family="{SANS}" font-size="22" fill="#fff" fill-opacity=".85">{e(c["company"])}</text>',
           f'<text x="{W - 40}" y="{H - 34}" text-anchor="end" font-family="{SERIF}" font-size="22" font-weight="700" fill="#FF4F1F">Reality</text>']
    if v['type'] == 'stat':
        size = 132 if len(d['value']) <= 6 else 110 if len(d['value']) <= 9 else 92
        out.append(f'<text x="40" y="225" font-family="{SERIF}" font-size="{size}" font-weight="700" fill="#fff">{e(d["value"])}</text>')
        out.append(f'<text font-family="{SANS}" font-size="28" fill="#fff">{tspans(wrap(d["label"], 44), 42, 282, 36)}</text>')
        if d.get('sub'): out.append(f'<text x="42" y="{282 + 36 * len(wrap(d["label"], 44)) + 14}" font-family="{SANS}" font-size="21" fill="#fff" fill-opacity=".75">{e(d["sub"])}</text>')
    elif v['type'] == 'bars':
        items = d['items'][:4]; mx = max(abs(i['value']) for i in items) or 1
        neg = any(i['value'] < 0 for i in items)
        x0, full = (420, 260) if neg else (220, 470)
        out.append(f'<text x="40" y="112" font-family="{SANS}" font-size="20" fill="#fff" fill-opacity=".75">{e(d["unit"])}</text>')
        top, gap = 140, min(62, 230 // len(items))
        for k, it in enumerate(items):
            y = top + k * gap; w = max(6, abs(it['value']) / mx * full)
            x = x0 - w if it['value'] < 0 else x0
            fill = '#9A9AA0' if it['value'] < 0 else '#FF4F1F'
            out.append(f'<text x="40" y="{y + 30}" font-family="{SANS}" font-size="22" fill="#fff">{e(it["label"])}</text>')
            out.append(f'<rect x="{x:.0f}" y="{y + 6}" width="{w:.0f}" height="34" rx="4" fill="{fill}"/>')
            if neg:  # values sit inside the bars so long negative numbers never run off the edge
                tx, anchor = ((x + 10), 'start') if it['value'] < 0 else ((x + w - 10), 'end')
                out.append(f'<text x="{tx:.0f}" y="{y + 31}" text-anchor="{anchor}" font-family="{SERIF}" font-size="24" font-weight="700" fill="#0C0C0C">{num(it["value"])}</text>')
            else:
                out.append(f'<text x="{x + w + 10:.0f}" y="{y + 31}" font-family="{SERIF}" font-size="26" font-weight="700" fill="#fff">{num(it["value"])}</text>')
        if neg: out.append(f'<line x1="{x0}" y1="{top - 4}" x2="{x0}" y2="{top + len(items) * gap}" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>')
    elif v['type'] == 'timeline':
        n = len(d); a, b = (140, 660) if n > 2 else (190, 610); xs = [a + i * ((b - a) / max(1, n - 1)) for i in range(n)] if n > 1 else [400]
        out.append(f'<line x1="{xs[0]}" y1="210" x2="{xs[-1]}" y2="210" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>')
        for x, it in zip(xs, d):
            out.append(f'<circle cx="{x:.0f}" cy="210" r="13" fill="#FF4F1F" stroke="#fff" stroke-width="3"/>')
            out.append(f'<text x="{x:.0f}" y="178" text-anchor="middle" font-family="{SERIF}" font-size="24" font-weight="700" fill="#fff">{e(it["d"])}</text>')
            out.append(f'<text text-anchor="middle" font-family="{SANS}" font-size="20" fill="#fff">{tspans(wrap(it["t"], 16 if n > 2 else 20), round(x), 252, 26)}</text>')
    elif v['type'] == 'tree':
        kids = d['children']; rows = [kids] if len(kids) <= 4 else [kids[:3], kids[3:]]
        out.append(f'<rect x="250" y="88" width="300" height="52" rx="8" fill="#fff"/>')
        out.append(f'<text x="400" y="122" text-anchor="middle" font-family="{SERIF}" font-size="23" font-weight="700" fill="{bg}">{e(d["root"])}</text>')
        for r, row in enumerate(rows):
            n = len(row); bw = min(200, (720 - (n - 1) * 16) / n); total = n * bw + (n - 1) * 16; x0 = (W - total) / 2; y = 196 + r * 92
            out.append(f'<line x1="400" y1="140" x2="400" y2="{y - 18}" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>' if r == 0 else '')
            out.append(f'<line x1="{x0 + bw / 2:.0f}" y1="{y - 18}" x2="{x0 + total - bw / 2:.0f}" y2="{y - 18}" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>')
            for k, name in enumerate(row):
                x = x0 + k * (bw + 16); lines = wrap(name, int(bw / 11))[:2]
                out.append(f'<line x1="{x + bw / 2:.0f}" y1="{y - 18}" x2="{x + bw / 2:.0f}" y2="{y}" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>')
                out.append(f'<rect x="{x:.0f}" y="{y}" width="{bw:.0f}" height="64" rx="8" fill="#fff" fill-opacity=".14" stroke="#FF4F1F" stroke-width="2"/>')
                ly = y + (38 if len(lines) == 1 else 27)
                out.append(f'<text text-anchor="middle" font-family="{SANS}" font-size="19" font-weight="600" fill="#fff">{tspans(lines, round(x + bw / 2), ly, 23)}</text>')
    out.append('</svg>\n')
    return ''.join(out)

# ---------- shared page parts ----------
def head(title, desc, depth, extra=''):
    up = '../' * depth
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#0C0C0C">
<link rel="icon" type="image/svg+xml" href="{up}assets/img/logo-mark.svg?v=20270103">
<link rel="manifest" href="{up}reality/manifest.webmanifest">
<link rel="stylesheet" href="{up}assets/site.css?v=20270103b">
<link rel="stylesheet" href="{up}assets/pulse.css">
<script src="{up}assets/js/pulse-theme.js"></script>
{extra}</head>
<body class="pulse-doc">
<header class="site">
  <div class="wrap bar">
    <a class="wm" href="{up}"><img src="{up}assets/img/logo-mark.svg?v=20270103" alt="" width="28" height="28">The AI Prof</a>
    <button class="menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="nav-primary">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
    </button>
    <nav class="primary" id="nav-primary" aria-label="Primary">
      <a href="{up}students/">Students</a>
      <a href="{up}teachers/">Teachers</a>
      <a href="{up}simulations/">Simulations</a>
      <a href="{up}reality/" aria-current="page">Reality</a>
      <a href="{up}cases/">Cases</a>
      <a href="{up}about/">About</a>
      <a class="join" href="{up}join/">Join class</a>
    </nav>
  </div>
</header>
'''
def foot(depth):
    up = '../' * depth
    return f'''<footer class="site">
  <div class="wrap footer-grid">
    <p>The AI Prof is an initiative for free, practice-based business education. Content <a href="{up}about/#licence">CC BY-NC-SA 4.0</a>, code MIT. Reality cards summarise public reports in our own words and link every source.</p>
    <nav aria-label="Footer">
      <a href="{up}about/#contribute">Contribute</a>
      <a href="{up}about/#licence">Licence</a>
      <a href="{up}about/#privacy">Privacy</a>
      <a href="mailto:hey@aiprof.org.in">Contact</a>
    </nav>
  </div>
</footer>
<script>
document.querySelector('.menu-toggle').addEventListener('click', function(){{
  var n = document.getElementById('nav-primary'), open = n.classList.toggle('open');
  this.setAttribute('aria-expanded', open);
}});
</script>
</body>
</html>
'''

def theory_chips(c, up):
    return ''.join(f'<a class="p-chip" href="{up}reality/theory/{t}/">{e(THEORIES[t]["name"])}</a>' for t in c['theories'])

def source_list(c):
    li = []
    for s in c['sources']:
        kind = {'company': 'Company source', 'data': 'Data', 'news': 'News report'}.get(s['kind'], 'Source')
        li.append(f'<li><a href="{e(s["url"])}" rel="noopener" target="_blank">{e(s["title"])}</a>, {e(s["publisher"])}, {e(fdate(s["date"]))}. <span class="p-muted">{kind}.</span></li>')
    return '<ol class="p-sources">' + ''.join(li) + '</ol>'

def card_page(c):
    up = '../../'
    units_txt = ', '.join(f'Unit {u}' for u in units(c))
    desc = c['summary_short'] if len(c['summary_short']) <= 160 else c['summary_short'][:157].rsplit(' ', 1)[0] + '...'
    b = [head(f'{c["title"]}: Reality card for strategy classes — The AI Prof', desc, 2)]
    b.append(f'<main class="wrap p-article">\n<p class="p-crumb"><a href="../">Reality</a> · {e(TYPES[c["move_type"]][0])} · DSC 16 Business Strategies, {units_txt}</p>')
    b.append(f'<article>\n<img class="p-cover" src="../covers/{c["id"].lower()}.svg" alt="{e(c["visual"]["alt"])}" width="800" height="450">')
    b.append(f'<h1>{e(c["title"])}</h1>\n<p class="p-meta">{e(c["company"])} · {e(c["sector"])} · {e(c["region"])} · Move date {e(fdate(c["move_date"]))}</p>')
    b.append(f'<p class="p-lede">{e(c["summary_short"])}</p>\n<div class="p-chips">{theory_chips(c, up)}</div>')
    b += [f'<p>{e(p)}</p>' for p in c['body']]
    if c.get('quote'):
        q = c['quote']; s = c['sources'][q['source']]
        b.append(f'<blockquote class="p-quote"><p>“{e(q["text"])}”</p><footer>{e(q["who"])}, quoted in <a href="{e(s["url"])}" rel="noopener" target="_blank">{e(s["publisher"])}</a></footer></blockquote>')
    b.append(f'<h2>Where the theory stops fitting</h2>\n<p>{e(c["fit_limits"])}</p>')
    if c['parallels']:
        b.append('<h2>Then and now</h2>\n<ul class="p-parallels">' + ''.join(f'<li><b>{p["year"]}</b> {e(p["text"])}</li>' for p in c['parallels']) + '</ul>')
    b.append(f'<h2>Classic case</h2>\n<p>{e(c["classic_case"])}</p>')
    b.append('<h2>Check yourself</h2>\n<ol class="p-static-quiz">')
    for i, q in enumerate(c['quiz']):
        order = shuffled(c['id'], i)
        opts = ''.join(f'<li>{e(q["options"][k])}</li>' for k in order)
        b.append(f'<li><p>{e(q["q"])}</p><ol type="a">{opts}</ol><details><summary>Show answer</summary><p><b>{e(q["options"][q["answer"]])}.</b> {e(q["why"])}</p></details></li>')
    b.append('</ol>')
    sims = c['links'].get('sims', [])
    if sims:
        b.append('<h2>Practise the idea</h2>\n<ul>' + ''.join(f'<li><a href="{up}{h}">{e(SIMS[h])}</a>, a free simulation</li>' for h in sims) + '</ul>')
    b.append(f'<h2>Sources</h2>\n{source_list(c)}')
    b.append(f'<p class="p-muted p-note">Written in our own words from the sources above. Past parallels and classic cases are general background and are not yet individually sourced. Card {c["id"]}; second check: {e(c["verified_by"])}. Spotted an error? <a href="mailto:hey@aiprof.org.in?subject=Reality%20{c["id"]}">Tell us</a>.</p>')
    b.append(f'<p><a class="cta" href="../?card={c["id"]}">Open in the swipe feed</a></p>\n</article>\n</main>')
    b.append(foot(2))
    return '\n'.join(b)

def theory_page(slug, cards):
    t = THEORIES[slug]; up = '../../../'
    desc = f'{t["name"]}: recent business moves that show the idea at work, each with sources, a quiz and where the theory stops fitting.'
    b = [head(f'{t["name"]} in recent business moves — Reality, The AI Prof', desc, 3)]
    b.append(f'<main class="wrap p-article">\n<p class="p-crumb"><a href="../../">Reality</a> · Theory · DSC 16 Unit {t["unit"]}</p>\n<h1>{e(t["name"])}</h1>\n<p class="p-lede">{e(t["line"])}</p>')
    b.append(f'<p><a class="cta" href="../../?theory={slug}">Swipe these cards</a></p>\n<ul class="p-list">')
    for c in cards:
        b.append(f'<li><a href="../../{c["slug"]}/"><img src="../../covers/{c["id"].lower()}.svg" alt="" width="160" height="90" loading="lazy"><span><b>{e(c["title"])}</b><br><span class="p-muted">{e(c["company"])} · {e(fdate(c["move_date"]))}</span></span></a></li>')
    b.append('</ul>\n</main>')
    b.append(foot(3))
    return '\n'.join(b)

def static_list(cards):
    out = ['<!-- static list for crawlers and no-JS visitors; the swipe feed replaces it on load -->', '<ul class="p-list">']
    for c in cards:
        out.append(f'<li><a href="{c["slug"]}/"><img src="covers/{c["id"].lower()}.svg" alt="" width="160" height="90" loading="lazy"><span><b>{e(c["title"])}</b><br><span class="p-muted">{e(c["company"])} · {e(fdate(c["move_date"]))}</span></span></a></li>')
    out.append('</ul>')
    return '\n'.join(out)

def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w').write(text)

REDIRECT = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="aiprof-redirect" content="reality">
<meta name="robots" content="noindex">
<title>Pulse is now Reality — The AI Prof</title>
<link rel="canonical" href="https://aiprof.org.in/reality/{path}">
<meta http-equiv="refresh" content="0; url={to}">
<script>location.replace('{to}' + location.search + location.hash);</script>
</head>
<body>
<p>Pulse is now called Reality. <a href="{to}">Open the new page</a>.</p>
</body>
</html>
'''
LEGACY_SW = '''/* Pulse moved to /reality/. This retires the old service worker for anyone who installed it. Generated by tools/build_pulse.py. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('pulse-') === 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.registration.unregister(); }));
});
'''
def legacy_redirects(cards, theories):
    """Old /pulse/ links keep working: each old page sends the reader to its /reality/ twin."""
    for f in glob.glob(P(LEGACY, '**', 'index.html'), recursive=True):
        if 'name="aiprof-redirect"' in open(f).read(): os.remove(f)
    write(P(LEGACY, 'index.html'), REDIRECT.format(path='', to='../reality/'))
    for c in cards: write(P(LEGACY, c['slug'], 'index.html'), REDIRECT.format(path=c['slug'] + '/', to='../../reality/' + c['slug'] + '/'))
    for t in theories: write(P(LEGACY, 'theory', t, 'index.html'), REDIRECT.format(path='theory/' + t + '/', to='../../../reality/theory/' + t + '/'))
    write(P(LEGACY, 'sw.js'), LEGACY_SW)

def stamp_assets(ver):
    """Add ?v=<build> to the section's own CSS and JS so phones never pair new pages with an old cached stylesheet."""
    for f in glob.glob(P(SEC, 'index.html')) + glob.glob(P(SEC, '*', 'index.html')) + glob.glob(P(SEC, 'theory', '*', 'index.html')):
        s = open(f).read()
        t = re.sub(r'(assets/(?:pulse\.css|js/pulse\.js|js/pulse-theme\.js|data/pulse-index\.js))(?:\?v=[0-9a-z]+)?"', r'\1?v=' + ver + '"', s)
        if t != s: open(f, 'w').write(t)

def main():
    check()
    cards = sorted([with_course_sim(c) for c in CARDS if c['status'] == 'published'], key=lambda c: c['move_date'], reverse=True)
    # clean generated output so a removed card leaves nothing behind
    for f in glob.glob(P(SEC, 'data', '*.json')) + glob.glob(P(SEC, 'covers', '*.svg')): os.remove(f)
    for f in glob.glob(P(SEC, '*', 'index.html')) + glob.glob(P(SEC, 'theory', '*', 'index.html')):
        if open(f).read().find('<body class="pulse-doc">') >= 0: os.remove(f)
    used = {}
    idx = []
    for c in cards:
        write(P(SEC, 'covers', c['id'].lower() + '.svg'), cover(c))
        full = dict(c); full['theory_names'] = {t: THEORIES[t]['name'] for t in c['theories']}
        full['sim_titles'] = {h: SIMS[h] for h in c['links'].get('sims', [])}
        full['type_label'] = TYPES[c['move_type']][0]
        write(P(SEC, 'data', c['id'].lower() + '.json'), json.dumps(full, ensure_ascii=False, separators=(',', ':')))
        write(P(SEC, c['slug'], 'index.html'), card_page(c))
        for t in c['theories']: used.setdefault(t, []).append(c)
        lens = c['quiz'][0]; src = c['sources'][0]
        idx.append({'id': c['id'], 'slug': c['slug'], 'title': c['title'], 'company': c['company'], 'sector': c['sector'], 'date': c['move_date'],
                    'type': c['move_type'], 'typeLabel': TYPES[c['move_type']][0], 'color': TYPES[c['move_type']][1], 'units': units(c), 'theories': c['theories'], 'subjects': c['subjects'],
                    'summary': c['summary_short'], 'alt': c['visual']['alt'], 'sim': {'href': c['links']['sims'][0], 'title': SIMS[c['links']['sims'][0]]}, 'src': {'publisher': src['publisher'], 'date': src['date']}, 'nsrc': len(c['sources']),
                    'lens': {'q': lens['q'], 'options': lens['options'], 'answer': lens['answer'], 'why': lens['why']}})
    for t, cs in used.items(): write(P(SEC, 'theory', t, 'index.html'), theory_page(t, cs))
    th = {k: {'name': v['name'], 'unit': v['unit']} for k, v in THEORIES.items() if k in used}
    data = json.dumps({'built': datetime.date.today().isoformat(), 'theories': th, 'types': {k: v[0] for k, v in TYPES.items()}, 'cards': idx}, ensure_ascii=False, separators=(',', ':'))
    write(P('assets', 'data', 'pulse-index.js'), '/* Generated by tools/build_pulse.py from pulse/cards/*.json. Do not edit by hand. */\nwindow.PULSE=' + data + ';\n')
    # practice games: keywords, fill-ins and classic cases per theory, plus every card question for the mixed quiz
    prac = {'theories': {t: dict(PRACTICE[t], name=v['name'], unit=v['unit'], line=v['line']) for t, v in THEORIES.items()},
            'cardq': [{'id': c['id'], 'title': c['title'], 'units': units(c), 'theory': c['theories'][0], 'q': q['q'], 'options': q['options'], 'answer': q['answer'], 'why': q['why']}
                      for c in cards for q in c['quiz']], 'oddAvoid': ODD_AVOID}
    pdata = json.dumps(prac, ensure_ascii=False, separators=(',', ':'))
    write(P(SEC, 'data', 'practice.json'), pdata)
    feed = P(SEC, 'index.html'); s = open(feed).read()
    s = re.sub(r'<!-- pulse:list:start -->.*?<!-- pulse:list:end -->', '<!-- pulse:list:start -->\n' + static_list(cards) + '\n<!-- pulse:list:end -->', s, count=1, flags=re.S)
    open(feed, 'w').write(s)
    ver = hashlib.sha1(data.encode() + pdata.encode() + b''.join(open(f, 'rb').read() for f in [P('assets', 'js', 'pulse.js'), P('assets', 'pulse.css')] + sorted(glob.glob(P(SEC, 'covers', '*.svg'))))).hexdigest()[:10]
    sw = P(SEC, 'sw.js'); s = open(sw).read()
    open(sw, 'w').write(re.sub(r"var VERSION = '[^']*';", f"var VERSION = 'pulse-{ver}';", s, count=1))
    stamp_assets(ver)
    legacy_redirects(cards, used)
    print(f'reality: {len(cards)} cards, {len(used)} theory pages, cache pulse-{ver}')

if __name__ == '__main__':
    main()
