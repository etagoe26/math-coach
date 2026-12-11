// Notebook Review: spaced self-testing from her own notes. Pure logic (no screen, no storage) so the tests can check it.
// Cards come only from what she wrote: each cue-column line of a Cornell page, and each vocabulary row (both ways).
import { fold, pageTopic } from "./nbcore.js";
import { addDays } from "./adapt.js";

// ------------------------------------------------------------------ cards
/** A cue line's identity: tiny edits (case, accents, spaces, a final "?") keep the same card. */
export const cueKey = (line) => fold(line).replace(/\s+/g, " ").trim().replace(/[\s?.!:]+$/, "");
export function cueHash(line) {
  let h = 5381;
  for (const ch of cueKey(line)) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0;
  return h.toString(36);
}
const LANGS = ["french", "francais", "spanish", "espanol", "german", "deutsch", "italian", "latin", "mandarin", "chinese", "japanese", "korean", "portuguese", "language"];
export const isLanguage = (subject) => LANGS.some((w) => fold(subject).includes(w));
export const vocabRows = (p) => (Array.isArray(p.vocab) ? p.vocab : []);

export function cardsFromPages(pages) {
  const out = [];
  for (const p of pages) {
    const base = { pageId: p.id, subject: p.subject || "Other", topic: pageTopic(p), date: p.date };
    if (p.type === "cornell") {
      const seen = new Set();
      for (const line of String(p.cue || "").split("\n")) {
        if (!cueKey(line)) continue;
        const id = `${p.id}:cue:${cueHash(line)}`;
        if (seen.has(id)) continue;
        seen.add(id);
        out.push({ ...base, id, kind: "cue", prompt: line.trim() });
      }
    }
    for (const row of vocabRows(p)) {
      const word = String(row.word || "").trim(), meaning = String(row.meaning || "").trim();
      if (!word || !meaning) continue;
      const extra = { example: String(row.example || "").trim(), note: String(row.note || "").trim() };
      out.push({ ...base, id: `${p.id}:vocab:${row.id}:fwd`, kind: "vocab", dir: "fwd", prompt: word, answer: meaning, extra });
      out.push({ ...base, id: `${p.id}:vocab:${row.id}:back`, kind: "vocab", dir: "back", prompt: meaning, answer: word, extra });
    }
  }
  return out;
}
/** Forget cards whose line, row or page is gone. */
export function pruneCards(cardState, cards) {
  const live = new Set(cards.map((c) => c.id));
  return Object.fromEntries(Object.entries(cardState || {}).filter(([id]) => live.has(id)));
}

// ------------------------------------------------------------------ schedule
// Box 1..5; "Got it" moves up a box, "Nearly" stays, "Not yet" goes back to box 1 (due tomorrow).
export const INTERVALS = [1, 3, 7, 14, 30];
export const DAILY_CAP = 15; // about 5 minutes; the rest wait for another day
/** A new card is due the day after its page was made (the same day is the "after class" step). */
export const dueOf = (card, cardState) => cardState?.[card.id]?.due || addDays(card.date || "2000-01-01", 1);

export function rate(st, r, today) {
  const box = r === "got" ? Math.min(5, (st?.box || 1) + 1) : r === "nearly" ? st?.box || 1 : 1;
  return { box, due: addDays(today, r === "not" ? 1 : INTERVALS[box - 1]), last: today, history: [...(st?.history || []), { d: today, r }] };
}

/** How many cards she has already rated today. */
export const ratedOn = (cardState, day) =>
  Object.values(cardState || {}).reduce((n, st) => n + (st.history || []).filter((h) => h.d === day).length, 0);
/** Today's cards: due ones, oldest first, taking turns across subjects (mixing helps memory).
 *  At most `cap` a DAY: cards already rated today count, so after 15 she is done until tomorrow. */
export function todaysCards(cards, cardState, today, cap = DAILY_CAP) {
  cap = Math.max(0, cap - ratedOn(cardState, today));
  const due = cards.map((c) => ({ c, d: dueOf(c, cardState) })).filter((x) => x.d <= today)
    .sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : a.c.id < b.c.id ? -1 : 1)).map((x) => x.c);
  const queues = new Map();
  for (const c of due) { if (!queues.has(c.subject)) queues.set(c.subject, []); queues.get(c.subject).push(c); }
  const out = [], qs = [...queues.values()];
  while (out.length < cap && qs.some((q) => q.length)) for (const q of qs) if (q.length && out.length < cap) out.push(q.shift());
  return out;
}
export const readyCount = (cards, cardState, today) => todaysCards(cards, cardState, today).length;

// ------------------------------------------------------------------ feedback and prompts
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const noon = (d) => new Date(`${d}T12:00:00`);
function whenText(day, today) {
  const n = Math.round((noon(day) - noon(today)) / 864e5), dt = noon(day);
  if (n <= 1) return "tomorrow";
  if (n <= 6) return `on ${DAYS[dt.getDay()]}`;
  return `on ${DAYS[dt.getDay()].slice(0, 3)} ${dt.getDate()} ${MONTHS[dt.getMonth()]}`;
}
/** "You remembered 8 of 10 today. 3 are coming back on Thursday." Progress, not prizes. */
export function summaryText(results, cardState, today) {
  const got = results.filter((x) => x.r === "got").length;
  let text = `You remembered ${got} of ${results.length} today.`;
  const dues = results.map((x) => cardState[x.id]?.due).filter(Boolean).sort();
  if (dues.length) {
    const k = dues.filter((d) => d === dues[0]).length;
    text += ` ${k} ${k === 1 ? "is" : "are"} coming back ${whenText(dues[0], today)}.`;
  }
  return text;
}
export const reviewsInMonth = (cardState, month) =>
  Object.values(cardState || {}).reduce((n, st) => n + (st.history || []).filter((h) => String(h.d).startsWith(month)).length, 0);

/** A Cornell page started today that still needs its questions or summary (unless she said "Not now" today). */
export function finishCandidate(pages, today, dismissedOn) {
  if (dismissedOn === today) return null;
  const blank = (s) => !String(s || "").trim();
  return pages.filter((p) => p.type === "cornell" && p.date === today && (blank(p.cue) || blank(p.summary)))
    .sort((a, b) => (b.updated || 0) - (a.updated || 0))[0] || null;
}

/** How far down the page her handwriting goes (px), so the reveal shows the notes without a long blank tail. */
export const inkExtent = (strokes) => (strokes || []).reduce((m, s) => Math.max(m, ...(s.pts || []).map((p) => p[1])), 0);
