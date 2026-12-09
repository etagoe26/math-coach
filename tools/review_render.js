// Builds the parent-review page for a course: every lesson, plus sample questions at each tier with
// answers, hints and mistake messages. Generated from the same content files that ship, with a fixed
// random seed so the page is identical every time. Used by review.html (in the browser) and by
// tools/make_review.py (to write a stand-alone HTML file).
//
// The page is built as plain strings (it also runs under macOS JavaScript for Automation). The review
// controls (a mark and notes per unit, a flag per question, "Copy my notes") come from REVIEW_JS, an
// inline script that keeps the reviewer's notes in this browser only.

import { fmt, esc, minus } from "../js/format.js";
import { graph, figureHtml } from "../js/figures.js";

const TIER = { 1: "Warm-up", 2: "Core", 3: "Challenge" };
const LETTERS = "ABCD";
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const answerText = (it) => minus(it.kind === "restricted" && it.restrict?.length ? `${it.a}, ${it.restrict.join(", ")}` : it.a);

export const PAGE_CSS = `
:root { color-scheme: light; --ink: #1f2a44; --blue: #2f6db5; --line: #d5dde8; --soft: #f4f7fb; --muted: #5b6b82; --good: #2e8b57; --warn: #b5501f; }
* { box-sizing: border-box; min-width: 0; }
body { font: 16px/1.55 system-ui, -apple-system, Segoe UI, sans-serif; color: var(--ink); background: #fff; margin: 0 auto; padding: 24px max(4vw, 16px) 80px; max-width: 920px; overflow-x: clip; }
h1 { font-size: clamp(1.5rem, 3.4vw, 2rem); line-height: 1.15; margin: 0 0 8px; text-wrap: balance; }
h2 { margin-top: 48px; border-bottom: 3px solid var(--blue); padding-bottom: 4px; page-break-before: always; scroll-margin-top: 16px; }
h2:first-of-type { page-break-before: auto; } h3 { margin: 20px 0 6px; color: var(--blue); font-size: 1.05rem; }
.box { background: var(--soft); border-radius: 10px; padding: 10px 14px; margin: 8px 0; }
.box p { margin: 6px 0; }
.ex { background: #fff8e6; } .tip { background: #eefaf2; }
.guide { border: 2px solid var(--blue); background: #fff; }
.guide ol { margin: 6px 0; padding-left: 22px; } .guide li { margin: 4px 0; }
.toc { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 0; padding: 0; list-style: none; }
.toc a { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 6px 12px; border: 1px solid var(--line); border-radius: 20px; color: var(--ink); text-decoration: none; background: #fff; }
.toc a:hover, .toc a:focus-visible { border-color: var(--blue); outline: none; }
.toc .dot { width: 10px; height: 10px; border-radius: 50%; background: #c9d2df; flex: none; }
.toc .dot.ok { background: var(--good); } .toc .dot.fix { background: var(--warn); }
.status { font-weight: 600; margin: 10px 0 0; }
table.marking { border-collapse: collapse; width: 100%; margin: 6px 0; font-size: .95rem; }
table.marking th, table.marking td { border-bottom: 1px solid var(--line); padding: 6px 8px; text-align: left; vertical-align: top; }
table.marking th { width: 32%; }
ul.types { margin: 4px 0; padding-left: 20px; columns: 2 260px; } ul.types li { break-inside: avoid; margin: 2px 0; }
.q { border: 1px solid var(--line); border-radius: 10px; padding: 10px 14px; margin: 10px 0; page-break-inside: avoid; }
.q.flagged { border-color: var(--warn); box-shadow: inset 4px 0 0 var(--warn); }
.qtop { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; justify-content: space-between; }
.tier { display: inline-block; font-size: .75rem; font-weight: 700; padding: 1px 8px; border-radius: 10px; background: #e3e8f0; margin-right: 6px; }
.t1 { background: #e6f6ea; } .t2 { background: #e6eefb; } .t3 { background: #fdeee0; }
.ans { color: var(--good); font-weight: 700; } .muted { color: var(--muted); font-size: .92rem; }
.qbody { margin: 6px 0; }
.lbl { font-weight: 700; font-size: .85rem; color: var(--muted); margin: 8px 0 2px; }
ol.steps, ul.traps { margin: 2px 0; padding-left: 22px; font-size: .95rem; } ol.steps li, ul.traps li { margin: 2px 0; }
ol.opts { list-style: none; padding: 0; margin: 6px 0; display: grid; gap: 4px; }
ol.opts li { border: 1px solid var(--line); border-radius: 8px; padding: 4px 10px; }
ol.opts li.right, .choice.right { border: 2px solid var(--good); background: #eefaf2; }
.ltr { font-weight: 800; color: var(--blue); margin-right: 6px; }
.graph { width: 240px; max-width: 100%; display: block; margin: 6px 0; background: #fff; border: 1px solid #e3e8f0; }
.choice-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 240px)); gap: 8px; }
.choice { border: 1px solid var(--line); border-radius: 8px; padding: 4px; background: #fff; }
.choice .graph { width: 100%; border: 0; }
.choice-letter { font-weight: 800; color: var(--blue); margin-right: 4px; }
pre.code { background: #1f2a44; color: #f4f7fb; padding: 10px; border-radius: 8px; overflow-x: auto; }
table.prog td, table.prog th { border: 1px solid var(--line); padding: 2px 8px; }
.note { background: #fff3cd; border-left: 4px solid #f5b700; padding: 8px 12px; }
.verdict { margin: 28px 0 0; border: 2px dashed var(--line); border-radius: 12px; padding: 12px 14px; }
.verdict.ok { border: 2px solid var(--good); background: #f3fbf6; } .verdict.fix { border: 2px solid var(--warn); background: #fff6f1; }
.btns { display: flex; flex-wrap: wrap; gap: 8px; margin: 6px 0; }
button.pick, button.act, label.flag { font: inherit; min-height: 44px; padding: 8px 14px; border-radius: 10px; border: 1px solid var(--line); background: #fff; color: var(--ink); cursor: pointer; }
button.pick[aria-pressed=true][data-v=ok] { background: var(--good); border-color: var(--good); color: #fff; }
button.pick[aria-pressed=true][data-v=fix] { background: var(--warn); border-color: var(--warn); color: #fff; }
button.act { background: var(--blue); border-color: var(--blue); color: #fff; font-weight: 600; }
button:focus-visible, textarea:focus-visible, label.flag:focus-within { outline: 3px solid #9cc0ea; outline-offset: 2px; }
label.flag { min-height: 36px; padding: 4px 10px; font-size: .85rem; display: inline-flex; align-items: center; gap: 6px; }
textarea { font: inherit; font-size: 16px; line-height: 1.4; width: 100%; min-height: 80px; padding: 8px 10px; border: 1px solid var(--line); border-radius: 8px; }
.qnote { margin-top: 6px; min-height: 56px; }
.dock { border-top: 3px solid var(--blue); padding: 12px 0; margin-top: 48px; scroll-margin-top: 16px; }
.status a { margin-left: 8px; }
#copybox { display: none; margin-top: 8px; min-height: 160px; }
.noscript-hide { display: none; }
@media (max-width: 600px) { table.marking th { width: 40%; } .choice-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
@media print { body { padding: 0; } .verdict, .dock, label.flag, .qnote, .toc .dot { display: none !important; } }
`;

/** Multiple-choice options with the right one marked. */
function options(it) {
  if (!it.choices) return "";
  const right = LETTERS.indexOf(it.a);
  if (typeof it.choices[0] === "object") {
    return `<div class="choice-grid">${it.choices.map((c, i) =>
      `<div class="choice${i === right ? " right" : ""}"><span class="choice-letter">${LETTERS[i]}</span>${graph(c.graph)}</div>`).join("")}</div>`;
  }
  return `<ol class="opts">${it.choices.map((c, i) =>
    `<li${i === right ? ` class="right"` : ""}><span class="ltr">${LETTERS[i]}</span>${fmt(c)}</li>`).join("")}</ol>`;
}

/** The answer line: for a choice question, the letter and its text. */
function answerLine(it) {
  const i = it.choices ? LETTERS.indexOf(it.a) : -1;
  if (i >= 0 && typeof it.choices[0] !== "object") return `${esc(it.a)}: ${fmt(it.choices[i])}`;
  return fmt(answerText(it));
}

/** What she typed (or picked) for a mistake message. */
function trapText(it, v) {
  const i = it.choices ? LETTERS.indexOf(String(v)) : -1;
  if (i >= 0 && typeof it.choices[0] !== "object") return `picks ${esc(v)} (${fmt(it.choices[i])})`;
  if (i >= 0) return `picks graph ${esc(v)}`;
  return `answers <b>${esc(minus(v))}</b>`;
}

function question(it, tier, qid) {
  const q = typeof it.q === "string" ? `<div>${fmt(it.q)}</div>` : fmt(it.q);
  const form = it.form ? ` <span class="muted">(must be ${esc(it.form)})</span>` : "";
  return `<div class="q" id="${qid}" data-q="${qid}"><div class="qtop"><div><span class="tier t${tier}">${TIER[tier]}</span>${it.head ? `<b>${fmt(it.head)}</b>` : ""}</div>
    <label class="flag noscript-hide"><input type="checkbox" data-flag="${qid}"> Flag this question</label></div>
    <div class="qbody">${q}${figureHtml(it.fig)}${options(it)}</div>
    <div>Answer: <span class="ans">${answerLine(it)}</span>${form}</div>
    ${it.steps?.length ? `<div class="lbl">Hints, one at a time</div><ol class="steps">${it.steps.map((s) => `<li>${fmt(s)}</li>`).join("")}</ol>` : ""}
    ${it.traps?.length ? `<div class="lbl">Mistake messages</div><ul class="traps">${it.traps.map((t) => `<li>If she ${trapText(it, t.v)}: “${fmt(t.msg)}”</li>`).join("")}</ul>` : ""}
    <textarea class="qnote noscript-hide" data-qnote="${qid}" placeholder="What's wrong with this question?" aria-label="Note on this question" hidden></textarea>
  </div>`;
}

/** Every question type a unit can ask (its heads), with the levels each appears at, from many draws. */
function typesList(maker) {
  const seen = new Map();
  for (const tier of [1, 2, 3]) for (let k = 0; k < 150; k++) {
    const h = maker(tier).head;
    if (!h) continue;
    if (!seen.has(h)) seen.set(h, new Set());
    seen.get(h).add(tier);
  }
  if (!seen.size) return "";
  return `<h3>Question types in this unit</h3><ul class="types">${[...seen].map(([h, ts]) =>
    `<li>${fmt(h)} <span class="muted">· ${[...ts].sort().map((t) => TIER[t]).join(", ")}</span></li>`).join("")}</ul>`;
}

function guide(units, marking) {
  return `<div class="box guide"><b>How to review</b><ol>
    <li>Read each unit's lesson: the key ideas, the worked example and the tips. Then check the sample questions, their answers, the hints she sees one at a time, and the message she gets for a common mistake.</li>
    <li>At the end of each unit, choose <b>Looks right</b> or <b>Needs a change</b>, and write what to change. Use <b>Flag this question</b> on any question that is wrong or unclear.</li>
    <li>When you're done, press <b>Copy my notes</b> at the bottom and paste them into the chat. Your notes stay in this browser until then.</li>
  </ol></div>
  ${marking?.length ? `<h3>Answers she can type</h3><table class="marking"><tbody>${marking.map(([k, v]) => `<tr><th scope="row">${fmt(k)}</th><td>${fmt(v)}</td></tr>`).join("")}</tbody></table>` : ""}
  <h3>Units</h3><ul class="toc">${units.map((u) => `<li><a href="#unit-${u.num}"><span class="dot" data-dot="${u.num}"></span>Unit ${u.num}. ${esc(u.title)}</a></li>`).join("")}</ul>
  <p class="status noscript-hide"><span id="status"></span><a href="#notes">Copy my notes</a></p>`;
}

/** The page body for a course. `perTier` sample questions at each of the 3 tiers per unit. */
export function renderCourse({ title, intro, units, makers, marking, perTier = 3, seed = 2026 }) {
  const real = Math.random;
  Math.random = mulberry32(seed);
  try {
    const body = units.map((u) => {
      const seen = new Set(), qs = [];
      for (const tier of [1, 2, 3]) {
        let got = 0;
        for (let k = 0; k < 60 && got < perTier; k++) {
          const it = makers[u.id](tier), key = JSON.stringify(it.q);
          if (seen.has(key)) continue;
          seen.add(key); qs.push(question(it, tier, `u${u.num}-q${qs.length + 1}`)); got++;
        }
      }
      return `<section data-unit="${u.num}" data-title="${esc(`Unit ${u.num}. ${u.title}`)}">
        <h2 id="unit-${u.num}">Unit ${u.num}. ${esc(u.title)} <span class="muted">· ${esc(u.strand)}</span></h2>
        <h3>Key ideas</h3><div class="box">${u.key.map((k) => `<p>${fmt(k)}</p>`).join("")}</div>
        <h3>Worked example</h3><div class="box ex">${u.example.map((k) => `<p>${fmt(k)}</p>`).join("")}</div>
        <h3>Explain it</h3><div class="box"><p><b>${fmt(u.explain.q)}</b></p><p>Model answer: ${fmt(u.explain.a)}</p></div>
        <h3>Tips for grown-ups</h3><div class="box tip">${u.tips.map((k) => `<p>${fmt(k)}</p>`).join("")}</div>
        ${typesList(makers[u.id])}
        <h3>Sample questions (${perTier} per level, new numbers every time in the app)</h3>${qs.join("")}
        <div class="verdict noscript-hide" data-verdict="${u.num}"><b>Your review of Unit ${u.num}</b>
          <div class="btns" role="group" aria-label="Unit ${u.num} review"><button type="button" class="pick" data-unit="${u.num}" data-v="ok" aria-pressed="false">Looks right</button><button type="button" class="pick" data-unit="${u.num}" data-v="fix" aria-pressed="false">Needs a change</button></div>
          <textarea data-note="${u.num}" placeholder="What should change in this unit? (optional)" aria-label="Notes on Unit ${u.num}"></textarea>
        </div></section>`;
    }).join("");
    return `<h1>${esc(title)}</h1>${intro ? `<p>${intro}</p>` : ""}${guide(units, marking)}${body}
      <div class="dock noscript-hide" id="notes"><h2 style="page-break-before:auto;border:0;margin-top:0">Send your notes</h2><p class="muted">Press Copy my notes, then paste into the chat. Nothing leaves this browser until you do.</p><div class="btns"><button type="button" class="act" id="copy">Copy my notes</button><button type="button" class="pick" id="show">Show notes as text</button></div>
      <span class="muted" id="copymsg" role="status"></span><textarea id="copybox" readonly aria-label="Your notes as text"></textarea></div>`;
  } finally {
    Math.random = real;
  }
}

/** The review controls. Notes are kept in this browser (localStorage) under a key per course. */
export const REVIEW_JS = `{
const KEY = "mc-review:" + document.title;
let S = { units: {}, flags: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const $$ = (s) => [...document.querySelectorAll(s)];
$$(".noscript-hide").forEach((el) => el.classList.remove("noscript-hide"));
const unitOf = (n) => (S.units[n] = S.units[n] || { v: "", note: "" });
function paint() {
  const secs = $$("section[data-unit]");
  let ok = 0, fix = 0, flags = 0;
  secs.forEach((sec) => {
    const n = sec.dataset.unit, u = S.units[n] || {};
    sec.querySelectorAll("button.pick").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === u.v)));
    const box = sec.querySelector(".verdict"); box.classList.toggle("ok", u.v === "ok"); box.classList.toggle("fix", u.v === "fix");
    const dot = document.querySelector('[data-dot="' + n + '"]'); if (dot) dot.className = "dot" + (u.v ? " " + u.v : "");
    if (u.v === "ok") ok++; if (u.v === "fix") fix++;
  });
  $$(".q[data-q]").forEach((q) => {
    const f = S.flags[q.dataset.q], on = !!f;
    q.classList.toggle("flagged", on);
    q.querySelector("[data-flag]").checked = on;
    const t = q.querySelector("[data-qnote]"); t.hidden = !on;
    if (on) flags++;
  });
  const left = secs.length - ok - fix;
  document.getElementById("status").textContent = (ok + fix ? ok + " look" + (ok === 1 ? "s" : "") + " right, " + fix + " need" + (fix === 1 ? "s" : "") + " a change, " + left + " still to review" : secs.length + " units to review") + (flags ? ". " + flags + " question" + (flags === 1 ? "" : "s") + " flagged." : ".");
}
$$("section[data-unit]").forEach((sec) => {
  const n = sec.dataset.unit, t = sec.querySelector("[data-note]");
  t.value = (S.units[n] || {}).note || "";
  t.addEventListener("input", () => { unitOf(n).note = t.value; save(); });
});
$$(".q[data-q]").forEach((q) => {
  const id = q.dataset.q, t = q.querySelector("[data-qnote]");
  t.value = (S.flags[id] || {}).note || "";
  t.addEventListener("input", () => { if (S.flags[id]) { S.flags[id].note = t.value; save(); } });
  q.querySelector("[data-flag]").addEventListener("change", (e) => {
    if (e.target.checked) { S.flags[id] = { note: t.value }; } else { delete S.flags[id]; }
    save(); paint(); if (e.target.checked) t.focus();
  });
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("button.pick[data-unit]"); if (!b) return;
  const u = unitOf(b.dataset.unit); u.v = u.v === b.dataset.v ? "" : b.dataset.v; save(); paint();
});
function text() {
  const out = [document.title, ""], left = [];
  $$("section[data-unit]").forEach((sec) => {
    const n = sec.dataset.unit, u = S.units[n] || {};
    const qs = $$('section[data-unit="' + n + '"] .q[data-q]').filter((q) => S.flags[q.dataset.q]);
    if (!u.v && !(u.note || "").trim() && !qs.length) { left.push(n); return; }
    out.push(sec.dataset.title + ": " + (u.v === "ok" ? "Looks right" : u.v === "fix" ? "Needs a change" : "No mark yet"));
    if ((u.note || "").trim()) out.push("  Notes: " + u.note.trim());
    qs.forEach((q) => {
      const body = q.querySelector(".qbody").innerText.replace(/\\s+/g, " ").trim();
      out.push("  Flagged question (" + q.querySelector(".tier").textContent + "): " + body);
      const note = (S.flags[q.dataset.q].note || "").trim(); if (note) out.push("    Note: " + note);
    });
    out.push("");
  });
  if (left.length) out.push("Not reviewed yet: Unit" + (left.length > 1 ? "s " : " ") + left.join(", "));
  return out.join("\\n");
}
const box = document.getElementById("copybox"), msg = document.getElementById("copymsg");
function showText() { box.value = text(); box.style.display = "block"; box.focus(); box.select(); }
document.getElementById("show").addEventListener("click", () => { showText(); msg.textContent = "Select all and copy, then paste into the chat."; });
document.getElementById("copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(text()); msg.textContent = "Copied. Paste it into the chat."; }
  catch (e) { showText(); msg.textContent = "Couldn't copy here. Select the text below and copy it."; }
});
paint();
}`;

export function renderPage(opts) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(opts.title)}</title><meta name="claude:search" content="A review page of a math course's lessons and sample practice questions, one section per unit. Each unit shows the key ideas, a worked example, tips and the question types, then questions at three levels with answers, hints and mistake messages. A reviewer marks each unit as right or needing a change, flags questions, and copies the notes as text. Plain document style with graphs drawn inline."><style>${PAGE_CSS}</style></head><body>${renderCourse(opts)}<script>${REVIEW_JS}</script></body></html>`;
}
