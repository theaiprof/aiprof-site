"""Puts the shared site frame (assets/frame.css and the top bar) on every simulation, case and class page.
Run after any generator: python3 tools/frame.py  (tools/seo.py runs it for you). Safe to run again.
Projector screens get the theme but no bar, so nothing on the wall can be clicked by mistake."""
import glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = '?v=20270104'
PROJECTOR = {
    'simulations/sim-011-stranger-test/room.html', 'simulations/sim-012-initiating-coverage/room.html',
    'simulations/sim-013-tint-war/room.html', 'simulations/sim-014-review-cycle/chair.html',
    'simulations/sim-017-ripple/season.html', 'simulations/sim-018-kaun-lega/host.html',
    'simulations/sim-019-shelf-life/projector.html', 'simulations/sim-020-gate-to-galli/console.html',
    'simulations/sim-021-cut-through/editor.html',
}
PATTERNS = ['simulations/sim-*/*.html', 'simulations/class-code.html', 'cases/*/*.html', 'classroom/*.html', 'join/*.html']
SKIP = {'cases/lab/index.html'}  # already wears the main site header


def bar(rel, section):
    def link(path, label, extra=''):
        cur = ' aria-current="true"' if section == path else ''
        return '<a href="%s%s/"%s%s>%s</a>' % (rel, path, cur, extra, label)
    return ('<div class="ap-frame noprint"><div class="ap-in"><a class="ap-home" href="%s">'
            '<img src="%sassets/img/logo-mark.svg?v=20270103" alt="" width="28" height="28">The AI Prof</a>'
            '<nav aria-label="Site">%s%s%s%s</nav></div></div>') % (
        rel or './', rel, link('simulations', 'Simulations'), link('cases', 'Cases'),
        link('students', 'Students', ' class="ap-x"'), link('teachers', 'Teachers', ' class="ap-x"'))


def main():
    done = 0
    for pattern in PATTERNS:
        for path in sorted(glob.glob(os.path.join(ROOT, pattern))):
            name = os.path.relpath(path, ROOT).replace(os.sep, '/')
            if name in SKIP:
                continue
            text = old = open(path, encoding='utf-8').read()
            rel = '../' * name.count('/')
            head = text.find('</head>')
            if head < 0:
                print('no </head>:', name)
                continue
            if 'assets/frame.css' not in text:
                text = text[:head] + '<link rel="stylesheet" href="%sassets/frame.css%s">\n' % (rel, V) + text[head:]
            if name not in PROJECTOR and 'class="ap-frame' not in text:
                m = re.search(r'<body[^>]*>', text[text.find('</head>'):])
                if not m:
                    print('no <body>:', name)
                    continue
                at = text.find('</head>') + m.end()
                section = 'cases' if name.startswith('cases/') else 'simulations' if name.startswith('simulations/') else ''
                text = text[:at] + '\n' + bar(rel, section) + text[at:]
                # the page's own "The AI Prof" link would say the same thing twice
                text = re.sub(r'<a class="wm"( href="(?:\.\./)+(?:index\.html)?")>The AI Prof</a>',
                              r'<a class="wm ap-dup"\1>The AI Prof</a>', text)
            if 'class="ap-frame' in text:
                text = re.sub(r'<a class="wm2"( href="(?:\.\./)+")>The AI Prof</a>', r'<a class="wm2 ap-dup"\1>The AI Prof</a>', text)
                text = re.sub(r'<span><a href="((?:\.\./)+)">The AI Prof</a> · ', r'<span><span class="ap-dup"><a href="\1">The AI Prof</a> · </span>', text)
                text = re.sub(r'(>The AI Prof</a>\s*<span class="ctx">)·\s*', r'\1', text)
            if text != old:
                open(path, 'w', encoding='utf-8').write(text)
                done += 1
    print('frame: %d pages updated' % done)


if __name__ == '__main__':
    main()
