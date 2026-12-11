// Notebook logic with no screen or storage code, so the test pages can check it:
// subjects and topic folders, search, photo sizes, backup plans and the parent's counts.

export const DEFAULT_SUBJECTS = [
  { name: "Math", color: "#2f6db5", emoji: "📐" },
  { name: "Science", color: "#1e9e6a", emoji: "🔬" },
  { name: "English", color: "#8e44ad", emoji: "📚" },
  { name: "French", color: "#d64541", emoji: "🇫🇷" },
  { name: "History", color: "#b7791f", emoji: "🏛️" },
  { name: "Geography", color: "#16a2b8", emoji: "🌍" },
  { name: "Other", color: "#6b7280", emoji: "📁" },
];
export const COLORS = [...DEFAULT_SUBJECTS.map((s) => s.color), "#e67e22", "#db2777"];
export const EMOJIS = [...DEFAULT_SUBJECTS.map((s) => s.emoji), "🎨", "🎵", "💻", "✏️", "🧪", "🗣️", "⚽", "🌱", "🧠"];
const GREY = "#6b7280";

const key = (s) => String(s || "").trim().replace(/\s+/g, " ").toLowerCase();

/** Her subjects (or the defaults), plus any subject an older page uses that isn't in the list. */
export function subjectList(saved, pages = []) {
  const list = (Array.isArray(saved) && saved.length ? saved : DEFAULT_SUBJECTS).map((s) => ({ ...s }));
  const have = new Set(list.map((s) => key(s.name)));
  for (const p of pages) {
    const n = p.subject || "Other";
    if (!have.has(key(n))) { have.add(key(n)); list.push({ name: n, color: GREY, emoji: "📁" }); }
  }
  return list;
}

/** Fields added in v24, filled in for pages saved before them. */
export const pageDefaults = (p = {}) => ({
  topic: typeof p.topic === "string" ? p.topic : "",
  flag: !!p.flag,
  photos: Array.isArray(p.photos) ? p.photos : [],
  vocab: Array.isArray(p.vocab) ? p.vocab : [],
});

/** A page's topic. Notes taken in a Math unit use the unit name ("Grade 8 Unit 3: Linear relations"). */
export function pageTopic(p) {
  if (p.topic && p.topic.trim()) return p.topic.trim();
  if (String(p.id || "").startsWith("unit-")) {
    const i = String(p.title || "").indexOf(": ");
    if (i >= 0) return p.title.slice(i + 2).trim();
  }
  return "";
}

/** The id of one child's notes for a Math unit. Each child has their own page, so two children never share one. */
export const unitNoteId = (unitId, kidId) => `unit-${unitId}~${kidId}`;
/** Unit-notes pages saved before v26 used "unit-<unit>" for every child. Each one moves to its owner's id,
 *  unless a page already has that id. Pages saved before profiles belong to the first child ("p1"). */
export function unitIdMoves(rawPages) {
  const ids = new Set(rawPages.map((p) => p.id));
  return rawPages
    .filter((p) => /^unit-[^~]+$/.test(String(p.id || "")))
    .map((p) => { const owner = p.owner || "p1"; return { from: p.id, to: unitNoteId(p.id.slice(5), owner), owner }; })
    .filter((m) => !ids.has(m.to));
}
/** Review card ids start with "<page id>:". Move a renamed page's schedules to its new id (returns a new object). */
export function renameCardKeys(cards, from, to) {
  const out = {};
  for (const [k, v] of Object.entries(cards || {})) out[k.startsWith(from + ":") ? to + k.slice(from.length) : k] = v;
  return out;
}
const subjOf = (p) => p.subject || "Other";
export const same = (a, b) => key(a) === key(b);

export function shelves(pages, subjects) {
  return subjects.map((s) => {
    const mine = pages.filter((p) => same(subjOf(p), s.name));
    return {
      ...s, count: mine.length,
      topics: new Set(mine.map(pageTopic).filter(Boolean)).size,
      updated: mine.reduce((m, p) => Math.max(m, p.updated || 0), 0),
    };
  });
}

/** Topic folders in one subject, newest first. Pages without a topic share the "" folder. */
export function topicsOf(pages, subject) {
  const m = new Map();
  for (const p of pages.filter((p) => same(subjOf(p), subject))) {
    const t = pageTopic(p), k = key(t);
    const f = m.get(k) || { topic: t, count: 0, updated: 0 };
    f.count++;
    if ((p.updated || 0) >= f.updated) f.updated = p.updated || 0;
    m.set(k, f);
  }
  return [...m.values()].sort((a, b) => b.updated - a.updated);
}
export const topicSuggestions = (pages, subject) => topicsOf(pages, subject).map((f) => f.topic).filter(Boolean);
export const inTopic = (p, subject, topic) => same(subjOf(p), subject) && key(pageTopic(p)) === key(topic);

/** Check a new or renamed subject name. `except` is the subject being renamed. */
export function cleanSubjectName(name, subjects, except = null) {
  const n = String(name || "").trim().replace(/\s+/g, " ");
  if (!n) return { ok: false, msg: "Give the subject a name." };
  if (n.length > 24) return { ok: false, msg: "Keep the name to 24 letters or fewer." };
  const dup = subjects.find((s) => same(s.name, n) && !(except && same(s.name, except)));
  if (dup) return { ok: false, msg: `You already have ${dup.name}.` };
  return { ok: true, name: n };
}
export const canRemoveSubject = (name, pages) => !pages.some((p) => same(subjOf(p), name));

/** Link to a subject's folders, or one topic folder ("~" stands for "no topic"). */
export function folderHash(subject, topic) {
  let h = `#/notebook/s/${encodeURIComponent(subject)}`;
  if (topic !== undefined && topic !== null) h += "/" + (topic === "" ? "~" : encodeURIComponent(topic));
  return h;
}
/** parts = the router's split of the hash: ["notebook", "s", subject, topic?]. */
export function readFolder(parts) {
  const dec = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
  const subject = dec(parts[2] || "");
  const t = parts[3];
  return { subject, topic: t === undefined || t === "" ? null : t === "~" ? "" : dec(t) };
}

export const isNotebookMode = (search) => new URLSearchParams(search || "").get("nb") === "1";

// ------------------------------------------------------------------ search
/** Lower case without accents, so "eleve" finds "Élève" and "coeur" finds "cœur". */
export const fold = (s) => String(s || "").replace(/œ/gi, "oe").replace(/æ/gi, "ae")
  .normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function fieldsOf(p) {
  return [["title", p.title], ["topic", pageTopic(p)], ["cue", p.cue], ["summary", p.summary], ["typed", p.typed],
    ...(Array.isArray(p.vocab) ? p.vocab : []).map((r) => ["vocab", [r.word, r.meaning, r.example, r.note].map((x) => String(x || "").trim()).filter(Boolean).join(" — ")]),
    ...(Array.isArray(p.photos) ? p.photos : []).map((ph) => ["caption", ph.caption]), ["subject", p.subject]]
    .filter(([, v]) => v && String(v).trim());
}
// œ → oe can shift the folded index by a letter or two; close enough to place a snippet.
function snippet(text, word) {
  const t = String(text).replace(/\s+/g, " ").trim();
  const i = Math.max(0, fold(t).indexOf(word));
  if (t.length <= 80) return t;
  let a = Math.max(0, i - 30);
  const b = Math.min(t.length, a + 80);
  a = Math.max(0, b - 80);
  return (a > 0 ? "…" : "") + t.slice(a, b) + (b < t.length ? "…" : "");
}
/** Search her pages: every word must appear somewhere on the page. Grouped by subject, newest first. */
export function searchPages(pages, query) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const groups = new Map();
  for (const p of pages) {
    const fs = fieldsOf(p).map(([f, v]) => [f, v, fold(v)]);
    if (!words.every((w) => fs.some(([, , fv]) => fv.includes(w)))) continue;
    const [field, v] = fs.find(([, , fv]) => fv.includes(words[0]));
    const subject = p.subject || "Other";
    if (!groups.has(subject)) groups.set(subject, []);
    groups.get(subject).push({ page: p, field, snippet: snippet(v, words[0]) });
  }
  const out = [...groups].map(([subject, hits]) => ({ subject, hits: hits.sort((a, b) => (b.page.updated || 0) - (a.page.updated || 0)) }));
  return out.sort((a, b) => (b.hits[0].page.updated || 0) - (a.hits[0].page.updated || 0));
}

/** Split text into plain and matching pieces for every query word, ignoring accents and case. */
export function highlight(text, query) {
  const t = String(text || ""), words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [{ t, hit: false }];
  let folded = "";
  const from = []; // folded index -> original index
  // one map entry per UTF-16 unit, so emoji (two units) don't shift the matches after them
  [...t].reduce((i, ch) => { const f = fold(ch); for (let j = 0; j < f.length; j++) { folded += f[j]; from.push(i); } return i + ch.length; }, 0);
  const on = new Array(t.length).fill(false);
  for (const w of words) {
    for (let k = folded.indexOf(w); k >= 0; k = folded.indexOf(w, k + w.length)) {
      const a = from[k], b = from[k + w.length - 1];
      const end = b + ((t.codePointAt(b) || 0) > 0xffff ? 1 : 0); // include the second half of an emoji
      for (let i = a; i <= end; i++) on[i] = true;
    }
  }
  const out = [];
  for (let i = 0; i < t.length; i++) {
    if (out.length && out[out.length - 1].hit === on[i]) out[out.length - 1].t += t[i];
    else out.push({ t: t[i], hit: on[i] });
  }
  return out.length ? out : [{ t, hit: false }];
}

// ------------------------------------------------------------------ photos and backups
/** Photo size on the tablet: the longest side at most `max` pixels, never made bigger. */
export function fitSize(w, h, max = 1600) {
  const k = Math.min(1, max / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}
/** A backup without a photos list ("notes only") leaves the tablet's photos alone. */
export const restorePlan = (data) => ({ photos: Array.isArray(data && data.photos) ? "replace" : "keep" });
export const BACKUP_WARN = 50 * 1024 * 1024;
export const sizeLabel = (bytes) => (bytes < 1024 * 1024
  ? `${Math.round(bytes / 1024)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`);

/** Grown-ups see counts only: pages per subject in one month ("YYYY-MM"), largest first. */
export function monthCounts(pages, month) {
  const m = new Map();
  for (const p of pages) if (String(p.date || "").startsWith(month)) { const s = p.subject || "Other"; m.set(s, (m.get(s) || 0) + 1); }
  return [...m].map(([subject, n]) => ({ subject, n })).sort((a, b) => b.n - a.n || a.subject.localeCompare(b.subject));
}
