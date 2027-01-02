"""Builds play.html and index.html for engine-based simulations, and teaching-note.html when teacher-src/ is present.
Usage: python3 tools/build_sim_pages.py  (edits nothing else; re-run after changing tools/sims_meta.py)"""
import html, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from sims_meta import SIMS

ROOT = os.path.join(os.path.dirname(__file__), '..', 'simulations')
SRC = os.path.join(os.path.dirname(__file__), '..', 'teacher-src')
HEAD = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="icon" type="image/svg+xml" href="../../assets/img/logo-mark.svg?v=20270103">
{extra}</head>
<body>
'''
FOOT = '<footer>{id} v{ver} ({date}) · The AI Prof · aiprof.org.in · Content CC BY-NC-SA 4.0, code MIT · Fictional business and data · No accounts, no analytics.</footer>\n</body>\n</html>\n'

TFOOT = FOOT.replace('Content CC BY-NC-SA 4.0, code MIT', 'Teaching material © 2026 The AI Prof, all rights reserved. Registered teachers may print and use it with their own classes; please do not repost it')

def e(s): return html.escape(s, quote=True)

def play(s):
    extra = '<link rel="stylesheet" href="../../assets/sim.css?v=20270103">\n<script src="../../assets/js/prof-bit.js?v=20270103" defer></script>\n<script src="model.js" defer></script>\n<script src="config.js" defer></script>\n<script src="../../assets/js/student-note.js" defer></script>\n<script src="../../assets/js/sim-engine.js" defer></script>\n'
    return (HEAD.format(title=e(f"{s['title']} — {s['id']} — Play"), desc=e(s['desc']), extra=extra)
        + f'''<header>
  <a class="wm" href="../../">The AI Prof</a>
  <span class="hud">Decision <b id="hud-step">0</b>/<b id="hud-total">{s['ug']}</b></span>
  <p class="sub">{s['id']} · {e(s['title'])} · v{s['ver']} · <a href="./">Brief and rubric</a></p>
</header>
<main id="sim-main" data-mode="play"><noscript><p class="card">This simulation needs JavaScript turned on in your browser.</p></noscript></main>
''' + FOOT.format(id=s['id'], ver=s['ver'], date=s.get('date', 'December 2026')))

def teach(s, d):
    """The teaching note is teacher-only: written to teacher-src/ (git-ignored), then encrypted by tools/teacher.js."""
    inline = lambda p: '<script>\n' + open(p, encoding='utf-8').read().replace('</script', '<\\/script') + '</script>\n'
    extra = '<link rel="stylesheet" href="../../assets/sim.css?v=20270103">\n<meta name="robots" content="noindex">\n<script src="model.js"></script>\n<script src="config.js"></script>\n<script src="../../assets/js/sim-engine.js"></script>\n' + inline(os.path.join(d, 'teach.js')) + inline(os.path.join(SRC, '_shared', 'sim-teach.js'))
    return (HEAD.format(title=e(f"Teaching note: {s['title']} ({s['id']})"), desc=e('Teaching note for ' + s['title'] + '. Contains answers.'), extra=extra)
        + f'''<header>
  <a class="wm" href="../../">The AI Prof</a>
  <p class="sub"><a href="./">{s['id']} · {e(s['title'])}</a> / Teaching note · v{s['ver']} · <button class="noprint" style="min-height:36px;padding:0 12px" onclick="window.print()">Print</button></p>
  <h1 style="width:100%;margin-top:8px">Teaching note: {e(s['title'])}</h1>
  <p class="sub noprint"><a href="concept-tests.html">Concept tests</a>: two short pre and post forms with an answer key, to check what students learned from the session (draft, not yet piloted).</p>
</header>
<main id="sim-main" data-mode="teach"></main>
''' + TFOOT.format(id=s['id'], ver=s['ver'], date=s.get('date', 'December 2026')))

PAGE_CSS = '''<link rel="stylesheet" href="../../assets/sim.css?v=20270103">
<style>
header{display:block}h1{font-size:1.75rem;margin:.25rem 0 .5rem}main h2{font-size:1.35rem;margin:2rem 0 .5rem;padding-top:1rem;border-top:1px solid var(--rule)}
header,main,footer{max-width:760px}.meta{color:var(--muted);font-size:.9rem}
.tags span{display:inline-block;border:1px solid var(--rule);border-radius:4px;padding:2px 8px;margin:0 4px 4px 0;font-size:.8rem;background:var(--card)}
.cta{display:inline-flex;align-items:center;min-height:48px;padding:0 20px;border-radius:999px;background:var(--marigold);color:var(--ink);font-weight:700;text-decoration:none;margin:12px 8px 12px 0}
.cta.alt{background:transparent;border:1px solid var(--ledger);color:var(--ledger)}
nav.toc{background:var(--card);border:1px solid var(--rule);border-radius:4px;padding:12px 16px;margin:16px 0}
@media print{h2{break-before:page;border:none}.cta,nav.toc{display:none!important}}
</style>
'''

def index(s):
    rows = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in s['mapping'])
    rub = ''.join(f'<tr><td><strong>{r[0]}</strong></td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td></tr>' for r in s['rubric'])
    return (HEAD.format(title=e(f"{s['title']} — {s['id']}"), desc=e(s['desc']), extra=PAGE_CSS)
        + f'''<header>
  <a class="wm" href="../../">The AI Prof</a>
  <p class="meta"><a href="../">Simulations</a> / {s['id']} · v{s['ver']} · <span style="border:1px solid var(--ledger);border-radius:4px;padding:0 6px;color:var(--ledger);font-weight:600">New</span> · {e(s['subject'])} · UG &amp; PG · {e(s['time'])}</p>
  <h1>{e(s['title'])}</h1>
  <p>{s['lede']}</p>
  <p class="meta" style="margin:4px 0 0">Concepts: {e(s['concepts'])}</p>
  <p class="tags"><span>UG and PG levels</span><span>Solo or pairs</span><span>In browser</span><span>No login</span><span>Offline once loaded</span><span>Rule-based, not AI</span></p>
{f'  <p class="meta"><strong>Not yet tested in class.</strong> {s["untested"]}</p>' + chr(10) if s.get('untested') else ''}  <a class="cta" href="play.html">Play the simulation</a><a class="cta alt" href="#brief">Read the student brief</a>
  <p class="meta noprint">Teaching this? {'Its <a href="teaching-note.html">teaching note</a> is not on the site yet; registered teachers can ask for it by email.' if s.get('untested') else 'Registered teachers can open the <a href="teaching-note.html">teaching note</a> (needs a teacher code).'} <a href="../../teachers/#access">Get teacher access</a>.</p>
</header>
<main>
<nav class="toc" aria-label="On this page"><a href="#theory">1 Theory</a> · <a href="#tool">2 Tool</a> · <a href="#reality">3 Reality</a> · <a href="#brief">Student brief</a> · <a href="#note">Learning note</a> · <a href="#rubric">Rubric</a> · <a href="#licence">Licence</a></nav>
<h2 id="theory">1 Theory</h2>
<h3>Learning outcomes</h3><p>By the end of a session, students should be able to:</p>
<ol>{''.join(f'<li>{x}</li>' for x in s['los'])}</ol>
<h3>Where it fits</h3>
<div class="tbl"><table><tr><th>Course</th><th>Topics the simulation works on</th><th>Level</th></tr>{rows}</table></div>
<h3>Two levels</h3>
<ul><li><strong>UG ({s['ug']} decisions):</strong> {s['ug_text']}</li><li><strong>PG ({s['pg']} decisions):</strong> {s['pg_text']}</li></ul>
<h3>Further reading</h3><ul class="meta">{''.join(f'<li>{x}</li>' for x in s['reading'])}</ul>
<h2 id="tool">2 Tool</h2>
<p>The simulation doesn't use AI: it runs fixed rules, so every student who makes the same choices gets the same result, and results can be checked and discussed in class. It runs entirely in the browser: no account, no server, nothing sent anywhere. Progress stays in the student's own browser. It works on a phone.</p>
<ul><li><strong>One decision per screen.</strong> Each locks when confirmed.</li><li><strong>Commit before you learn.</strong> Explanations unlock only after the last decision.</li><li><strong>Stated rules.</strong> Results are named tiers with thresholds printed on screen.</li><li><strong>Interactions matter.</strong> The result names every pair of choices that helped or undercut each other.</li><li><strong>What-if after commit.</strong> Students test one change at a time without changing their committed result.</li><li><strong>Prof Bit</strong> walks alongside: it reacts to the result but never gives an answer before a decision is locked.</li></ul>
<p>Every possible path at both levels has been run and checked automatically.</p>
<h2 id="reality">3 Reality</h2>
<p>{s['reality']}</p>
<h2 id="brief">Student brief</h2>
<button class="print noprint" onclick="window.print()">Print this page</button>
<p>{s['brief']}</p>
<h3>What you do</h3>
<ol><li>Open the simulation and choose the level your teacher sets (UG or PG).</li><li>Make each decision in turn. Each locks when you confirm it.</li><li>Read your result: the verdict, the numbers, the interactions, and the "Why" section.</li><li>Use "What if?" to test one change at a time.</li><li>Write your reflection (150–250 words), then print or save as PDF and submit.</li></ol>
<h3>How results are judged</h3><ul>{''.join(f'<li>{x}</li>' for x in s['judged'])}</ul>
<p class="meta">Your grade depends on your reasoning (see the rubric), not on reaching the top verdict.</p>
<h2 id="note">Your learning note</h2>
<div id="student-note"></div>
<script src="../../assets/js/student-note.js" defer></script>
<h2 id="rubric">Assessment rubric</h2>
<button class="print noprint" onclick="window.print()">Print this page</button>
<p>The verdict rewards a result; the rubric assesses <strong>reasoning</strong>. Students submit the printed results page with their reflection (150–250 words) and a one-paragraph answer to the debrief question you set. Use the same rubric at both levels; expect PG answers to use the extra concepts.</p>
<div class="tbl"><table><tr><th>Criterion (weight)</th><th>4 Excellent</th><th>3 Good</th><th>2 Developing</th><th>1 Weak</th></tr>{rub}
<tr><td><strong>Counterfactual</strong> (25%)</td><td>Uses What-if to test a specific change and explains the difference with numbers</td><td>Tests a change; explanation partial</td><td>Describes a change without testing it</td><td>No counterfactual</td></tr>
<tr><td><strong>Transfer</strong> (20%)</td><td>Applies the logic convincingly to a named real Indian business</td><td>Applies to a real business, partly</td><td>Generic application</td><td>None</td></tr></table></div>
<p class="meta">The simulation verdict should not count for more than 10% of any mark. A student who reaches the top verdict by guessing should score lower than one who misses it and explains precisely why.</p>
<h2 id="licence">Licence</h2>
<p>Text, brief and rubric on this page: <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. Simulation code: MIT. Reuse and adapt freely for non-commercial teaching; share adaptations under the same licence; credit "The AI Prof — aiprof.org.in". The teaching note is not under this licence: it is for registered teachers and their own classes. All businesses, people and data in the simulation are fictional.</p>
<p class="meta">Version {s['ver']} ({s.get('date', 'December 2026')}). Feedback: <a href="mailto:hey@aiprof.org.in">hey@aiprof.org.in</a></p>
</main>
''' + FOOT.format(id=s['id'], ver=s['ver'], date=s.get('date', 'December 2026')))

for s in SIMS:
    d = os.path.join(ROOT, s['slug'])
    if not os.path.exists(os.path.join(d, 'config.js')):
        print('skip (no config):', s['slug']); continue
    for name, fn in (('play.html', play), ('index.html', index)):
        open(os.path.join(d, name), 'w').write(fn(s))
    td = os.path.join(SRC, 'simulations', s['slug'])
    if os.path.exists(os.path.join(td, 'teach.js')):
        open(os.path.join(td, 'teaching-note.html'), 'w').write(teach(s, td))
    print('built', s['slug'])
