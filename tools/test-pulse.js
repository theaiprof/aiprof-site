// Checks the built Pulse output and runs the feed script against a tiny fake page.
// Run after tools/build_pulse.py:  node tools/test-pulse.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), P = (...a) => path.join(ROOT, ...a);
let fails = 0;
function check(name, fn) { try { fn(); } catch (e) { fails++; console.log('FAIL', name, '-', e.message); } }

// ---------- built files ----------
global.window = global;
require(P('assets', 'data', 'pulse-index.js'));
const D = global.PULSE;
check('index has cards', () => assert(D.cards.length >= 20, 'expected at least 20 cards'));
const ids = new Set();
for (const c of D.cards) {
  check(c.id + ' unique', () => { assert(!ids.has(c.id)); ids.add(c.id); });
  check(c.id + ' files', () => {
    for (const f of [P('reality', 'covers', c.id.toLowerCase() + '.svg'), P('reality', 'data', c.id.toLowerCase() + '.json'), P('reality', c.slug, 'index.html')]) assert(fs.existsSync(f), 'missing ' + path.relative(ROOT, f));
  });
  check(c.id + ' theories', () => c.theories.forEach(t => { assert(D.theories[t], 'unknown theory ' + t); assert(fs.existsSync(P('reality', 'theory', t, 'index.html')), 'no theory page ' + t); }));
  check(c.id + ' lens', () => { assert.strictEqual(c.lens.options.length, 4); assert(c.lens.answer >= 0 && c.lens.answer < 4); });
  check(c.id + ' full card', () => {
    const f = JSON.parse(fs.readFileSync(P('reality', 'data', c.id.toLowerCase() + '.json'), 'utf8'));
    assert.strictEqual(f.quiz.length, 3); assert(f.sources.length >= 1); assert(f.fit_limits.length > 20);
    f.sources.forEach(s => assert(/^https:\/\//.test(s.url), 'source not https'));
    (f.links.sims || []).forEach(h => assert(fs.existsSync(P(h, 'index.html')), 'missing simulation ' + h));
  });
  check(c.id + ' page has seo block', () => assert(fs.readFileSync(P('reality', c.slug, 'index.html'), 'utf8').includes('<!-- seo:start -->'), 'run python3 tools/seo.py after build_pulse.py'));
}
check('feed static list', () => assert((fs.readFileSync(P('reality', 'index.html'), 'utf8').match(/class="p-list"[\s\S]*?<\/ul>/) || [''])[0].split('<li>').length > D.cards.length));
check('old /pulse/ links redirect', () => { assert(/aiprof-redirect/.test(fs.readFileSync(P('pulse', 'index.html'), 'utf8'))); D.cards.forEach(c => assert(fs.existsSync(P('pulse', c.slug, 'index.html')), 'no redirect for ' + c.slug)); assert(/unregister/.test(fs.readFileSync(P('pulse', 'sw.js'), 'utf8'))); });
check('service worker version', () => assert(!/VERSION = 'pulse-dev'/.test(fs.readFileSync(P('reality', 'sw.js'), 'utf8')), 'build_pulse.py did not stamp sw.js'));
check('nav links to Reality', () => ['index.html', 'about/index.html', 'cases/index.html', 'prof-bit/index.html', 'simulations/index.html', 'teachers/index.html']
  .forEach(f => assert(/<nav class="primary"[\s\S]*?reality\/[\s\S]*?<\/nav>/.test(fs.readFileSync(P(f), 'utf8')), f + ' has no Reality link')));

// ---------- the feed script on a fake page ----------
function el(tag, id) {
  const e = { tagName: (tag || 'div').toUpperCase(), id: id || '', hidden: false, children: [], listeners: {}, attrs: {}, dataset: {}, style: { setProperty() {} },
    classList: { s: new Set(), add(c) { this.s.add(c); }, remove(c) { this.s.delete(c); }, toggle(c, v) { (v === undefined ? !this.s.has(c) : v) ? this.s.add(c) : this.s.delete(c); }, contains(c) { return this.s.has(c); } },
    offsetHeight: 60, scrollHeight: 0, clientHeight: 0, value: '', textContent: '', _html: '', parentNode: null,
    set innerHTML(v) { this._html = v; this.children = []; }, get innerHTML() { return this._html; },
    appendChild(c) { (c.frag ? c.children : [c]).forEach(x => { x.parentNode = this; this.children.push(x); }); if (c.frag) c.children = []; return c; },
    remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(x => x !== this); },
    addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); },
    fire(t, ev) { (this.listeners[t] || []).forEach(f => f.call(this, Object.assign({ target: this, preventDefault() {} }, ev || {}))); },
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k] == null ? null : this.attrs[k]; },
    querySelector() { return null; }, querySelectorAll() { return []; }, closest() { return null; }, scrollIntoView() {}, focus() {}, blur() {},
    showModal() { this.open = true; }, close() { this.open = false; } };
  return e;
}
const byId = {};
['feed', 'sheet', 'game', 'pf-tools', 'pf-static', 'pf-units', 'pf-fresh', 'pf-theory', 'pf-ftoggle', 'pf-filters', 'pf-q', 'pf-clear', 'pf-form', 'pf-theme', 'pf-bar', 'pf-count', 'pf-fdot', 'pf-play', 'sheet-title', 'sheet-body', 'game-title', 'game-body']
  .forEach(id => { byId[id] = el('div', id); byId[id].parentNode = el('div'); });
const header = el('header'), created = [];
global.document = { documentElement: el('html'), body: el('body'), getElementById: id => byId[id] || null,
  querySelector: s => (s === 'header.site' ? header : null), querySelectorAll: s => (s === '.pf-chip[data-key]' ? created.filter(e => e.className === 'pf-chip') : []),
  createElement: t => { const e = el(t); created.push(e); return e; }, createDocumentFragment: () => Object.assign(el('frag'), { frag: true }), addEventListener() {} };
const mem = {};
Object.assign(global, { location: { search: '?unit=3', pathname: '/reality/', origin: 'https://aiprof.org.in', protocol: 'http:' }, history: { replaceState(a, b, u) { global.lastUrl = u; } },
  localStorage: { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } },
  matchMedia: () => ({ matches: false }), addEventListener() {}, scrollTo() {}, scrollY: 0, requestAnimationFrame: f => f(), setTimeout: () => 0, clearTimeout() {},
  IntersectionObserver: function () { this.observe = () => {}; this.unobserve = () => {}; this.disconnect = () => {}; }, ResizeObserver: function () { this.observe = () => {}; },
  fetch: () => Promise.reject(new Error('no network in test')) });
Object.defineProperty(global, 'navigator', { value: {}, configurable: true, writable: true });
check('feed script runs', () => require(P('assets', 'js', 'pulse.js')));
const articles = () => byId.feed.children.filter(e => e.className === 'pc');
const u3 = D.cards.filter(c => c.units.includes(3)).length;
check('unit filter from the address bar', () => assert.strictEqual(articles().length, Math.min(5, u3), 'first batch should hold Unit 3 cards only'));
check('count line', () => assert(/match/.test(byId['pf-count'].textContent), byId['pf-count'].textContent));
check('end card or more to come', () => assert(byId.feed.children.length > articles().length));
const allChip = created.find(e => e.className === 'pf-chip' && e.dataset.key === 'unit' && e.dataset.val === '');
check('All chip clears the unit filter', () => { allChip.fire('click'); assert.strictEqual(articles().length, 5); assert(!/unit=/.test(global.lastUrl), global.lastUrl); });
check('search finds a company', () => {
  const q = byId['pf-q']; q.value = 'tata motors'; global.setTimeout = f => f(); q.fire('input');
  const got = articles().map(a => a.dataset.id); assert(got.length >= 1 && got.includes('PUL-0003'), JSON.stringify(got));
});
check('search by theory name', () => { const q = byId['pf-q']; q.value = 'five forces'; q.fire('input'); assert(articles().length >= 3, String(articles().length)); });
check('no results shows the empty card', () => { const q = byId['pf-q']; q.value = 'zzzxq'; q.fire('input'); assert.strictEqual(articles().length, 0); assert(/No cards match/.test(byId.feed.children[0].innerHTML)); });
byId['game-body'].querySelector = () => el('div'); // the fake page can't parse HTML
check('game opens', () => { byId['pf-q'].value = ''; byId['pf-q'].fire('input'); byId['pf-play'].fire('click'); assert(byId.game.open); assert(/Name the Lens/.test(byId['game-title'].textContent)); });

console.log(fails ? `${fails} Reality check(s) failed` : `Reality OK: ${D.cards.length} cards`);
process.exit(fails ? 1 : 0);
