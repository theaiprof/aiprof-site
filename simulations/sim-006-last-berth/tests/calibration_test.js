// Automated checks before Last Berth ships. Run: node tests/calibration_test.js
const path = require('path');
const E = require(path.join(__dirname, '..', 'engine.js'));
let failures = 0;
function assert(cond, msg) { if (!cond) { console.error("FAIL:", msg); failures++; } else { console.log("ok:", msg); } }

const seed = "last-berth-v1";
const busy = E.ROUTES.busy;
const lean = E.ROUTES.lean;

// 1. Determinism: same seed -> identical stream, on repeated calls.
const s1 = E.buildPassengerStream(busy, seed);
const s2 = E.buildPassengerStream(busy, seed);
assert(JSON.stringify(s1) === JSON.stringify(s2), "same seed produces an identical passenger stream");

// 2. Calibration: 2016 flexi rule on the busy route moves in the same direction as CAG's real finding,
//    and within a defensible range for a single flagship coach (CAG's +16.28%/-2.65% is a network average
//    across routes and classes; a flagship 3A Rajdhani coach plausibly exceeds it on revenue per ticket).
const passBusy = E.buildPassengerStream(busy, seed);
const fixed = E.runRule(busy, passBusy, E.fixedFareRule(busy));
const flexi = E.runRule(busy, passBusy, E.flexi2016Rule(busy));
const revDelta = (flexi.revenue - fixed.revenue) / fixed.revenue * 100;
const soldDelta = (flexi.sold - fixed.sold) / fixed.sold * 100;
assert(revDelta > 10 && revDelta < 35, `busy-route revenue delta in plausible range: ${revDelta.toFixed(2)}% (CAG network avg +16.28%)`);
assert(soldDelta < 0 && soldDelta > -12, `busy-route passengers fall modestly, same direction as CAG: ${soldDelta.toFixed(2)}% (CAG network avg -2.65%)`);

// 3. Lean route: the same 2016 rule, unmodified, should hurt a low-occupancy route far more than the busy one —
//    this is the exact finding that led the Railways to withdraw flexi from 15 trains in 2018-19.
const passLean = E.buildPassengerStream(lean, seed);
const fixedLean = E.runRule(lean, passLean, E.fixedFareRule(lean));
const flexiLean = E.runRule(lean, passLean, E.flexi2016Rule(lean));
const leanRevDelta = (flexiLean.revenue - fixedLean.revenue) / fixedLean.revenue * 100;
const leanSoldDelta = (flexiLean.sold - fixedLean.sold) / fixedLean.sold * 100;
assert(leanRevDelta < -20, `lean-route revenue drops sharply under the unmodified 2016 rule: ${leanRevDelta.toFixed(2)}%`);
assert(leanSoldDelta < soldDelta, "the same rule hurts the lean route's ridership more than the busy route's — the R3 twist's whole point");

// 4. No dominant rule: a rule tuned only for the busy route must not also be the best choice for the lean route,
//    UNLESS it uses the route/season switch — otherwise the "twist" (one rule, two routes) has a trivial answer.
// Deliberately mirrors the REAL 2016 rule's low threshold (escalates from the first 10% sold, no
// normal-fare protection band) — the naive "it worked on my busy route, ship it everywhere" instinct
// the R3 twist exists to correct. A rule written with a high normal-fare share instead would simply
// never trigger on a low-occupancy route at all, which is a different (and also valid) lesson, not this one.
const tunedForBusy = { normalShare: 0.0, step: 0.10, cap: 1.4 };
const rBusyTuned = E.runRule(busy, passBusy, E.ruleCardRule(tunedForBusy, busy, false));
const rLeanTuned = E.runRule(lean, passLean, E.ruleCardRule(tunedForBusy, lean, false));
const rLeanFixed = E.runRule(lean, passLean, E.fixedFareRule(lean));
assert(rLeanTuned.revenue < rLeanFixed.revenue, "a rule tuned for the busy route, run unmodified on the lean route, underperforms a flat fixed fare there — no free lunch without the route switch");

const rLeanSwitched = E.runRule(lean, passLean, E.ruleCardRule({ ...tunedForBusy, routeOccOff: true }, lean, true));
assert(Math.abs(rLeanSwitched.revenue - rLeanFixed.revenue) < 1, "with the route switch on, the lean route reverts to the fixed-fare result exactly");

// 5. CAG Ghost Overlay: the Auditor's own recommended card, run on the SAME seeded stream as the
//    student's rule, must be a genuine (not rigged) comparison — i.e. it actually differs from the
//    2016 rule's result, so the overlay has something real to show.
const studentCard = { normalShare: 0.0, step: 0.10, cap: 1.4 }; // mirrors the real unmodified 2016 rule
const studentRun = E.counterfactualRun(busy, passBusy, studentCard, false);
const auditorRun = E.counterfactualRun(busy, passBusy, E.AUDITOR_RECOMMENDED_CARD, false);
const cmp = E.compareRuns(auditorRun, studentRun);
assert(Math.abs(cmp.revenueDeltaPct) > 1 || cmp.soldDelta !== 0, "CAG Ghost Overlay (Auditor's recommended card) produces a result genuinely different from the student's own rule on the same stream");

// 6. Tatkal cannibalization: carving out a quota must make the GENERAL pool's staircase bite at a lower
//    absolute sold count than running the same rule with no quota at all — i.e. Tatkal measurably
//    accelerates the price rise for everyone left in the general pool, not just adds a side dial.
const noTatkal = E.runRule(busy, passBusy, E.ruleCardRule(studentCard, busy, false));
const withTatkal = E.runWithTatkal(busy, passBusy, E.ruleCardRule(studentCard, busy, false), { tatkalQuotaShare: 0.15 });
assert(withTatkal.general.total < noTatkal.total, "Tatkal quota shrinks the general pool's berth count, so the same % thresholds trigger sooner in absolute terms");
assert(withTatkal.tatkal.berths > 0 && withTatkal.tatkal.sold >= 0, "Tatkal pool actually sells some reserved berths at the surcharge fare");

// 7. Near-tie diagnosis acceptance: a mechanism at 44% share (10pp behind a 54% top driver, i.e. just
//    at the tolerance boundary) must still be accepted — not only the single plurality mechanism.
const nearTieResult = {
  walked: [
    ...Array(54).fill({ mechanism: "A" }),
    ...Array(44).fill({ mechanism: "B" }),
    ...Array(2).fill({ mechanism: "C" }),
  ],
};
const accepted = E.acceptableMechanisms(nearTieResult);
assert(accepted.includes("A") && accepted.includes("B") && !accepted.includes("C"),
  `near-tie mechanisms (54%/44%) both accepted, minor 2% driver rejected — got [${accepted.join(", ")}]`);

// 8. Zero-walk-away case gets its own explicit mechanism rather than an empty/undefined answer.
const noWalkResult = { walked: [] };
assert(E.acceptableMechanisms(noWalkResult)[0] === E.NO_WALKAWAY_MECHANISM, "zero-walkaway runs get the explicit capacity/no-loss mechanism, not an empty answer");

// 9. Coherence-code checksum: tampering with the visible text must be detectable, and the seed must be
//    visible INSIDE the pasted string itself — a teacher verifying from the guide page has nothing else.
const seed2 = "last-berth-v1";
const code = E.buildCoherenceCode("R3: 40% normal-fare | R5: Conceded, mechanism correct", seed2);
assert(code.includes(`S:${seed2}`), "the seed is printed inside the visible coherence string, not just hashed invisibly");
assert(E.verifyCoherenceCode(code).valid, "untampered coherence code verifies using only the pasted string (no separate seed needed)");
const tampered = code.replace("Conceded, mechanism correct", "Conceded, mechanism correct!!"); // any edit at all
assert(!E.verifyCoherenceCode(tampered).valid, "tampered coherence code fails verification");
const seedTampered = code.replace(`S:${seed2}`, "S:last-berth-v1-fake");
assert(!E.verifyCoherenceCode(seedTampered).valid, "tampering with the seed itself also fails verification");

console.log(failures === 0 ? "\nALL CHECKS PASS" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
