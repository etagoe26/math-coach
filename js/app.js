import { UNITS as G8, FINAL_REVIEW } from "./content.js";
import { FOUNDATIONS } from "./foundations.js";
import { hintsFor } from "./hints8.js";
import { GEN8 } from "./gen8.js";
import { TIER_LABEL, startTier, afterSession, afterConfidence, afterReview, isDue, unitWeight, weightedPick } from "./adapt.js";
import { fmt, esc, STRAND_COLOR, shuffle } from "./format.js";
import { runPractice } from "./practice.js";
import { openEditor, newPage, PAGE_TYPES, SUBJECTS } from "./notebook.js";
import { hasPin, verifyPin, clearPin, pinPad, createPinFlow } from "./lock.js";
import { installCard, autoOffer } from "./install.js";
import { OWL, greeting, nextStep, goalRing, badgeShelf, checkBadges, badgeToast, todayCount, DAILY_GOAL, BADGES } from "./coach.js";
import {
  state, save, saveNow, streak, unitRec, recordSession, unitLevel, openMistakes, LEVEL_TEXT, pages,
  today, home, kids, activeKid, switchKid, addKid, removeKid, exportAll, importAll, resetAll,
} from "./store.js";

const ALL = [...FOUNDATIONS, ...G8];
const byId = Object.fromEntries(ALL.map((u) => [u.id, u]));
const lookup = (id) => byId[id];
const main = document.getElementById("main");
let current = null;

const unitLabel = (u) => (u.grade === "F" ? `F${u.num}` : `${u.num}`);
// How long since the last backup file was saved: null = never. Progress lives only on this tablet.
const lastBackup = () => home.lastBackup || state.settings.lastBackup;
const daysSinceBackup = () => (lastBackup()
  ? Math.round((new Date(today()) - new Date(lastBackup())) / 864e5) : null);
const backupDue = () => { const d = daysSinceBackup(); return state.days.length >= 3 && (d === null || d >= 30); };
const unitPath = (u) => (u.grade === "F" ? `Foundations ${u.num}` : `Grade 8 · Unit ${u.num}`);

// ------------------------------------------------------------------ item builders
// Units whose answers use π ≈ 3.14: the real π, or rounding to 1 decimal, is also accepted.
const PI_UNITS = new Set(["g8u14", "g8u15"]);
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
  const g = u.grade === "F" ? u.gen(tier) : GEN8[u.id](tier);
  return { unitId: u.id, q: g.q, a: g.a, strict: g.strict, head: g.head, steps: g.steps, traps: g.traps, approx: PI_UNITS.has(u.id), self: false };
}
// The "explain your thinking" questions that end a unit's practice.
const explainItems = (u) => (u.grade === "F"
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
const mistakeItems = () => openMistakes().map((m) => {
  const h = m.steps ? {} : hintsFor(m.unitId, m.q, m.self);
  return { ...m, key: m.key, steps: m.steps || h.steps || null, traps: m.traps || h.traps || null, approx: PI_UNITS.has(m.unitId) };
});

// Daily 10: up to 3 old mistakes, up to 3 review questions from finished units that are due, and the rest
// from started units, weighted towards weak ones and ones she said she's unsure about. Each question is
// at the level that unit is at for her now.
function dailyItems() {
  const out = shuffle(mistakeItems()).slice(0, 3);
  const due = shuffle(ALL.filter((u) => isDue(state.units[u.id], today()))).slice(0, 3);
  for (const u of due) out.push({ ...makeItem(u, startTier(state.units[u.id])), review: true });
  const started = ALL.filter((u) => state.units[u.id]?.sessions.length);
  const pool = started.length ? started.map((u) => [u, unitWeight(state.units[u.id], unitLevel(u.id))])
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
  document.getElementById("streak").textContent = streak() ? `\u{1F525} ${streak()}` : "";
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
    <h1>Who's practising?</h1>
    <p class="muted">Tap your name.</p>
    <div class="who">${kids().map((k, i) => `<button class="who-kid" data-id="${esc(k.id)}">${avatar(k, i)}<b>${esc(k.name || "New child")}</b></button>`).join("")}</div>
    <p class="muted small">Grown-ups add or remove children in <a href="#/parent">\u{1F510} Grown-ups area</a>.</p></div>`, "Who's practising? - Math Coach");
  main.querySelector(".who").addEventListener("click", (e) => {
    const b = e.target.closest(".who-kid");
    if (!b) return;
    if (b.dataset.id !== home.active) { switchKid(b.dataset.id); childUnlocked = false; }
    setPicked(true);
    location.hash = "#/";
    route();
  });
}

function viewHome() {
  setNav("home");
  const n = Object.values(state.units).reduce((a, u) => a + u.sessions.length, 0);
  const recent = Object.entries(state.units).filter(([, u]) => u.last).sort((a, b) => (a[1].last < b[1].last ? 1 : -1))[0];
  const ru = recent && lookup(recent[0]);
  const mist = openMistakes().length;
  const start = state.placement?.start;
  const g8ByStrand = {};
  for (const u of G8) (g8ByStrand[u.strand] ||= []).push(u);
  const next = nextStep({ path: ALL, title: (u) => `${unitPath(u)}: ${u.title}` });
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
      ${toast}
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
      <h2><span class="step">3</span> Grade 9 <small>coming next</small></h2>
      <div class="card soon">Grade 9 math (linear relations, exponents, data and financial literacy) will be added here. Master Grade 8 first!</div>
    </section>`, "Math Coach");
}

function viewUnit(id, tab = "learn") {
  const u = lookup(id);
  if (!u) return viewHome();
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
    const wb = u.grade === "F" ? [] : g8Items(u);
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
    openEditor(body, `unit-${id}`, { type: "cornell", subject: "Math", title: `${unitPath(u)}: ${u.title}` }).then((h) => { current = h; });
  }
}

function startUnitPractice(u, host, workbook = false) {
  current = runPractice(host, {
    title: `${unitPath(u)}: ${u.title}`,
    items: workbook ? unitItems(u) : explainItems(u),
    adaptive: workbook ? null : { tier: startTier(state.units[u.id]), count: ADAPTIVE_COUNT, make: (t) => makeItem(u, t) },
    unitLookup: lookup,
    exitHref: `#/u/${u.id}`,
    confidence: true,
    onFinish: ({ score, total, cap, endTier }) => {
      recordSession(u.id, score, total, cap);
      const rec = unitRec(u.id);
      if (endTier) rec.tier = endTier;
      afterSession(rec, unitLevel(u.id), today());
      save();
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
      title: cfg.title, items: kind === "daily" || kind === "placement" ? cfg.items() : items, unitLookup: lookup,
      exitHref: cfg.exit, oneTry: cfg.oneTry,
      onAgain: begin,
      onFinish: ({ score, total, results }) => {
        if (kind === "final") recordSession("final", score, total);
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

function viewReview() {
  setNav("review");
  const m = openMistakes().length;
  const fin = state.units.final?.best;
  setView(`<h1 class="page-title">Review</h1>
    <div class="quick">
      <a class="qcard-link" href="#/practice/daily"><span class="ic">⚡</span><b>Daily 10</b><small>Mixed practice from units you've started, plus your mistakes</small></a>
      <a class="qcard-link" href="#/practice/mistakes"><span class="ic">\u{1F501}</span><b>My Mistakes (${m})</b><small>Up to 15 questions you missed. Get them right to clear them.</small></a>
      <a class="qcard-link" href="#/practice/final"><span class="ic">⭐</span><b>Grade 8 Final Mixed Review</b><small>22 questions from all units${fin ? ` · best ${fin.s}/${fin.t}` : ""}</small></a>
      <a class="qcard-link" href="#/practice/placement"><span class="ic">\u{1F9ED}</span><b>Find my starting point</b><small>${state.placement ? `Last done ${esc(state.placement.d)}` : "20 questions to place you on the path"}</small></a>
    </div>`, "Review - Math Coach");
}

async function viewNotebook(filter = "All") {
  setNav("notebook");
  const all = (await pages.all()).sort((a, b) => b.updated - a.updated);
  const shown = filter === "All" ? all : all.filter((p) => p.subject === filter);
  setView(`<h1 class="page-title">My Notebook</h1>
    <div class="row wrap">${Object.entries(PAGE_TYPES).map(([k, t]) => `<button class="btn primary" data-new="${k}">${t.icon} New ${t.label.toLowerCase()}</button>`).join("")}</div>
    <div class="chips">${["All", ...SUBJECTS].map((s) => `<button class="chip ${s === filter ? "on" : ""}" data-f="${s}">${s}</button>`).join("")}</div>
    <div class="note-grid">${shown.length ? shown.map((p) => `<a class="note-card" href="#/note/${encodeURIComponent(p.id)}">
        <span class="ic">${PAGE_TYPES[p.type]?.icon || "\u{1F4C4}"}</span>
        <b>${esc(p.title || "Untitled page")}</b><small>${esc(p.subject)} · ${esc(p.date)}</small></a>`).join("")
      : `<div class="card soon">No pages yet. Tap a "New" button to start a page. Unit notes you take in lessons show up here too.</div>`}</div>
    <details class="howto card"><summary>\u{1F4A1} How to take great notes</summary>
      <p><b>Before:</b> write the date and topic, and copy the learning goal.</p>
      <p><b>During:</b> short phrases, not sentences. Copy every example. Draw diagrams. Put a ? next to anything confusing.</p>
      <p><b>After (5 min, same day):</b> add questions and key words in the cue column, write a 2-3 sentence summary, then quiz yourself by covering your notes.</p>
      <p><b>Colours:</b> pick 3 and stick to them: one for key words, one for examples, one for questions.</p></details>`, "Notebook - Math Coach");
  main.querySelectorAll("[data-new]").forEach((b) => b.onclick = async () => {
    const p = newPage({ type: b.dataset.new });
    await pages.put(p);
    location.hash = `#/note/${encodeURIComponent(p.id)}`;
  });
  main.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => viewNotebook(b.dataset.f));
}

function viewNote(id) {
  setNav("notebook");
  setView(`<a class="back" href="#/notebook">← Notebook</a><div id="ed"></div>`, "Notes - Math Coach");
  openEditor(document.getElementById("ed"), id, {}, { onDelete: () => (location.hash = "#/notebook") }).then((h) => { current = h; });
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
    icon: "\u{1F44B}", title: `Hi ${state.name}! Enter your PIN`, limitTries: true,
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
  const counts = [4, 3, 2, 1].map((lv) => [lv, ALL.filter((u) => unitLevel(u.id) === lv).length]);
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
      <div class="tiles">${ALL.filter((u) => state.units[u.id]).map((u) => tile(u)).join("") || `<p class="muted">Finish a practice session to see your units here.</p>`}</div>
    </div>
    <a class="qcard-link" href="#/parent"><span class="ic">\u{1F510}</span><b>Grown-ups area</b>
      <small>${hasPin("parent") ? "Needs the parent PIN" : "Set up a parent PIN"}: progress details, teaching tips, backup and settings</small>
      ${backupDue() ? `<small class="backup-due">\u{1F514} Time to save a backup of your progress. Ask a grown-up!</small>` : ""}</a>`,
    "Me - Math Coach");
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

function viewParentArea() {
  const rows = ALL.map((u) => {
    const r = state.units[u.id];
    const lv = unitLevel(u.id);
    return `<tr><td>${unitLabel(u)}</td><td>${esc(u.title)}</td><td>${r?.best ? `${r.best.s}/${r.best.t}` : "–"}</td>
      <td><span class="lv l${lv}">${lv ? "L" + lv : ""}</span> ${lv ? LEVEL_TEXT[lv] : ""}</td><td>${r?.confidence ? LEVEL_TEXT[r.confidence] : "–"}</td>
      <td>${r?.sessions.length ? TIER_LABEL[startTier(r)] : "–"}</td><td>${r?.review ? esc(r.review.due) : "–"}</td>
      <td>${r?.sessions.length || 0}</td><td>${esc(r?.last || "–")}</td></tr>`;
  }).join("");
  const tips = G8.map((u) => `<details><summary>${u.num}. ${esc(u.title)}</summary>${u.tips.map((t) => `<p>${fmt(t)}</p>`).join("")}</details>`).join("");
  const childOn = hasPin("child");
  setView(`<div class="row between"><h1 class="page-title">\u{1F510} Grown-ups area</h1>
      <a class="btn ghost small" href="#/me" id="lockbtn">\u{1F512} Lock &amp; exit</a></div>
    <div class="card grown">
      <h3>Progress by unit</h3>
      <p class="muted">Levels follow the Ontario 1-4 scale (80%+ = Level 4). "Child said" is ${esc(state.name)}'s own confidence rating.
        "Now at" is the question level practice starts from next time (warm-up, core or challenge): it goes up after 2 right in a row and down after 2 misses.
        Level 4 needs challenge questions right. Finished units come back for review after 1, 3 and 6 weeks, or after 3 days if ${esc(state.name)} felt unsure.
        Mistakes still open: <b>${openMistakes().length}</b>. Days practised: <b>${state.days.length}</b>.</p>
      <div class="table-wrap"><table class="prog"><tr><th>#</th><th>Unit</th><th>Best</th><th>Level</th><th>Child said</th><th>Now at</th><th>Review due</th><th>Sessions</th><th>Last</th></tr>${rows}</table></div>
      ${state.placement ? `<p>Starting-point check (${esc(state.placement.d)}): recommended start <b>${esc(unitPath(lookup(state.placement.start)))}</b>.</p>` : ""}
    </div>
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
      <div class="row wrap"><button class="btn primary" id="exp">⬇️ Save backup file</button>
        <label class="btn ghost">⬆️ Restore from backup<input type="file" id="imp" accept="application/json" hidden></label>
        <button class="btn danger ghost" id="reset">Reset everything</button></div>
    </div>`, "Grown-ups - Math Coach");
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
  document.getElementById("exp").onclick = async () => {
    const data = await exportAll(); // every child on this tablet, plus the PINs and notebook pages
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `math-coach-backup-${today()}.json` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    home.lastBackup = today(); saveNow();
    setTimeout(viewParentArea, 300); // show the new "Last backup: today"
  };
  document.getElementById("imp").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (data.app !== "math-coach" || !(data.state || data.kids)) throw new Error("not a Math Coach backup");
      const ask = data.kids
        ? `Replace ALL children on this tablet with this backup (${Object.keys(data.kids).length} child${Object.keys(data.kids).length === 1 ? "" : "ren"})?`
        : `This backup is from before profiles and holds one child. Replace ${state.name}'s progress and notebook with it?`;
      if (!confirm(ask)) return;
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
  const parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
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
  if (a === "parent") return viewParent();
  if (a === "u") return viewUnit(b, c);
  if (a === "practice") return viewPractice(b);
  if (a === "review") return viewReview();
  if (a === "notebook") return viewNotebook();
  if (a === "note") return viewNote(b);
  if (a === "tools") return viewTools();
  if (a === "me") return viewMe();
  return viewHome();
}
window.addEventListener("hashchange", route);
route();
autoOffer("Math Coach", "mathcoach"); // pops up "Put Math Coach on the home screen" when opened in the browser
window.__mcReady = true; // the start-up safety net in index.html can stand down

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
