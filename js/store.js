// Everything is stored on this device only: progress in localStorage, notebook pages and the
// question-by-question activity log in IndexedDB.
// One tablet can hold several children ("profiles"). The household record lists them and holds the
// parent PIN; each child's progress has its own key. The first child keeps the original key, so
// progress saved before profiles existed is picked up as it is.
import { restorePlan, unitIdMoves, renameCardKeys } from "./nbcore.js";
const KEY = "mathcoach.v1";
const HOME_KEY = "mathcoach.home";
const keyFor = (id) => (id === "p1" ? KEY : `${KEY}.${id}`);

const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => fmtDate(new Date());

const fresh = () => ({
  v: 1, name: "", created: today(), placement: null, units: {}, mistakes: {}, days: [], lock: null, tests: [], unlocked: {},
  settings: { fingerDraws: true, penSeen: false, lastBackup: null, persisted: false },
  coach: freshCoach(),
  // her own subjects (name, colour, emoji; empty = the default list), Review card schedules, and the day she said
  // "Not now" to the finish-this-page prompt
  notebook: { subjects: [], cards: {}, finishDismissed: null },
});
// Coach Owl's memory: answers per day (for the daily goal), best run of correct answers,
// "fixed it on the second try" count, mistakes fixed, and badges earned (id -> date).
const freshCoach = () => ({ byDay: {}, bestRun: 0, retries: 0, fixed: 0, correct: 0, badges: {} });

const normalize = (s) => ({ ...fresh(), ...s, unlocked: { ...(s.unlocked || {}) }, settings: { ...fresh().settings, ...(s.settings || {}) }, coach: { ...freshCoach(), ...(s.coach || {}) },
  notebook: { subjects: [], cards: {}, finishDismissed: null, ...(s.notebook || {}) } });

function readKid(id) {
  try {
    const s = JSON.parse(localStorage.getItem(keyFor(id)));
    if (s && s.v === 1) return normalize(s);
  } catch { /* private mode or corrupt data: start fresh */ }
  return fresh();
}
const freshHome = () => ({ v: 1, active: "p1", kids: [{ id: "p1", name: "" }], parent: null, lastBackup: null });
function loadHome() {
  try {
    const h = JSON.parse(localStorage.getItem(HOME_KEY));
    if (h && h.v === 1 && Array.isArray(h.kids) && h.kids.length) {
      if (!h.kids.some((k) => k.id === h.active)) h.active = h.kids[0].id;
      return h;
    }
  } catch { /* start fresh */ }
  // First start with profiles: wrap the existing single child and move the parent PIN to the household.
  const s = readKid("p1");
  return { ...freshHome(), kids: [{ id: "p1", name: s.name || "" }], parent: s.lock?.parent || null, lastBackup: s.settings.lastBackup || null };
}

/** The household: { active, kids: [{id, name}], parent: PIN record, lastBackup }. */
export let home = loadHome();
// The day the activity log started: before it, the Grown-ups search only has each unit session's date and score.
if (!home.logSince) home.logSince = today();
// The day hints and scratchpad use started being logged per question (for the conference report).
if (!home.helpSince) home.helpSince = today();
export function saveHome() {
  try { localStorage.setItem(HOME_KEY, JSON.stringify(home)); } catch (e) { console.warn("save failed", e); }
}
/** The active child's progress. */
export let state = readKid(home.active);
if (state.lock?.parent) { delete state.lock.parent; } // the parent PIN now lives in the household

let timer;
export function save() {
  clearTimeout(timer);
  timer = setTimeout(saveNow, 150);
}
export function saveNow() {
  clearTimeout(timer);
  try { localStorage.setItem(keyFor(home.active), JSON.stringify(state)); } catch (e) { console.warn("save failed", e); }
  const kid = home.kids.find((k) => k.id === home.active);
  if (kid) kid.name = state.name;
  saveHome();
}
saveNow(); // writes the household record on the very first start

/** Any child's progress (read-only copy for the Grown-ups search). */
export const kidState = (id) => (id === home.active ? state : readKid(id));

/** Replace the active child's progress (restoring an old one-child backup). */
export function replaceState(s) {
  state = normalize(s);
  if (state.lock?.parent) {
    if (!home.parent) home.parent = state.lock.parent;
    delete state.lock.parent;
  }
  saveNow();
}

// ------------------------------------------------------------------ children (profiles)
export const kids = () => home.kids;
export const activeKid = () => home.kids.find((k) => k.id === home.active);
export function switchKid(id) {
  if (id === home.active || !home.kids.some((k) => k.id === id)) return;
  saveNow();
  home.active = id;
  state = readKid(id);
  saveHome();
}
export function addKid(name) {
  const id = "p" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  const s = fresh();
  s.name = name.slice(0, 40);
  localStorage.setItem(keyFor(id), JSON.stringify(s));
  home.kids.push({ id, name: s.name });
  saveHome();
  return id;
}
export async function removeKid(id) {
  if (home.kids.length <= 1 || !home.kids.some((k) => k.id === id)) return false;
  if (id === home.active) switchKid(home.kids.find((k) => k.id !== id).id);
  home.kids = home.kids.filter((k) => k.id !== id);
  localStorage.removeItem(keyFor(id));
  saveHome();
  for (const p of await rawPages()) if (ownerOf(p) === id) await pages.del(p.id);
  for (const ph of await photoStore.all()) if (ph.owner === id) await photoStore.del(ph.id);
  await log.clearKid(id);
  return true;
}

/** Everything on the tablet, for a backup file: the household, every child, every notebook page and photo.
 *  notesOnly leaves the photos out (the file then has no `photos` key, so restoring it keeps the tablet's photos). */
export async function exportAll({ notesOnly = false } = {}) {
  saveNow();
  const all = Object.fromEntries(home.kids.map((k) => [k.id, k.id === home.active ? state : readKid(k.id)]));
  const out = { app: "math-coach", version: 2, exported: new Date().toISOString(), home, kids: all, pages: await rawPages(), log: await log.all() };
  if (!notesOnly) {
    try { out.photos = await photoStore.allStrict(); } catch (err) {
      if (await photosAvailable()) throw new Error("The photos couldn't be read, so no backup was saved. Restart the tablet and try again.");
      // No IndexedDB at all (photos switched off): there are no photos to save; leave the key out so a restore keeps any.
    }
  }
  return out;
}
/** Restore a backup file. Version 2 holds every child; version 1 (before profiles) holds one child. */
export async function importAll(data) {
  if (data.version >= 2 && data.home && data.kids) {
    for (const k of home.kids) localStorage.removeItem(keyFor(k.id));
    home = { ...freshHome(), ...data.home };
    for (const [id, s] of Object.entries(data.kids)) localStorage.setItem(keyFor(id), JSON.stringify(normalize(s)));
    saveHome();
    state = readKid(home.active);
    await clearAllPages();
    for (const p of data.pages || []) await pages.put(p);
    await log.clear();
    await log.putAll(data.log || []);
    if (restorePlan(data).photos === "replace") {
      await photoStore.clearAll();
      for (const ph of data.photos) await photoStore.put(ph);
    }
  } else {
    replaceState(data.state);
    await pages.clear();
    for (const p of data.pages || []) await pages.put({ ...p, owner: home.active });
  }
  await migrateUnitNotes();
}
/** Erase every child, the PINs and all notebook pages. */
export async function resetAll() {
  for (const k of home.kids) localStorage.removeItem(keyFor(k.id));
  home = freshHome();
  state = fresh();
  saveNow();
  await clearAllPages();
  await log.clear();
  await photoStore.clearAll();
}

export function markDay() {
  const d = today();
  if (!state.days.includes(d)) { state.days.push(d); save(); }
}
export function streak() {
  const set = new Set(state.days);
  const d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(fmtDate(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function level(s, t) {
  if (!t) return 0;
  const p = s / t;
  return p >= 0.8 ? 4 : p >= 0.7 ? 3 : p >= 0.6 ? 2 : 1;
}
export const LEVEL_TEXT = { 0: "Not started", 1: "Not yet", 2: "Getting there", 3: "Got it", 4: "Could teach it" };

export function unitRec(id) {
  return (state.units[id] ||= { sessions: [], best: null, confidence: null, last: null });
}
// A best score can carry a cap: warm-up-only sessions can't earn Level 4 (see adapt.js).
const bestLevel = (b) => Math.min(level(b.s, b.t), b.cap ?? 4);
export function recordSession(id, s, t, cap = 4) {
  const u = unitRec(id);
  u.sessions.push({ d: today(), s, t, ...(cap < 4 ? { cap } : {}) });
  const b = { s, t, ...(cap < 4 ? { cap } : {}) };
  if (!u.best || bestLevel(b) > bestLevel(u.best) || (bestLevel(b) === bestLevel(u.best) && s / t >= u.best.s / u.best.t)) u.best = b;
  u.last = today();
  save();
}
export function unitLevel(id) {
  const u = state.units[id];
  return u && u.best ? bestLevel(u.best) : 0;
}

function hash(s) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return (h >>> 0).toString(36);
}
export const qkey = (item) => item.key || "q:" + hash(JSON.stringify(item.q) + "|" + JSON.stringify(item.a));

// High-school answer fields a saved mistake needs so it can be marked the same way next time.
const HS_FIELDS = ["kind", "form", "vars", "angle", "keys", "restrict", "choices"];
export function recordMistake(item, given) {
  const k = qkey(item);
  const m = state.mistakes[k] || { count: 0 };
  state.mistakes[k] = {
    ...m, unitId: item.unitId, q: item.q, a: item.a, strict: !!item.strict, self: !!item.self,
    head: item.head || "", fig: item.fig || null, steps: item.steps || null, traps: item.traps || null, given, d: today(), fixed: false, count: m.count + 1,

    ...Object.fromEntries(HS_FIELDS.filter((f) => item[f] != null).map((f) => [f, item[f]])),
  };
  save();
}
export function fixMistake(item) {
  const m = state.mistakes[qkey(item)];
  if (m && !m.fixed) { m.fixed = true; m.fixedOn = today(); state.coach.fixed++; save(); }
}
export const openMistakes = () =>
  Object.entries(state.mistakes).filter(([, m]) => !m.fixed).map(([key, m]) => ({ ...m, key }));

// ------------------------------------------------------------------ notebook pages (IndexedDB)
const DB = "mathcoach", STORE = "pages", LOG = "log", PHOTOS = "photos", FALLBACK = "mathcoach.pages", LOG_FALLBACK = "mathcoach.log";
let dbp;
/** Open an IndexedDB database without ever hanging silently on an upgrade:
 *  - this copy closes and reloads (to get the new app) when a newer copy needs to upgrade the database;
 *  - if an older copy in another tab still blocks our upgrade, we say so once and keep waiting for it to close.
 *  (Rejecting instead would push pages into the localStorage fallback and split her notebook in two.) */
export function openDB(name, version, upgrade, { onBlocked = () => alert(BLOCKED_MSG), onNewer = () => location.reload() } = {}) {
  return new Promise((res, rej) => {
    const r = indexedDB.open(name, version);
    r.onupgradeneeded = () => upgrade(r.result);
    r.onblocked = () => onBlocked();
    r.onsuccess = () => {
      const d = r.result;
      d.onversionchange = () => { d.close(); onNewer(); };
      res(d);
    };
    r.onerror = () => rej(r.error);
  });
}
const BLOCKED_MSG = "Math Coach is also open in another tab or window. Close the other one so your notebook can finish updating.";
function db() {
  return (dbp ||= openDB(DB, 3, (d) => {
    if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: "id" });
    if (!d.objectStoreNames.contains(LOG)) d.createObjectStore(LOG, { keyPath: "id" }).createIndex("kd", ["kid", "d"]);
    if (!d.objectStoreNames.contains(PHOTOS)) d.createObjectStore(PHOTOS, { keyPath: "id" }); // v3: notebook photos
  }));
}
async function tx(mode, fn, store = STORE) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => res(req && req.result);
    t.onerror = () => rej(t.error);
  });
}
const lsPages = () => { try { return JSON.parse(localStorage.getItem(FALLBACK)) || {}; } catch { return {}; } };
const lsWrite = (o) => localStorage.setItem(FALLBACK, JSON.stringify(o));
async function safe(idbFn, lsFn) {
  try { return await idbFn(); } catch { return lsFn(); }
}
// Each page belongs to one child. Pages saved before profiles existed belong to the first child.
const ownerOf = (p) => p.owner || "p1";
const rawPages = () => safe(() => tx("readonly", (s) => s.getAll()), () => Object.values(lsPages()));
const clearAllPages = () => safe(() => tx("readwrite", (s) => s.clear()), () => lsWrite({}));
export const pages = {
  all: async () => (await rawPages()).filter((p) => ownerOf(p) === home.active),
  get: async (id) => {
    const p = await safe(() => tx("readonly", (s) => s.get(id)), () => lsPages()[id]);
    return p && ownerOf(p) === home.active ? p : undefined;
  },
  put: (p) => {
    if (!p.owner) p.owner = home.active;
    return safe(() => tx("readwrite", (s) => s.put(p)), () => { const o = lsPages(); o[p.id] = p; lsWrite(o); });
  },
  del: (id) => safe(() => tx("readwrite", (s) => s.delete(id)), () => { const o = lsPages(); delete o[id]; lsWrite(o); }),
  /** Delete the active child's pages only. */
  clear: async () => { for (const p of await pages.all()) await pages.del(p.id); },
};

// ------------------------------------------------------------------ notebook photos (IndexedDB only)
// One record per photo: { id, owner, page, data: JPEG data URL }. The page keeps { id, w, h, caption }.
// localStorage is far too small for photos, so without IndexedDB photos are switched off.
export const photoStore = {
  put: (rec) => tx("readwrite", (s) => s.put({ owner: home.active, ...rec }), PHOTOS),
  get: (id) => tx("readonly", (s) => s.get(id), PHOTOS).catch(() => undefined),
  del: (id) => tx("readwrite", (s) => s.delete(id), PHOTOS).catch(() => {}),
  /** Every child's photos. allStrict fails if they can't be read (backups use it, so a backup never silently drops photos). */
  all: () => tx("readonly", (s) => s.getAll(), PHOTOS).catch(() => []),
  allStrict: () => tx("readonly", (s) => s.getAll(), PHOTOS),
  clearAll: () => tx("readwrite", (s) => s.clear(), PHOTOS).catch(() => {}),
};

/** Before v26 every child's notes for a Math unit shared the page id "unit-<unit>", so a second child's notes
 *  overwrote the first child's. Move each such page to its owner's own id, with its review schedules and photos.
 *  Safe to run again: pages already moved are left alone. Runs at start and after restoring a backup. */
export async function migrateUnitNotes() {
  const moves = unitIdMoves(await rawPages());
  if (!moves.length) return 0;
  for (const m of moves) {
    const p = await safe(() => tx("readonly", (s) => s.get(m.from)), () => lsPages()[m.from]);
    if (!p) continue;
    await pages.put({ ...p, id: m.to, owner: m.owner }); // the copy first, so nothing is lost if this stops halfway
    await pages.del(m.from);
  }
  for (const k of home.kids) {
    const mine = moves.filter((m) => m.owner === k.id);
    if (!mine.length) continue;
    const s = k.id === home.active ? state : readKid(k.id);
    let cards = s.notebook.cards;
    for (const m of mine) cards = renameCardKeys(cards, m.from, m.to);
    s.notebook.cards = cards;
    if (k.id === home.active) saveNow();
    else try { localStorage.setItem(keyFor(k.id), JSON.stringify(s)); } catch (e) { console.warn("save failed", e); }
  }
  const to = Object.fromEntries(moves.map((m) => [m.from, m.to]));
  for (const ph of await photoStore.all()) if (to[ph.page]) await photoStore.put({ ...ph, page: to[ph.page] });
  return moves.length;
}
export const photosAvailable = () => db().then(() => true, () => false);

// ------------------------------------------------------------------ activity log (IndexedDB)
// One entry per answered question: { id: "<session>:<n>", sid, kid, d, ts, t0, kind, title, mode,
//   unitId, tier, q, a, given, tries: [first answer, ...], correct, why }. The Grown-ups search reads it.
// Without IndexedDB (rare), the newest 2000 entries are kept in localStorage instead.
const lsLog = () => { try { return JSON.parse(localStorage.getItem(LOG_FALLBACK)) || []; } catch { return []; } };
const lsLogWrite = (a) => { try { localStorage.setItem(LOG_FALLBACK, JSON.stringify(a.slice(-2000))); } catch { /* full */ } };
const lsLogPut = (e) => { const a = lsLog().filter((x) => x.id !== e.id); a.push(e); lsLogWrite(a); };
export const log = {
  put: (e) => safe(() => tx("readwrite", (s) => s.put(e), LOG), () => lsLogPut(e)),
  putAll: (list) => safe(() => tx("readwrite", (s) => { list.forEach((e) => s.put(e)); }, LOG), () => list.forEach(lsLogPut)),
  /** One child's entries from day `from` to day `to` (inclusive, "YYYY-MM-DD"). */
  range: (kid, from, to) => safe(() => tx("readonly", (s) => s.index("kd").getAll(IDBKeyRange.bound([kid, from], [kid, to])), LOG),
    () => lsLog().filter((e) => e.kid === kid && e.d >= from && e.d <= to)),
  all: () => safe(() => tx("readonly", (s) => s.getAll(), LOG), lsLog),
  clear: () => safe(() => tx("readwrite", (s) => s.clear(), LOG), () => lsLogWrite([])),
  clearKid: async (kid) => {
    const mine = (await log.all()).filter((e) => e.kid === kid);
    await safe(() => tx("readwrite", (s) => { mine.forEach((e) => s.delete(e.id)); }, LOG), () => lsLogWrite(lsLog().filter((e) => e.kid !== kid)));
  },
};
