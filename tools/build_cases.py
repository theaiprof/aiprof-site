"""Builds the case pages. Run after editing a case, then tools/teacher.js lock, then tools/seo.py.
Student page:  cases/<slug>/case.md  ->  cases/<slug>/index.html  (public)
Teacher page:  teacher-src/cases/<slug>/note.md  ->  teacher-src/cases/<slug>/teaching-note.html  (git-ignored; lock publishes it encrypted)
Never put answers in case.md or in this file. MIT licence."""
import html, os, re, json, markdown
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
CASES = json.load(open(os.path.join(ROOT, 'cases/cases.json')))['cases']
e = lambda s: html.escape(s, quote=True)
GUIDE = '''
## Marking guide

| What to look for | Marks out of 10 |
| --- | --- |
| Clear decision, stated first | 2 |
| Numbers correct and used in the argument | 3 |
| Theory explains the case, not only named | 2 |
| Best counter-argument answered | 2 |
| Says what would change the decision | 1 |
'''
def md(t):
    h = markdown.markdown(t, extensions=['tables', 'sane_lists'])
    return h.replace('<table>', '<div class="tbl" tabindex="0"><table>').replace('</table>', '</table></div>')
CSS = '<style>main{padding-bottom:28px}h2{margin-top:1.8rem}.tbl{overflow-x:auto;margin:8px 0 14px}.tbl table{width:100%;border-collapse:collapse;background:#fff}.tbl th,.tbl td{border:1px solid var(--rule);padding:8px 10px;text-align:left;vertical-align:top;font-size:.94rem}.tbl th{background:var(--soft)}main li{margin-bottom:8px}.facts{font-size:.92rem;color:var(--muted);margin:10px 0 0}@media print{.noprint{display:none!important}.tbl{overflow:visible}}</style>'
def page(title, desc, crumb, h1, body, robots=''):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
{robots}<link rel="icon" type="image/svg+xml" href="../../assets/img/logo-mark.svg?v=20270103">
<link rel="stylesheet" href="../../assets/sim.css?v=20270103">
{CSS}
</head>
<body>
<header><a class="wm" href="../../">The AI Prof</a>
<p class="sub">{crumb} <button class="noprint" style="min-height:44px;padding:0 14px" onclick="window.print()">Print</button></p>
<h1 style="width:100%;margin-top:8px">{e(h1)}</h1></header>
<main>
{body}
</main>
'''
for c in CASES:
    d = os.path.join(ROOT, 'cases', c['slug'])
    papers = ' · '.join(e(p) for p in c['papers'])
    intro = f'<p><span class="tag">{e(c["facts"])}</span> <span class="tag">{e(c["form"])}</span></p>\n<p class="note">{e(c["basis"])}</p>\n' + ('<p class="noprint"><a href="visual.html"><b>Read this case in pictures</b></a> (12 pictures, about 4 minutes)</p>\n' if c.get('visual') else '')
    after = f'''
<h2>Before class</h2>
<p>Bring a decision, two numbers that support it, and the strongest reason you could be wrong.</p>
<p class="facts"><b>Fits:</b> {papers}.</p>
<p class="facts"><b>Cite as:</b> The AI Prof, “{e(c["title"])}”, {c["id"]}, 2026, aiprof.org.in/cases/{c["slug"]}/. Case text licensed <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. {e(c["disclaimer"])}</p>
<p class="noprint"><a href="../">All cases</a> · Teacher? <a href="teaching-note.html">Teaching plan and resources</a> (teacher code needed)</p>'''
    out = page(f'{c["title"]}: case study — The AI Prof', c['summary'], f'<a href="../">Cases</a> / {c["id"]} ·', c['title'], intro + md(open(os.path.join(d, 'case.md')).read()) + after)
    open(os.path.join(d, 'index.html'), 'w').write(out + '<footer>The AI Prof · aiprof.org.in</footer>\n</body>\n</html>\n')
    t = os.path.join(ROOT, 'teacher-src/cases', c['slug'])
    if os.path.exists(os.path.join(t, 'note.md')):
        body = '<p class="note">Read the <a href="./">student case</a> first. Teaching material © 2026 The AI Prof, all rights reserved. Registered teachers may print and use it with their own classes; please do not repost it.</p>\n' + md(open(os.path.join(t, 'note.md')).read() + GUIDE)
        out = page(f'Teaching note: {c["title"]}', 'For registered teachers.', f'<a href="./">{c["id"]}</a> / Teaching note ·', 'Teaching note: ' + c['title'], body, '<meta name="robots" content="noindex">\n')
        open(os.path.join(t, 'teaching-note.html'), 'w').write(out + '<footer>The AI Prof · aiprof.org.in · Questions: <a href="mailto:hey@aiprof.org.in">hey@aiprof.org.in</a></footer>\n</body>\n</html>\n')
cards = ''.join(f'''
      <a class="card" href="{c["slug"]}/">
        <p class="eyebrow">{e(c["facts"])} · {e(c["form"])}</p>
        <h3>{e(c["title"])}</h3>
        <p style="margin:0">{e(c["summary"])}</p>
        <p class="meta" style="margin:0">{e(", ".join(c["subjects"]))} · {e(c["time"])}</p>
      </a>''' for c in CASES)
f = os.path.join(ROOT, 'cases/index.html'); s = open(f).read()
s = re.sub(r'<!-- cases:start -->.*?<!-- cases:end -->', lambda m: '<!-- cases:start -->' + cards + '\n      <!-- cases:end -->', s, flags=re.S)
open(f, 'w').write(s); print('cases:', len(CASES))
