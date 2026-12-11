import { UNITS as G8, FINAL_REVIEW } from "./content.js";
import { FOUNDATIONS } from "./foundations.js";
import { hintsFor } from "./hints8.js";
import { GEN8 } from "./gen8.js";
import { G9 } from "./g9.js";
import { GEN9 } from "./gen9.js";
import { G10 } from "./g10.js";
import { GEN10 } from "./gen10.js";
import { G11 } from "./g11.js";
import { GEN11 } from "./gen11.js";
import { MHF4U } from "./mhf4u.js";
import { GENMHF4U } from "./genmhf4u.js";
import { MDM4U } from "./mdm4u.js";
import { GENMDM4U } from "./genmdm4u.js";
import { MCV4U } from "./mcv4u.js";
import { GENMCV4U } from "./genmcv4u.js";
import { PATHS, progress, isOpen, refreshUnlocks, unitOpen, devUnlock, pathOf, pathById, REQUIRED_LEVEL, newestPaths, unlockNews as unlockMessages, homeGroups } from "./paths.js";
import { TIER_LABEL, startTier, afterSession, afterConfidence, afterReview, isDue, unitWeight, weightedPick } from "./adapt.js";
import { fmt, esc, STRAND_COLOR, shuffle, minus } from "./format.js";
import { plain } from "./checker.js";
import { COUNTS, buildTest, spreadTopics, groupLog, dayList, quickRange, MODE_LABEL, addDays } from "./quiz.js";
import { runPractice } from "./practice.js";
import { conferenceReport, reportText } from "./report.js";
import { openEditor, newPage, PAGE_TYPES, mySubjects } from "./notebook.js";
import { photoExtras } from "./photos.js";
import { runReview } from "./nbsession.js";
import { isLanguage, cardsFromPages, pruneCards, todaysCards, rate, readyCount, summaryText, finishCandidate, reviewsInMonth } from "./nbreview.js";
import { shelves, topicsOf, topicSuggestions, pageTopic, inTopic, same, folderHash, readFolder, cleanSubjectName, canRemoveSubject, COLORS as SUBJECT_COLORS, EMOJIS, isNotebookMode, searchPages, highlight, sizeLabel, BACKUP_WARN, restorePlan, monthCounts, unitNoteId } from "./nbcore.js";
import { hasPin, verifyPin, clearPin, pinPad, createPinFlow } from "./lock.js";
import { installCard, autoOffer } from "./install.js";
import { OWL, greeting, nextStep, goalRing, badgeShelf, checkBadges, badgeToast, todayCount, DAILY_GOAL, BADGES } from "./coach.js";
import {
  state, save, saveNow, streak, unitRec, recordSession, unitLevel, openMistakes, LEVEL_TEXT, pages,
  today, home, kids, activeKid, switchKid, addKid, removeKid, exportAll, importAll, resetAll, kidState, log, migrateUnitNotes,
} from "./store.js";

// Opened from the "My Notebook" home-screen shortcut (./?nb=1#/notebook): the Notebook mode.
const NB = isNotebookMode(location.search);
if (NB) {
  document.body.classList.add("nb-mode");
  const brand = document.querySelector(".appbar .brand");
  brand.href = "#/notebook";
  brand.innerHTML = "\u{1F4D3} My Notebook";
  brand.insertAdjacentHTML("afterend", `<a class="mc-link" href="./#/">Math Coach ›</a>`);
}
// The only screens in Notebook mode: no lessons, practice or tests there.
const NB_ROUTES = new Set(["notebook", "note", "find", "nbreview", "parent"]);

// Every unit the app has; openAll() is the ones she can use now (high-school courses stay locked
// until the course before is done: see paths.js).
// High-school courses: lessons and question makers per path id (paths.js holds the locks).
const COURSES = { g9: { units: G9, makers: GEN9 }, g10: { units: G10, makers: GEN10 }, g11: { units: G11, makers: GEN11 }, mhf4u: { units: MHF4U, makers: GENMHF4U }, mdm4u: { units: MDM4U, makers: GENMDM4U }, mcv4u: { units: MCV4U, makers: GENMCV4U } };
const HS = PATHS.filter((p) => COURSES[p.id]); // in order: g9, g10, ...
const EVERY = [...FOUNDATIONS, ...G8, ...HS.flatMap((p) => COURSES[p.id].units)];
const byId = Object.fromEntries(EVERY.map((u) => [u.id, u]));
const DEV = devUnlock(); // ?dev=unlock, local preview server only
const isUnitOpen = (id) => unitOpen(id, state.unlocked, DEV);
const openAll = () => EVERY.filter((u) => isUnitOpen(u.id));
const courseOpen = (pathId) => isOpen(pathId, state.unlocked, DEV);
const openCourses = () => HS.filter((p) => courseOpen(p.id));
/** The open courses of the highest grade (new practice comes from these). */
const newestOpen = () => newestPaths(openCourses().map((p) => p.id));
let unlockNews = []; // paths opened since Home was last shown
function checkUnlocks() {
  const opened = refreshUnlocks(state.unlocked, unitLevel, today());
  if (opened.length) { saveNow(); unlockNews.push(...opened); }
}
const lookup = (id) => byId[id];
const main = document.getElementById("main");
let current = null;

const unitLabel = (u) => (u.grade === "F" ? `F${u.num}` : u.code ? `${u.code}-${u.num}` : u.grade >= 9 ? `G${u.grade}-${u.num}` : `${u.num}`);
// How long since the last backup file was saved: null = never. Progress lives only on this tablet.
const lastBackup = () => home.lastBackup || state.settings.lastBackup;
const daysSinceBackup = () => (lastBackup()
  ? Math.round((new Date(today()) - new Date(lastBackup())) / 864e5) : null);
const backupDue = () => { const d = daysSinceBackup(); return state.days.length >= 3 && (d === null || d >= 30); };
const unitPath = (u) => (u.grade === "F" ? `Foundations ${u.num}` : u.code ? `Grade ${u.grade} ${u.code} · Unit ${u.num}` : `Grade ${u.grade} · Unit ${u.num}`);

// ------------------------------------------------------------------ item builders
// Units whose answers use π ≈ 3.14: the real π, or rounding to 1 decimal, is also accepted.
const PI_UNITS = new Set(["g8u14", "g8u15", "g9u11"]);
function g8Items(u) {
  const out = [];
  const figFor = {};
  u.parts.forEach((p, i) => {
    if (p.kind !== "fig") return;
    const next = u.parts[i + 1];
    if (next && next.kind === "q" && !next.head) figFor[i + 1] = { fig: p.fig, head: p.head };
    else figFor[i - 1] = { fig: p.fig, head: null };
  });
  u.parts.forEach((p, pi) => {
    const f = figFor[pi];
    if (p.kind === "q") {
      p.items.forEach((it, ii) => out.push({
        key: `${u.id}-p${pi}-${ii}`, unitId: u.id, q: it.q, a: it.a,
        head: (f && f.head) || p.head, fig: f ? f.fig : null, approx: PI_UNITS.has(u.id), ...hintsFor(u.id, it.q),
      }));
    } else if (p.kind === "explain") {
      out.push({ key: `${u.id}-p${pi}`, unitId: u.id, q: p.q, a: p.a, head: p.head, self: true, ...hintsFor(u.id, p.q, true) });
    }
  });
  return out;
}
// One fresh question for a unit at a tier (1 warm-up, 2 core, 3 challenge): Foundations and Grade 8 alike.
function makeItem(u, tier = 2) {
  const course = COURSES[pathOf(u.id)];
  if (course) return { unitId: u.id, ...course.makers[u.id](tier), approx: PI_UNITS.has(u.id), self: false };
  const g = u.grade === "F" ? u.gen(tier) : GEN8[u.id](tier);
  return { unitId: u.id, q: g.q, a: g.a, strict: g.strict, head: g.head, steps: g.steps, traps: g.traps, approx: PI_UNITS.has(u.id), self: false };
}
// The "explain your thinking" questions that end a unit's practice.
const explainItems = (u) => (u.grade !== 8
  ? [{ key: `${u.id}-explain`, unitId: u.id, q: u.explain.q, a: u.explain.a, self: true, head: "Think about it" }]
  : g8Items(u).filter((it) => it.self && u.parts.some((p) => p.kind === "explain" && p.q === it.q)));
const ADAPTIVE_COUNT = 10;
function genItems(u, n) {
  const seen = new Set(), out = [];
  for (let tries = 0; out.length < n && tries < n * 20; tries++) {
    const g = u.gen();
    if (seen.has(g.q)) continue;
    seen.add(g.q);
    out.push({ unitId: u.id, q: g.q, a: g.a, strict: g.strict, steps: g.steps, traps: g.traps, self: false });
  }
  return out;
}
function fItems(u) {
  return [...genItems(u, 10), { key: `${u.id}-explain`, unitId: u.id, q: u.explain.q, a: u.explain.a, self: true, head: "Think about it" }];
}
const unitItems = (u) => (u.grade === "F" ? fItems(u) : g8Items(u));
// Older saved mistakes have no Grade 8 hints, so fill them in from hints8.js.
const mistakeItems = () => openMistakes().filter((m) => isUnitOpen(m.unitId)).map((m) => {
  const h = m.steps ? {} : hintsFor(m.unitId, m.q, m.self);
  return { ...m, key: m.key, steps: m.steps || h.steps || null, traps: m.traps || h.traps || null, approx: PI_UNITS.has(m.unitId) };
});

// Daily 10: up to 3 old mistakes, up to 3 review questions from finished units that are due, and the rest
// from started units, weighted towards weak ones and ones she said she's unsure about. Each question is
// at the level that unit is at for her now.
function dailyItems() {
  const out = shuffle(mistakeItems()).slice(0, 3);
  const due = shuffle(openAll().filter((u) => isDue(state.units[u.id], today()))).slice(0, 3);
  for (const u of due) out.push({ ...makeItem(u, startTier(state.units[u.id])), review: true });
  // Once a high-school course is open, new practice comes from the newest grade's courses (older units still come back when due).
  let started = openAll().filter((u) => state.units[u.id]?.sessions.length);
  const newest = newestOpen();
  if (newest.length) { const mine = started.filter((u) => newest.includes(pathOf(u.id))); started = mine.length ? mine : newest.map((id) => COURSES[id].units[0]); }
  // A unit not started yet weighs 0 in unitWeight, so a first unit offered as a fallback counts as 1.
  const pool = started.length ? started.map((u) => [u, unitWeight(state.units[u.id], unitLevel(u.id)) || 1])
    : [[lookup(state.placement?.start) || FOUNDATIONS[0], 1]];
  for (let guard = 0; out.length < 10 && guard < 200; guard++) {
    const u = weightedPick(pool);
    const it = makeItem(u, startTier(state.units[u.id]));
    if (!out.some((o) => JSON.stringify(o.q) === JSON.stringify(it.q))) out.push(it);
  }
  return shuffle(out.slice(0, 10));
}
const placementItems = () => FOUNDATIONS.flatMap((u) => genItems(u, 2));
const finalItems = () => FINAL_REVIEW.map((r, i) => ({ key: `final-${i}`, unitId: `g8u${r.unit}`, q: r.q, a: r.a, head: `Grade 8 Unit ${r.unit}`, approx: PI_UNITS.has(`g8u${r.unit}`), ...hintsFor(`g8u${r.unit}`, r.q) }));

// ------------------------------------------------------------------ small pieces
const badge = (id) => {
  const lv = unitLevel(id);
  return `<span class="lv l${lv}" title="${LEVEL_TEXT[lv]}">${lv ? "L" + lv : ""}</span>`;
};
function tile(u, extra = "") {
  const col = STRAND_COLOR[u.strand] || "#2f6db5";
  return `<a class="tile" href="#/u/${u.id}" style="--c:${col}">
    <span class="num">${unitLabel(u)}</span><span class="t">${esc(u.title)}${extra}</span>${badge(u.id)}</a>`;
}
function setView(html, title = "Math Coach") {
  current?.destroy?.();
  current = null;
  main.innerHTML = html;
  document.title = title;
  window.scrollTo({ top: 0 });
}
function setNav(name) {
  document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("on", a.dataset.nav === name));
  document.getElementById("streak").textContent = !NB && streak() ? `\u{1F525} ${streak()}` : "";
}

// ------------------------------------------------------------------ views
function viewWelcome() {
  setNav("");
  setView(`<div class="card welcome">
    <div class="big">\u{1F44B}</div>
    <h1>Welcome to Math Coach</h1>
    <p>Your own math practice space: lessons, practice with instant feedback, a notebook you can write in, and progress you can see.</p>
    <label class="field">What's your first name?<input id="nm" autocomplete="off" placeholder="Tap here and type your name"></label>
    <p id="nm-msg" class="small" aria-live="polite"></p>
    <button class="btn primary big-btn" id="go">Let's go →</button>
    <p class="muted small">Everything you do stays on this tablet.</p></div>`);
  const nm = document.getElementById("nm");
  setTimeout(() => nm.focus(), 50);
  nm.oninput = () => { document.getElementById("nm-msg").textContent = ""; };
  const go = () => {
    const v = nm.value.trim();
    if (!v) {
      document.getElementById("nm-msg").innerHTML =
        `<span class="bad-msg">First, tap the white box above and type your first name. Then tap <b>Let's go</b>.</span>`;
      nm.focus();
      return;
    }
    state.name = v.slice(0, 40);
    saveNow();
    location.hash = hasPin("parent") ? "#/" : "#/parent-setup";
  };
  document.getElementById("go").onclick = go;
  // Block body on purpose: an on-handler that returns false cancels the key, which blocked typing.
  nm.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
}

// ------------------------------------------------------------------ several children on one tablet
// The picker shows when the app opens (and after 10 minutes away) if more than one child uses this tablet.
const PICKED = "mathcoach.picked";
const picked = () => { try { return sessionStorage.getItem(PICKED) === home.active; } catch { return true; } };
const setPicked = (on) => { try { on ? sessionStorage.setItem(PICKED, home.active) : sessionStorage.removeItem(PICKED); } catch { /* ignore */ } };
const COLORS = ["#2f6db5", "#2e8b57", "#8e44ad", "#d35400", "#16808a", "#c0392b"];
const avatar = (k, i) => `<span class="avatar" style="background:${COLORS[i % COLORS.length]}">${esc((k.name || "?").slice(0, 1).toUpperCase())}</span>`;
const switchLink = () => (kids().length > 1
  ? `<a class="switch-kid" href="#/who">\u{1F465} Not ${esc(state.name)}? Switch</a>` : "");

function viewWho() {
  setNav("");
  setView(`<div class="card welcome">
    <div class="big">\u{1F44B}</div>
    <h1>${NB ? "Whose notebook?" : "Who's practising?"}</h1>
    <p class="muted">Tap your name.</p>
    <div class="who">${kids().map((k, i) => `<button class="who-kid" data-id="${esc(k.id)}">${avatar(k, i)}<b>${esc(k.name || "New child")}</b></button>`).join("")}</div>
    <p class="muted small">Grown-ups add or remove children in <a href="#/parent">\u{1F510} Grown-ups area</a>.</p></div>`, "Who's practising? - Math Coach");
  main.querySelector(".who").addEventListener("click", (e) => {
    const b = e.target.closest(".who-kid");
    if (!b) return;
    if (b.dataset.id !== home.active) { switchKid(b.dataset.id); childUnlocked = false; checkUnlocks(); }
    setPicked(true);
    location.hash = NB ? "#/notebook" : "#/";
    route();
  });
}

// A high-school course on Home: its units when open; a locked tile with progress when the course
// before it is open; nothing (null) while that one is still locked too.
function courseBody(p) {
  const name = p.title.replace(" Mathematics", "");
  if (!courseOpen(p.id)) {
    if (p.needs !== "g8" && !courseOpen(p.needs)) return null;
    const pr = progress(p.id, unitLevel);
    return { locked: true, html: `<a class="tile locked" href="#/locked/${p.id}" style="--c:#8a96a8"><span class="num">\u{1F512}</span>
        <span class="t">${esc(name)} (${p.code})<br><small class="muted">${pr.done} of ${pr.total} ${esc(p.needTitle)} units at Level ${REQUIRED_LEVEL}+</small></span>
        <span class="lockbar"><div style="width:${Math.round((pr.done / pr.total) * 100)}%"></div></span></a>` };
  }
  const by = {};
  for (const u of COURSES[p.id].units) (by[u.strand] ||= []).push(u);
  return { locked: false, html: `${Object.entries(by).map(([st, us]) => `<h3 class="strand" style="--c:${STRAND_COLOR[st]}">${esc(st)}</h3>
      <div class="tiles">${us.map((u) => tile(u)).join("")}</div>`).join("")}
    <a class="tile final" href="#/practice/mixed-${p.id}" style="--c:#c0392b"><span class="num">★</span><span class="t">${esc(name)} Mixed Review</span></a>` };
}
function courseSection(p, step) {
  const b = courseBody(p);
  if (!b) return "";
  return `<h2><span class="step">${step}</span> ${esc(p.title.replace(" Mathematics", ""))} <small>${p.code} · ${b.locked ? "locked" : "Ontario curriculum"}</small></h2>${b.html}`;
}
// A grade with more than one course (Grade 12): one heading, the courses side by side.
function gradeSection(g, step) {
  const cols = g.paths.map((p) => [p, courseBody(p)]).filter(([, b]) => b);
  if (!cols.length) return "";
  return `<h2><span class="step">${step}</span> Grade ${g.grade} <small>university courses</small></h2>
    <div class="course-cols${cols.length === 3 ? " three" : ""}">${cols.map(([p, b]) => `<div class="course-col">
      <h3 class="course-title">${esc(p.title.replace(/^Grade \d+ /, ""))} · ${p.code}${b.locked ? " <small>locked</small>" : ""}</h3>${b.html}</div>`).join("")}</div>`;
}

function viewLocked(pathId) {
  const p = pathById(pathId) || HS[0];
  if (isOpen(p.id, state.unlocked, DEV)) { location.replace("#/"); return; }
  setNav("home");
  const pr = progress(p.id, unitLevel);
  setView(`<div class="card lock-screen">
      <a class="back" href="#/">← Home</a>
      <div class="big">\u{1F512}</div>
      <h1>${esc(p.title)} (${esc(p.code)}) is locked</h1>
      <p>${esc(p.title.replace(" Mathematics", ""))} opens when every ${esc(p.needTitle)} unit is at <b>Level ${REQUIRED_LEVEL} (${LEVEL_TEXT[REQUIRED_LEVEL]})</b> or higher.</p>
      <div class="lockbar"><div style="width:${Math.round((pr.done / pr.total) * 100)}%"></div></div>
      <p class="muted">${pr.done} of ${pr.total} done. ${pr.missing.length} to go:</p>
      <ul>${pr.missing.map((id) => { const u = lookup(id); return `<li><a href="#/u/${id}">${esc(unitPath(u))}: ${esc(u.title)}</a><span class="muted">${LEVEL_TEXT[unitLevel(id)]}</span></li>`; }).join("")}</ul>
    </div>`, "Locked - Math Coach");
}

function viewHome() {
  setNav("home");
  const news = unlockMessages(unlockNews.splice(0)).map((m) => `<div class="unlock-toast">\u{1F389} ${esc(m)}</div>`).join("");
  const n = Object.values(state.units).reduce((a, u) => a + u.sessions.length, 0);
  const recent = Object.entries(state.units).filter(([, u]) => u.last).sort((a, b) => (a[1].last < b[1].last ? 1 : -1))[0];
  const ru = recent && lookup(recent[0]);
  const mist = openMistakes().length;
  const start = state.placement?.start;
  const g8ByStrand = {};
  for (const u of G8) (g8ByStrand[u.strand] ||= []).push(u);
  const next = nextStep({ path: openAll(), title: (u) => `${unitPath(u)}: ${u.title}` });
  const toast = badgeToast(checkBadges()); // e.g. a streak badge earned just by coming back today
  setView(`
    <section class="coach-card">
      <div class="coach-top">
        <span class="owl big-owl">${OWL}</span>
        <div class="coach-text">
          <h1>${esc(greeting(state.name))}</h1>${switchLink()}
          <p class="muted">${n ? `${n} practice session${n === 1 ? "" : "s"} done${streak() ? ` · \u{1F525} ${streak()}-day streak` : ""} · ${Object.keys(state.coach.badges).length} of ${BADGES.length} badges` : "I'll show you what to do next, every time you open the app."}</p>
        </div>
        <a class="goal" href="#/me" title="Today's goal">${goalRing(70)}<small>today</small></a>
      </div>
      <div class="next-step">
        <div class="eyebrow">Your next step</div>
        <a class="btn primary big-btn" href="${next.href}">${esc(next.label)} →</a>
        <p class="muted small">${esc(next.why)}</p>
      </div>
      ${toast}${news}
    </section>
    <div class="quick">
      ${!state.placement ? `<a class="qcard-link accent" href="#/practice/placement"><span class="ic">\u{1F9ED}</span><b>Find my starting point</b><small>20 quick questions to see where to begin</small></a>` : ""}
      <a class="qcard-link" href="#/practice/daily"><span class="ic">⚡</span><b>Daily 10</b><small>10 mixed questions, about 10 minutes</small></a>
      ${ru ? `<a class="qcard-link" href="#/u/${ru.id}"><span class="ic">▶️</span><b>Continue</b><small>${esc(unitPath(ru))}: ${esc(ru.title)}</small></a>` : ""}
      ${mist ? `<a class="qcard-link" href="#/practice/mistakes"><span class="ic">\u{1F501}</span><b>My Mistakes (${mist})</b><small>Try them again and fix them</small></a>` : ""}
      <a class="qcard-link" href="#/notebook"><span class="ic">\u{1F4D3}</span><b>Notebook</b><small>Write and draw your notes</small></a>
    </div>
    <section class="path">
      <h2><span class="step">1</span> Foundations <small>the building blocks</small></h2>
      <div class="tiles">${FOUNDATIONS.map((u) => tile(u, u.id === start ? ` <em class="start">Start here</em>` : "")).join("")}</div>
      <h2><span class="step">2</span> Grade 8 <small>Ontario curriculum</small></h2>
      ${Object.entries(g8ByStrand).map(([s, us]) => `<h3 class="strand" style="--c:${STRAND_COLOR[s]}">${esc(s)}</h3>
        <div class="tiles">${us.map((u) => tile(u)).join("")}</div>`).join("")}
      <a class="tile final" href="#/practice/final" style="--c:#c0392b"><span class="num">★</span><span class="t">Grade 8 Final Mixed Review</span></a>
      ${homeGroups(HS).map((g, i) => (g.paths.length === 1 ? courseSection(g.paths[0], 3 + i) : gradeSection(g, 3 + i))).join("")}
    </section>`, "Math Coach");
}

function viewUnit(id, tab = "learn") {
  const u = lookup(id);
  if (!u) return viewHome();
  if (!isUnitOpen(id)) return viewLocked(pathOf(id));
  setNav("home");
  const rec = state.units[id];
  const tabs = [["learn", "\u{1F4D6} Learn"], ["practice", "✏️ Practice"], ["notes", "\u{1F4D3} My Notes"]];
  setView(`
    <div class="unit-head" style="--c:${STRAND_COLOR[u.strand]}">
      <a class="back" href="#/">← Home</a>
      <div class="eyebrow">${esc(unitPath(u))} · ${esc(u.strand)}</div>
      <h1>${esc(u.title)} ${badge(id)}</h1>
      ${rec?.best ? `<p class="muted">Best: ${rec.best.s}/${rec.best.t} · ${LEVEL_TEXT[unitLevel(id)]}${rec.confidence ? ` · I said: ${LEVEL_TEXT[rec.confidence]}` : ""}</p>` : ""}
      <nav class="tabs">${tabs.map(([k, l]) => `<a href="#/u/${id}/${k}" class="${k === tab ? "on" : ""}">${l}</a>`).join("")}</nav>
    </div>
    <div id="unit-body"></div>`, `${u.title} - Math Coach`);
  const body = document.getElementById("unit-body");

  if (tab === "learn") {
    body.innerHTML = `
      <div class="callout"><div class="eyebrow">Key idea</div>${u.key.map((k) => `<p>${fmt(k)}</p>`).join("")}</div>
      <div class="callout ex"><div class="eyebrow">Worked example</div>
        <div class="steps">${u.example.map((k, i) => `<p class="step-line" ${i ? "hidden" : ""}>${fmt(k)}</p>`).join("")}</div>
        ${u.example.length > 1 ? `<button class="btn ghost" id="nextstep">Show next step ↓</button><p class="muted small">Try to work out the next step yourself before you tap!</p>` : ""}
      </div>
      <div class="row">
        <a class="btn primary big-btn" href="#/u/${id}/practice">Start practice →</a>
        <a class="btn ghost" href="#/u/${id}/notes">\u{1F4D3} Take notes on this</a>
      </div>`;
    document.getElementById("nextstep")?.addEventListener("click", (e) => {
      const hidden = body.querySelector(".step-line[hidden]");
      if (hidden) hidden.hidden = false;
      if (!body.querySelector(".step-line[hidden]")) e.target.remove();
    });
  } else if (tab === "practice") {
    const n = ADAPTIVE_COUNT + explainItems(u).length, tier = startTier(rec);
    const wb = u.grade === 8 ? g8Items(u) : [];
    body.innerHTML = `<div class="card center-text">
      <div class="big">✏️</div>
      <h2>${n} questions</h2>
      <p>Starting at <span class="tier t${tier}">${TIER_LABEL[tier]}</span></p>
      <p class="muted">New questions every time. Get 2 right in a row and they get harder; if it's tricky, they get easier.
        Use the scratchpad to show your work, and tap \u{1F4A1} Hint if you get stuck.</p>
      <button class="btn primary big-btn" id="startp">Start</button>
      ${wb.length ? `<p class="small"><button class="btn ghost small" id="startwb">\u{1F4D8} Workbook questions instead (${wb.length})</button></p>` : ""}</div>`;
    document.getElementById("startp").onclick = () => startUnitPractice(u, body);
    document.getElementById("startwb")?.addEventListener("click", () => startUnitPractice(u, body, true));
  } else {
    openEditor(body, unitNoteId(id, home.active), { type: "cornell", subject: "Math", title: `${unitPath(u)}: ${u.title}`, topic: u.title }, { extras: photoExtras }).then((h) => { current = h; });
  }
}

function startUnitPractice(u, host, workbook = false) {
  current = runPractice(host, {
    title: `${unitPath(u)}: ${u.title}`,
    session: { kind: workbook ? "workbook" : "unit", mode: "practice" },
    items: workbook ? unitItems(u) : explainItems(u),
    adaptive: workbook ? null : { tier: startTier(state.units[u.id]), count: ADAPTIVE_COUNT, make: (t) => makeItem(u, t) },
    unitLookup: lookup,
    exitHref: `#/u/${u.id}`,
    confidence: true,
    machineLevel: u.grade >= 9, // self-marked answers don't count toward high-school levels
    onFinish: ({ score, total, cap, endTier }) => {
      recordSession(u.id, score, total, cap);
      const rec = unitRec(u.id);
      if (endTier) rec.tier = endTier;
      afterSession(rec, unitLevel(u.id), today());
      save();
      checkUnlocks();
    },
    onConfidence: (n) => { const rec = unitRec(u.id); rec.confidence = n; afterConfidence(rec, n, today()); save(); },
    onAgain: () => startUnitPractice(u, host, workbook),
  });
}

function viewPractice(kind) {
  setNav("review");
  const cfg = {
    daily: { title: "Daily 10", items: dailyItems, exit: "#/" },
    mistakes: { title: "My Mistakes", items: () => shuffle(mistakeItems()).slice(0, 15), exit: "#/review" },
    final: { title: "Grade 8 Final Mixed Review", items: finalItems, exit: "#/review" },
    ...Object.fromEntries(openCourses().map((p) => [`mixed-${p.id}`, { title: `${p.title.replace(" Mathematics", "")} Mixed Review`,
      items: () => buildTest(COURSES[p.id].units.map((u) => u.id), 20, (id, t) => makeItem(lookup(id), t)), exit: "#/", mixed: true }])),
    placement: { title: "Find my starting point", items: placementItems, exit: "#/", oneTry: true },
  }[kind];
  if (!cfg) return viewHome();
  setView(`<div id="pr"></div>`, `${cfg.title} - Math Coach`);
  const host = document.getElementById("pr");
  const items = cfg.items();
  if (!items.length) {
    host.innerHTML = `<div class="card center-text"><div class="big">\u{1F389}</div><h2>Nothing to fix!</h2>
      <p class="muted">You have no open mistakes. Try the Daily 10 instead.</p><a class="btn primary" href="#/practice/daily">Daily 10</a></div>`;
    return;
  }
  const begin = () => {
    current = runPractice(host, {
      title: cfg.title, items: kind === "daily" || kind === "placement" || cfg.mixed ? cfg.items() : items, showTopic: !!cfg.mixed, unitLookup: lookup,
      exitHref: cfg.exit, oneTry: cfg.oneTry, session: { kind, mode: "practice" },
      onAgain: begin,
      onFinish: ({ score, total, results }) => {
        if (kind === "final") recordSession("final", score, total);
        if (cfg.mixed) recordSession(kind, score, total); // "mixed-g9", "mixed-g10", ...
        if (kind === "daily") {
          for (const r of results) if (r.item.review) afterReview(unitRec(r.item.unitId), r.correct, today());
          save();
        }
        if (kind === "placement") placementDone(results, host);
      },
    });
  };
  if (kind === "placement") {
    host.innerHTML = `<div class="card center-text"><div class="big">\u{1F9ED}</div><h2>Find my starting point</h2>
      <p>20 quick questions, 2 from each Foundations unit. No hints, one try each. It's not a test: it just shows the app where you should start.</p>
      <p class="muted">Use the scratchpad if you need to work something out.</p>
      <button class="btn primary big-btn" id="b">Start</button></div>`;
    document.getElementById("b").onclick = begin;
  } else begin();
}

function placementDone(results, host) {
  const by = {};
  for (const r of results) by[r.item.unitId] = (by[r.item.unitId] || 0) + (r.correct ? 1 : 0);
  const weak = FOUNDATIONS.filter((u) => (by[u.id] || 0) < 2);
  const start = weak[0]?.id || "g8u1";
  state.placement = { d: today(), byUnit: by, start };
  saveNow();
  const su = lookup(start);
  host.querySelector(".done").insertAdjacentHTML("afterbegin", `
    <div class="callout ex"><div class="eyebrow">Your starting point</div>
      <p><b>${esc(unitPath(su))}: ${esc(su.title)}</b></p>
      ${weak.length ? `<p>Units to work on: ${weak.map((u) => `F${u.num} ${esc(u.title)}`).join(", ")}.</p>` : "<p>You know your foundations. Jump into Grade 8!</p>"}
      <a class="btn primary" href="#/u/${start}">Go to ${esc(unitLabel(su))} →</a></div>`);
}

// ------------------------------------------------------------------ Test myself
// She picks topics, how many questions (multiples of 20) and a mode. Learning mode: hints, instant marking,
// a second try, and questions that get harder or easier. Test mode: no hints, no marks until the end, then a
// full review. Every topic's question maker can make well over 40 different questions (tests.html checks it).
const pick = { mode: "test", n: 20, topics: [] }; // remembered while the app is open
const KIND_LABEL = { unit: "Unit practice", workbook: "Workbook questions", daily: "Daily 10", mistakes: "My Mistakes",
  final: "Grade 8 Final Mixed Review", placement: "Starting-point check", topics: "Test myself" };
const topicGroups = () => {
  const g = [["Foundations", FOUNDATIONS]];
  for (const u of [...G8, ...openCourses().flatMap((p) => COURSES[p.id].units)]) {
    const name = `Grade ${u.grade} · ${u.strand}`, row = g.find((x) => x[0] === name);
    row ? row[1].push(u) : g.push([name, [u]]);
  }
  return g;
};

function viewTest() {
  setNav("test");
  const recent = (state.tests || []).slice(-8).reverse();
  setView(`<h1 class="page-title">\u{1F4DD} Test myself</h1>
    <div class="card test-setup">
      <div class="eyebrow">1. How do you want to work?</div>
      <div class="seg" id="t-mode">
        <button data-mode="learning"><b>\u{1F4A1} Learning mode</b><small>Hints, instant marking and a second try. Questions get harder as you get them right.</small></button>
        <button data-mode="test"><b>\u{1F4DD} Test mode</b><small>Like a real test: no hints, no marks until the end. Then check every answer.</small></button>
      </div>
      <div class="eyebrow">2. How many questions?</div>
      <div class="seg count" id="t-count">${COUNTS.map((n) => `<button data-n="${n}">${n}</button>`).join("")}</div>
      <div class="eyebrow">3. Pick your topics</div>
      <div class="row wrap"><button class="btn ghost small" id="t-none">Clear all</button></div>
      ${topicGroups().map(([name, us], gi) => `<fieldset class="topic-group">
        <legend><label><input type="checkbox" data-group="${gi}"> <b>${esc(name)}</b></label></legend>
        ${us.map((u) => `<label class="topic"><input type="checkbox" value="${u.id}" data-g="${gi}"> ${esc(unitLabel(u))}. ${esc(u.title)}</label>`).join("")}
      </fieldset>`).join("")}
      <p id="t-sum" class="muted" aria-live="polite"></p>
      <button class="btn primary big-btn" id="t-go">Start</button>
    </div>
    ${recent.length ? `<div class="card"><div class="eyebrow">My recent tests</div><ul class="plain-list">${recent.map((t) =>
      `<li>${esc(t.d)} · ${MODE_LABEL[t.mode]} · <b>${t.s}/${t.n}</b> (${Math.round((t.s / t.n) * 100)}%) · ${t.mins} min ·
        <span class="muted">${t.topics.map((id) => esc(lookup(id) ? unitLabel(lookup(id)) : id)).join(", ")}</span></li>`).join("")}</ul></div>` : ""}`,
  "Test myself - Math Coach");
  const box = main.querySelector(".test-setup");
  const boxes = () => [...box.querySelectorAll("input[value]")];
  const sync = () => {
    box.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === pick.mode));
    box.querySelectorAll("[data-n]").forEach((b) => b.classList.toggle("on", +b.dataset.n === pick.n));
    boxes().forEach((c) => { c.checked = pick.topics.includes(c.value); });
    box.querySelectorAll("[data-group]").forEach((g) => {
      const mine = boxes().filter((c) => c.dataset.g === g.dataset.group);
      g.checked = mine.every((c) => c.checked);
      g.indeterminate = !g.checked && mine.some((c) => c.checked);
    });
    const k = pick.topics.length;
    document.getElementById("t-sum").innerHTML = k
      ? `<b>${pick.n} questions</b> from ${k} topic${k === 1 ? "" : "s"}${k > 1 ? `, about ${Math.round(pick.n / k)} each` : ""}, mixed up in random order.
         Allow about ${pick.n} minutes. You can stop any time with ✕ Exit.`
      : "Tick at least one topic.";
    document.getElementById("t-go").disabled = !k;
  };
  box.addEventListener("click", (e) => {
    const m = e.target.closest("[data-mode]"), n = e.target.closest("[data-n]");
    if (m) pick.mode = m.dataset.mode;
    if (n) pick.n = +n.dataset.n;
    if (e.target.id === "t-none") pick.topics = [];
    if (m || n || e.target.id === "t-none") sync();
  });
  box.addEventListener("change", (e) => {
    const c = e.target;
    if (c.dataset.group !== undefined) {
      const ids = boxes().filter((x) => x.dataset.g === c.dataset.group).map((x) => x.value);
      pick.topics = c.checked ? [...new Set([...pick.topics, ...ids])] : pick.topics.filter((id) => !ids.includes(id));
    } else if (c.value) pick.topics = c.checked ? [...pick.topics, c.value] : pick.topics.filter((id) => id !== c.value);
    sync();
  });
  document.getElementById("t-go").onclick = () => { location.hash = "#/test/go"; };
  sync();
}

function startTopicSession() {
  const ids = openAll().map((u) => u.id).filter((id) => pick.topics.includes(id)), n = pick.n, mode = pick.mode;
  if (!ids.length) { location.replace("#/test"); return; }
  setNav("test");
  setView(`<div id="pr"></div>`, "Test myself - Math Coach");
  const host = document.getElementById("pr");
  const names = ids.length === 1 ? `${unitPath(lookup(ids[0]))}: ${lookup(ids[0]).title}` : `${ids.length} topics`;
  const common = {
    unitLookup: lookup, exitHref: "#/test", showTopic: ids.length > 1, session: { kind: "topics", mode },
    onAgain: startTopicSession,
    onFinish: ({ score, total, mins }) => {
      (state.tests ||= []).push({ d: today(), mode, n: total, s: score, topics: ids, mins });
      state.tests = state.tests.slice(-50);
      save();
    },
  };
  if (mode === "test") {
    current = runPractice(host, { ...common, title: `Test · ${names}`, test: true,
      items: buildTest(ids, n, (id, t) => makeItem(lookup(id), t)) });
  } else {
    // Learning mode: the topics take turns in random order; the level moves with her answers.
    const queue = spreadTopics(ids, n);
    let k = 0;
    const tiers = ids.map((id) => startTier(state.units[id]));
    current = runPractice(host, { ...common, title: `Learning · ${names}`, items: [],
      adaptive: { tier: Math.round(tiers.reduce((a, b) => a + b, 0) / tiers.length), count: n,
        make: (t) => makeItem(lookup(queue[k++ % queue.length]), t) } });
  }
}

function viewReview() {
  setNav("review");
  const m = openMistakes().length;
  const fin = state.units.final?.best;
  setView(`<h1 class="page-title">Review</h1>
    <div class="quick">
      <a class="qcard-link" href="#/practice/daily"><span class="ic">⚡</span><b>Daily 10</b><small>Mixed practice from units you've started, plus your mistakes</small></a>
      <a class="qcard-link" href="#/practice/mistakes"><span class="ic">\u{1F501}</span><b>My Mistakes (${m})</b><small>Up to 15 questions you missed. Get them right to clear them.</small></a>
      <a class="qcard-link accent" href="#/test"><span class="ic">\u{1F4DD}</span><b>Test myself</b><small>Pick topics and 20 to 100 questions, in test or learning mode</small></a>
      <a class="qcard-link" href="#/practice/final"><span class="ic">⭐</span><b>Grade 8 Final Mixed Review</b><small>22 questions from all units${fin ? ` · best ${fin.s}/${fin.t}` : ""}</small></a>
      <a class="qcard-link" href="#/practice/placement"><span class="ic">\u{1F9ED}</span><b>Find my starting point</b><small>${state.placement ? `Last done ${esc(state.placement.d)}` : "20 questions to place you on the path"}</small></a>
    </div>`, "Review - Math Coach");
}

// ------------------------------------------------------------------ notebook screens
// Shelves (one per subject) → topic folders → pages, plus All pages, Today's class and her subjects.
// No maths lessons, practice prompts, points or streaks on these screens.
const newestFirst = (a, b) => (b.updated || 0) - (a.updated || 0);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
function noteGrid(list, empty = "No pages here yet.") {
  return `<div class="note-grid">${list.length ? list.map((p) => {
    const topic = pageTopic(p), nPh = (p.photos || []).length;
    return `<a class="note-card" href="#/note/${encodeURIComponent(p.id)}">
      <span class="ic">${PAGE_TYPES[p.type]?.icon || "\u{1F4C4}"}${p.flag ? " ❓" : ""}${nPh ? ` <small>\u{1F4F7}${nPh}</small>` : ""}</span>
      <b>${esc(p.title || topic || "Untitled page")}</b><small>${esc(p.subject || "Other")}${topic ? ` · ${esc(topic)}` : ""} · ${esc(p.date)}</small></a>`;
  }).join("") : `<div class="card soon">${empty}</div>`}</div>`;
}
const newButtons = () => `<div class="row wrap new-btns">${Object.entries(PAGE_TYPES).map(([k, t]) =>
  `<button class="btn ${k === "cornell" ? "primary" : "ghost"}" data-new="${k}">${t.icon} New ${t.label.toLowerCase()}</button>`).join("")}</div>`;
function bindNewButtons(defaults = {}) {
  main.querySelectorAll("[data-new]").forEach((b) => b.onclick = async () => {
    const p = newPage({ ...defaults, type: b.dataset.new });
    await pages.put(p);
    location.hash = `#/note/${encodeURIComponent(p.id)}`;
  });
}
const homeScreenSteps = () => `<div class="hs-steps">
  <svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true">
    <rect x="2" y="2" width="116" height="86" rx="10" fill="#eef3fa" stroke="#c3cddb"/>
    <rect x="14" y="16" width="26" height="26" rx="6" fill="#2f6db5"/><text x="27" y="34" font-size="13" text-anchor="middle" fill="#fff">MC</text>
    <rect x="44" y="12" width="66" height="40" rx="6" fill="#fff" stroke="#c3cddb"/>
    <rect x="50" y="20" width="12" height="12" rx="3" fill="#8e44ad"/><text x="66" y="30" font-size="8" fill="#1f2a44">My Notebook</text>
    <path d="M27 48 q0 18 18 22" stroke="#8e44ad" stroke-width="2" fill="none" stroke-dasharray="3 3"/>
    <rect x="46" y="62" width="20" height="20" rx="5" fill="#8e44ad"/><text x="56" y="76" font-size="11" text-anchor="middle" fill="#fff">\u{1F4D3}</text>
  </svg>
  <ol><li>Install Math Coach first (Grown-ups → Install).</li>
    <li>Press and hold the Math Coach icon.</li>
    <li>Drag "My Notebook" onto your home screen.</li></ol></div>`;
const howToNotes = () => `<details class="howto card"><summary>\u{1F4A1} How to take great notes</summary>
    <p><b>Before:</b> write the date and topic, and copy the learning goal.</p>
    <p><b>During:</b> short phrases, not sentences. Copy every example. Draw diagrams. Put a ? next to anything confusing.</p>
    <p><b>After (5 min, same day):</b> add questions and key words in the cue column, write a 2-3 sentence summary, then quiz yourself by covering your notes.</p>
    <p><b>Test yourself:</b> cover your notes and say or write the answer before you look. That beats rereading.</p>
    <p><b>Review:</b> each cue line and vocabulary word becomes a card. A few minutes a day, spread over days, works better than one long session.</p>
    <p><b>Colours:</b> pick 3 and stick to them: one for key words, one for examples, one for questions.</p>
    <p><b>Photos:</b> a photo of the board helps only if you write what it shows, in your own words.</p>
    <p class="muted">Grown-ups can see how many pages you write, not what you write.</p>
    <p><b>Put My Notebook on your home screen:</b></p>${homeScreenSteps()}</details>`;

async function viewNotebook(parts = []) {
  const b = parts[1];
  if (b === "all") return viewAllPages();
  if (b === "s") return viewFolder(readFolder(parts));
  if (b === "subjects") return viewSubjects();
  setNav("notebook");
  const all = (await pages.all()).sort(newestFirst);
  const subs = mySubjects(all);
  const flagged = all.filter((p) => p.flag);
  const nb = state.notebook, ready = readyCount(cardsFromPages(all), nb.cards || {}, today());
  const fin = finishCandidate(all, today(), nb.finishDismissed);
  setView(`<h1 class="page-title">My Notebook</h1>
    <div class="row wrap nb-top">
      <button class="btn primary big-btn" id="todayclass">✏️ Today's class</button>
      <form class="nb-search" id="nbsearch"><input type="search" name="q" placeholder="\u{1F50E} Search my notes" aria-label="Search my notes"></form>
    </div>
    <div id="tc"></div>
    ${ready ? `<a class="card review-card" href="#/nbreview"><span class="ic">\u{1F501}</span><span><b>Review: ${plural(ready, "card")} ready</b>
      <small>A few minutes of testing yourself from your own notes.</small></span></a>` : ""}
    ${fin ? `<div class="card finish-card"><p><b>Finish this page (5 min):</b> add 3 questions and a 2-sentence summary.</p>
      <p class="muted small">${esc(fin.title || pageTopic(fin) || "Today's page")}</p>
      <div class="row wrap"><a class="btn primary" href="#/note/${encodeURIComponent(fin.id)}">Open the page</a><button class="btn ghost" data-notnow>Not now</button></div></div>` : ""}
    ${flagged.length ? `<details class="card flag-card"><summary>❓ To ask my teacher (${flagged.length})</summary>${noteGrid(flagged)}</details>` : ""}
    <div class="shelf-grid">${shelves(all, subs).map((s) => `<a class="shelf" href="${folderHash(s.name)}" style="--c:${esc(s.color)}">
      <span class="ic">${s.emoji}</span><b>${esc(s.name)}</b><small>${s.count ? `${plural(s.count, "page")} · ${plural(s.topics, "topic")}` : "Empty"}</small></a>`).join("")}</div>
    <div class="row wrap"><a class="btn ghost" href="#/notebook/all">\u{1F5C2}️ All pages</a><a class="btn ghost" href="#/notebook/subjects">✏️ My subjects</a></div>
    ${howToNotes()}`, "My Notebook");
  document.getElementById("nbsearch").onsubmit = (e) => {
    e.preventDefault();
    location.hash = `#/find?q=${encodeURIComponent(e.target.q.value.trim())}`;
  };
  document.getElementById("todayclass").onclick = () => todaysClass(all, subs);
  main.querySelector("[data-notnow]")?.addEventListener("click", () => {
    state.notebook = { ...state.notebook, finishDismissed: today() };
    save();
    viewNotebook(["notebook"]);
  });
}

// "Today's class": pick a subject (most recent first) and a topic, and a dated Cornell page opens.
function todaysClass(all, subs) {
  const host = document.getElementById("tc");
  if (host.innerHTML) { host.innerHTML = ""; return; }
  const last = (n) => all.find((p) => same(p.subject || "Other", n))?.updated || 0;
  const order = [...subs].sort((a, b) => last(b.name) - last(a.name));
  let subject = order[0].name;
  host.innerHTML = `<div class="card tc-card">
    <div class="eyebrow">Which class?</div>
    <div class="chips">${order.map((s) => `<button class="chip" data-s="${esc(s.name)}">${s.emoji} ${esc(s.name)}</button>`).join("")}</div>
    <label class="eyebrow" for="tctopic">Topic</label>
    <input id="tctopic" class="note-topic" list="tc-topics" placeholder="e.g. Verbs, Cells, Chapter 3"><datalist id="tc-topics"></datalist>
    <div class="row wrap" id="tcbtns"></div></div>`;
  const pick = (n) => {
    subject = n;
    host.querySelectorAll("[data-s]").forEach((b) => b.classList.toggle("on", b.dataset.s === n));
    host.querySelector("#tc-topics").innerHTML = topicSuggestions(all, n).map((t) => `<option value="${esc(t)}">`).join("");
    // Language subjects get a vocabulary page first.
    host.querySelector("#tcbtns").innerHTML = isLanguage(n)
      ? `<button class="btn primary" data-go="vocab">\u{1F5E3}️ Start vocabulary page</button><button class="btn ghost" data-go="cornell">Start Cornell page</button>`
      : `<button class="btn primary" data-go="cornell">Start page →</button>`;
  };
  pick(subject);
  host.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => pick(b.dataset.s));
  host.querySelector("#tcbtns").onclick = async (e) => {
    const go = e.target.closest("[data-go]");
    if (!go) return;
    const topic = host.querySelector("#tctopic").value.trim().replace(/\s+/g, " ");
    const p = newPage({ type: go.dataset.go, subject, topic, title: `${topic || subject} · ${today()}` });
    await pages.put(p);
    location.hash = `#/note/${encodeURIComponent(p.id)}`;
  };
  host.querySelector("#tctopic").focus();
}

async function viewFolder({ subject, topic }) {
  setNav("notebook");
  const all = (await pages.all()).sort(newestFirst);
  const s = mySubjects(all).find((x) => same(x.name, subject)) || { name: subject, emoji: "\u{1F4C1}", color: "#6b7280" };
  const head = `<a class="back" href="${topic === null ? "#/notebook" : folderHash(s.name)}">← ${topic === null ? "Notebook" : esc(s.name)}</a>
    <h1 class="page-title shelf-title" style="--c:${esc(s.color)}">${s.emoji} ${esc(s.name)}${topic !== null ? ` · ${esc(topic || "No topic")}` : ""}</h1>`;
  if (topic === null) {
    const folders = topicsOf(all, s.name);
    setView(`${head}${newButtons()}
      <div class="note-grid">${folders.length ? folders.map((f) => `<a class="note-card folder" href="${folderHash(s.name, f.topic)}">
        <span class="ic">\u{1F4C2}</span><b>${esc(f.topic || "No topic")}</b><small>${plural(f.count, "page")}</small></a>`).join("")
        : `<div class="card soon">No pages in ${esc(s.name)} yet. Start one above, or tap Today's class on the Notebook page.</div>`}</div>`, `${s.name} - My Notebook`);
    bindNewButtons({ subject: s.name });
  } else {
    const list = all.filter((p) => inTopic(p, s.name, topic));
    setView(`${head}${newButtons()}${noteGrid(list)}`, `${topic || s.name} - My Notebook`);
    bindNewButtons({ subject: s.name, topic });
  }
}

async function viewAllPages(filter = "All") {
  setNav(NB ? "all" : "notebook");
  const all = (await pages.all()).sort(newestFirst);
  const subs = mySubjects(all);
  const shown = filter === "All" ? all : all.filter((p) => same(p.subject || "Other", filter));
  setView(`<a class="back" href="#/notebook">← Notebook</a><h1 class="page-title">All pages</h1>${newButtons()}
    <div class="chips">${["All", ...subs.map((s) => s.name)].map((n) => `<button class="chip ${n === filter ? "on" : ""}" data-f="${esc(n)}">${esc(n)}</button>`).join("")}</div>
    ${noteGrid(shown, `No pages yet. Tap a "New" button to start a page. Unit notes you take in lessons show up here too.`)}`, "All pages - My Notebook");
  bindNewButtons(filter === "All" ? {} : { subject: filter });
  main.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => viewAllPages(b.dataset.f));
}

// Her subjects: rename, colour, cover emoji, add, remove (only when empty).
async function viewSubjects(msg = "") {
  setNav("notebook");
  const all = await pages.all();
  const subs = mySubjects(all);
  setView(`<a class="back" href="#/notebook">← Notebook</a><h1 class="page-title">My subjects</h1>
    <p class="muted">Rename a subject, pick its colour and cover, or add a new one.</p>
    ${msg ? `<div class="card warn-card">${esc(msg)}</div>` : ""}
    <div class="subj-list">${subs.map((s, i) => `<div class="card subj-row" data-i="${i}" style="--c:${esc(s.color)}">
      <select class="subj-emoji" aria-label="Cover">${EMOJIS.map((e) => `<option ${e === s.emoji ? "selected" : ""}>${e}</option>`).join("")}</select>
      <input class="subj-name" value="${esc(s.name)}" maxlength="24" aria-label="Subject name">
      <div class="swatches">${SUBJECT_COLORS.map((c) => `<button class="sw-pick ${c === s.color ? "on" : ""}" data-c="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join("")}</div>
      <button class="btn ghost small danger" data-rm="${i}">Remove</button></div>`).join("")}</div>
    <div class="row wrap"><input id="newsubj" class="note-topic" maxlength="24" placeholder="New subject (e.g. Music)"><button class="btn ghost" id="addsubj">➕ Add</button></div>
    <div class="row"><button class="btn primary" id="savesubj">Save</button></div>`, "My subjects - My Notebook");
  const rows = () => [...main.querySelectorAll(".subj-row")].map((r, i) => ({
    old: subs[i].name, name: r.querySelector(".subj-name").value, emoji: r.querySelector(".subj-emoji").value,
    color: r.querySelector(".sw-pick.on")?.dataset.c || subs[i].color,
  }));
  main.querySelectorAll(".sw-pick").forEach((b) => b.onclick = () => {
    const row = b.closest(".subj-row");
    row.querySelectorAll(".sw-pick").forEach((x) => x.classList.toggle("on", x === b));
    row.style.setProperty("--c", b.dataset.c);
  });
  const store = (list) => { state.notebook = { ...(state.notebook || {}), subjects: list }; save(); };
  main.querySelectorAll("[data-rm]").forEach((b) => b.onclick = () => {
    const s = subs[+b.dataset.rm];
    if (!canRemoveSubject(s.name, all)) return viewSubjects(`${s.name} still has pages. Move its pages to another subject first.`);
    if (subs.length <= 1) return viewSubjects("Keep at least one subject.");
    store(subs.filter((x) => x !== s));
    viewSubjects();
  });
  document.getElementById("addsubj").onclick = () => {
    const r = cleanSubjectName(document.getElementById("newsubj").value, subs);
    if (!r.ok) return viewSubjects(r.msg);
    store([...subs, { name: r.name, color: SUBJECT_COLORS[subs.length % SUBJECT_COLORS.length], emoji: "\u{1F4C1}" }]);
    viewSubjects();
  };
  document.getElementById("savesubj").onclick = async () => {
    const list = rows();
    for (let i = 0; i < list.length; i++) {
      const r = cleanSubjectName(list[i].name, list.filter((_, j) => j !== i));
      if (!r.ok) return viewSubjects(r.msg);
      list[i].name = r.name;
    }
    for (const s of list) {
      if (s.name === s.old) continue;
      for (const p of all.filter((p) => same(p.subject || "Other", s.old))) await pages.put({ ...p, subject: s.name, updated: Date.now() });
    }
    store(list.map(({ name, color, emoji }) => ({ name, color, emoji })));
    location.hash = "#/notebook";
  };
}

// Notebook Review: today's cards from her cue lines and vocabulary rows (spaced, mixed across subjects, at most 15).
async function viewNbReview() {
  setNav("nbreview");
  const all = await pages.all(), today_ = today();
  const cards = cardsFromPages(all);
  state.notebook = { ...state.notebook, cards: pruneCards(state.notebook.cards, cards) };
  save();
  const list = todaysCards(cards, state.notebook.cards, today_);
  const back = NB ? "" : `<a class="back" href="#/notebook">← Notebook</a>`;
  if (!list.length) {
    setView(`${back}<h1 class="page-title">\u{1F501} Review</h1>
      <div class="card soon"><p>Nothing to review right now. Cards from today's notes are ready tomorrow.</p>
      <p class="small">Each line in a cue column and each word on a vocabulary page becomes a card.</p></div>`, "Review - My Notebook");
    return;
  }
  setView(`${back}<h1 class="page-title">\u{1F501} Review</h1><div id="rv"></div>`, "Review - My Notebook");
  current = runReview(document.getElementById("rv"), {
    cards: list, pages: all, subjects: mySubjects(all),
    onRate: (c, r) => {
      state.notebook = { ...state.notebook, cards: { ...state.notebook.cards, [c.id]: rate(state.notebook.cards[c.id], r, today_) } };
      save();
    },
    onDone: (results) => {
      document.getElementById("rv").innerHTML = `<div class="card rv-done center-text"><div class="big">\u{1F33F}</div>
        <p class="rv-sum">${esc(summaryText(results, state.notebook.cards, today_))}</p>
        <a class="btn primary" href="#/notebook">Back to my notebook</a></div>`;
    },
  });
}

// Search across her pages (typed text only: handwriting can't be searched without OCR, which we don't do).
async function viewFind() {
  setNav("find");
  const all = await pages.all();
  const subs = mySubjects(all);
  setView(`${NB ? "" : `<a class="back" href="#/notebook">← Notebook</a>`}<h1 class="page-title">\u{1F50E} Search my notes</h1>
    <input type="search" id="findq" class="note-topic" placeholder="Search titles, topics, cue words, summaries, typed notes, captions" aria-label="Search my notes" value="${esc(hashQuery.get("q") || "")}">
    <p class="muted small">Handwriting isn't searchable, only typed text, titles, topics and photo captions.</p>
    <div id="findres"></div>`, "Search - My Notebook");
  const input = document.getElementById("findq"), res = document.getElementById("findres");
  const marked = (text, q) => highlight(text, q).map((x) => (x.hit ? `<mark>${esc(x.t)}</mark>` : esc(x.t))).join("");
  const show = () => {
    const q = input.value.trim(), groups = searchPages(all, q);
    res.innerHTML = !q ? "" : !groups.length ? `<div class="card soon">No pages match that yet.</div>` : groups.map((g) => {
      const s = subs.find((x) => same(x.name, g.subject)) || { emoji: "\u{1F4C1}", color: "#6b7280" };
      return `<h2 class="find-subj" style="--c:${esc(s.color)}">${s.emoji} ${esc(g.subject)}</h2>
        <div class="find-hits">${g.hits.map((h) => `<a class="find-hit" href="#/note/${encodeURIComponent(h.page.id)}">
          <b>${marked(h.page.title || pageTopic(h.page) || "Untitled page", q)}</b>${h.field === "title" ? "" : `<span>${marked(h.snippet, q)}</span>`}<small>${esc(h.page.date)}</small></a>`).join("")}</div>`;
    }).join("");
    history.replaceState(null, "", `#/find${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  };
  let t;
  input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(show, 200); });
  show();
  if (!input.value) input.focus();
}

function viewNote(id) {
  setNav("notebook");
  setView(`<a class="back" href="#/notebook">← Notebook</a><div id="ed"></div>`, "Notes - My Notebook");
  openEditor(document.getElementById("ed"), id, {}, { onDelete: () => (location.hash = "#/notebook"), extras: photoExtras }).then((h) => { current = h; });
}

function viewTools() {
  setNav("tools");
  const tt = `<table class="times"><tr><th>×</th>${[...Array(12)].map((_, i) => `<th>${i + 1}</th>`).join("")}</tr>
    ${[...Array(12)].map((_, r) => `<tr><th>${r + 1}</th>${[...Array(12)].map((_, c) => `<td>${(r + 1) * (c + 1)}</td>`).join("")}</tr>`).join("")}</table>`;
  const sq = [...Array(20)].map((_, i) => `<span>${i + 1}<sup>2</sup> = ${(i + 1) ** 2}</span>`).join("");
  const f = [
    ["Perimeter of a rectangle", "P = 2(l + w)"], ["Area of a rectangle", "A = l × w"], ["Area of a triangle", "A = b × h ÷ 2"],
    ["Circumference", "C = πd = 2πr"], ["Area of a circle", "A = πr^2"], ["Pythagorean theorem", "a^2 + b^2 = c^2"],
    ["Volume of a prism", "V = area of base × height"], ["Volume of a cylinder", "V = πr^2h"],
    ["Surface area of a cylinder", "SA = 2πr^2 + 2πrh"], ["Simple interest", "I = P × r × t"],
    ["Compound interest", "A = P(1 + r)^t"], ["Percent change", "(change ÷ original) × 100"],
    ["Mean", "sum ÷ number of values"], ["Probability", "favourable ÷ total outcomes"],
    ["Ontario sales tax", "total = price × 1.13 (13% HST)"], ["Order of operations", "BEDMAS"],
  ];
  setView(`<h1 class="page-title">Tools</h1>
    <details class="card" open><summary><b>\u{1F4CB} Formula sheet</b></summary>
      <div class="formulas">${f.map(([n, x]) => `<div><small>${n}</small><b>${fmt(x)}</b></div>`).join("")}</div></details>
    <details class="card"><summary><b>✖️ Multiplication table</b></summary>${tt}</details>
    <details class="card"><summary><b>\u{1F532} Perfect squares</b></summary><div class="squares">${sq}</div></details>
    <details class="card"><summary><b>\u{1F4CF} Metric conversions</b></summary>
      <p>10 mm = 1 cm · 100 cm = 1 m · 1 000 m = 1 km</p><p>1 000 g = 1 kg · 1 000 mL = 1 L · 1 cm<sup>3</sup> = 1 mL</p></details>
    <details class="card"><summary><b>✍️ Note-taking shortcuts</b></summary>
      <div class="squares">${[["w/", "with"], ["w/o", "without"], ["b/c", "because"], ["→", "leads to"], ["=", "means"], ["≠", "not the same"], ["↑", "increase"], ["↓", "decrease"], ["ex", "example"], ["def", "definition"], ["!!", "important"], ["?", "I don't get this"]].map(([a, b]) => `<span><b>${a}</b> ${b}</span>`).join("")}</div></details>`,
    "Tools - Math Coach");
}

// ------------------------------------------------------------------ PINs: parent setup, child lock
let childUnlocked = false;
let parentUnlocked = false;
let hiddenAt = 0;
const CHILD_RELOCK_MS = 10 * 60 * 1000;

function viewParentSetup() {
  setNav("");
  document.body.classList.add("locked");
  setView(`<div id="pinhost"></div>`, "Parent PIN - Math Coach");
  createPinFlow(document.getElementById("pinhost"), {
    kind: "parent", icon: "\u{1F510}",
    title: "Grown-up: create a parent PIN",
    sub: `Please hand the tablet to a parent. This 4-6 digit PIN protects the Grown-ups area (progress, backup, reset and settings).
      <b>Write it down somewhere safe.</b> It can't be recovered.`,
    extraHtml: `<button class="btn ghost small" data-skip>Skip for now</button>`,
    onSaved: () => { parentUnlocked = false; location.hash = "#/"; },
  });
  main.querySelector("[data-skip]")?.addEventListener("click", () => { location.hash = "#/"; });
}

function viewChildLock() {
  setNav("");
  document.body.classList.add("locked");
  setView(`<div id="pinhost"></div>`, "Locked - Math Coach");
  pinPad(document.getElementById("pinhost"), {
    icon: "\u{1F44B}", title: NB ? `Hi ${state.name}! Enter your PIN to open your notebook` : `Hi ${state.name}! Enter your PIN`, limitTries: true,
    sub: "A grown-up's parent PIN works too.",
    onSubmit: async (p) => {
      if ((await verifyPin("child", p)) || (await verifyPin("parent", p))) {
        childUnlocked = true;
        setTimeout(route);
        return true;
      }
      return "That PIN isn't right. Try again.";
    },
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) { hiddenAt = Date.now(); parentUnlocked = false; return; }
  if (hiddenAt && Date.now() - hiddenAt > CHILD_RELOCK_MS) {
    if (kids().length > 1) setPicked(false);
    if (hasPin("child")) childUnlocked = false;
    route();
  }
});

function viewMe() {
  setNav("me");
  checkBadges();
  const totalQ = Object.values(state.units).reduce((a, u) => a + u.sessions.reduce((b, s) => b + s.t, 0), 0);
  const counts = [4, 3, 2, 1].map((lv) => [lv, openAll().filter((u) => unitLevel(u.id) === lv).length]);
  setView(`<h1 class="page-title">${esc(state.name)}'s progress</h1>${switchLink()}
    <div class="stats">
      <div><b>${streak()}</b><small>day streak</small></div>
      <div><b>${state.days.length}</b><small>days practised</small></div>
      <div><b>${totalQ}</b><small>questions answered</small></div>
      <div><b>${openMistakes().length}</b><small>mistakes to fix</small></div>
    </div>
    <div class="card"><div class="eyebrow">${OWL} Today's goal</div>
      <div class="goal-row">${goalRing(64)}<div>${todayCount() >= DAILY_GOAL ? "<b>Goal reached today!</b> Every extra question is bonus brain power." : `<b>${todayCount()} of ${DAILY_GOAL}</b> questions today. ${DAILY_GOAL - todayCount()} to go!`}</div></div></div>
    <div class="card"><div class="eyebrow">My badges · ${Object.keys(state.coach.badges).length} of ${BADGES.length}</div>${badgeShelf()}</div>
    <div class="card"><div class="eyebrow">My units</div>
      <div class="row wrap">${counts.map(([lv, n]) => `<span class="lv l${lv}">L${lv}</span> ${n} · ${LEVEL_TEXT[lv]}`).join(" &nbsp; ")}</div>
      <div class="tiles">${openAll().filter((u) => state.units[u.id]).map((u) => tile(u)).join("") || `<p class="muted">Finish a practice session to see your units here.</p>`}</div>
    </div>
    <a class="qcard-link" href="#/parent"><span class="ic">\u{1F510}</span><b>Grown-ups area</b>
      <small>${hasPin("parent") ? "Needs the parent PIN" : "Set up a parent PIN"}: progress details, teaching tips, backup and settings</small>
      ${backupDue() ? `<small class="backup-due">\u{1F514} Time to save a backup of your progress. Ask a grown-up!</small>` : ""}</a>`,
    "Progress - Math Coach");
}

function viewParent() {
  setNav("me");
  if (!hasPin("parent")) {
    setView(`<div id="pinhost"></div>`, "Parent PIN - Math Coach");
    createPinFlow(document.getElementById("pinhost"), {
      kind: "parent", icon: "\u{1F510}", title: "Create a parent PIN",
      sub: "4-6 digits. It protects this area. <b>Write it down somewhere safe.</b> It can't be recovered.",
      onSaved: () => { parentUnlocked = true; viewParent(); },
    });
    return;
  }
  if (!parentUnlocked) {
    setView(`<div id="pinhost"></div>`, "Grown-ups - Math Coach");
    pinPad(document.getElementById("pinhost"), {
      icon: "\u{1F512}", title: "Grown-ups area", sub: "Enter the parent PIN.", limitTries: true,
      extraHtml: `<a class="btn ghost small" href="#/me">Back</a>`,
      onSubmit: async (p) => {
        if (await verifyPin("parent", p)) { parentUnlocked = true; setTimeout(viewParent); return true; }
        return "That's not the parent PIN.";
      },
    });
    return;
  }
  viewParentArea();
}

// ------------------------------------------------------------------ Grown-ups: search progress
// Pick a child (or all), a date or date range, and optionally a topic: every session, question and answer.
// Detailed answers exist from home.logSince; before that only each unit session's date and score were saved.
const niceDay = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const clock = (t) => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const qText = (q) => (typeof q === "string" ? plain(q) : q?.code ? "(code question)" : plain(JSON.stringify(q)));
const sessionName = (s) => {
  const topics = [...new Set(s.items.map((e) => e.unitId).filter(Boolean))].map((id) => lookup(id)).filter(Boolean);
  if (s.kind === "unit" || s.kind === "workbook") return s.title || KIND_LABEL[s.kind];
  if (s.kind === "topics") return `${KIND_LABEL.topics} (${MODE_LABEL[s.mode]}): ${topics.map((u) => `${unitLabel(u)} ${u.title}`).join(", ")}`;
  return KIND_LABEL[s.kind] || s.title || "Practice";
};
function searchCard() {
  const [f, t] = quickRange("week", today());
  return `<div class="card grown" id="search">
    <h3>\u{1F50D} Search progress</h3>
    <p class="muted small">See exactly what was practised on a day or between two dates: every session, question and answer.
      Answers are kept from <b>${esc(niceDay(home.logSince))}</b>; for earlier days only each unit's score was saved.</p>
    <div class="search-grid">
      <label class="field">Child <select id="s-kid">${kids().length > 1 ? `<option value="*">All children</option>` : ""}
        ${kids().map((k) => `<option value="${esc(k.id)}" ${k.id === home.active ? "selected" : ""}>${esc(k.name || "New child")}</option>`).join("")}</select></label>
      <label class="field">From <input type="date" id="s-from" value="${f}" max="${today()}"></label>
      <label class="field">To <input type="date" id="s-to" value="${t}" max="${today()}"></label>
      <label class="field">Topic <select id="s-topic"><option value="">Any topic</option>
        ${openAll().map((u) => `<option value="${u.id}">${esc(unitLabel(u))}. ${esc(u.title)}</option>`).join("")}</select></label>
      <label class="field">Show <select id="s-show"><option value="">Everything</option><option value="miss">Only mistakes</option></select></label>
    </div>
    <div class="row wrap">
      <button class="btn ghost small" data-q="today">Today</button><button class="btn ghost small" data-q="week">This week</button>
      <button class="btn ghost small" data-q="month">This month</button><button class="btn ghost small" data-q="30">Last 30 days</button>
      <button class="btn primary" id="s-go">\u{1F50D} Search</button>
    </div>
    <div id="s-out" aria-live="polite"></div>
  </div>`;
}

async function runSearch() {
  const out = document.getElementById("s-out");
  const kidSel = document.getElementById("s-kid").value, unitId = document.getElementById("s-topic").value;
  const mistakesOnly = document.getElementById("s-show").value === "miss";
  let from = document.getElementById("s-from").value || today(), to = document.getElementById("s-to").value || today();
  if (from > to) [from, to] = [to, from];
  const who = kidSel === "*" ? kids() : kids().filter((k) => k.id === kidSel);
  const name = Object.fromEntries(kids().map((k) => [k.id, k.name || "New child"]));
  out.innerHTML = `<p class="muted">Searching…</p>`;
  let entries = [];
  for (const k of who) entries = entries.concat(await log.range(k.id, from, to).catch(() => []));
  const days = groupLog(entries, { unitId, mistakesOnly });
  const byDay = Object.fromEntries(days.map((x) => [x.d, x.sessions]));
  // Before the log started: unit scores only.
  const old = {};
  if (from < home.logSince) {
    for (const k of who) {
      for (const [id, rec] of Object.entries(kidState(k.id).units || {})) {
        if (unitId && id !== unitId) continue;
        for (const s of rec.sessions || []) if (s.d >= from && s.d <= to && s.d < home.logSince) (old[s.d] ||= []).push({ kid: k.id, id, ...s });
      }
    }
  }
  const list = dayList(from, to), showEmpty = list.length <= 31;
  const share = [];
  let html = "", found = 0;
  for (const d of list) {
    const ss = byDay[d] || [], ol = old[d] || [];
    if (!ss.length && !ol.length) {
      if (showEmpty) html += `<div class="s-day empty"><h4>${esc(niceDay(d))}</h4><p class="muted small">No practice${who.length > 1 ? " by anyone" : ""}${unitId || mistakesOnly ? " matching this search" : ""}.</p></div>`;
      continue;
    }
    found++;
    const qs = ss.flatMap((s) => s.items), right = qs.filter((e) => e.correct).length;
    share.push(`${niceDay(d)}`);
    html += `<div class="s-day"><h4>${esc(niceDay(d))}${qs.length ? ` · ${ss.length} session${ss.length === 1 ? "" : "s"} · ${qs.length} question${qs.length === 1 ? "" : "s"}, ${right} right` : ""}</h4>`;
    for (const s of ss) {
      const r = s.items.filter((e) => e.correct).length, mins = Math.max(1, Math.round((s.end - s.t0) / 60000));
      share.push(`  ${name[s.kid]}: ${sessionName(s)} · ${r}/${s.items.length} right · ${mins} min`);
      for (const e of s.items) if (!e.correct) share.push(`    ✗ ${qText(e.q)} → ${e.given ? plain(e.given) : "skipped"} (answer ${plain(String(e.a))})`);
      html += `<details class="s-sess"><summary><b>${esc(name[s.kid])}</b> · ${esc(sessionName(s))} · <b>${r}/${s.items.length}</b> right · ${mins} min · ${esc(clock(s.t0))}</summary>
        <ol class="s-qs">${s.items.map((e) => `<li class="${e.correct ? "ok" : "no"}">
          ${e.head ? `<div class="muted small">${fmt(e.head)}</div>` : ""}<div>${fmt(e.q)}</div>
          <div>${e.correct ? "✅" : "❌"} Answer given: <b>${e.given ? esc(e.given) : e.why === "Skipped" ? "(skipped)" : "(blank)"}</b>
            ${e.tries?.length > 1 ? `<span class="muted"> (first try: ${esc(e.tries[0] || "blank")})</span>` : ""}
            ${e.correct ? "" : ` · Correct answer: <b>${fmt(minus(e.a))}</b>`}
            ${e.tier ? ` <span class="tier t${e.tier}">${TIER_LABEL[e.tier]}</span>` : ""}${e.override ? ` <span class="muted small">(marked right by ${esc(name[s.kid])}: typed differently)</span>` : ""}</div>
          ${!e.correct && e.why && e.why !== "Skipped" ? `<div class="muted small">\u{1F50E} ${e.why}</div>` : ""}
          ${s.kind !== "unit" && s.kind !== "workbook" && e.unitId && lookup(e.unitId) ? `<div class="muted small">${esc(unitPath(lookup(e.unitId)))}: ${esc(lookup(e.unitId).title)}</div>` : ""}
        </li>`).join("")}</ol></details>`;
    }
    for (const o of ol) {
      const u = lookup(o.id);
      const label = u ? `${unitPath(u)}: ${u.title}` : o.id === "final" ? KIND_LABEL.final : o.id;
      share.push(`  ${name[o.kid]}: ${label} · ${o.s}/${o.t} right`);
      html += `<div class="s-old"><b>${esc(name[o.kid])}</b> · ${esc(label)} · <b>${o.s}/${o.t}</b> right <span class="muted small">(score only: from before answers were kept)</span></div>`;
    }
    html += `</div>`;
  }
  out.innerHTML = found
    ? `<div class="row wrap between"><p><b>${found} day${found === 1 ? "" : "s"} with practice</b> from ${esc(niceDay(from))} to ${esc(niceDay(to))}. Tap a session to see every question.</p>
        <button class="btn ghost small" id="s-share">\u{1F4E4} Share this summary</button></div>${html}`
    : `<p class="muted">Nothing found from ${esc(niceDay(from))} to ${esc(niceDay(to))}${unitId || mistakesOnly ? " for this search" : ""}.</p>${showEmpty ? "" : ""}`;
  document.getElementById("s-share")?.addEventListener("click", async () => {
    const text = `Math Coach practice, ${niceDay(from)} to ${niceDay(to)}\n${share.join("\n")}`;
    try {
      if (navigator.share) await navigator.share({ title: "Math Coach practice", text });
      else { await navigator.clipboard.writeText(text); alert("Copied. Paste it into a message or email."); }
    } catch { /* closed the share box */ }
  });
}
function wireSearch() {
  const card = document.getElementById("search");
  card.addEventListener("click", (e) => {
    const q = e.target.closest("[data-q]");
    if (q) { const [f, t] = quickRange(q.dataset.q, today()); card.querySelector("#s-from").value = f; card.querySelector("#s-to").value = t; runSearch(); }
    if (e.target.closest("#s-go")) runSearch();
  });
  runSearch();
}

// ------------------------------------------------------------------ Grown-ups: conference report
// Built on the tablet from the activity log by fixed rules (js/report.js). Only reachable inside the Grown-ups area.
const unitInfo = (id) => {
  const u = lookup(id);
  if (!u) return null;
  const p = u.grade >= 9 ? pathById(pathOf(id)) : null;
  const course = u.grade === "F" ? "Foundations" : p ? `${p.title} (${p.code})` : `Grade ${u.grade} Mathematics`;
  return { label: unitLabel(u), title: u.title, course, explain: u.explain, key: u.key, tips: u.tips };
};
function reportCard() {
  const to = today(), from = addDays(to, -27);
  return `<div class="card grown" id="report">
    <h3>\u{1F5D2}\u{FE0F} Parent-teacher conference report</h3>
    <p class="muted small">A written review of one child's recorded work, built on this tablet from the saved answers: what they can do alone, where they need support, and what to work on next. Nothing leaves the tablet. It covers the dates you choose (the last four weeks to start with) and compares them with the same length of time just before.</p>
    <div class="search-grid">
      <label class="field">Child <select id="r-kid">${kids().map((k) => `<option value="${esc(k.id)}" ${k.id === home.active ? "selected" : ""}>${esc(k.name || "New child")}</option>`).join("")}</select></label>
      <label class="field">From <input type="date" id="r-from" value="${from}" max="${to}"></label>
      <label class="field">To <input type="date" id="r-to" value="${to}" max="${to}"></label>
    </div>
    <div class="row wrap"><button class="btn primary" id="r-go">\u{1F5D2}\u{FE0F} Build the report</button></div>
    <div id="r-out" aria-live="polite"></div>
  </div>`;
}
async function buildReport() {
  const card = document.getElementById("report"), out = card.querySelector("#r-out");
  const kid = card.querySelector("#r-kid").value;
  let from = card.querySelector("#r-from").value, to = card.querySelector("#r-to").value;
  if (!from || !to) { out.innerHTML = `<p class="muted">Pick both dates.</p>`; return; }
  if (from > to) [from, to] = [to, from];
  const len = Math.round((new Date(`${to}T12:00:00`) - new Date(`${from}T12:00:00`)) / 864e5) + 1;
  const [entries, earlier] = await Promise.all([log.range(kid, from, to).catch(() => []), log.range(kid, addDays(from, -len), addDays(from, -1)).catch(() => [])]);
  const k = kids().find((x) => x.id === kid), ks = kidState(kid);
  const r = conferenceReport({ name: k?.name || ks?.name || "", from, to, entries, earlier, info: unitInfo, units: ks?.units || {}, logSince: home.logSince, helpSince: home.helpSince });
  out.innerHTML = `<div class="report">
    <div class="row wrap no-print"><button class="btn ghost small" id="r-print">\u{1F5A8}\u{FE0F} Print</button><button class="btn ghost small" id="r-copy">\u{1F4CB} Copy as text</button><span class="muted small" id="r-msg" role="status"></span></div>
    <h2>${esc(r.title)}</h2><p class="muted">${esc(r.header)}</p>
    ${r.sections.map((s) => `<section><h3>${s.h}</h3>${s.html}</section>`).join("")}
    <p class="muted small">Built by Math Coach on ${esc(niceDay(today()))} from the answers saved on this tablet. It describes what was recorded; anything marked as a hypothesis still needs checking with ${esc(k?.name || "your child")}.</p></div>`;
  out.querySelector("#r-print").onclick = () => {
    document.body.classList.add("print-report");
    window.addEventListener("afterprint", () => document.body.classList.remove("print-report"), { once: true });
    window.print();
  };
  out.querySelector("#r-copy").onclick = async () => {
    const msg = out.querySelector("#r-msg");
    try { await navigator.clipboard.writeText(reportText(r)); msg.textContent = "Copied."; } catch { msg.textContent = "Couldn't copy here. Use Print instead."; }
  };
}

function viewParentArea() {
  const rows = openAll().map((u) => {
    const r = state.units[u.id];
    const lv = unitLevel(u.id);
    return `<tr><td>${unitLabel(u)}</td><td>${esc(u.title)}</td><td>${r?.best ? `${r.best.s}/${r.best.t}` : "–"}</td>
      <td><span class="lv l${lv}">${lv ? "L" + lv : ""}</span> ${lv ? LEVEL_TEXT[lv] : ""}</td><td>${r?.confidence ? LEVEL_TEXT[r.confidence] : "–"}</td>
      <td>${r?.sessions.length ? TIER_LABEL[startTier(r)] : "–"}</td><td>${r?.review ? esc(r.review.due) : "–"}</td>
      <td>${r?.sessions.length || 0}</td><td>${esc(r?.last || "–")}</td></tr>`;
  }).join("");
  const tips = [...G8, ...openCourses().flatMap((p) => COURSES[p.id].units)].map((u) => `<details><summary>${esc(unitLabel(u))}. ${esc(u.title)}</summary>${u.tips.map((t) => `<p>${fmt(t)}</p>`).join("")}</details>`).join("");
  const childOn = hasPin("child");
  setView(`<div class="row between"><h1 class="page-title">\u{1F510} Grown-ups area</h1>
      <a class="btn ghost small" href="#/me" id="lockbtn">\u{1F512} Lock &amp; exit</a></div>
    ${searchCard()}
    <div class="card grown">
      <h3>Progress by unit</h3>
      <p class="muted">Levels follow the Ontario 1-4 scale (80%+ = Level 4). "Child said" is ${esc(state.name)}'s own confidence rating.
        "Now at" is the question level practice starts from next time (warm-up, core or challenge): it goes up after 2 right in a row and down after 2 misses.
        Level 4 needs challenge questions right. Finished units come back for review after 1, 3 and 6 weeks, or after 3 days if ${esc(state.name)} felt unsure.
        Mistakes still open: <b>${openMistakes().length}</b>. Days practised: <b>${state.days.length}</b>.</p>
      <div class="table-wrap"><table class="prog"><tr><th>#</th><th>Unit</th><th>Best</th><th>Level</th><th>Child said</th><th>Now at</th><th>Review due</th><th>Sessions</th><th>Last</th></tr>${rows}</table></div>
      ${state.placement ? `<p>Starting-point check (${esc(state.placement.d)}): recommended start <b>${esc(unitPath(lookup(state.placement.start)))}</b>.</p>` : ""}
    </div>
    ${reportCard()}
    <details class="card grown"><summary><b>\u{1F4A1} Teaching tips by Grade 8 unit</b></summary>${tips}</details>
    <div class="card">
      <h3>\u{1F465} Children on this tablet</h3>
      <p class="muted small">Each child has their own progress, badges, mistakes and notebook. The parent PIN covers all of them.
        The progress above is for <b>${esc(state.name)}</b>.</p>
      <div class="kid-list">${kids().map((k, i) => `<div class="kid-row">${avatar(k, i)}<b>${esc(k.name || "New child")}</b>
        ${k.id === home.active ? `<span class="tag">showing</span>`
          : `<button class="btn ghost small" data-view="${esc(k.id)}">See progress</button>`}
        ${kids().length > 1 ? `<button class="btn ghost small danger" data-remove="${esc(k.id)}">Remove</button>` : ""}</div>`).join("")}</div>
      <label class="field">Name of ${esc(state.name)} shown in the app <input id="nm" value="${esc(state.name)}" maxlength="40"></label>
      <div class="row wrap"><input id="newkid" class="grow" maxlength="40" placeholder="Another child's first name" autocomplete="off">
        <button class="btn primary" id="addkid">+ Add child</button></div>
      <p id="kid-msg" class="small" aria-live="polite"></p>
    </div>
    <div class="card">
      <h3>\u{1F510} PINs</h3>
      <div class="row wrap between"><span><b>Parent PIN</b>: on. Protects this area.</span>
        <button class="btn ghost" id="chgParent">Change parent PIN</button></div>
      <div class="row wrap between"><span><b>Child PIN for ${esc(state.name)}</b>: ${childOn ? "on. Asked when the app opens, and after 10 minutes away." : "off. The app opens straight to the lessons."}</span>
        <span class="row wrap">${childOn
          ? `<button class="btn ghost" id="setChild">Change child PIN</button><button class="btn ghost danger" id="offChild">Turn off</button>`
          : `<button class="btn primary" id="setChild">Turn on child PIN</button>`}</span></div>
      <p class="muted small">PINs are stored scrambled (hashed) on this tablet only. If the parent PIN is forgotten, the only way back in is to clear Math Coach's data in Chrome's site settings, which also erases progress. Keep a backup!</p>
    </div>
    ${installCard("Math Coach")}
    <div class="card">
      <h3>\u{1F4D3} ${esc(state.name)}'s notebook</h3>
      <p id="nbcounts" class="muted">Counting pages…</p>
      <p class="muted small">You see counts only. The notes themselves stay private unless ${esc(state.name)} shows you.</p>
      <details><summary><b>Put My Notebook on the home screen</b></summary>${homeScreenSteps()}</details>
    </div>
    <div class="card">
      <h3>Backup</h3>
      <p class="muted">All data lives only on this tablet. Save a backup now and then, especially before clearing browser data. A backup keeps the same PINs.</p>
      ${(() => {
        const d = daysSinceBackup();
        const when = d === null ? "never" : d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`;
        return `<p class="${backupDue() ? "backup-due" : "muted"}"><b>Last backup:</b> ${when}.${backupDue() ? " Please save one now, then copy the file somewhere safe (like Google Drive)." : ""}</p>`;
      })()}
      <p class="muted small"><b>Storage:</b> ${state.settings.persisted
        ? "Chrome keeps Math Coach's data even when the tablet is low on space."
        : "Chrome may clear Math Coach's data if the tablet runs low on space. Installing it to the home screen usually fixes this; backups keep it safe either way."}</p>
      <p class="muted small" id="bsize"><b>Backup size:</b> working it out…</p>
      <div id="bigwarn"></div>
      <div class="row wrap"><button class="btn primary" id="exp">⬇️ Save backup file</button>
        <label class="btn ghost">⬆️ Restore from backup<input type="file" id="imp" accept="application/json" hidden></label>
        <button class="btn danger ghost" id="reset">Reset everything</button></div>
    </div>`, "Grown-ups - Math Coach");
  wireSearch();
  document.getElementById("r-go").onclick = buildReport;
  document.getElementById("lockbtn").onclick = (e) => {
    parentUnlocked = false;
    // Several children: hand the tablet back through "Who's practising?" so nobody lands in the wrong profile.
    if (kids().length > 1) { e.preventDefault(); setPicked(false); location.hash = "#/who"; }
  };
  main.querySelector(".kid-list").addEventListener("click", async (e) => {
    const v = e.target.closest("[data-view]"), r = e.target.closest("[data-remove]");
    if (v) { switchKid(v.dataset.view); childUnlocked = false; setPicked(true); viewParentArea(); }
    if (r) {
      const k = kids().find((x) => x.id === r.dataset.remove);
      if (!confirm(`Remove ${k.name || "this child"} and erase all of their progress and notebook pages?`)) return;
      if (!confirm("Are you sure? Save a backup first if you might want it back.")) return;
      await removeKid(k.id);
      viewParentArea();
    }
  });
  const add = () => {
    const box = document.getElementById("newkid"), name = box.value.trim();
    if (!name) { document.getElementById("kid-msg").innerHTML = `<span class="bad-msg">Type the child's first name first.</span>`; box.focus(); return; }
    if (kids().some((k) => k.name.toLowerCase() === name.toLowerCase())) {
      document.getElementById("kid-msg").innerHTML = `<span class="bad-msg">There's already a child called ${esc(name)}.</span>`; return;
    }
    switchKid(addKid(name)); childUnlocked = false; setPicked(true);
    viewParentArea();
    document.getElementById("kid-msg").innerHTML = `<span class="good-msg">Added ${esc(name)}. Their progress starts fresh; on their first visit they'll be offered "Find my starting point".</span>`;
  };
  document.getElementById("addkid").onclick = add;
  document.getElementById("newkid").addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
  document.getElementById("nm").onchange = (e) => { state.name = e.target.value.trim().slice(0, 40) || state.name; saveNow(); };
  const pinScreen = (kind, title, sub) => {
    setView(`<div id="pinhost"></div>`, "PIN - Math Coach");
    createPinFlow(document.getElementById("pinhost"), {
      kind, icon: kind === "child" ? "\u{1F9D2}" : "\u{1F510}", title, sub,
      extraHtml: `<button class="btn ghost small" data-cancel>Cancel</button>`,
      onSaved: () => { if (kind === "child") childUnlocked = true; viewParentArea(); },
    });
    main.addEventListener("click", (e) => { if (e.target.closest("[data-cancel]")) viewParentArea(); });
  };
  document.getElementById("chgParent").onclick = () =>
    pinScreen("parent", "New parent PIN", "4-6 digits. Write it down somewhere safe.");
  document.getElementById("setChild").onclick = () =>
    pinScreen("child", "Child PIN", `A 4-6 digit PIN ${esc(state.name)} will type to open Math Coach. Choose it together.`);
  document.getElementById("offChild")?.addEventListener("click", () => {
    if (confirm("Turn off the child PIN? The app will open without asking.")) { clearPin("child"); viewParentArea(); }
  });
  const saveBackup = async (notesOnly = false) => {
    const data = await exportAll({ notesOnly }); // every child on this tablet, the PINs, notebook pages (and photos)
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `math-coach-backup-${today()}${notesOnly ? "-notes-only" : ""}.json` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    home.lastBackup = today(); saveNow();
    setTimeout(viewParentArea, 300); // show the new "Last backup: today"
  };
  document.getElementById("exp").onclick = () => saveBackup().catch((err) => alert(err.message));
  pages.all().then((list) => {
    const el = document.getElementById("nbcounts");
    if (!el) return;
    const mc = monthCounts(list, today().slice(0, 7)), photos = list.reduce((n, p) => n + (p.photos || []).length, 0);
    el.innerHTML = `<b>This month:</b> ${mc.length ? mc.map((x) => `${esc(x.subject)} ${x.n}`).join(" · ") : "No pages yet this month."}<br>
      <b>All pages:</b> ${list.length} · <b>Photos:</b> ${photos}<br>
      <b>Review this month:</b> ${plural(reviewsInMonth(state.notebook?.cards, today().slice(0, 7)), "card")}`;
  }).catch(() => {});
  // How big the backup file is (photos make it grow). Over 50 MB, offer a notes-only backup too.
  exportAll().then((data) => {
    const bytes = new Blob([JSON.stringify(data)]).size, el = document.getElementById("bsize");
    if (!el) return;
    el.innerHTML = `<b>Backup size:</b> about ${sizeLabel(bytes)}${data.photos?.length ? ` (${plural(data.photos.length, "photo")})` : ""}.`;
    if (bytes >= BACKUP_WARN) {
      document.getElementById("bigwarn").innerHTML = `<div class="card warn-card"><p>This backup is getting big because of photos.
        A notes-only backup is smaller; restoring it keeps the photos already on the tablet.</p>
        <button class="btn ghost" id="expnotes">⬇️ Back up notes only (no photos)</button></div>`;
      document.getElementById("expnotes").onclick = () => saveBackup(true).catch((err) => alert(err.message));
    }
  }).catch(() => {});
  document.getElementById("imp").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (data.app !== "math-coach" || !(data.state || data.kids)) throw new Error("not a Math Coach backup");
      const ask = data.kids
        ? `Replace ALL children on this tablet with this backup (${Object.keys(data.kids).length} child${Object.keys(data.kids).length === 1 ? "" : "ren"})?`
        : `This backup is from before profiles and holds one child. Replace ${state.name}'s progress and notebook with it?`;
      const keepPhotos = data.kids && restorePlan(data).photos === "keep" ? "\n\nThis is a notes-only backup: photos already on this tablet are kept." : "";
      if (!confirm(ask + keepPhotos)) return;
      await importAll(data);
      location.hash = "#/";
      location.reload();
    } catch (err) { alert("That file couldn't be restored: " + err.message); }
  };
  document.getElementById("reset").onclick = async () => {
    if (!confirm("Erase EVERY child's progress, the notebook pages and the PINs on this tablet?")) return;
    if (!confirm("Are you sure? Save a backup first if you might want it back.")) return;
    await resetAll();
    parentUnlocked = false; childUnlocked = false;
    location.hash = "#/welcome";
  };
}

// ------------------------------------------------------------------ router
let hashQuery = new URLSearchParams(); // the part after "?" in the hash, e.g. #/find?q=verbs
function route() {
  try {
    const r = routeInner();
    if (r && typeof r.catch === "function") r.catch(screenFailed);
  } catch (err) {
    screenFailed(err);
  }
}
function screenFailed(err) {
  console.error(err);
  if (window.__mcHelp) window.__mcHelp(err, true);
  else main.innerHTML = `<div class="card"><h1>Oops, this screen didn't load</h1><p>Tap Home below, or close and reopen the app.</p></div>`;
}
function routeInner() {
  const raw = location.hash.replace(/^#\/?/, ""), qi = raw.indexOf("?");
  hashQuery = new URLSearchParams(qi < 0 ? "" : raw.slice(qi + 1));
  const rawParts = (qi < 0 ? raw : raw.slice(0, qi)).split("/");
  const parts = rawParts.map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
  document.body.classList.remove("locked");
  const [a, b, c] = parts;
  if (kids().length > 1 && !picked() && a !== "parent" && a !== "who") return viewWho();
  if (a === "who") return kids().length > 1 ? viewWho() : (location.hash = "#/");
  if (!state.name && a !== "welcome") { location.hash = "#/welcome"; return; }
  if (a !== "parent") parentUnlocked = false; // leaving the grown-ups area always re-locks it
  if (a === "welcome") return viewWelcome();
  if (a === "parent-setup") {
    if (hasPin("parent")) { location.hash = "#/"; return; } // can't be used to overwrite an existing PIN
    return viewParentSetup();
  }
  if (hasPin("child") && !childUnlocked) return viewChildLock();
  if (NB && !NB_ROUTES.has(a)) { location.hash = "#/notebook"; return; }
  if (a === "find") return viewFind();
  if (a === "nbreview") return viewNbReview();
  if (a === "parent") return viewParent();
  if (a === "u") return viewUnit(b, c);
  if (a === "locked") return viewLocked(b);
  if (a === "practice") return viewPractice(b);
  if (a === "review") return viewReview();
  if (a === "test") return b === "go" ? startTopicSession() : viewTest();
  if (a === "notebook") return viewNotebook(rawParts);
  if (a === "note") return viewNote(b);
  if (a === "tools") return viewTools();
  if (a === "me") return viewMe();
  return viewHome();
}
window.addEventListener("hashchange", route);
checkUnlocks(); // e.g. a backup from before v17 restored with Grade 8 already done
// Give each child their own unit-notes pages (before v26 they shared one) before any screen opens a page.
// The wait is capped so a stuck database never keeps the app from starting.
Promise.race([migrateUnitNotes().catch((e) => console.warn("unit notes move failed", e)), new Promise((r) => setTimeout(r, 3000))])
  .then(() => {
    route();
    if (!NB) autoOffer("Math Coach", "mathcoach"); // pops up "Put Math Coach on the home screen" when opened in the browser
    window.__mcReady = true; // the start-up safety net in index.html can stand down
  });

// Ask Chrome to keep this app's data even when the tablet is low on space: progress lives only here.
(async () => {
  try {
    const ok = (await navigator.storage?.persisted?.()) || (await navigator.storage?.persist?.());
    if (!!ok !== state.settings.persisted) { state.settings.persisted = !!ok; save(); }
  } catch { /* older browsers: backups still work */ }
})();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
