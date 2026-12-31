/* SIM-023 Kaveri Fresh: the rules of the live team game. No database and no screen code here,
   so the Worker and the tests run exactly the same rules. MIT licence; game text CC BY-NC-SA 4.0. */
export const ROLES = ['board', 'bh', 'mkt', 'ops', 'fin'];
export const NAMES = { board: 'Board', bh: 'Business Head', mkt: 'Marketing Head', ops: 'Operations Head', fin: 'Finance Head' };
export const HEADS = ['mkt', 'ops', 'fin'];
export const MINE = { mkt: [0, 1], ops: [2, 3], fin: [4, 5] };
export const STEPS = { lobby: 'Picking roles', read: 'Read the facts', board: 'Board writes the policy', plan: 'Business Head writes the plan', check: 'Function heads read the plan', talk1: 'Board and Business Head talk', talk2: 'Whole team talks', choose: 'Function heads choose', done: 'Finished' };
export const MINUTES = { written: { read: 7, board: 6, plan: 7, choose: 8 }, talk: { read: 7, board: 6, plan: 7, check: 3, talk1: 3, talk2: 5, choose: 3 } };
export const LIMIT = { policy: 40, plan: 50, guess: 40 };
/* Who writes a private guess at the policy while waiting, and until which step. */
export const GUESSERS = { bh: ['board'], mkt: ['board', 'plan'], ops: ['board', 'plan'], fin: ['board', 'plan'] };
export const GRACE = 4000;
/* Shorter absences, such as a banner tapped away, are not flagged. */
export const AWAY_MIN = 5000;

export const FACTS = {
  intro: 'Kaveri Fresh sells snacks and ready-to-cook food. Sales are ₹140 crore a year: ₹101 crore through neighbourhood shops and ₹39 crore online through 10-minute delivery apps. Online is growing fast.',
  rows: [
    ['Online campaign', 'Big: costs ₹10 crore, online sales +₹10 crore', 'Small: costs ₹3 crore, online sales +₹4 crore'],
    ['Online discounts', 'Yes: online +₹4 crore, shop sales −₹6 crore', 'No: no change'],
    ['Recipe', 'No preservatives: costs ₹4 crore, food lasts 30 days', 'Natural stabiliser: costs ₹1 crore, food lasts 90 days, cannot be called preservative-free'],
    ['Products sold online', '12: costs ₹3 crore, online sales +₹4 crore', '4: costs nothing'],
    ['Unsold stock in shops', 'Take it back: costs ₹2 crore', 'Refuse: shop sales −₹3 crore, or −₹8 crore if food lasts 30 days'],
    ['Budget', '₹12 crore, own cash', '₹20 crore, with a bank loan']
  ],
  wrong: [
    ['Out of money', 'total spend is more than the budget'],
    ['Rotting stock', '30-day food (3A) and shops cannot return it (5B)'],
    ['Wasted campaign', 'big campaign (1A) with only 4 products (4B). Online sales then fall by ₹4 crore']
  ]
};
export const OWNERS = 'The investors want fast growth this year. The founder wants food with no preservatives. The family dislikes bank loans. The shopkeepers built this company. You may not be able to please all four. Decide what matters most.';
export const TARGETS = {
  board: 'Say what matters most, in your policy.',
  bh: 'Total sales up by ₹10 crore or more.',
  mkt: 'Online sales up by ₹12 crore or more.',
  ops: 'Choices 3 and 4 cost ₹4 crore or less together.',
  fin: 'Total spend fits the budget, and no loan unless spend is above ₹12 crore.'
};
/* What the company does when a function head sends nothing: the low-spend option. */
export const DRIFT = ['B', 'B', 'B', 'B', 'B', 'A'];

export const fresh = () => ({ seats: {}, step: 'lobby', ends: null, left: null, ready: {}, policy: { text: '', expect: [null, null, null, null, null, null], sent: false, marked: false }, guess: {}, plan: { text: '', final: '', sent: false }, picks: [null, null, null, null, null, null], sent: {}, clash: [], seen: {}, away: {} });

export const words = t => String(t || '').trim().split(/\s+/).filter(Boolean);
export const cut = (t, n) => { const w = words(t); return w.length > n ? w.slice(0, n).join(' ') : String(t || '').trim(); };
/* The kit's rule: no choice numbers or A/B letters on paper. */
/* "1A", "1a", "3 B", "choice 2" or "option A"; not "2 a day". */
const CODE = /\b[1-6][-.:)]?[ABab]\b|\b[1-6]\s+[AB]\b|\b(?:[Cc]hoice|CHOICE|[Oo]ption|OPTION)s?\s*(?:[Nn]o\.?\s*)?(?:[1-6]|[AB])\b/g;
export const names_a_choice = t => new RegExp(CODE.source).test(String(t || ''));
/* Text that is sent by the clock has not passed the check, so the codes are blanked out. */
export const mask = t => String(t || '').replace(CODE, '___');

export const rolesOf = (s, uid) => ROLES.filter(r => s.seats[r] === uid);
export const full = s => ROLES.every(r => s.seats[r]);

function everyoneDone(s) {
  if (s.step === 'read') return ROLES.every(r => s.ready[r]);
  if (s.step === 'board') return s.policy.sent;
  if (s.step === 'plan') return s.plan.sent && s.policy.marked;
  if (s.step === 'check') return HEADS.every(r => s.seen[r]);
  if (s.step === 'choose') return HEADS.every(r => s.sent[r]);
  return false;
}
function nextStep(s, mode) {
  if (s.step === 'read') return 'board';
  if (s.step === 'board') return 'plan';
  if (s.step === 'plan') return mode === 'talk' ? 'check' : 'choose';
  if (s.step === 'check') return s.clash.length ? 'talk1' : 'choose';
  if (s.step === 'talk1') return 'talk2';
  if (s.step === 'talk2') return 'choose';
  return 'done';
}
function minutes(s, mode, step) {
  /* In the talk version with no CLASH, the function heads get the time the talk would have taken. */
  if (mode === 'talk' && step === 'choose' && !s.clash.length) return 5;
  return MINUTES[mode][step];
}
/* Whatever is typed when a step closes is what goes forward. */
function lock(s) {
  if (s.step === 'plan' || s.step === 'talk2') { const t = mask(cut(s.plan.text, LIMIT.plan)); if (t) s.plan.final = t; }
  if (s.step === 'board') s.policy.text = mask(cut(s.policy.text, LIMIT.policy));
}
function move(s, mode, from) {
  lock(s);
  s.step = nextStep(s, mode);
  /* The game is over: an absence still open is closed here. */
  if (s.step === 'done') for (const a of Object.values(s.away)) if (a.since !== null) { const ms = from - a.since; if (ms >= AWAY_MIN) { a.times++; a.ms += ms; } a.since = null; a.last = a.n || a.last; }
  s.ends = s.step === 'done' ? null : from + minutes(s, mode, s.step) * 60000;
  if (s.left !== null) s.left = null;
}
/* Starts a full team's clock, and moves past every step whose time is over or whose work is all in. */
export function advance(s, mode, now) {
  if (s.step === 'lobby') { if (full(s)) { s.step = 'read'; s.ends = now + MINUTES[mode].read * 60000; } return s; }
  for (let i = 0; i < 12 && s.step !== 'done' && s.left === null; i++) {
    if (everyoneDone(s)) move(s, mode, now);
    else if (now >= s.ends + GRACE) move(s, mode, s.ends + GRACE);
    else break;
  }
  return s;
}

export class Refused extends Error {}
const must = (ok, msg) => { if (!ok) throw new Refused(msg); };

/* One action by one student. uid is who is signed in; the role they act in must be theirs. */
export function act(s, mode, now, uid, name, body = {}) {
  advance(s, mode, now);
  const mine = rolesOf(s, uid), role = body.role;
  if (name === 'take') {
    must(ROLES.includes(role), 'No such role.');
    must(s.step === 'lobby', 'The game has started. Ask your teacher to change roles.');
    must(!s.seats[role] || s.seats[role] === uid, 'A teammate already has that role.');
    must(!mine.length || mine[0] === role, 'You already have a role. Give it up first.');
    s.seats[role] = uid;
    return advance(s, mode, now);
  }
  if (name === 'drop') {
    must(s.step === 'lobby', 'The game has started. Ask your teacher to change roles.');
    for (const r of mine) delete s.seats[r];
    return s;
  }
  if (name === 'left' || name === 'back') {
    if (!mine.length || s.step === 'lobby') return s;
    /* n numbers each absence, so a message that arrives late or twice is not counted again. */
    const n = Number(body.n) || 0, a = s.away[uid] || { times: 0, ms: 0, since: null, n: 0, last: 0 };
    if (n && n <= a.last) return s;
    if (name === 'left') { if (s.step !== 'done' && a.since === null) s.away[uid] = { ...a, since: now, n }; return s; }
    const open = a.since !== null;
    if (!open && s.step === 'done') return s;
    const ms = Number.isFinite(body.ms) ? Math.max(0, body.ms) : open ? now - a.since : 0;
    const counts = ms >= AWAY_MIN;
    if (open || counts) s.away[uid] = { times: a.times + (counts ? 1 : 0), ms: a.ms + (counts ? ms : 0), since: null, n: 0, last: n || a.n || a.last };
    return s;
  }
  must(mine.includes(role), 'That is not your role.');
  must(body.step === s.step, 'Time is up for that step.');
  const send = body.send === true;
  if (name === 'ready') { must(s.step === 'read', 'Time is up for that step.'); s.ready[role] = true; }
  else if (name === 'policy') {
    must(role === 'board' && s.step === 'board', 'Not your turn.');
    must(!s.policy.sent, 'Already sent. It cannot be changed.');
    s.policy.text = String(body.text || '').slice(0, 600);
    if (send) {
      must(words(s.policy.text).length, 'Write the policy first.');
      must(words(s.policy.text).length <= LIMIT.policy, 'The policy can have 40 words at most.');
      must(!names_a_choice(s.policy.text), 'Do not write choice numbers or A and B in the policy.');
      s.policy.sent = true;
    }
  } else if (name === 'expect') {
    /* Marked only once the policy is locked, so the list of choices cannot shape the policy. */
    must(role === 'board' && s.step === 'plan', 'Not your turn.');
    must(!s.policy.marked, 'Already sent. It cannot be changed.');
    if (Array.isArray(body.expect)) s.policy.expect = [0, 1, 2, 3, 4, 5].map(i => ['A', 'B'].includes(body.expect[i]) ? body.expect[i] : null);
    if (send) { must(s.policy.expect.every(Boolean), 'Mark A or B for all six choices you expect.'); s.policy.marked = true; }
  } else if (name === 'guess') {
    must(GUESSERS[role]?.includes(s.step), 'Time is up for that step.');
    must(!s.guess[role]?.sent, 'Already locked.');
    const text = String(body.text || '').slice(0, 600);
    if (send) { must(words(text).length, 'Write your guess first.'); must(words(text).length <= LIMIT.guess, 'A guess can have 40 words at most.'); }
    s.guess[role] = { text, sent: send };
  } else if (name === 'plan') {
    const talking = s.step === 'talk1' || s.step === 'talk2';
    must(role === 'bh' && (s.step === 'plan' || talking), 'Not your turn.');
    must(talking || !s.plan.sent, 'Already sent. It cannot be changed.');
    s.plan.text = String(body.text || '').slice(0, 800);
    if (send) {
      must(words(s.plan.text).length, 'Write the plan first.');
      must(words(s.plan.text).length <= LIMIT.plan, 'The plan can have 50 words at most.');
      must(!names_a_choice(s.plan.text), 'Do not write choice numbers or A and B in the plan.');
      s.plan.sent = true; s.plan.final = s.plan.text.trim();
    }
  } else if (name === 'clash') {
    must(mode === 'talk', 'This version has no CLASH.');
    must((role === 'bh' && s.step === 'plan' && !s.plan.sent) || (HEADS.includes(role) && s.step === 'check' && !s.seen[role]), 'Not now.');
    if (!s.clash.includes(role)) s.clash.push(role);
    if (s.step === 'check') s.seen[role] = true;
  } else if (name === 'follow') {
    must(HEADS.includes(role) && s.step === 'check', 'Not now.');
    s.seen[role] = true;
  } else if (name === 'pick') {
    must(HEADS.includes(role) && s.step === 'choose', 'Not your turn.');
    must(!s.sent[role], 'Already sent. It cannot be changed.');
    for (const i of MINE[role]) if (body.picks && ['A', 'B'].includes(body.picks[i])) s.picks[i] = body.picks[i];
    if (send) { must(MINE[role].every(i => s.picks[i]), 'Make both choices first.'); s.sent[role] = true; }
  } else must(false, 'Unknown action.');
  return advance(s, mode, now);
}

/* Who has been away long enough to flag, including anyone who is out right now. */
export const exits = (s, now) => Object.entries(s.away).map(([uid, a]) => { const cur = a.since === null ? 0 : now - a.since, out = cur >= AWAY_MIN; return { uid: +uid, times: a.times + (out ? 1 : 0), ms: a.ms + (out ? cur : 0), since: out ? a.since : null }; }).filter(x => x.times);

/* Teacher controls for one team. */
export function steer(s, mode, now, name, body = {}) {
  advance(s, mode, now);
  const running = s.step !== 'lobby' && s.step !== 'done';
  if (name === 'pause') { if (running && s.left === null) s.left = Math.max(0, s.ends - now); }
  else if (name === 'resume') { if (running && s.left !== null) { s.ends = now + s.left; s.left = null; } }
  else if (name === 'minute') { if (running) { if (s.left !== null) s.left += 60000; else s.ends = Math.max(s.ends, now) + 60000; } }
  else if (name === 'next') { if (running) move(s, mode, now); }
  else if (name === 'seat') {
    must(ROLES.includes(body.role), 'No such role.');
    if (body.uid) {
      /* Only the three function heads can be doubled up, or a handover would vanish. */
      const other = rolesOf(s, body.uid).filter(r => r !== body.role);
      if (!HEADS.includes(body.role) || !other.every(r => HEADS.includes(r))) for (const r of other) delete s.seats[r];
      s.seats[body.role] = body.uid;
    } else delete s.seats[body.role];
  } else if (name === 'clear') {
    /* The teacher's call that a flag was innocent, such as a phone call. */
    const a = s.away[body.uid]; if (a) s.away[body.uid] = { times: 0, ms: 0, since: null, n: 0, last: a.n || a.last };
  } else if (name === 'restart') { const seats = s.seats, run = (s.run || 0) + 1; Object.assign(s, fresh()); s.seats = seats; s.run = run; }
  else must(false, 'Unknown action.');
  return advance(s, mode, now);
}

/* Who still has to send something in this step. */
export function waiting(s) {
  if (s.step === 'lobby') return ROLES.filter(r => !s.seats[r]);
  if (s.step === 'read') return ROLES.filter(r => !s.ready[r]);
  if (s.step === 'board') return s.policy.sent ? [] : ['board'];
  if (s.step === 'plan') return [!s.policy.marked && 'board', !s.plan.sent && 'bh'].filter(Boolean);
  if (s.step === 'check') return HEADS.filter(r => !s.seen[r]);
  if (s.step === 'choose') return HEADS.filter(r => !s.sent[r]);
  return [];
}
const PAST = { board: ['plan', 'check', 'talk1', 'talk2', 'choose', 'done'], plan: ['check', 'talk1', 'talk2', 'choose', 'done'], choose: ['done'] };
/* Round by round: 'in', 'missed', 'working' or '' (not reached). The Board's round is the policy and its six marks. */
export function rounds(s) {
  const state = (step, ok) => PAST[step].includes(s.step) ? (ok ? 'in' : 'missed') : s.step === step ? (ok ? 'in' : 'working') : '';
  const written = !!words(s.policy.text).length, marked = s.policy.expect.every(Boolean);
  const board = s.step === 'board' ? (s.policy.sent ? 'in' : 'working') : s.step === 'plan' ? (!written ? 'missed' : s.policy.marked ? 'in' : 'working') : PAST.plan.includes(s.step) ? (written && marked ? 'in' : 'missed') : '';
  const out = { board, bh: state('plan', PAST.plan.includes(s.step) ? !!s.plan.final : s.plan.sent) };
  for (const r of HEADS) out[r] = state('choose', PAST.choose.includes(s.step) ? MINE[r].every(i => s.picks[i]) : !!s.sent[r]);
  return out;
}

export function score(s) {
  const c = [0, 1, 2, 3, 4, 5].map(i => s.picks[i] || DRIFT[i]), a = i => c[i] === 'A';
  const wasted = a(0) && !a(3), rotting = a(2) && !a(4);
  const online = (a(0) ? 10 : 4) + (a(1) ? 4 : 0) + (a(3) ? 4 : 0) - (wasted ? 4 : 0);
  const shop = (a(1) ? -6 : 0) + (a(4) ? 0 : a(2) ? -8 : -3);
  const spend = (a(0) ? 10 : 3) + (a(2) ? 4 : 1) + (a(3) ? 3 : 0) + (a(4) ? 2 : 0);
  const budget = a(5) ? 12 : 20, total = online + shop;
  const wrong = [spend > budget && 'Out of money', rotting && 'Rotting stock', wasted && 'Wasted campaign'].filter(Boolean);
  const targets = { bh: total >= 10, mkt: online >= 12, ops: (a(2) ? 4 : 1) + (a(3) ? 3 : 0) <= 4, fin: spend <= budget && (a(5) || spend > 12) };
  const matched = [0, 1, 2, 3, 4, 5].filter(i => s.picks[i] && s.policy.expect[i] === s.picks[i]).length;
  const r = rounds({ ...s, step: 'done' }), missed = ROLES.filter(x => r[x] === 'missed');
  /* The team is scored on the Board's intent and on staying out of trouble. Targets are each holder's own. */
  const parts = { intent: 2 * matched, safe: 3 - wrong.length, missed: -2 * missed.length };
  const own = Object.fromEntries(Object.entries(targets).map(([x, met]) => [x, met && !missed.includes(x)]));
  return { choices: c, online, shop, total, spend, budget, wrong, targets, own, matched, gap: 6 - matched, missed, parts, points: Math.max(0, parts.intent + parts.safe + parts.missed) };
}

/* What one signed-in student may see. Each role gets only its own papers until the game is finished. */
export function view(s, uid) {
  const mine = rolesOf(s, uid), has = r => mine.includes(r), done = s.step === 'done', talking = s.step === 'talk1' || s.step === 'talk2';
  const v = { step: s.step, run: s.run || 0, ends: s.ends, left: s.left, mine, taken: ROLES.filter(r => s.seats[r]), waiting: waiting(s), rounds: rounds(s), ready: Object.keys(s.ready), clash: s.clash.length > 0, clashBy: s.clash.slice() };
  v.targets = Object.fromEntries(mine.map(r => [r, TARGETS[r]]));
  if (has('board')) v.owners = OWNERS;
  if (has('board') || done || (has('bh') && PAST.board.includes(s.step))) v.policy = { text: s.policy.text, sent: s.policy.sent };
  if (has('board') || done) v.expect = s.policy.expect;
  if (has('board')) v.marked = s.policy.marked;
  v.guess = Object.fromEntries(mine.filter(r => GUESSERS[r]).map(r => [r, s.guess[r] || { text: '', sent: false }]));
  if (has('bh') && (s.step === 'plan' || talking)) v.draft = s.plan.text;
  if (has('bh')) v.planSent = s.plan.sent;
  const reads = done || (has('bh') && PAST.plan.includes(s.step)) || (HEADS.some(has) && ['check', 'talk1', 'talk2', 'choose'].includes(s.step)) || (mine.length && s.step === 'talk2') || (has('board') && talking);
  if (reads) v.plan = s.plan.final;
  v.picks = [0, 1, 2, 3, 4, 5].map(i => done || HEADS.some(r => has(r) && MINE[r].includes(i)) ? s.picks[i] : null);
  v.sent = Object.fromEntries(mine.filter(r => HEADS.includes(r)).map(r => [r, !!s.sent[r]]));
  v.seen = Object.fromEntries(mine.filter(r => HEADS.includes(r)).map(r => [r, !!s.seen[r]]));
  /* At the end a team sees its papers and guesses, and each student only their own target.
     Everyone's targets and the owners' note stay on the teacher's screen, so they do not pass to the next group. */
  if (done) {
    const { targets, own, ...team } = score(s);
    v.result = { ...team, own: Object.fromEntries(mine.filter(r => r in own).map(r => [r, own[r]])) };
    v.guesses = Object.fromEntries(Object.entries(s.guess).filter(([, g]) => words(g.text).length).map(([r, g]) => [r, g.text]));
  }
  return v;
}
