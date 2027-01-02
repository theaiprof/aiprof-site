"""Search-engine and AI-answer-engine layer for aiprof.org.in. Run after build_sim_pages.py, and after any
catalogue change:  python3 tools/seo.py
It is idempotent: it rewrites only what sits between <!-- seo:start --> and <!-- seo:end -->, sim-page titles,
the library's crawlable list, sitemap.xml, robots.txt and llms.txt. Source of truth: assets/data/catalogue.js."""
import glob, html, json, os, re, subprocess, datetime, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SITE = 'https://aiprof.org.in/'
TODAY = datetime.date.today().isoformat()
OG = SITE + 'assets/img/og-card.png'
LIC = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
ORG = {'@type': 'Organization', '@id': SITE + '#org', 'name': 'The AI Prof', 'url': SITE, 'logo': SITE + 'assets/img/logo-512.png',
       'email': 'hey@aiprof.org.in', 'description': 'An initiative offering free, practice-based business and commerce education: browser simulations with student briefs and rubrics, and teaching notes for registered teachers.'}

cat = json.loads(subprocess.check_output(['node', '-e', "global.window=global;require('./assets/data/catalogue.js');const C=AIPROF;console.log(JSON.stringify({subjects:C.subjects,stages:C.stages,papers:C.papers,sims:C.sims.map(s=>{const o=Object.assign({},s);delete o.hayTitle;delete o.hayKey;delete o.hayAll;return o})}))"], cwd=ROOT))
SIMS = {s['href']: s for s in cat['sims'] if s['href'] != 'simulations/' and s.get('play')}

def e(s): return html.escape(s, quote=True)
def minutes(s):
    m = re.findall(r'\d+', s.get('minutes') or '')
    return 'PT%sM' % m[-1] if m else None
def sim_title(s):
    lv = ' & '.join(s['level'])
    return f"{s['title']}: free {s['area'].lower()} simulation ({lv}) — The AI Prof"

def lr(s):
    d = {'@type': 'LearningResource', '@id': SITE + s['href'] + '#resource', 'name': s['title'], 'url': SITE + s['href'], 'description': s['summary'],
         'learningResourceType': 'Simulation', 'interactivityType': 'active', 'educationalLevel': ['Undergraduate' if l == 'UG' else 'Postgraduate' for l in s['level']],
         'teaches': s['teaches'], 'keywords': ', '.join(s['keywords']), 'about': [{'@type': 'Thing', 'name': x} for x in s['subjects'] + [s['area']]],
         'inLanguage': 'en-IN', 'isAccessibleForFree': True, 'license': LIC, 'provider': {'@id': SITE + '#org'}, 'publisher': {'@id': SITE + '#org'},
         'audience': {'@type': 'EducationalAudience', 'educationalRole': ['student', 'teacher']}, 'educationalUse': ['classroom activity', 'self-study'],
         'isPartOf': {'@type': 'CollectionPage', 'url': SITE + 'simulations/'}}
    if s.get('thumb') and not s['thumb'].endswith('.svg'): d['image'] = SITE + s['thumb']
    if minutes(s): d['timeRequired'] = minutes(s)
    if s.get('status') == 'Coming soon': d['creativeWorkStatus'] = 'Incomplete'
    return d

def crumbs(items):
    return {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate(items)]}

def block(url_path, title, desc, ld):
    url = SITE + url_path
    tags = [f'<link rel="canonical" href="{url}">', '<meta property="og:type" content="website">', '<meta property="og:site_name" content="The AI Prof">',
            f'<meta property="og:title" content="{e(title)}">', f'<meta property="og:description" content="{e(desc)}">', f'<meta property="og:url" content="{url}">',
            f'<meta property="og:image" content="{OG}">', '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
            '<meta property="og:locale" content="en_IN">', '<meta name="twitter:card" content="summary_large_image">']
    if ld: tags.append('<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': ld}, ensure_ascii=False).replace('</', '<\\/') + '</script>')
    return '<!-- seo:start -->\n' + '\n'.join(tags) + '\n<!-- seo:end -->\n'

def check_catalogue():
    listed = {i for g in cat['papers'] for p in g[1] for i in p['ids']}
    for s in cat['sims']:
        if s.get('stage') not in cat['stages']: sys.exit(f"{s['id']}: stage must be one of {', '.join(cat['stages'])}")
        if s['status'] != 'Coming soon' and s['id'] not in listed: sys.exit(f"{s['id']}: add it to a paper in PAPERS (assets/data/catalogue.js)")

check_catalogue()

def library_static():
    order = [x['k'] for x in cat['subjects']]
    groups = {}
    for s in cat['sims']: groups.setdefault(s['subjects'][0], []).append(s)
    out = ['<!-- static list for crawlers and no-JS visitors; replaced by the interactive library on load -->']
    for g in sorted(groups, key=order.index):
        out.append(f'<h2 class="group-h">{e(g)}</h2><ul>')
        for s in groups[g]:
            st = ' (coming soon)' if s['status'] == 'Coming soon' else ''
            link = f'<a href="../{s["href"]}">{e(s["title"])}</a>' if not st else e(s['title'])
            out.append(f'<li>{link}{st}: {e(s["summary"])} <em>Teaches: {e(", ".join(s["teaches"]))}. Level: {s["stage"]}. For {"/".join(s["level"])}.</em></li>')
        out.append('</ul>')
    return '\n'.join(out)

pages = subprocess.check_output(['git', 'ls-files', '*.html'], cwd=ROOT, text=True).split()
pages += [p for p in subprocess.check_output(['git', 'ls-files', '--others', '--exclude-standard', '*.html'], cwd=ROOT, text=True).split() if p not in pages]
sitemap = []
for p in pages:
    fp = os.path.join(ROOT, p); s = open(fp).read()
    if 'name="aiprof-redirect"' in s: continue  # old /pulse/ links that forward to /reality/
    if 'name="aiprof-locked"' in s: continue  # teacher-only pages, written by tools/teacher.js
    noindex = 'name="robots" content="noindex"' in s
    path = p[:-10] if p.endswith('index.html') else p
    m = re.search(r'<title>(.*?)</title>', s, re.S); title = html.unescape(m.group(1)) if m else 'The AI Prof'
    m = re.search(r'<meta name="description" content="(.*?)">', s); desc = html.unescape(m.group(1)) if m else ''
    ld = []
    if path in SIMS:
        sim = SIMS[path]; title = sim_title(sim)
        s = re.sub(r'<title>.*?</title>', '<title>' + e(title) + '</title>', s, count=1, flags=re.S)
        ld = [ORG, lr(sim), crumbs([('Home', ''), ('Simulations', 'simulations/'), (sim['title'], path)])]
    elif path == '':
        ld = [ORG, {'@type': 'WebSite', '@id': SITE + '#site', 'name': 'The AI Prof', 'url': SITE, 'inLanguage': 'en-IN', 'publisher': {'@id': SITE + '#org'},
              'potentialAction': {'@type': 'SearchAction', 'target': {'@type': 'EntryPoint', 'urlTemplate': SITE + 'simulations/?q={search_term_string}'}, 'query-input': 'required name=search_term_string'}}]
    elif path == 'simulations/':
        ld = [ORG, {'@type': 'CollectionPage', 'name': 'Free business simulations', 'url': SITE + path, 'description': desc, 'isAccessibleForFree': True,
              'mainEntity': {'@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'item': lr(x)} for i, x in enumerate(cat['sims'])]}},
              crumbs([('Home', ''), ('Simulations', 'simulations/')])]
        static = library_static()
        s = re.sub(r'<section style="padding-top:0" id="results">.*?</section>', '<section style="padding-top:0" id="results">\n' + static + '\n</section>', s, count=1, flags=re.S)
    elif not noindex:
        name = title.split(' — ')[0]
        ld = [ORG, {'@type': 'WebPage', 'name': name, 'url': SITE + path, 'description': desc, 'isPartOf': {'@id': SITE + '#site'}},
              crumbs([('Home', ''), (name, path)] if '/' not in path.strip('/') else [('Home', ''), ('Reality', 'reality/'), (name, path)] if path.startswith('reality/') else [('Home', ''), ('Cases', 'cases/'), (name, path)] if path.startswith('cases/') else [('Home', ''), ('Teachers', 'teachers/'), (name, path)] if path.startswith('teachers/') else [('Home', ''), ('Simulations', 'simulations/'), (name, path)])]
    if not desc:
        desc = title
        s = s.replace('</title>', '</title>\n<meta name="description" content="' + e(desc) + '">', 1)
    s = re.sub(r'<!-- seo:start -->.*?<!-- seo:end -->\n', '', s, flags=re.S)
    s = s.replace('</head>', block(path, title, desc, None if noindex else ld) + '</head>', 1)
    open(fp, 'w').write(s)
    if not noindex and (path in SIMS or '/' not in path.strip('/') or path == '' or path == 'teachers/ten/' or path.startswith(('reality/', 'cases/'))):
        sitemap.append((path, '1.0' if path == '' else '0.9' if path in ('simulations/',) or path in SIMS else '0.6'))

open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{SITE}{p}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority></url>\n' for p, pr in sorted(sitemap)) + '</urlset>\n')
open(os.path.join(ROOT, 'robots.txt'), 'w').write('# aiprof.org.in: free educational content. Search engines and AI assistants are welcome to index and cite it.\nUser-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: ' + SITE + 'sitemap.xml\n')
lines = ['# The AI Prof (aiprof.org.in)', '', '> Free, practice-based business and commerce education for teachers and students who cannot pay for commercial simulations. Browser simulations that run on a phone with no login, each with a student brief and an assessment rubric; teaching notes are free for registered teachers. Content CC BY-NC-SA 4.0; code MIT. Simulations are rule-based (not AI) and use fictional Indian businesses.', '',
         'Most simulations have two levels, undergraduate (UG) and postgraduate (PG), and fit common B.Com, BBA and MBA courses. Search the library by topic: ' + SITE + 'simulations/?q=TOPIC', '', '## Simulations', '']
for s in cat['sims']:
    if s['status'] == 'Coming soon': continue
    lines.append(f"- [{s['title']}]({SITE}{s['href']}): {s['summary']} Subject: {', '.join(s['subjects'])}. Level: {s['stage']}. Teaches: {', '.join(s['teaches'])}. Fits: {'; '.join(s['courses'])}. Levels: {'/'.join(s['level'])}. Time: {s['minutes']}.")
PULSE = sorted((json.load(open(f)) for f in glob.glob(os.path.join(ROOT, 'reality', 'cards', '*.json'))), key=lambda c: c['move_date'], reverse=True)
if PULSE:
    lines += ['', '## Reality: recent business moves explained with theory', '', f'Short cards on recent company moves, each tied to strategy theory, with up to three past parallels, a classic case, a quiz and cited sources. Feed: {SITE}reality/ (search with {SITE}reality/?q=TOPIC).', '']
    lines += [f"- [{c['title']}]({SITE}reality/{c['slug']}/): {c['summary_short']} Theory: {', '.join(c['theories'])}. Move date: {c['move_date']}." for c in PULSE if c['status'] == 'published']
CASES = json.load(open(os.path.join(ROOT, 'cases', 'cases.json')))['cases']
lines += ['', '## Cases', ''] + [f"- [{c['title']}]({SITE}cases/{c['slug']}/): {c['summary']} {c['facts']}. {c['form']}. Fits: {'; '.join(c['papers'])}." for c in CASES]
lines += ['', '## More', '', f'- [Prof Bit\u2019s Railway]({SITE}railway/): the invented businesses of the site as stations on one line, by subject.', f'- [Take it home]({SITE}take-home/): four calculators for a family shop, in English and Hindi.', f'- [Class in 10 minutes]({SITE}teachers/ten/): one ready classroom activity by subject, time and phones.', f'- [Student Case Lab]({SITE}cases/lab/): a kit for student teams to write a one-page case.']
lines += ['', '## For students', '', f'- [Students]({SITE}students/): join a class with a code, try three business decisions and play simulations alone.', '', '## For teachers', '', f'- [Teachers]({SITE}teachers/): how to run a first simulation in class, and how to get teacher access to the teaching notes.', f'- [Ask Prof Bit]({SITE}prof-bit/): find a simulation by topic, or ask what a concept means.', f'- [About]({SITE}about/): the initiative, licence and how to contribute. Contact: hey@aiprof.org.in', '']
open(os.path.join(ROOT, 'llms.txt'), 'w').write('\n'.join(lines))
print('pages:', len(pages), '| sitemap urls:', len(sitemap))

# Every simulation, case and class page keeps the shared frame, even after it is regenerated.
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import frame
frame.main()
