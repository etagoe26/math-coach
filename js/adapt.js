// How Coach Owl adjusts the work, like a teacher:
//  - inside a unit, a run of right answers brings harder questions and misses bring easier ones;
//  - the top level a session can earn depends on how hard the questions she got right were;
//  - units she has finished come back for a quick review after 1, 3 and 6 weeks;
//  - the Daily 10 leans towards weak units and units she said she's unsure about.
// Pure functions on a unit record (no storage here), so tests.html can run them safely.

export const TIER_LABEL = { 1: "\u{1F331} Warm-up", 2: "\u{1F4D8} Core", 3: "⭐ Challenge" };
export const UP_AFTER = 2;   // right on the first try this many times in a row → one tier harder
export const DOWN_AFTER = 2; // answer shown this many times in a row → one tier easier
export const REVIEW_DAYS = [7, 21, 42];
export const UNSURE_DAYS = 3;

/** Where a unit's practice starts: where she finished last time, or warm-up for a new unit. */
export const startTier = (rec) => rec?.tier || (rec?.sessions?.length ? 2 : 1);

/** Tracks the tier during one practice session. step() returns "up", "down" or null. */
export function ladder(tier = 1) {
  let t = Math.min(Math.max(tier, 1), 3), ups = 0, downs = 0;
  return {
    get tier() { return t; },
    step({ correct, firstTry }) {
      if (correct && firstTry) {
        downs = 0;
        if (++ups >= UP_AFTER && t < 3) { t++; ups = 0; return "up"; }
        return null;
      }
      ups = 0;
      if (correct) { downs = 0; return null; } // right on the second try: stay here
      if (++downs >= DOWN_AFTER && t > 1) { t--; downs = 0; return "down"; }
      return null;
    },
  };
}

/** The Coach Owl line for a tier change. */
export function tierMessage(moved, tier) {
  if (moved === "up") return tier === 3 ? "⭐ You're on a roll! The next one is a <b>challenge</b> question."
    : "\u{1F4D8} Nice work! The next one is a <b>core</b> question.";
  if (moved === "down") return tier === 1 ? "\u{1F331} Let's do a <b>warm-up</b> question to lock in the idea."
    : "\u{1F4D8} Let's go back to a <b>core</b> question and build up again.";
  return "";
}

/**
 * Highest level a session can earn, from the questions she got right: 2 right at challenge → Level 4,
 * 2 right at core or above → Level 3, otherwise Level 2. Sessions without tiers are not capped.
 */
export function levelCap(results) {
  const tiered = results.filter((r) => r.item.tier);
  if (!tiered.length) return 4;
  const right = (t) => tiered.filter((r) => r.correct && r.item.tier >= t).length;
  return right(3) >= 2 ? 4 : right(2) >= 2 ? 3 : 2;
}
/** What she needs for the next level up, when the cap held her back. */
export function capNote(cap, rawLevel) {
  if (rawLevel <= cap) return "";
  return cap === 2 ? "To reach Level 3, get 2 <b>core</b> questions right. Keep going, they'll come!"
    : "To reach Level 4, get 2 <b>challenge</b> questions right. You're close!";
}

// ------------------------------------------------------------------ spaced review
export function addDays(day, n) {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/** After a unit session: reaching Level 3 starts the review schedule. */
export function afterSession(rec, lv, today) {
  if (lv >= 3 && !rec.review) rec.review = { step: 0, due: addDays(today, REVIEW_DAYS[0]) };
}
/** "How well do I get it?" 1 or 2: bring the unit back sooner, even if the score was good. */
export function afterConfidence(rec, conf, today) {
  if (conf > 2) return;
  const soon = addDays(today, UNSURE_DAYS);
  rec.review = rec.review ? { ...rec.review, due: rec.review.due < soon ? rec.review.due : soon } : { step: 0, due: soon };
}
/** A review question from the Daily 10: right → wait longer; wrong → back in 3 days. */
export function afterReview(rec, ok, today) {
  if (!rec.review) return;
  if (ok) {
    const step = Math.min(rec.review.step + 1, REVIEW_DAYS.length - 1);
    rec.review = { step, due: addDays(today, REVIEW_DAYS[step]) };
  } else rec.review = { step: 0, due: addDays(today, UNSURE_DAYS) };
}
export const isDue = (rec, today) => !!rec?.review && rec.review.due <= today;

// ------------------------------------------------------------------ Daily 10 weighting
/** How much a started unit should show up in the Daily 10: weak and "unsure" units most. */
export function unitWeight(rec, lv) {
  if (!rec?.sessions?.length) return 0;
  let w = lv <= 1 ? 4 : lv === 2 ? 3 : lv === 3 ? 1 : 0.5;
  if (rec.confidence && rec.confidence <= 2) w += 2;
  return w;
}
/** Pick one entry at random, in proportion to its weight. entries: [[value, weight]]. */
export function weightedPick(entries, rnd = Math.random) {
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let x = rnd() * total;
  for (const [v, w] of entries) { if ((x -= w) < 0) return v; }
  return entries.length ? entries[entries.length - 1][0] : undefined;
}
