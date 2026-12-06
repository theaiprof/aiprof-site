// Last Berth — core fare/passenger engine (shared by solo + live versions)
// Deterministic, seeded. All modelled elements are declared as such on-screen; nothing here is a real-time feed.

function mulberry32(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- Routes (modelled) ---
const ROUTES = {
  busy: {
    name: "Mumbai Rajdhani, 3A",
    berths: 72,
    baseFare: 1628,
    cap3A: 1.4,
    demandIndex: 1.32,      // >1 = more arrivals than berths over the window — this route runs near-full
    trainHours: 15.5,
    flightBase: 2650,
    flightHours: 2.2,
    flightRiseFactor: 3.2,  // flight fare at day 0 vs day 120 — a last-minute walk-up fare, not a booked-ahead one
    mailExpressFare: 755,
    mailExpressHours: 28,   // vs Rajdhani ~15.5h — real time cost of the slower service
  },
  lean: {
    name: "12006 Kalka–New Delhi Shatabdi, CC, February",
    berths: 78,
    baseFare: 735,
    cap3A: 1.4,             // same cap family used for CC in this engine's simplified model
    demandIndex: 0.55,      // well below capacity — the CAG "lean route" case
    trainHours: 4.5,
    flightBase: 9000,       // no real substitute on this short route — effectively never chosen
    flightHours: 1.5,
    flightRiseFactor: 1.1,
    mailExpressFare: 210,
    mailExpressHours: 7.5,
  },
};

// --- Segments (modelled): arrival-time profile across the 120-day window, budget range, time-sensitivity ---
const SEGMENTS = [
  { key: "early_family", share: 0.20, arrivalMean: 95, arrivalSpread: 20, budgetMin: 1700, budgetMax: 2300, timeCostPerHour: 25 },
  { key: "student", share: 0.15, arrivalMean: 70, arrivalSpread: 25, budgetMin: 1200, budgetMax: 1850, timeCostPerHour: 55 },
  { key: "business", share: 0.35, arrivalMean: 20, arrivalSpread: 15, budgetMin: 2080, budgetMax: 3400, timeCostPerHour: 180 },
  { key: "emergency", share: 0.30, arrivalMean: 6, arrivalSpread: 6, budgetMin: 2260, budgetMax: 4200, timeCostPerHour: 150 },
];

// Build the full 120-day arrival stream for a route, seeded so every rule sees the SAME passengers.
// Each passenger gets a stable `id` (fixed once sorted) so a single passenger — "Berth 33" — can be
// followed across different rules and rounds as a recurring human-scale anchor, per the teacher/student
// review: the macro dials in R2-R3 should never fully replace the R0 hook.
function buildPassengerStream(route, seed) {
  const rng = mulberry32(seed + "|" + route.name);
  const totalArrivals = Math.round(route.berths * route.demandIndex * 1.0);
  const passengers = [];
  for (let i = 0; i < totalArrivals; i++) {
    const r = rng();
    let cum = 0, seg = SEGMENTS[SEGMENTS.length - 1];
    for (const s of SEGMENTS) { cum += s.share; if (r <= cum) { seg = s; break; } }
    const dayOut = Math.max(0, Math.min(120, Math.round(normal(rng, seg.arrivalMean, seg.arrivalSpread))));
    const budget = seg.budgetMin + rng() * (seg.budgetMax - seg.budgetMin);
    passengers.push({ seg: seg.key, dayOut, budget, timeCostPerHour: seg.timeCostPerHour });
  }
  passengers.sort((a, b) => b.dayOut - a.dayOut); // day 120 (earliest) first, counting down to day 0 (departure)
  passengers.forEach((p, i) => { p.id = i; });
  return passengers;
}

// Berth 33 is defined ONCE per route+seed, as whichever passenger fills the 33rd berth under a flat fixed
// fare (an arbitrary but fixed reference rule — it never changes once picked, so it's the same person in
// every round regardless of which rule the student is running). R0-R5 all ask "what happened to them?".
function pickBerth33(route, passengers) {
  const ref = runRule(route, passengers, fixedFareRule(route));
  const target = ref.booked[32] || ref.booked[ref.booked.length - 1] || passengers[0];
  return target.id;
}

// Classifies a walked-away passenger's reason into the economic mechanism a student should name in the
// R5 diagnosis step (review item: "Diagnose, Then Defend or Concede" — defending/conceding alone is
// gameable; requiring the matching mechanism is not).
function mechanismFor(reason) {
  if (reason === "over budget") return "affordability constraint — fare exceeded what this segment could pay";
  if (reason === "flew instead") return "cross-price substitution — the airline undercut the train on effective cost";
  if (reason === "took mail/express") return "cross-price substitution — a slower but cheaper alternative won on effective cost";
  if (reason === "train full") return "capacity constraint — berths ran out before this passenger arrived";
  return "unclassified";
}

function normal(rng, mean, spread) {
  // Box-Muller
  const u1 = Math.max(1e-9, rng()), u2 = rng();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z * spread;
}

// Alternatives available to a passenger on a given day-out. Effective cost = money + time valued at the
// passenger's own time-cost-per-hour (a standard travel-choice simplification, declared as "modelled" on screen).
// Value-of-time fraction: literature on leisure/mixed travel generally puts the money-equivalent of travel
// time well below the full wage rate; 0.35 keeps comfort/directness a real but not overwhelming factor.
const VALUE_OF_TIME_FRACTION = 1.0;
function alternativeEffectiveCosts(route, passenger, dayOut) {
  const flightProgress = 1 - dayOut / 120;
  const flightFare = route.flightBase * (1 + (route.flightRiseFactor - 1) * flightProgress);
  const vot = passenger.timeCostPerHour * VALUE_OF_TIME_FRACTION;
  return {
    flight: flightFare + vot * route.flightHours,
    mail: route.mailExpressFare + vot * route.mailExpressHours,
  };
}
function bestAlternative(route, passenger, dayOut) {
  const c = alternativeEffectiveCosts(route, passenger, dayOut);
  return c.flight <= c.mail ? { mode: "flew instead", cost: c.flight, fare: null } : { mode: "took mail/express", cost: c.mail, fare: route.mailExpressFare };
}

// --- Fare rules ---
// A rule is a function(berthsSoldSoFar, berthsTotal, dayOut, route) -> fare for the NEXT berth offered right now.

function fixedFareRule(route) {
  return () => route.baseFare;
}

function flexi2016Rule(route) {
  return (sold, total) => {
    const tier = Math.floor((sold / total) / 0.10); // one tier per 10% sold
    const fare = route.baseFare * (1 + 0.10 * tier);
    return Math.min(fare, route.baseFare * route.cap3A);
  };
}

function liveDialRule(multiplier) {
  return (sold, total, dayOut, route) => route.baseFare * multiplier;
}

// Student's R3 rule card: five settings.
// { normalShare, step, cap, lateDiscountTrigger: {occBelow, daysOut}, lateDiscountSize, leanMonthsOff, routeOccOff }
function ruleCardRule(card, route, routeIsLean) {
  return (sold, total, dayOut) => {
    if (routeIsLean && card.routeOccOff) return route.baseFare; // switched off for weak routes entirely
    const soldShare = sold / total;
    const normalTierBerths = card.normalShare ?? 0.4;
    if (soldShare < normalTierBerths) return route.baseFare;
    const tiersAbove = Math.floor((soldShare - normalTierBerths) / (card.step ?? 0.10));
    let fare = route.baseFare * (1 + (card.step ?? 0.10) * tiersAbove);
    fare = Math.min(fare, route.baseFare * (card.cap ?? 1.4));
    // late discount
    if (card.lateDiscountTrigger && dayOut <= card.lateDiscountTrigger.daysOut) {
      const occPct = soldShare * 100;
      if (occPct < card.lateDiscountTrigger.occBelow) {
        fare = fare * (1 - (card.lateDiscountSize ?? 0.20));
      }
    }
    return fare;
  };
}

// --- Run a rule across the full passenger stream for one route ---
function runRule(route, passengers, rule) {
  let sold = 0;
  const booked = [];
  const walked = [];
  let revenue = 0;
  for (const p of passengers) {
    if (sold >= route.berths) {
      walked.push({ ...p, reason: "train full", mechanism: mechanismFor("train full") });
      continue;
    }
    const fare = rule(sold, route.berths, p.dayOut, route);
    const trainCost = fare + p.timeCostPerHour * VALUE_OF_TIME_FRACTION * route.trainHours;
    const alt = bestAlternative(route, p, p.dayOut);
    if (fare <= p.budget && trainCost <= alt.cost) {
      booked.push({ ...p, farePaid: fare });
      revenue += fare;
      sold += 1;
    } else if (fare > p.budget) {
      walked.push({ ...p, reason: "over budget", mechanism: mechanismFor("over budget") });
    } else {
      walked.push({ ...p, reason: alt.mode, mechanism: mechanismFor(alt.mode) });
    }
  }
  const vacancy = route.berths - sold;
  return { revenue, sold, vacancy, booked, walked, total: route.berths };
}

// --- Counterfactual / "ghost" runs (review: the Auditor's critique needs to be a testable claim,
// not an opinion — and a "concede" needs to show what WOULD have worked, not just accept the charge). ---

// The real §2.1.7 recommendation, as a runnable rule card: at least 50% of berths at normal fare.
const AUDITOR_RECOMMENDED_CARD = { normalShare: 0.5, step: 0.10, cap: 1.4 };

// Runs any card on the SAME seeded passenger stream the student just used, so the comparison is exact,
// not approximate. Used for (a) the CAG Ghost Overlay in R5 and (b) checking a "concede" against a named
// alternative setting the student claims would have prevented the failure.
function counterfactualRun(route, passengers, card, routeIsLean) {
  return runRule(route, passengers, ruleCardRule(card, route, routeIsLean));
}

function compareRuns(a, b) {
  return {
    revenueDeltaPct: ((a.revenue - b.revenue) / b.revenue) * 100,
    soldDelta: a.sold - b.sold,
  };
}

// --- Tatkal cannibalization (review: Tatkal's fixed quota removes inventory from the general pool,
// which ACCELERATES the flexi staircase on what's left — Pack 1 must model that, not just add a second
// dial next to an unchanged general pool). ---
//
// Mechanic: tatkalQuotaShare of total berths is set aside before the general rule ever runs. Only
// passengers arriving within `tatkalWindowDays` of departure can buy a Tatkal berth, at a fixed surcharge,
// no staircase. Everyone else — including late arrivals once the Tatkal pool is itself full — competes for
// the SMALLER general pool, so the student's normalShare/step tiers are reached at a lower absolute
// passenger count than if no quota had been carved out at all.
function runWithTatkal(route, passengers, generalRuleFn, opts) {
  const { tatkalQuotaShare = 0.15, tatkalSurchargeMult = 1.3, tatkalWindowDays = 1 } = opts || {};
  const tatkalBerths = Math.round(route.berths * tatkalQuotaShare);
  const generalBerths = route.berths - tatkalBerths;
  const generalRoute = { ...route, berths: generalBerths };

  let tatkalSold = 0;
  const tatkalBooked = [], tatkalWalked = [];
  const generalPassengers = [];
  for (const p of passengers) {
    if (p.dayOut <= tatkalWindowDays && tatkalSold < tatkalBerths) {
      const fare = route.baseFare * tatkalSurchargeMult;
      const trainCost = fare + p.timeCostPerHour * VALUE_OF_TIME_FRACTION * route.trainHours;
      const alt = bestAlternative(route, p, p.dayOut);
      if (fare <= p.budget && trainCost <= alt.cost) {
        tatkalBooked.push({ ...p, farePaid: fare });
        tatkalSold += 1;
      } else {
        generalPassengers.push(p); // couldn't/wouldn't use Tatkal — falls back to the general pool, same as real booking behaviour
      }
    } else {
      generalPassengers.push(p);
    }
  }
  const generalResult = runRule(generalRoute, generalPassengers, generalRuleFn);
  return {
    revenue: generalResult.revenue + tatkalBooked.reduce((s, p) => s + p.farePaid, 0),
    sold: generalResult.sold + tatkalSold,
    vacancy: (generalBerths - generalResult.sold) + (tatkalBerths - tatkalSold),
    total: route.berths,
    general: generalResult,
    tatkal: { booked: tatkalBooked, sold: tatkalSold, berths: tatkalBerths },
  };
}

// --- R5 Diagnosis acceptance (review: a plurality-only check marks a student wrong for correctly
// naming a real 44% driver just because 46% was the top one — that breaks trust in the engine). ---

const NO_WALKAWAY_MECHANISM = "capacity constraint — no demand lost (the rule never caused anyone to defect)";

// Returns { mechanism: sharePct, ... } among this run's walked-away passengers.
function mechanismBreakdown(result) {
  if (result.walked.length === 0) return {};
  const counts = {};
  for (const w of result.walked) counts[w.mechanism] = (counts[w.mechanism] || 0) + 1;
  const breakdown = {};
  for (const [mech, n] of Object.entries(counts)) breakdown[mech] = (n / result.walked.length) * 100;
  return breakdown;
}

// Any mechanism within `toleranceP` percentage points of the top driver, OR with at least `minShare`%
// of walk-aways on its own, counts as a correct diagnosis — not just the single plurality mechanism.
function acceptableMechanisms(result, toleranceP = 10, minShare = 35) {
  if (result.walked.length === 0) return [NO_WALKAWAY_MECHANISM];
  const breakdown = mechanismBreakdown(result);
  const topShare = Math.max(...Object.values(breakdown));
  return Object.entries(breakdown)
    .filter(([, share]) => (topShare - share) <= toleranceP || share >= minShare)
    .map(([mech]) => mech);
}

// --- Coherence-code checksum (review: a plain-text "R3: ... | R5: Conceded, mechanism correct" line
// pasted into an LMS text box is trivially editable; a deterministic checksum over the real inputs gives
// the teacher a free, zero-server tamper-check without needing a login or a database). ---
function checksum4(str) {
  let h = 2166136261; // FNV-1a
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).toUpperCase().padStart(8, "0").slice(0, 4);
}

// The seed is printed INSIDE the visible, copy-pasted string (not just hashed invisibly) — otherwise a
// teacher checking a code on the guide page, with nothing but what the student pasted, has no seed to
// recompute the checksum against. Format: "S:<seed> | <summary line> [#XXXX]".
function buildCoherenceCode(summaryLine, seed) {
  const visible = `S:${seed} | ${summaryLine}`;
  return `${visible} [#${checksum4(visible)}]`;
}
// Self-contained: only needs the pasted string. Pulls the seed back out of it rather than requiring the
// caller to supply it separately, so a teacher's guide-page "paste code, click verify" needs no other input.
function verifyCoherenceCode(fullCode) {
  const m = fullCode.match(/^(S:.*) \[#([0-9A-F]{4})\]$/);
  if (!m) return { valid: false, reason: "not a recognised coherence-code format" };
  const [, visible, tag] = m;
  const expected = checksum4(visible);
  return { valid: tag === expected, reason: tag === expected ? "ok" : "checksum does not match — line was edited after generation" };
}

const LastBerthEngine = {
  mulberry32, ROUTES, SEGMENTS, buildPassengerStream, alternativeEffectiveCosts, bestAlternative,
  fixedFareRule, flexi2016Rule, liveDialRule, ruleCardRule, runRule, pickBerth33, mechanismFor,
  AUDITOR_RECOMMENDED_CARD, counterfactualRun, compareRuns, runWithTatkal,
  NO_WALKAWAY_MECHANISM, mechanismBreakdown, acceptableMechanisms,
  checksum4, buildCoherenceCode, verifyCoherenceCode,
};
// Node (tests) and browser (play.html, via <script src="engine.js">) share this exact, tested file —
// no separate inlined copy to drift out of sync.
if (typeof module !== "undefined" && module.exports) { module.exports = LastBerthEngine; }
if (typeof window !== "undefined") { window.LastBerthEngine = LastBerthEngine; }
