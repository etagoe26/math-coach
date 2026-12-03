// Everything is stored on this device only: progress in localStorage, notebook pages in IndexedDB.
const KEY = "mathcoach.v1";

const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => fmtDate(new Date());

const fresh = () => ({
  v: 1, name: "", created: today(), placement: null, units: {}, mistakes: {}, days: [], lock: null,
  settings: { fingerDraws: true, penSeen: false, lastBackup: null, persisted: false },
  coach: freshCoach(),
});
// Coach Owl's memory: answers per day (for the daily goal), best run of correct answers,
// "fixed it on the second try" count, mistakes fixed, and badges earned (id -> date).
const freshCoach = () => ({ byDay: {}, bestRun: 0, retries: 0, fixed: 0, correct: 0, badges: {} });

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 1) return { ...fresh(), ...s, settings: { ...fresh().settings, ...(s.settings || {}) }, coach: { ...freshCoach(), ...(s.coach || {}) } };
  } catch { /* private mode or corrupt data: start fresh */ }
  return fresh();
}

export let state = load();

let timer;
export function save() {
  clearTimeout(timer);
  timer = setTimeout(saveNow, 150);
}
export function saveNow() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn("save failed", e); }
}
export function replaceState(s) {
  state = { ...fresh(), ...s, settings: { ...fresh().settings, ...(s.settings || {}) }, coach: { ...freshCoach(), ...(s.coach || {}) } };
  saveNow();
}
export function resetState() { replaceState(fresh()); }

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
export function recordSession(id, s, t) {
  const u = unitRec(id);
  u.sessions.push({ d: today(), s, t });
  if (!u.best || s / t >= u.best.s / u.best.t) u.best = { s, t };
  u.last = today();
  save();
}
export function unitLevel(id) {
  const u = state.units[id];
  return u && u.best ? level(u.best.s, u.best.t) : 0;
}

function hash(s) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return (h >>> 0).toString(36);
}
export const qkey = (item) => item.key || "q:" + hash(JSON.stringify(item.q) + "|" + JSON.stringify(item.a));

export function recordMistake(item, given) {
  const k = qkey(item);
  const m = state.mistakes[k] || { count: 0 };
  state.mistakes[k] = {
    ...m, unitId: item.unitId, q: item.q, a: item.a, strict: !!item.strict, self: !!item.self,
    head: item.head || "", fig: item.fig || null, steps: item.steps || null, traps: item.traps || null, given, d: today(), fixed: false, count: m.count + 1,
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
const DB = "mathcoach", STORE = "pages", FALLBACK = "mathcoach.pages";
let dbp;
function db() {
  return (dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => res(req && req.result);
    t.onerror = () => rej(t.error);
  });
}
const lsPages = () => { try { return JSON.parse(localStorage.getItem(FALLBACK)) || {}; } catch { return {}; } };
const lsWrite = (o) => localStorage.setItem(FALLBACK, JSON.stringify(o));
async function safe(idbFn, lsFn) {
  try { return await idbFn(); } catch { return lsFn(); }
}
export const pages = {
  all: () => safe(() => tx("readonly", (s) => s.getAll()), () => Object.values(lsPages())),
  get: (id) => safe(() => tx("readonly", (s) => s.get(id)), () => lsPages()[id]),
  put: (p) => safe(() => tx("readwrite", (s) => s.put(p)), () => { const o = lsPages(); o[p.id] = p; lsWrite(o); }),
  del: (id) => safe(() => tx("readwrite", (s) => s.delete(id)), () => { const o = lsPages(); delete o[id]; lsWrite(o); }),
  clear: () => safe(() => tx("readwrite", (s) => s.clear()), () => lsWrite({})),
};
