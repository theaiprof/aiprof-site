/* SIM-023 Kaveri Fresh: the screens for students, the teacher and the class board. MIT licence. */
import { ROLES, NAMES, HEADS, MINE, STEPS, LIMIT, AWAY_MIN, GUESSERS, FACTS, words } from '../../server/kaveri-shared.js';

const WRITES = { board: 'Policy (up to 40 words), then the six choices you expect', bh: 'Plan (up to 50 words)', mkt: 'Choices 1 and 2', ops: 'Choices 3 and 4', fin: 'Choices 5 and 6' };
const READS = { board: 'Company story and the owners’ note; the choices only after the policy', bh: 'Facts and the policy', mkt: 'Facts and the plan', ops: 'Facts and the plan', fin: 'Facts and the plan' };
const TURN = {
  board: 'You go first. From the company story and the owners’ note, you write the policy: what matters most, and what must not happen. The list of choices opens only after you send it. Then you mark what you expect your team to choose.',
  bh: 'You go second. You read the Board’s policy and turn it into a plan the three function heads can act on.',
  mkt: 'You go third. You read the plan and make choice 1 (online campaign) and choice 2 (online discounts).',
  ops: 'You go third. You read the plan and make choice 3 (recipe) and choice 4 (products sold online).',
  fin: 'You go third. You read the plan and make choice 5 (unsold stock in shops) and choice 6 (budget).'
};
const PATH = { written: ['Facts', 'Policy', 'Plan', 'Choices', 'Score'], talk: ['Facts', 'Policy', 'Plan', 'Talk', 'Choices', 'Score'] };
const at = (step, mode) => ({ read: 1, board: 2, plan: 3, check: 4, talk1: 4, talk2: 4, choose: mode === 'talk' ? 5 : 4, done: PATH[mode].length })[step];
/* "B · Small" reads better than a bare letter. */
const pickName = (i, x) => x ? x + ' · ' + FACTS.rows[i][x === 'A' ? 1 : 2].split(':')[0] : 'not marked';
const DEBRIEF = ['Board: which word in your policy was read differently from what you meant?', 'Business Head: what did you add or drop?', 'Function heads: did you follow the paper or your target?', 'Whose guess at the policy was closer to it than the plan was?', 'Class: the Board’s marks are the intended strategy. The six choices are the realised strategy. Where did they part, and at which handover?', 'Did talking remove the conflict, or only make it visible?'];
/* The last question is about talking, so the written version leaves it out. */
const debrief = mode => mode === 'talk' ? DEBRIEF : DEBRIEF.slice(0, -1);
const SCORE_RULES = ['Team score, out of 15: 2 points for each of the six choices that matches what your Board expected.', 'Plus 1 point for each problem avoided: out of money, rotting stock, wasted campaign.', 'Minus 2 for each role that sends nothing or leaves it half done.', 'Your private target is your own point, not the team’s. The Board has no target of its own.'];
const STAY = 'Stay on this page until the scores show. If you switch apps or tabs, or lock your phone, for 5 seconds or more, your teacher sees it.';
const BEFORE = ['Turn on Do Not Disturb, so calls and messages do not pop up.', 'Set your screen to stay on for as long as your phone allows, and keep it charged.', 'Do not pull down notifications, open other apps or reload this page while you play.'];
const STORED = 'Saved for this class: your role, what your team writes and chooses, and each time you leave this page for 5 seconds or more. Your teacher can delete it.';

function h(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'class') n.className = v; else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c !== null && c !== undefined && c !== false) n.append(c);
  return n;
}
const card = (...k) => h('div', { class: 'card' }, ...k);
const list = (items, tag) => h(tag || 'ul', null, items.map(t => h('li', null, t)));
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const facts = hidden => hidden ? [h('p', null, FACTS.intro), h('p', null, h('b', null, 'The list of choices opens after the policy is sent.'))] : [h('p', null, FACTS.intro),
  FACTS.rows.map((r, i) => h('div', { class: 'fact' }, h('b', null, (i + 1) + '. ' + r[0]), h('p', null, h('b', null, 'A. '), r[1]), h('p', null, h('b', null, 'B. '), r[2]))),
  h('p', null, h('b', null, 'Three things can go wrong:')), h('ul', null, FACTS.wrong.map(w => h('li', null, h('b', null, w[0] + ': '), w[1] + '.')))];
const whoList = () => h('ol', null, ROLES.map(r => h('li', null, h('b', null, NAMES[r] + '. '), 'Reads: ' + READS[r].toLowerCase() + '. Sends: ' + WRITES[r].charAt(0).toLowerCase() + WRITES[r].slice(1) + '.')));

/* api(name, body) returns a promise. classId() says which class. root is an element with class "kf". */
export function start({ root, screen, api, classId, poll = true }) {
  let data = null, offset = 0, sig = '', timer = 0, tick = 0, role = null, dead = false, flushed = '', armed = '', away = false, awayAt = 0, unsent = null, agreed = false, busy = 0, waitingDraft = null, round = '', tab = 'game', boardData = null, boardAt = 0, lock = null;
  const typed = {}, open = {};
  const bar = h('div', { class: 'bar', hidden: true }), wrap = h('div', { class: 'wrap' + (screen === 'student' ? '' : ' wide') }), msg = h('div', { class: 'msg', role: 'alert', hidden: true });
  let veil = null, msgTimer = 0;
  root.replaceChildren(bar, wrap, msg);
  const say = t => { msg.textContent = t; msg.hidden = false; clearTimeout(msgTimer); msgTimer = setTimeout(() => { msg.hidden = true; }, 6000); };
  const now = () => Date.now() + offset;
  const READ = { student: 'kfGet', teacher: 'kfTeach', board: 'kfBoard' }[screen];

  function take(d) {
    offset = d.now - Date.now();
    /* A new game or a restart starts with empty boxes. */
    const next = d.game && d.view ? d.game.id + ':' + d.view.run : round;
    if (next !== round) { round = next; for (const k in typed) delete typed[k]; waitingDraft = null; clearTimeout(tick); }
    data = d; render(); awake();
  }
  /* Keeps the phone screen on while waiting, so a sleeping screen is not flagged as leaving. */
  function awake() {
    if (screen !== 'student' || !navigator.wakeLock) return;
    if (playing() && !lock && !document.hidden) navigator.wakeLock.request('screen').then(l => { lock = l; l.addEventListener('release', () => { lock = null; }); }).catch(() => {});
    else if (!playing() && lock) { lock.release().catch(() => {}); lock = null; }
  }
  function loadBoard() {
    boardAt = Date.now();
    api('kfBoard', { classId: classId() }).then(d => { if (!dead) { boardData = d; render(true); } }).catch(() => {});
  }
  function call(name, body) {
    busy++;
    return api(name, { classId: classId(), ...body }).then(d => { if (!dead) { if (d.csv !== undefined) save(d.csv); else take(d); } return true; })
      .catch(e => { if (!dead) say(e instanceof TypeError ? 'No connection. Trying again.' : e.message); return false; }).finally(() => { busy--; });
  }
  function load() {
    clearTimeout(timer);
    if (dead) return;
    const next = () => { if (poll && !dead) { clearTimeout(timer); timer = setTimeout(load, wait()); } };
    if (busy) return next();
    sendBack();
    if (screen === 'student' && tab === 'board' && Date.now() - boardAt > 9000) loadBoard();
    return call(READ, {}).then(next);
  }
  function wait() {
    if (document.hidden) return 20000;
    if (screen !== 'student') return screen === 'board' ? 6000 : 4000;
    const v = data && data.view;
    if (!v) return 6000;
    if (v.step === 'done') return 12000;
    return v.mine.some(r => v.waiting.includes(r)) && v.step !== 'lobby' ? 8000 : 4000;
  }
  function save(text) {
    const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/csv' })), download: 'kaveri-fresh.csv' });
    document.body.append(a); a.click(); a.remove();
  }
  /* A button that must be tapped twice, for things that cannot be undone. */
  function twice(key, label, sure, fn, cls) {
    return h('button', { type: 'button', class: armed === key ? 'danger' : cls || '', onclick: () => { const go = armed === key; armed = go ? '' : key; render(true); if (go) fn(); } }, armed === key ? sure : label);
  }
  const details = (key, title, openNow, ...kids) => {
    const d = h('details', { open: open[key] ?? openNow }, h('summary', null, title), h('div', null, ...kids));
    d.addEventListener('toggle', () => { if (d.isConnected) open[key] = d.open; });
    return d;
  };

  /* ---------- student ---------- */
  const playing = () => { const v = data && data.view; return !!(v && v.mine.length && v.step !== 'lobby' && v.step !== 'done'); };
  const send = (name, extra) => { waitingDraft = null; return call('kfDo', { name, role, step: data.view.step, ...extra }); };
  /* Drafts are saved quietly. The one still waiting goes at once if the student leaves. */
  function draft(name, extra) {
    clearTimeout(tick);
    const step = data.view.step, as = role;
    waitingDraft = keep => { waitingDraft = null; clearTimeout(tick); api('kfDo', { classId: classId(), name, role: as, step, ...extra() }, keep).catch(() => {}); };
    tick = setTimeout(() => waitingDraft && waitingDraft(), 1200);
  }
  function writing(name, label, limit, server) {
    const key = data.view.step + ':' + name, value = typed[key] ?? server ?? '';
    const count = h('p', { class: 'small muted' }, words(value).length + ' of ' + limit + ' words');
    const t = h('textarea', { id: 'kf-' + name, 'aria-label': label, placeholder: name === 'guess' ? 'I think the Board wants…' : 'Write here. No choice numbers, no A or B.', oninput: () => {
      typed[key] = t.value; const n = words(t.value).length; count.textContent = n + ' of ' + limit + ' words' + (n > limit ? '. Too long: cut ' + (n - limit) + '.' : ''); draft(name, () => extras(name));
    } });
    t.value = value;
    return [h('label', { class: 'field', for: 'kf-' + name }, label), t, count];
  }
  function expected() { const v = data.view; return typed[v.step + ':expect'] || v.expect || [null, null, null, null, null, null]; }
  function chosen() { const v = data.view; return v.picks.map((p, i) => typed[v.step + ':pick' + i] || p); }
  function extras(name) {
    const v = data.view;
    if (name === 'policy') return { text: typed[v.step + ':policy'] ?? v.policy?.text ?? '' };
    if (name === 'expect') return { expect: expected() };
    if (name === 'guess') return { text: typed[v.step + ':guess'] ?? v.guess[role]?.text ?? '' };
    if (name === 'plan') return { text: typed[v.step + ':plan'] ?? v.draft ?? '' };
    return { picks: chosen() };
  }
  const options = (i, value, set) => [h('p', { class: 'field' }, h('b', null, (i + 1) + '. ' + FACTS.rows[i][0])), h('div', { class: 'opts', role: 'group' }, ['A', 'B'].map((x, j) =>
    h('button', { type: 'button', class: value === x ? 'on' : '', 'aria-pressed': String(value === x), onclick: () => set(x) }, h('b', null, x + '. '), FACTS.rows[i][j + 1])))];
  const targetCard = () => data.view.targets[role] ? card(h('h3', null, 'Your private target'), h('p', null, data.view.targets[role]), h('p', { class: 'small muted' }, 'Keep it to yourself.')) : null;

  function job() {
    const v = data.view, names = data.names, box = h('div', { class: 'card now' });
    const who = v.waiting.map(r => NAMES[r] + (names[r] ? ' (' + names[r] + ')' : '')).join(', ');
    const wait = (t) => box.append(h('h2', null, t || 'Wait'), h('p', null, who ? 'Waiting for: ' + who + '.' : 'Wait for the clock.'));
    const final = (key, label, name, sure) => h('div', { class: 'row' }, twice(key, label, sure || 'Tap again. You cannot change it after.', () => { clearTimeout(tick); send(name, { ...extras(name), send: true }); }, 'primary'));
    const clashButton = () => twice('clash', 'CLASH: I cannot follow this and meet my target', 'Tap again to raise CLASH', () => send('clash'), 'danger');
    const is = r => role === r;
    if (v.step === 'read') {
      if (v.ready.includes(role)) wait('You are ready');
      else box.append(h('h2', null, v.targets[role] ? 'Read your job, your target and the facts below' : 'Read your job and the facts below'), h('p', null, TURN[role]), h('p', null, 'Then press the button at the bottom.'));
    } else if (v.step === 'board' && is('board') && !v.policy.sent) {
      box.append(h('h2', null, 'Write the company policy, alone'), h('p', null, 'Say what matters most and what must not happen. Only the Business Head will read it.'), h('p', { class: 'paper' }, v.owners), ...writing('policy', 'Company policy', LIMIT.policy, v.policy.text),
        h('p', { class: 'small muted' }, 'After you send it, the list of choices opens.'), final('send-policy', 'Send the policy', 'policy'));
    } else if (v.step === 'plan' && is('board') && !v.marked) {
      box.append(h('h2', null, 'Mark what you expect your team to choose'), h('p', null, 'Your policy is locked. Nobody sees these marks until the game is over. Do not tell anyone what you mark, even during a talk. Mark them before the clock ends.'),
        ...[0, 1, 2, 3, 4, 5].map(i => options(i, expected()[i], x => { const e = expected().slice(); e[i] = x; typed[v.step + ':expect'] = e; render(true); draft('expect', () => extras('expect')); })).flat(),
        final('send-expect', 'Send what I expect', 'expect'));
    } else if (GUESSERS[role]?.includes(v.step) && !v.guess[role]?.sent) {
      box.append(h('h2', null, 'While you wait: guess the Board’s policy'), h('p', null, 'What do you think the Board wrote? Nobody else sees it until the end. It is not scored.'), ...writing('guess', 'My guess', LIMIT.guess, v.guess[role]?.text), final('send-guess', 'Lock my guess', 'guess'));
    } else if (v.step === 'plan' && is('bh') && !v.planSent) {
      box.append(h('h2', null, 'Read the policy and write the plan'), h('p', null, 'The function heads see only your plan. You cannot explain it aloud.'), ...writing('plan', 'Your plan', LIMIT.plan, v.draft), final('send-plan', 'Send the plan', 'plan', data.game.mode === 'talk' ? 'Tap again. Only a CLASH talk reopens it.' : ''));
      if (data.game.mode === 'talk' && !v.clashBy.includes('bh')) box.append(h('div', { class: 'row' }, clashButton()));
      else if (v.clashBy.includes('bh')) box.append(h('p', null, h('b', null, 'CLASH raised. '), 'Still send your plan. The talk comes after the function heads read it.'));
    } else if ((v.step === 'talk1' && (is('board') || is('bh'))) || v.step === 'talk2') {
      box.append(h('h2', null, v.step === 'talk1' ? 'Talk now: Board and Business Head' : 'Talk now: the whole team'), h('p', null, 'Talk about the clash. The Business Head may rewrite the plan.'));
      if (is('board')) box.append(h('p', null, h('b', null, 'Do not say what you marked.')));
      if (is('bh')) box.append(...writing('plan', 'New plan', LIMIT.plan, v.draft), h('div', { class: 'row' }, h('button', { type: 'button', class: 'primary', onclick: () => send('plan', { ...extras('plan'), send: true }) }, 'Send the new plan')));
    } else if (v.step === 'check' && HEADS.includes(role) && !v.seen[role]) {
      box.append(h('h2', null, 'Read the plan'), h('p', null, 'Can you follow it and still meet your target?'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'primary', onclick: () => send('follow') }, 'Yes, I can'), clashButton()));
    } else if (v.step === 'choose' && HEADS.includes(role) && !v.sent[role]) {
      const picks = chosen(), label = MINE[role].map(i => i + 1).join(' and ');
      box.append(h('h2', null, 'Make choices ' + label), h('p', null, 'Follow the plan and try to meet your target. No talking.'),
        ...MINE[role].map(i => options(i, picks[i], x => { typed[v.step + ':pick' + i] = x; render(true); draft('pick', () => extras('pick')); })).flat(),
        final('send-pick', 'Send my choices', 'pick'));
    } else if (v.step === 'talk1') box.append(h('h2', null, 'Wait'), h('p', null, 'The Board and the Business Head are talking.'));
    else if (v.waiting.includes(role)) wait();
    else { wait(v.step === 'board' || v.step === 'plan' || v.step === 'choose' ? 'Wait for your turn' : 'Wait'); box.append(h('p', null, TURN[role]), h('p', { class: 'small muted' }, 'Use the time to study the facts below. Stay on this page.')); }
    return box;
  }

  function result(r, v) {
    const own = Object.entries(r.own), guesses = Object.entries(v.guesses);
    return [card(h('h2', null, 'Your team’s score'), h('p', { class: 'score' }, r.points + ' / 15'),
      list(['Choices that match the Board: ' + r.matched + ' of 6 (+' + r.parts.intent + ')', 'Problems avoided: ' + r.parts.safe + ' of 3 (+' + r.parts.safe + ')', r.missed.length ? 'Not sent: ' + r.missed.map(x => NAMES[x]).join(', ') + ' (' + r.parts.missed + ')' : 'Everyone sent their part']),
      h('p', null, r.wrong.length ? 'Gone wrong: ' + r.wrong.join(', ') + '.' : 'Nothing went wrong.'),
      h('p', null, 'Online sales ' + crore(r.online) + ', shop sales ' + crore(r.shop) + ', total ' + crore(r.total) + '. Spend ₹' + r.spend + ' crore from a budget of ₹' + r.budget + ' crore.')),
    own.length ? card(h('h2', null, 'Your own target'), h('ul', null, own.map(([x, met]) => h('li', null, v.targets[x] + ' ', h('span', { class: met ? 'in-ok' : 'in-no' }, met ? '✓ met, 1 point for you' : '✗ missed'))))) : null,
    card(h('h2', null, 'What the Board meant and what happened'),
      h('p', null, h('b', null, 'Policy')), h('div', { class: 'paper' }, v.policy.text || 'The Board sent nothing.'),
      h('p', null, h('b', null, 'Plan')), h('div', { class: 'paper' }, v.plan || 'No plan was sent.'),
      guesses.length ? [h('p', null, h('b', null, 'What people guessed the policy said')), guesses.map(([x, t]) => h('div', { class: 'paper' }, h('b', null, NAMES[x] + ': '), t))] : null,
      h('div', { class: 'scroll' }, h('table', null, h('tr', null, ['Choice', 'Board expected', 'Team did'].map(x => h('th', null, x))), FACTS.rows.map((row, i) => h('tr', null, h('th', null, (i + 1) + '. ' + row[0]), h('td', null, pickName(i, v.expect[i])), h('td', { class: v.picks[i] && v.expect[i] === v.picks[i] ? 'in-ok' : 'in-no' }, v.picks[i] ? pickName(i, v.picks[i]) : pickName(i, r.choices[i]) + ' (nothing sent)'))))),
      h('p', { class: 'small muted' }, 'When a function head sends nothing, the company drifts to the low-spend option.')),
    details('debrief', 'Talk about it', true, list(debrief(data.game.mode), 'ol'))];
  }
  const crore = n => (n >= 0 ? '+' : '−') + '₹' + Math.abs(n) + ' crore';

  function student() {
    const d = data;
    const tabs = d.game && h('div', { class: 'row' }, [['game', 'My screen'], ['board', 'Class board']].map(([k, label]) => h('button', { type: 'button', class: tab === k ? 'on' : '', 'aria-pressed': String(tab === k), onclick: () => { tab = k; if (k === 'board') loadBoard(); render(true); window.scrollTo(0, 0); } }, label)));
    if (tab === 'board' && d.game) return [tabs, ...(boardData ? classBoard(boardData) : [card(h('p', null, 'Loading the class board…'))])];
    if (!d.game || !d.view) return [card(h('h2', null, d.team ? 'Wait for your teacher' : 'Join a team first'), h('p', null, d.team ? 'Your teacher has not opened the game yet. This page updates by itself.' : 'Form or join a team on My classroom, then come back.'), !d.team && h('a', { class: 'btn primary', href: '../../classroom/' }, 'My classroom'))];
    const v = d.view, out = [tabs];
    if (!v.mine.includes(role)) role = v.mine[0] || null;
    if (!d.game.live) out.push(card(h('p', null, h('b', null, 'Your teacher has closed the game.'))));
    if (v.step === 'lobby') {
      const free = ROLES.filter(r => !d.names[r]).length;
      out.push(card(h('h2', null, 'Your team runs Kaveri Fresh, a snack company'), h('p', null, 'The top person writes a policy. It travels down on paper, and others must act on it. The company and every number are invented.')),
        h('div', { class: 'card' }, h('h2', null, 'Before you pick a role'), list(BEFORE), h('p', null, h('b', null, STAY)),
          h('ul', null, h('li', null, data.game.mode === 'talk' ? 'Once you send something, you cannot change it. One exception: after a CLASH, the Business Head may rewrite the plan.' : 'Once you send something, you cannot change it.'), h('li', null, data.game.mode === 'talk' ? 'No talking, unless someone raises CLASH.' : 'No talking until the scores.'), data.game.mode === 'talk' && h('li', null, 'The Board never says what it marked, even in a talk.')),
          v.mine.length ? null : h('label', { class: 'tick' }, h('input', { type: 'checkbox', checked: agreed, onchange: e => { agreed = e.target.checked; render(true); } }), h('span', null, 'I have read this and turned on Do Not Disturb.'))),
        h('div', { class: 'card now' }, h('h2', null, v.mine.length ? 'You are the ' + NAMES[v.mine[0]] : 'Pick one role'),
          h('p', null, 'The clock starts when all five roles are taken. Still free: ' + free + '.'),
          h('div', { class: 'stack' }, ROLES.map(r => h('button', { type: 'button', class: v.mine.includes(r) ? 'on' : '', disabled: !!d.names[r] || v.mine.length > 0 || !agreed, onclick: () => call('kfDo', { name: 'take', role: r }) }, h('span', null, NAMES[r]), h('span', null, d.names[r] || 'free')))),
          v.mine.length ? [h('p', null, TURN[v.mine[0]]), h('div', { class: 'row' }, h('button', { type: 'button', onclick: () => call('kfDo', { name: 'drop' }) }, 'Give up my role'))] : null,
          h('p', { class: 'small muted' }, 'Fewer than five of you? Take Board and Business Head first, one each. Your teacher then doubles up a function head.'),
          h('p', { class: 'small muted' }, STORED)),
        card(h('h3', null, 'Who does what, in order'), whoList(), h('h3', null, 'How your team is scored'), list(SCORE_RULES)));
      return out;
    }
    if (v.step === 'done') return out.concat(result(v.result, v));
    if (v.mine.length > 1) out.push(h('div', { class: 'row' }, v.mine.map(r => h('button', { type: 'button', class: r === role ? 'on' : '', onclick: () => { role = r; render(true); } }, 'Play as ' + NAMES[r]))));
    if (v.mine.length) out.push(job()); else out.push(card(h('h2', null, 'You have no role'), h('p', null, 'All five roles are taken. Follow along and keep time.')));
    const reading = v.step === 'read' && role && !v.ready.includes(role);
    const hidden = role === 'board' && (v.step === 'read' || v.step === 'board');
    if (v.policy && (role === 'board' || role === 'bh') && v.step !== 'board') out.push(card(h('h3', null, role === 'board' ? 'Your policy' : 'The Board’s policy'), h('div', { class: 'paper' }, v.policy.text || 'The Board sent nothing.')));
    if (v.plan !== undefined && !(role === 'bh' && v.step === 'plan')) out.push(card(h('h3', null, 'The plan'), h('div', { class: 'paper' }, v.plan || 'No plan arrived.')));
    if (role) out.push(targetCard());
    if (v.owners && role === 'board' && v.step !== 'board') out.push(details('owners', 'Owners’ note (only you see this)', v.step === 'read', h('p', null, v.owners)));
    out.push(reading ? card(h('h3', null, 'Company facts'), facts(hidden)) : details('facts', 'Company facts', false, facts(hidden)));
    if (reading) out.push(h('div', { class: 'row' }, h('button', { type: 'button', class: 'primary', onclick: () => { send('ready'); window.scrollTo(0, 0); } }, 'I have read them')));
    out.push(card(h('h3', null, 'Your team'), h('ul', null, ROLES.map(r => h('li', null, NAMES[r] + ': ' + (d.names[r] || 'free') + ' ', stamp(v.rounds[r]))))), h('p', { class: 'small muted' }, STAY));
    return out;
  }
  const stamp = s => s === 'in' ? h('span', { class: 'in-ok' }, '✓ sent') : s === 'missed' ? h('span', { class: 'in-no' }, '✗ not sent') : s === 'working' ? h('span', { class: 'muted' }, 'working') : null;

  /* ---------- teacher ---------- */
  const teach = (name, extra) => call('kfTeach', { name, ...extra });
  const clockOf = t => t.step === 'lobby' || t.step === 'done' ? null : h('b', { 'data-ends': t.ends, 'data-left': t.left }, mmss(t.left ?? t.ends - now()));
  const opener = () => h('div', { class: 'row' }, ['written', 'talk'].map(m => twice('open-' + m, m === 'written' ? 'Open: written only' : 'Open: talk on CLASH', 'Tap again to open', () => teach('open', { mode: m }), 'primary')));
  function teacher() {
    const d = data;
    const how = details('how', 'How to run it', !d.game, list(['On the teacher dashboard, set Students per team to 5 and press Make teams.', 'Read the rules aloud first and ask everyone to turn on Do Not Disturb. Each team’s clock starts by itself once it is full.', 'Open the game below and pick a version. Written only: no talking at all. Talk on CLASH: a CLASH opens a 3 minute and then a 5 minute talk.', 'Students open My classroom, press Play on Kaveri Fresh and pick a role. A team’s clock starts when its five roles are taken.', 'Watch this screen. In a team of three or four, one student can hold two or three function head roles. Board and Business Head are never doubled.', 'When the teams finish, show the results to the class, then debrief.'], 'ol'),
      h('p', { class: 'small muted' }, '“Left the page” counts only 5 seconds or more. A call that rings through, a phone that locks or dies, or a system pop-up can still set it off, so treat it as a flag to check, not proof. Some split screen and pop-up assistants are not caught.'));
    if (!d.game) return [how, card(h('h2', null, 'Open the game'), opener())];
    const out = [how, card(h('h2', null, 'Whole class: ' + (d.game.mode === 'talk' ? 'talk on CLASH' : 'written only')), h('div', { class: 'row' },
      h('button', { type: 'button', onclick: () => teach('pause') }, 'Pause all'), h('button', { type: 'button', onclick: () => teach('resume') }, 'Resume all'), h('button', { type: 'button', onclick: () => teach('minute') }, '+1 minute for all'),
      h('button', { type: 'button', class: d.game.revealed ? 'on' : 'primary', onclick: () => teach('reveal', { on: !d.game.revealed }) }, d.game.revealed ? 'Results are showing. Hide' : 'Show results to class'),
      h('button', { type: 'button', onclick: () => teach('csv') }, 'Download CSV')))];
    if (!d.teams.length) out.push(card(h('p', null, 'No teams yet. Make teams of five on the teacher dashboard.')));
    else out.push(card(h('h2', null, 'All teams at a glance'), h('div', { class: 'scroll' }, h('table', null, h('tr', null, ['Team', 'Now', 'Time', 'Waiting for', 'Left the page'].map(x => h('th', null, x))),
      d.teams.map(t => { const exits = t.away.reduce((n, a) => n + a.times, 0); return h('tr', null, h('th', null, t.name), h('td', null, STEPS[t.step]), h('td', null, clockOf(t) || ''), h('td', null, t.waiting.map(r => NAMES[r].replace(' Head', '')).join(', ')), h('td', null, exits ? h('span', { class: 'tag' }, exits + '×' + (t.away.some(a => a.since) ? ', someone is out' : '')) : '')); })))));
    for (const t of d.teams) {
      out.push(card(h('h2', null, t.name), h('p', null, STEPS[t.step] + ' ', clockOf(t), t.left !== null && t.step !== 'done' && t.step !== 'lobby' ? ' (paused)' : '', t.clash.length ? h('span', { class: 'tag' }, 'CLASH') : null),
        h('div', { class: 'scroll' }, h('table', null, h('tr', null, ['Role', 'Student', 'Sent', 'Left the page'].map(x => h('th', null, x))), ROLES.map(r => {
          const flag = t.away.find(a => a.nick === t.names[r]);
          const sel = h('select', { 'aria-label': 'Student for ' + NAMES[r] + ' in ' + t.name, onchange: () => { sel.blur(); teach('seat', { teamId: t.id, role: r, uid: sel.value || null }); } }, h('option', { value: '' }, 'free'), t.people.map(p => h('option', { value: p.uid, selected: t.seats[r] === p.uid }, p.nick)));
          return h('tr', null, h('th', null, NAMES[r]), h('td', null, sel), h('td', null, stamp(t.rounds[r]) || (t.step === 'read' && !t.waiting.includes(r) ? 'ready' : '')), h('td', null, flag && flag.times ? [h('span', { class: 'tag' }, flag.times + '×, ' + Math.round(flag.ms / 1000) + ' s' + (flag.since ? ', out now' : '')), ' ', h('button', { type: 'button', onclick: () => teach('clear', { teamId: t.id, uid: flag.uid }) }, 'Clear')] : ''));
        }))),
        h('div', { class: 'row' }, t.step !== 'lobby' && t.step !== 'done' ? [twice('next' + t.id, 'End this step', 'Tap again to end it', () => teach('next', { teamId: t.id })), h('button', { type: 'button', onclick: () => teach('minute', { teamId: t.id }) }, '+1 minute')] : null,
          t.step !== 'lobby' ? twice('restart' + t.id, 'Restart this team', 'Tap again: their work is erased', () => teach('restart', { teamId: t.id })) : null),
        t.policy || t.plan ? details('text' + t.id, 'What they wrote', false, h('p', null, h('b', null, 'Policy')), h('div', { class: 'paper' }, t.policy || 'Nothing yet.'), h('p', null, h('b', null, 'Plan')), h('div', { class: 'paper' }, t.plan || 'Nothing sent yet.'), Object.entries(t.guesses).map(([x, g]) => h('p', { class: 'small' }, h('b', null, NAMES[x] + ' guessed: '), g.text))) : null,
        t.result ? h('p', null, h('b', null, t.result.points + ' / 15'), ' · gap ' + t.result.gap + ' of 6 · own targets met: ' + (Object.entries(t.result.own).filter(([, met]) => met).map(([x]) => NAMES[x]).join(', ') || 'none') + (t.result.wrong.length ? ' · ' + t.result.wrong.join(', ') : '')) : null));
    }
    out.push(details('debrief', 'Debrief (only on your screen)', false, list(debrief(d.game.mode), 'ol'), h('h3', null, 'Owners’ note the Board saw'), h('p', null, d.sheet.owners), h('h3', null, 'Private targets'), h('ul', null, ['bh', 'mkt', 'ops', 'fin'].map(x => h('li', null, h('b', null, NAMES[x] + ': '), d.sheet.targets[x]))), h('h3', null, 'Notes for you'), list(d.sheet.notes)),
      card(h('h3', null, 'Run it again'), h('p', { class: 'small muted' }, 'A new game starts every team afresh. Earlier games stay saved until you delete them.'), opener(),
        h('div', { class: 'row' }, twice('delete', 'Delete all Kaveri Fresh data for this class', 'Tap again to delete for good', () => teach('delete'), 'danger'))));
    return out;
  }

  /* ---------- class board ---------- */
  function classBoard(d) {
    if (!d.game) return [card(h('p', null, 'The game is not open yet.'))];
    const shown = d.game.revealed;
    const teams = d.teams.slice().sort((a, b) => shown ? (b.result?.points ?? -1) - (a.result?.points ?? -1) : 0);
    const cell = (t, r) => h('td', null, t.names[r] || 'free', h('br'), stamp(t.rounds[r]) || h('span', { class: 'muted' }, '·'));
    const out = [card(h('h2', null, 'Who has sent, round by round'), h('div', { class: 'scroll' }, h('table', null,
      h('tr', null, h('th', null, 'Team'), h('th', null, 'Round 1: policy'), h('th', null, 'Round 2: plan'), HEADS.map(r => h('th', null, 'Round 3: ' + NAMES[r].replace(' Head', '')))),
      teams.map(t => h('tr', null, h('th', null, t.name, h('br'), h('span', { class: 'small muted' }, STEPS[t.step] + ' '), clockOf(t)), cell(t, 'board'), cell(t, 'bh'), HEADS.map(r => cell(t, r)))))))];
    if (!shown) out.push(card(h('p', { class: 'muted' }, 'Choices and scores appear when your teacher shows the results.')));
    else out.push(card(h('h2', null, 'Results'), h('div', { class: 'scroll' }, h('table', null, h('tr', null, ['Rank', 'Team', 'Points', 'Gap from the Board', 'Choices 1 to 6', 'Gone wrong'].map(x => h('th', null, x))),
      teams.filter(t => t.result).map((t, i) => h('tr', null, h('td', null, String(i + 1)), h('th', null, t.name), h('td', null, t.result.points + ' / 15'), h('td', null, t.result.gap + ' of 6'), h('td', null, t.result.choices.join(' ')), h('td', null, t.result.wrong.join(', ') || 'none'))))),
      h('p', { class: 'small muted' }, 'Teams still playing are not listed yet.')));
    return out;
  }

  /* ---------- drawing ---------- */
  function head() {
    const v = data && data.view;
    bar.hidden = screen !== 'student' || !v;
    if (bar.hidden) return;
    const running = v.step !== 'lobby' && v.step !== 'done';
    bar.replaceChildren(h('div', { class: 'in' }, h('div', null, h('b', null, data.team + (role ? ' · ' + NAMES[role] : '')), h('small', null, (at(v.step, data.game.mode) ? 'Step ' + at(v.step, data.game.mode) + ' of ' + PATH[data.game.mode].length + ': ' : '') + STEPS[v.step] + (v.left !== null && running ? ' (paused by your teacher)' : ''))),
      running ? h('div', { class: 'clock', 'data-ends': v.ends, 'data-left': v.left, role: 'timer' }, mmss(v.left ?? v.ends - now())) : null));
  }
  function render(force) {
    if (!data) return;
    const s = JSON.stringify(data, (k, val) => k === 'now' || k === 'ms' ? undefined : val);
    if (!force && s === sig) return;
    if (sig && data.view && !s.includes('"step":"' + (JSON.parse(sig).view?.step) + '"')) armed = '';
    sig = s;
    const a = document.activeElement, keep = a && a.tagName === 'TEXTAREA' && wrap.contains(a) ? [a.id, a.selectionStart, a.selectionEnd] : null, y = window.scrollY;
    if (a && a.tagName === 'SELECT' && wrap.contains(a) && !force) { sig = ''; return; }
    const body = screen === 'student' ? student() : screen === 'teacher' ? teacher() : classBoard(data);
    head();
    wrap.replaceChildren(...body.filter(Boolean));
    if (keep) { const t = wrap.querySelector('#' + keep[0]); if (t) { t.focus({ preventScroll: true }); t.setSelectionRange(keep[1], keep[2]); } }
    window.scrollTo(0, y);
  }
  const second = setInterval(() => {
    for (const c of root.querySelectorAll('[data-ends],[data-left]')) {
      const paused = c.getAttribute('data-left') !== null, ms = paused ? +c.getAttribute('data-left') : +c.getAttribute('data-ends') - now();
      c.textContent = mmss(ms); c.classList.toggle('low', ms < 30000);
    }
    const v = data && data.view;
    if (screen !== 'student' || !v || v.left !== null || !v.ends) return;
    const ms = v.ends - now(), key = v.ends + v.step;
    /* Just before time: save what is typed. Just after: fetch the next step. */
    if (ms < 1500 && ms > -1000 && flushed !== key && role && (v.waiting.includes(role) || (v.step === 'talk2' && role === 'bh'))) {
      const name = v.step === 'board' && role === 'board' ? 'policy' : v.step === 'plan' && role === 'board' ? 'expect' : (v.step === 'plan' || v.step === 'talk2') && role === 'bh' ? 'plan' : v.step === 'choose' && HEADS.includes(role) ? 'pick' : null;
      if (name) { flushed = key; clearTimeout(tick); send(name, extras(name)); }
    } else if (ms < -4500 && flushed !== key + 'x') { flushed = key + 'x'; load(); }
  }, 500);

  /* ---------- leaving the page ---------- */
  function left() {
    if (screen !== 'student' || away || !playing() || root.closest('[hidden]')) return;
    if (waitingDraft) waitingDraft(true);
    away = true; awayAt = Date.now(); root.classList.add('away');
    api('kfDo', { classId: classId(), name: 'left', n: awayAt }, true).catch(() => {});
  }
  /* The return is sent again until it arrives, so a weak signal does not leave a student marked as out. */
  function sendBack() {
    const mine = unsent;
    if (mine) api('kfDo', { classId: classId(), name: 'back', ...mine }).then(() => { if (unsent === mine) unsent = null; }).catch(() => {});
  }
  function back() {
    if (!away || document.hidden) return;
    away = false; awake();
    const ms = Date.now() - awayAt;
    unsent = { n: awayAt, ms }; sendBack();
    if (veil) return;
    /* A short slip is not flagged, so the game simply comes back. */
    if (ms < AWAY_MIN) { root.classList.remove('away'); load(); return; }
    veil = h('div', { class: 'veil', role: 'alertdialog' }, h('h2', null, 'You left the game page'), h('p', null, 'Your teacher can see this.'), h('button', { type: 'button', class: 'primary', onclick: () => { veil.remove(); veil = null; root.classList.remove('away'); load(); } }, 'Go back to the game'));
    root.append(veil);
  }
  const hide = () => document.hidden ? left() : back();
  if (screen === 'student') { document.addEventListener('visibilitychange', hide); window.addEventListener('blur', left); window.addEventListener('focus', back); window.addEventListener('pagehide', left); document.addEventListener('pointerdown', back); document.addEventListener('keydown', back); }

  /* A reload while away closes the open record. */
  if (screen === 'student') api('kfDo', { classId: classId(), name: 'back' }).catch(() => {}).then(load); else load();
  return { refresh: load, left, back, stop() { dead = true; if (lock) lock.release().catch(() => {}); clearInterval(second); clearTimeout(timer); clearTimeout(tick); document.removeEventListener('visibilitychange', hide); window.removeEventListener('blur', left); window.removeEventListener('focus', back); window.removeEventListener('pagehide', left); document.removeEventListener('pointerdown', back); document.removeEventListener('keydown', back); root.classList.remove('away'); } };
}
