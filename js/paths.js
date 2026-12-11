// High-school courses and the locks between them. A course opens when every unit of the course
// before it is at Level 3 ("Got it") or higher; once open it stays open (state.unlocked[id] = date).
// There is no override. A developer test flag (?dev=unlock) works only on the local preview server.
// Pure: state and the level function are passed in.

export const REQUIRED_LEVEL = 3;
export const G8_IDS = Array.from({ length: 17 }, (_, i) => `g8u${i + 1}`);

export const PATHS = [
  { id: "g9", grade: 9, code: "MTH1W", title: "Grade 9 Mathematics", needs: "g8", needTitle: "Grade 8",
    units: Array.from({ length: 12 }, (_, i) => `g9u${i + 1}`) },
  { id: "g10", grade: 10, code: "MPM2D", title: "Grade 10 Mathematics", needs: "g9", needTitle: "Grade 9",
    units: Array.from({ length: 11 }, (_, i) => `g10u${i + 1}`) },
  { id: "g11", grade: 11, code: "MCR3U", title: "Grade 11 Functions", needs: "g10", needTitle: "Grade 10",
    units: Array.from({ length: 10 }, (_, i) => `g11u${i + 1}`) },
  { id: "mhf4u", grade: 12, code: "MHF4U", title: "Grade 12 Advanced Functions", needs: "g11", needTitle: "Grade 11",
    units: Array.from({ length: 9 }, (_, i) => `mhf4u${i + 1}`) },
  { id: "mdm4u", grade: 12, code: "MDM4U", title: "Grade 12 Data Management", needs: "g11", needTitle: "Grade 11",
    units: Array.from({ length: 8 }, (_, i) => `mdm4u${i + 1}`) },
  { id: "mcv4u", grade: 12, code: "MCV4U", title: "Grade 12 Calculus and Vectors", needs: "mhf4u", needTitle: "Grade 12 Advanced Functions",
    units: Array.from({ length: 8 }, (_, i) => `mcv4u${i + 1}`) },
];
const byId = Object.fromEntries(PATHS.map((p) => [p.id, p]));
const unitToPath = Object.fromEntries(PATHS.flatMap((p) => p.units.map((u) => [u, p.id])));

/** Unit ids of the course a path needs finished first. */
export const needIds = (pathId) => {
  const need = byId[pathId]?.needs;
  return need === "g8" ? G8_IDS : byId[need]?.units || [];
};
export const pathById = (id) => byId[id] || null;
export const pathOf = (unitId) => unitToPath[unitId] || null;

/** How far along the required course is: { done, total, missing: [ids not yet at Level 3] }. */
export function progress(pathId, levelOf) {
  const ids = needIds(pathId);
  const missing = ids.filter((id) => (levelOf(id) || 0) < REQUIRED_LEVEL);
  return { done: ids.length - missing.length, total: ids.length, missing };
}

/** ?dev=unlock opens everything for this page load, and only on the local preview server. */
export function devUnlock(loc = globalThis.location) {
  if (!loc) return false;
  const local = loc.hostname === "localhost" || loc.hostname === "127.0.0.1";
  return local && new URLSearchParams(loc.search || "").get("dev") === "unlock";
}

export const isOpen = (pathId, unlocked, dev) => !!dev || !!(unlocked && unlocked[pathId]);

/** Open every path whose required course is now done. Mutates `unlocked`; returns newly opened ids. */
export function refreshUnlocks(unlocked, levelOf, today) {
  const opened = [];
  for (const p of PATHS) {
    if (unlocked[p.id]) continue;
    if (p.needs !== "g8" && !unlocked[p.needs]) continue;
    if (progress(p.id, levelOf).missing.length === 0) { unlocked[p.id] = today; opened.push(p.id); }
  }
  return opened;
}

/** Can this unit be opened? Units outside the high-school courses (Foundations, Grade 8) always can. */
export function unitOpen(unitId, unlocked, dev) {
  const p = pathOf(unitId);
  return !p || isOpen(p, unlocked, dev);
}

/** The open courses of the highest grade, in PATHS order (new practice comes from these). */
export function newestPaths(openIds) {
  const open = PATHS.filter((p) => openIds.includes(p.id));
  if (!open.length) return [];
  const top = Math.max(...open.map((p) => p.grade));
  return open.filter((p) => p.grade === top).map((p) => p.id);
}

/** One message per group of courses opened together by the same finished course. */
export function unlockNews(ids) {
  const groups = [];
  for (const id of ids) {
    const p = byId[id];
    if (!p) continue;
    const g = groups.find((x) => x.needs === p.needs);
    if (g) g.paths.push(p); else groups.push({ needs: p.needs, paths: [p] });
  }
  return groups.map(({ paths }) => {
    const names = paths.map((p) => p.title.replace(" Mathematics", ""));
    const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
    return `${list} ${names.length === 1 ? "is" : "are"} open! You finished every ${paths[0].needTitle} unit at Level ${REQUIRED_LEVEL} or higher.`;
  });
}

/** Courses grouped by grade, in order: Grade 12 has two courses side by side on Home. */
export function homeGroups(paths) {
  const out = [];
  for (const p of paths) {
    const last = out[out.length - 1];
    if (last && last.grade === p.grade) last.paths.push(p); else out.push({ grade: p.grade, paths: [p] });
  }
  return out;
}
