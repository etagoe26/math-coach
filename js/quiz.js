// Pure helpers for "Test myself" and the Grown-ups progress search (no storage here, so tests.html can run them).

/** How many questions a student can pick: multiples of 20. */
export const COUNTS = [20, 40, 60, 80, 100];
/** Every topic must be able to make at least this many different questions. */
export const MIN_BANK = 40;

const shuffle = (a, rnd = Math.random) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

/** n topic ids, spread as evenly as possible over the chosen topics, in random order. */
export function spreadTopics(ids, n, rnd = Math.random) {
  if (!ids.length) return [];
  const out = [];
  let round = shuffle(ids, rnd);
  for (let k = 0; out.length < n; k++) {
    if (k && k % ids.length === 0) round = shuffle(ids, rnd);
    out.push(round[k % ids.length]);
  }
  return shuffle(out, rnd);
}

/** Question levels for a test: about a quarter warm-up, half core, a quarter challenge, in random order. */
export function tierMix(n, rnd = Math.random) {
  const w = Math.round(n / 4), c = Math.round(n / 4);
  return shuffle([...Array(w).fill(1), ...Array(n - w - c).fill(2), ...Array(c).fill(3)], rnd);
}

/**
 * Build a test: n questions over the chosen topics, no repeats.
 * make(topicId, tier) -> item. Returns items carrying their tier.
 */
export function buildTest(ids, n, make, rnd = Math.random) {
  const topics = spreadTopics(ids, n, rnd), tiers = tierMix(n, rnd), seen = new Set(), out = [];
  topics.forEach((id, k) => {
    // A topic can run out of new questions at one level in a long test: then try the other levels.
    let it, tier;
    search: for (const t of [tiers[k], 2, 3, 1]) {
      for (let g = 0; g < 25; g++) { it = make(id, t); tier = t; if (!seen.has(JSON.stringify(it.q))) break search; }
    }
    seen.add(JSON.stringify(it.q));
    out.push({ ...it, tier });
  });
  return out;
}

/** Right / total for each topic, in the order the topics first appear. */
export function byTopic(results) {
  const m = new Map();
  for (const r of results) {
    const id = r.item.unitId || "?";
    const x = m.get(id) || { unitId: id, right: 0, total: 0 };
    x.total++; if (r.correct) x.right++;
    m.set(id, x);
  }
  return [...m.values()];
}

/** Whole minutes between two times, at least 1. */
export const minutes = (t0, t1) => Math.max(1, Math.round((t1 - t0) / 60000));

// ------------------------------------------------------------------ Grown-ups search
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function addDays(day, n) {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  return ymd(d);
}
/** Every day from `from` to `to`, newest first. */
export function dayList(from, to) {
  const out = [];
  for (let d = to; d >= from && out.length < 400; d = addDays(d, -1)) out.push(d);
  return out;
}
/** Quick ranges: today, this week (from Monday), this month, last 30 days. */
export function quickRange(kind, today) {
  const t = new Date(`${today}T12:00:00`);
  if (kind === "week") return [addDays(today, -((t.getDay() + 6) % 7)), today];
  if (kind === "month") return [`${today.slice(0, 8)}01`, today];
  if (kind === "30") return [addDays(today, -29), today];
  return [today, today];
}

/**
 * Filter log entries and group them: [{ d, sessions: [{ sid, kid, title, kind, mode, t0, end, items }] }], newest first.
 * filter: { unitId?, mistakesOnly? }. A session keeps all of its questions that pass the filter.
 */
export function groupLog(entries, { unitId = "", mistakesOnly = false } = {}) {
  const keep = entries.filter((e) => (!unitId || e.unitId === unitId) && (!mistakesOnly || !e.correct));
  const days = new Map();
  for (const e of keep) {
    if (!days.has(e.d)) days.set(e.d, new Map());
    const ss = days.get(e.d);
    if (!ss.has(e.sid)) ss.set(e.sid, { sid: e.sid, kid: e.kid, title: e.title, kind: e.kind, mode: e.mode, t0: e.t0, end: e.ts, items: [] });
    const s = ss.get(e.sid);
    s.items.push(e);
    s.end = Math.max(s.end, e.ts);
  }
  const num = (e) => Number(String(e.id).split(":").pop()) || 0;
  return [...days.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([d, ss]) => ({
    d,
    sessions: [...ss.values()].sort((a, b) => b.t0 - a.t0).map((s) => ({ ...s, items: s.items.sort((x, y) => num(x) - num(y)) })),
  }));
}
export const MODE_LABEL = { practice: "practice", learning: "learning mode", test: "test mode" };
