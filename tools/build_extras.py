"""Builds four pages: cases/lab/, teachers/ten/, take-home/, railway/. Run, then tools/teacher.js lock, then tools/seo.py.
Answers for the Case Lab live only in teacher-src/. MIT licence (code); page text CC BY-NC-SA 4.0."""
import html, json, os, markdown
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
e = lambda s: html.escape(s, quote=True)
def page(path, title, desc, nav, body, css='', js='', lang='en'):
    up = '../' * path.count('/')
    links = [('students/', 'Students'), ('teachers/', 'Teachers'), ('simulations/', 'Simulations'), ('reality/', 'Reality'), ('cases/', 'Cases'), ('about/', 'About')]
    n = ''.join(f'<a href="{up}{h}"{" aria-current=page" if h == nav else ""}>{t}</a>' for h, t in links) + f'<a class="join" href="{up}join/">Join class</a>'
    out = f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} — The AI Prof</title>
<meta name="description" content="{e(desc)}">
<link rel="icon" type="image/svg+xml" href="{up}assets/img/logo-mark.svg?v=20270103">
<link rel="stylesheet" href="{up}assets/site.css?v=20270104">
<link rel="stylesheet" href="{up}assets/depth.css?v=20270104b">
<script src="{up}assets/js/depth.js?v=20270104" defer></script>
<style>
main section{{padding:28px 0}}main h2{{font-size:1.5rem;margin-bottom:10px}}main h3{{font-size:1.1rem;margin:18px 0 6px}}
.narrow{{max-width:42em}}.box{{background:var(--card);border:1px solid var(--rule);border-radius:10px;padding:20px;margin:14px 0}}
.muted{{color:var(--muted)}}textarea,input[type=number]{{width:100%;font:inherit;padding:10px 12px;border:1px solid var(--muted);border-radius:4px;background:#fff;color:var(--ink)}}
p.ln{{display:flex;gap:8px;margin:16px 0 0}}p.ln::after{{content:"";flex:1;min-width:60px;border-bottom:1px solid var(--ink)}}textarea{{min-height:84px;resize:vertical}}input[type=number]{{min-height:48px}}label{{display:block;font-weight:600;margin:12px 0 4px}}label small{{font-weight:400;color:var(--muted);display:block}}
.btn{{min-height:48px;padding:0 20px;border-radius:999px;border:1px solid var(--ledger);background:#fff;color:var(--ledger);font:inherit;font-weight:700;cursor:pointer}}
.btn.go{{background:var(--marigold);border-color:var(--marigold);color:var(--ink)}}main li{{margin-bottom:6px}}:focus-visible{{outline:3px solid #2F6BFF;outline-offset:2px}}
@media print{{header.site,footer.site,.noprint{{display:none!important}}body{{background:#fff;font-size:11pt}}.box{{border:1px solid #999;break-inside:avoid}}.pb{{break-before:page}}}}
{css}</style>
</head>
<body>
<header class="site"><div class="wrap bar"><a class="wm" href="{up}"><img src="{up}assets/img/logo-mark.svg?v=20270103" alt="" width="28" height="28">The AI Prof</a>
<button class="menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="nav-primary"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
<nav class="primary" id="nav-primary" aria-label="Primary">{n}</nav></div></header>
<main class="wrap">
{body}
</main>
<footer class="site"><div class="wrap footer-grid"><p>The AI Prof is an initiative for free, practice-based business education. Content <a href="{up}about/#licence">CC BY-NC-SA 4.0</a>, code MIT.</p><nav aria-label="Footer"><a href="{up}about/#licence">Licence</a><a href="{up}about/#privacy">Privacy</a><a href="mailto:hey@aiprof.org.in">Contact</a></nav></div></footer>
<script>document.querySelector('.menu-toggle').addEventListener('click',function(){{var o=document.getElementById('nav-primary').classList.toggle('open');this.setAttribute('aria-expanded',o)}});</script>
{js}
</body>
</html>
'''
    open(os.path.join(ROOT, path, 'index.html'), 'w').write(out)

# ---------------------------------------------------------------- 1. Case Lab
F = lambda i, t, s='', h=84: f'<label for="{i}">{t}' + (f'<small>{s}</small>' if s else '') + f'</label><textarea id="{i}" style="min-height:{h}px"></textarea>'
LINE = '<p class="ln"><span>{}</span></p>'
sig = lambda *a: ''.join(LINE.format(x) for x in a)
lab = f'''<section><p class="kicker">Student Case Lab</p><h1 style="font-size:2.1rem;max-width:18em">Write a case about a business near your home</h1>
<p class="lede narrow">Work in a team of four. Meet one owner, find one real decision, and write it on one page. The best cases are published here with your names, if the owner agrees.</p>
<p class="noprint"><button class="btn go" onclick="window.print()">Print the kit</button></p></section>
<section style="padding-top:0"><h2>Seven steps</h2><ol class="narrow">
<li><b>Choose a small business</b> you can visit: a tailor, dairy, print shop, tiffin service, clinic, farm shop. A relative’s business is fine if you say so.</li>
<li><b>Ask first.</b> Explain the project and get the owner’s first signature on the form below.</li>
<li><b>Listen for a decision.</b> Look for something the owner had to choose, where both sides had a good point.</li>
<li><b>Collect three numbers</b> that matter to that decision, such as price, daily sales or hours.</li>
<li><b>Write one page.</b> Stop the story before the choice is made.</li>
<li><b>Test it</b> on another team for 10 minutes. If everyone agrees at once, the case needs a harder choice.</li>
<li><b>Show the owner</b> the final page. Nobody else sees it as a finished case until the owner has signed again.</li></ol></section>
<section style="padding-top:0"><h2>Rules that protect people</h2><ul class="narrow">
<li>Go in pairs, in the daytime, at the place of work. Tell someone at home where you are.</li>
<li>Do not ask for tax papers, bank details, passwords or customers’ names.</li>
<li>Take no photos of people. Photograph the shop only if the owner says yes.</li>
<li>Write what you saw and what the owner told you. Mark anything you are guessing.</li>
<li>If the owner says no, or changes their mind before publishing, stop. Your team loses no marks.</li>
<li>You may use AI to check language. The visit, the facts and the decision must be yours.</li></ul></section>
<section style="padding-top:0"><h2>Questions to ask</h2><ol class="narrow"><li>How did this business start?</li><li>What is a busy day like? What is a bad day like?</li><li>What is the hardest choice you have made here?</li><li>What else could you have done?</li><li>Who disagreed with you, and why?</li><li>Which number did you look at before deciding?</li><li>What would you ask a class of students to think about?</li></ol></section>
<section class="nb" style="padding-top:0"><h2>How it is marked</h2><div class="box"><table style="width:100%;border-collapse:collapse"><tr><th style="text-align:left">Look for</th><th>Marks</th></tr><tr><td>A real decision with two good sides</td><td style="text-align:center">3</td></tr><tr><td>Facts and numbers with their source</td><td style="text-align:center">3</td></tr><tr><td>Clear writing on one page</td><td style="text-align:center">2</td></tr><tr><td>Questions that make a class think</td><td style="text-align:center">1</td></tr><tr><td>Permission and care for the owner</td><td style="text-align:center">1</td></tr></table></div></section>
<section class="pb pg" style="padding-top:0"><h2>Your one-page case</h2><p class="muted noprint">Type here and print. Nothing is saved or sent, so copy your text somewhere safe.</p><div class="box">
{F('t','Title','Six words or fewer. No answer in the title.',48)}{F('o','Opening','Who must decide, what, and by when? Two or three sentences.')}{F('b','The business','What it sells, to whom, how many people work there.')}{F('d','The decision','What are the choices? Why is each one reasonable?',110)}{F('n','Three numbers','What each number is, and who gave it to you.')}{F('v','Two people who disagree','One sentence from each side.')}{F('q','Three questions for the class','One about numbers, one about people, one “what would you do?”')}{F('w','What the owner did','Keep this apart from the case. Give it only to your teacher.')}
'''+sig('Team names')+f'''</div>
<h3>Check before you hand it in</h3><ul class="narrow"><li>Could a stranger understand it without you?</li><li>Do two sensible people disagree?</li><li>Is every fact either seen, told or marked as a guess?</li><li>Have you kept the owner’s choice out of the page?</li></ul></section>

<section class="pb" style="padding-top:0"><h2>Permission form</h2><p class="muted narrow">Read it aloud if the owner prefers. Leave one copy with the owner.</p>
<div class="box"><h3 style="margin-top:0">Part 1: before we talk</h3><p>We are students of ______________ (college). We want to write a one-page classroom case about your business. You may refuse any question and stop at any time. We will not ask for tax or bank papers.</p><p>☐ I agree to talk to the students.</p>{sig('Owner’s name and signature','Date')}</div>
<div class="box"><h3 style="margin-top:0">Part 2: after you have read the finished case</h3><p>☐ I have read the case, or it was read to me. The facts are right.<br>☐ Use it only in this class.<br>☐ It may also be published free on aiprof.org.in for teaching.</p>
<p>If it is published, anyone may share and adapt it for teaching, without selling it, and must give credit. Copies already shared cannot be called back.</p>
<p>Name of my business: ☐ use the real name &nbsp; ☐ change it<br>My numbers: ☐ use them &nbsp; ☐ change them</p>{sig('Owner’s name and signature','Date')}</div>
<div class="box"><h3 style="margin-top:0">Part 3: the student team</h3><p>☐ This is our own work. We agree that it may be published under the licence CC BY-NC-SA 4.0.<br>☐ Print our names &nbsp; ☐ Do not print our names</p>{sig('Names and signatures','Teacher','Date')}</div></section>
<section class="pb" style="padding-top:0" lang="hi"><h2>अनुमति पत्र (हिंदी)</h2><p class="muted" lang="en"><b>Hindi draft.</b> Not yet checked by a Hindi reader. Please have one read it before an owner signs.</p>
<div class="box"><h3 style="margin-top:0">भाग 1: बातचीत से पहले</h3><p>हम ______________ (कॉलेज) के विद्यार्थी हैं। हम कक्षा में पढ़ने के लिए आपके काम पर एक पन्ने का केस लिखना चाहते हैं। आप किसी भी सवाल का जवाब देने से मना कर सकते हैं और कभी भी रोक सकते हैं। हम टैक्स या बैंक के काग़ज़ नहीं माँगेंगे।</p><p>☐ मैं विद्यार्थियों से बात करने के लिए सहमत हूँ।</p>{sig('मालिक का नाम और हस्ताक्षर','तारीख़')}</div>
<div class="box"><h3 style="margin-top:0">भाग 2: पूरा केस पढ़ने के बाद</h3><p>☐ मैंने केस पढ़ लिया है, या मुझे पढ़कर सुनाया गया है। बातें सही हैं।<br>☐ इसे केवल इसी कक्षा में इस्तेमाल करें।<br>☐ इसे पढ़ाई के लिए aiprof.org.in पर मुफ़्त छापा भी जा सकता है।</p>
<p>छपने पर कोई भी इसे पढ़ाई के लिए बाँट और बदल सकता है, पर बेच नहीं सकता, और नाम देना ज़रूरी है। जो प्रतियाँ बँट चुकी हैं, उन्हें वापस नहीं लिया जा सकता।</p>
<p>मेरे काम का नाम: ☐ असली नाम लिखें &nbsp; ☐ नाम बदल दें<br>मेरे आँकड़े: ☐ जैसे हैं वैसे लिखें &nbsp; ☐ बदल दें</p>{sig('मालिक का नाम और हस्ताक्षर','तारीख़')}</div></section>
<section class="noprint" style="padding-top:0"><p>Teacher? The <a href="teaching-note.html">week-by-week plan</a> opens with a teacher code. To send us a case, write to <a href="mailto:hey@aiprof.org.in?subject=Student%20case">hey@aiprof.org.in</a> with the signed form.</p></section>'''
LABCSS = '@page{size:A4;margin:12mm}@media print{main section{padding:4px 0!important}main h1{font-size:18pt!important}main h2{font-size:13pt;margin-bottom:4px}main h3{font-size:11pt;margin:8px 0 3px}body{font-size:9.6pt!important;line-height:1.4!important}main li{margin-bottom:2px}.lede{font-size:11pt}.narrow{max-width:none}.box{padding:10px 14px;margin:6px 0}.pg .box{break-inside:auto}label{margin:5px 0 1px}label small{display:inline;margin-left:6px}textarea{min-height:0!important;height:56px;border-color:#999;resize:none}#t{height:28px}#d{height:76px}.nb{break-before:auto!important}.pg ul{columns:2}}'
page('cases/lab/', 'Student Case Lab', 'A free kit for student teams to write a one-page case about a local business: steps, questions, template and permission form in English and Hindi.', 'cases/', lab, LABCSS)
R9 = 'Teaching material © 2026 The AI Prof, all rights reserved. Registered teachers may print and use it with their own classes; please do not repost it.'
if os.path.isdir(os.path.join(ROOT, 'teacher-src')):
    d = os.path.join(ROOT, 'teacher-src/cases/lab'); os.makedirs(d, exist_ok=True)
    h = markdown.markdown(open(os.path.join(d, 'note.md')).read(), extensions=['tables', 'sane_lists']).replace('<table>', '<div class="tbl"><table>').replace('</table>', '</table></div>')
    open(os.path.join(d, 'teaching-note.html'), 'w').write(f'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Teaching note: Student Case Lab</title>\n<meta name="robots" content="noindex">\n<link rel="icon" type="image/svg+xml" href="../../assets/img/logo-mark.svg?v=20270103">\n<link rel="stylesheet" href="../../assets/sim.css?v=20270104">\n<style>main{{padding-bottom:28px}}h2{{margin-top:1.8rem}}.tbl{{overflow-x:auto;margin:8px 0 14px}}.tbl table{{width:100%;border-collapse:collapse;background:#fff}}.tbl th,.tbl td{{border:1px solid var(--rule);padding:8px 10px;text-align:left;vertical-align:top}}</style>\n</head>\n<body>\n<header><a class="wm" href="../../">The AI Prof</a><h1 style="width:100%;margin-top:8px">Teaching note: Student Case Lab</h1></header>\n<main>\n<p class="note"><a href="./">Student kit</a></p>\n{h}\n</main>\n<footer>{R9}</footer>\n</body>\n</html>\n')

# ---------------------------------------------------------------- 2. Class in 10 minutes
ten = '''<section><p class="kicker">For teachers</p><h1 style="font-size:2.1rem">Class in 10 minutes</h1><p class="lede narrow">Nothing ready? Choose three things and get one activity you can start now.</p>
<form class="box ask" id="f" onsubmit="return false"><div><label for="s">Subject</label><select id="s"></select></div><div><label for="m">Time you have</label><select id="m"><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60">60 minutes</option></select></div><div><label for="p">Phones</label><select id="p"><option value="0">No phones</option><option value="1">One for each team</option><option value="2">Everyone has one</option></select></div></form>
<div id="out" aria-live="polite"></div></section>
<section style="padding-top:0"><p class="muted narrow">Times are planned, not yet tested in class. Answers to simulations and cases are in the <a href="../notes/">teaching notes</a>, which need a free teacher code.</p></section>'''
ten_js = '''<script src="activities.js"></script><script>
(function(){var A=window.TEN,$=function(i){return document.getElementById(i)},i=0,L=[];
var S=[];A.forEach(function(a){a.s.forEach(function(x){if(S.indexOf(x)<0)S.push(x)})});S.sort();$('s').innerHTML=S.map(function(x){return '<option>'+x+'</option>'}).join('');
try{var P0=new URLSearchParams(location.search),q=P0.get('subject'),mm=P0.get('minutes');if(q&&S.indexOf(q)>=0)$('s').value=q;if(mm==='15'||mm==='30'||mm==='60')$('m').value=mm}catch(e){}
function find(){var s=$('s').value,m=+$('m').value,p=+$('p').value;i=0;
L=A.filter(function(a){return a.s.indexOf(s)>=0&&a.p<=p}).map(function(a){return {a:a,fit:a.m<=m}});
L.sort(function(x,y){return (y.fit-x.fit)||(x.fit?(y.a.m-x.a.m)||(y.a.p-x.a.p):x.a.m-y.a.m)});L=L.filter(function(x){return x.fit||!L[0].fit});draw()}
function draw(){var o=$('out');if(!L.length){o.innerHTML='<div class="box"><p>Nothing here without phones for this subject yet. Try “One for each team”.</p></div>';return}
var x=L[i%L.length],a=x.a;o.innerHTML='<div class="box act">'+(x.fit?'':'<p class="note-w">This one needs '+a.m+' minutes. It is the shortest we have for your choice.</p>')+'<p class="eyebrow">'+a.m+' minutes · '+['No phones','One phone for each team','A phone each'][a.p]+(a.need?' · Bring: '+a.need:'')+'</p><h2>'+a.t+'</h2><p>'+a.w+'</p><h3>Do this</h3><ol>'+a.d.map(function(z){return '<li>'+z+'</li>'}).join('')+'</ol><h3>Close with</h3><p>'+a.c+'</p>'+(a.k?'<details><summary>What to expect (for you)</summary><p>'+a.k+'</p></details>':'')+(a.h?'<p><a class="cta" href="../../'+a.h+'">'+(a.hl||'Open it')+'</a></p>':'')+'<p class="noprint"><button class="btn" id="nx">'+(L.length>1?'Show another ('+(i%L.length+1)+' of '+L.length+')':'Only one so far')+'</button> <button class="btn" onclick="window.print()">Print</button></p></div>';
var n=$('nx');if(L.length<2)n.disabled=true;n.onclick=function(){i++;draw();$('out').scrollIntoView({block:'start'})}}
['s','m','p'].forEach(function(k){$(k).addEventListener('change',find)});find()})();</script>'''
page('teachers/ten/', 'Class in 10 minutes', 'Pick a subject, the time you have and whether students have phones. Get one free classroom activity ready to run.', 'teachers/', ten,
 '.ask{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:4px 18px}.ask select{width:100%;min-height:48px}.act h2{margin:4px 0 6px}.act details{margin:12px 0}.act summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600}.note-w{background:#FBEFD6;padding:8px 12px;border-radius:6px}', ten_js)

# ---------------------------------------------------------------- 3. Take it home
page('take-home/', 'Take it home', 'Four simple tools for a family shop, in English and Hindi: true cost, right price, money owed and stock to order. Nothing is saved or sent.', '', open(os.path.join(ROOT, 'tools/extras/take-home.html')).read(),
 '.lang{display:inline-flex;gap:0;border:1px solid var(--ledger);border-radius:999px;overflow:hidden}.lang button{border:0;background:#fff;color:var(--ledger);min-height:44px;padding:0 18px;font:inherit;font-weight:700;cursor:pointer}.lang button[aria-pressed=true]{background:var(--ledger);color:#fff}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:0 18px;align-items:end}.res{background:#F4F4F1;border-left:5px solid var(--ledger);padding:12px 16px;margin-top:16px;border-radius:0 6px 6px 0}.res b.big{display:block;font-size:1.7rem;font-family:Georgia,serif}.term{font-size:.92rem;color:var(--muted);margin:10px 0 0}.row3{display:grid;grid-template-columns:1fr 1fr;gap:10px}', '<script src="tools.js"></script>')

# ---------------------------------------------------------------- 4. Railway
import importlib.util
sp = importlib.util.spec_from_file_location('rail', os.path.join(ROOT, 'tools/extras/railway.py')); rail = importlib.util.module_from_spec(sp); sp.loader.exec_module(rail)
page('railway/', 'Prof Bit’s Railway', 'Travel by train through invented Indian businesses. Each station is a firm with real decisions to make in strategy, finance, marketing, people and operations.', '', rail.body(), rail.CSS, rail.JS)
print('built 4 pages')
