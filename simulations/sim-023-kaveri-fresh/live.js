/* Connects the screens to the classroom server, using the sign-in from My classroom. */
import { start } from './kf.js';
const C = window.CLASSROOM, root = document.getElementById('kf'), screen = root.dataset.screen;
let token = '';
try { token = localStorage.getItem('aiprof.classroom.token') || ''; } catch (e) {}
function api(name, body, keepalive) {
  return fetch(C.api + '/' + name, { method: 'POST', keepalive: !!keepalive, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body || {}) })
    .then(r => r.json().then(j => {
      if (r.status === 401) note('Your sign-in has ended. Sign in again, then come back.', home, 'Sign in');
      if (!r.ok) throw new Error(j.error);
      return j;
    }));
}
function note(text, href, label) {
  root.innerHTML = '';
  const box = document.createElement('div'); box.className = 'wrap';
  const p = document.createElement('p'); p.textContent = text; box.append(p);
  if (href) { const a = document.createElement('a'); a.className = 'btn primary'; a.href = href; a.textContent = label; box.append(a); }
  root.append(box);
}
const home = screen === 'teacher' ? '../../classroom/teacher.html' : '../../classroom/';
if (!token) note('Sign in first, then come back to this page.', home, 'Sign in');
else api('me').then(me => {
  const classes = (screen === 'teacher' ? me.teaching : screen === 'board' && me.teaching.length ? me.teaching : me.classes).filter(c => !c.closed);
  if (!classes.length) return note(screen === 'teacher' ? 'This account has no open class. Create one on the teacher dashboard.' : 'Join your class first.', home, screen === 'teacher' ? 'Teacher dashboard' : 'My classroom');
  let id = classes[0].id;
  const wanted = +new URLSearchParams(location.search).get('class');
  if (classes.some(c => c.id === wanted)) id = wanted;
  const area = document.createElement('div');
  if (classes.length > 1) {
    const sel = document.createElement('select'); sel.setAttribute('aria-label', 'Class');
    classes.forEach(c => sel.add(new Option(c.name, c.id, false, c.id === id)));
    sel.addEventListener('change', () => { location.search = '?class=' + sel.value; });
    const top = document.createElement('div'); top.className = 'wrap'; top.style.paddingBottom = '0'; top.append(sel); root.append(top);
  }
  root.append(area);
  start({ root: area, screen, api, classId: () => id });
}).catch(e => note(e instanceof TypeError ? 'No connection. Reload to try again.' : e.message, home, 'Sign in again'));
