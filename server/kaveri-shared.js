/* SIM-023 Kaveri Fresh: what the students' browser may load. Nothing private goes in this file:
   the owners' note, the private targets and the scoring stay in game.js, which only the server runs. */
export const ROLES = ['board', 'bh', 'mkt', 'ops', 'fin'];
export const NAMES = { board: 'Board', bh: 'Business Head', mkt: 'Marketing Head', ops: 'Operations Head', fin: 'Finance Head' };
export const HEADS = ['mkt', 'ops', 'fin'];
export const MINE = { mkt: [0, 1], ops: [2, 3], fin: [4, 5] };
export const STEPS = { lobby: 'Picking roles', read: 'Read the facts', board: 'Board writes the policy', plan: 'Business Head writes the plan', check: 'Function heads read the plan', talk1: 'Board and Business Head talk', talk2: 'Whole team talks', choose: 'Function heads choose', done: 'Finished' };
export const MINUTES = { written: { read: 7, board: 6, plan: 7, choose: 8 }, talk: { read: 7, board: 6, plan: 7, check: 3, talk1: 3, talk2: 5, choose: 3 } };
export const LIMIT = { policy: 40, plan: 50, guess: 40 };
/* Who writes a private guess at the policy while waiting, and until which step. */
export const GUESSERS = { bh: ['board'], mkt: ['board', 'plan'], ops: ['board', 'plan'], fin: ['board', 'plan'] };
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
export const words = t => String(t || '').trim().split(/\s+/).filter(Boolean);
