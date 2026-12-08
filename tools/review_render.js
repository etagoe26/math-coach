// Builds the parent-review page for a course: every lesson, plus sample questions at each tier with
// answers, hints and mistake messages. Generated from the same content files that ship, with a fixed
// random seed so the page is identical every time. Used by review.html (in the browser) and by
// tools/make_review.py (to write a stand-alone HTML file).

import { fmt, esc } from "../js/format.js";
import { graph, graphChoices } from "../js/figures.js";

const TIER = { 1: "Warm-up", 2: "Core", 3: "Challenge" };
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const answerText = (it) => (it.kind === "restricted" && it.restrict?.length ? `${it.a}, ${it.restrict.join(", ")}` : it.a);

export const PAGE_CSS = `
body { font: 15px/1.5 system-ui, -apple-system, Segoe UI, sans-serif; color: #1f2a44; margin: 0 auto; padding: 24px; max-width: 900px; }
h1 { font-size: 1.6rem; margin-bottom: 4px; } h2 { margin-top: 40px; border-bottom: 3px solid #2f6db5; padding-bottom: 4px; page-break-before: always; }
h2:first-of-type { page-break-before: auto; } h3 { margin: 18px 0 6px; color: #2f6db5; }
.box { background: #f4f7fb; border-radius: 10px; padding: 10px 14px; margin: 8px 0; }
.ex { background: #fff8e6; } .tip { background: #eefaf2; }
.q { border: 1px solid #d5dde8; border-radius: 10px; padding: 10px 14px; margin: 10px 0; page-break-inside: avoid; }
.tier { display: inline-block; font-size: .75rem; font-weight: 700; padding: 1px 8px; border-radius: 10px; background: #e3e8f0; margin-right: 6px; }
.t1 { background: #e6f6ea; } .t2 { background: #e6eefb; } .t3 { background: #fdeee0; }
.ans { color: #2e8b57; font-weight: 700; } .muted { color: #5b6b82; font-size: .9rem; }
pre.code { background: #1f2a44; color: #f4f7fb; padding: 10px; border-radius: 8px; overflow-x: auto; }
.graph { width: 240px; display: block; margin: 6px 0; background: #fff; border: 1px solid #e3e8f0; }
.choice-grid { display: grid; grid-template-columns: repeat(2, 240px); gap: 8px; }
.choice { border: 1px solid #d5dde8; border-radius: 8px; padding: 4px; background: #fff; font: inherit; text-align: left; }
.choice-letter { font-weight: 800; color: #2f6db5; margin-right: 4px; }
table.prog td, table.prog th { border: 1px solid #d5dde8; padding: 2px 8px; }
.note { background: #fff3cd; border-left: 4px solid #f5b700; padding: 8px 12px; }
@media print { body { padding: 0; } }
`;

function question(it, tier) {
  const q = typeof it.q === "string" ? `<div>${fmt(it.q)}</div>` : fmt(it.q);
  const fig = it.fig && typeof it.fig === "object" && it.fig.graph ? graph(it.fig.graph) : "";
  const ch = it.choices ? (typeof it.choices[0] === "object" ? graphChoices(it.choices.map((c) => c.graph))
    : `<ol type="A">${it.choices.map((c) => `<li>${fmt(c)}</li>`).join("")}</ol>`) : "";
  const form = it.form ? ` <span class="muted">(must be ${esc(it.form)})</span>` : "";
  return `<div class="q"><span class="tier t${tier}">${TIER[tier]}</span>${it.head ? `<b>${fmt(it.head)}</b>` : ""}
    ${q}${fig}${ch}
    <div>Answer: <span class="ans">${fmt(answerText(it))}</span>${form}</div>
    ${it.steps?.length ? `<div class="muted">Hints: ${it.steps.map((s, i) => `${i + 1}. ${fmt(s)}`).join(" &nbsp; ")}</div>` : ""}
    ${it.traps?.length ? `<div class="muted">If she answers ${it.traps.map((t) => `<b>${esc(String(t.v))}</b>: “${fmt(t.msg)}”`).join("; ")}</div>` : ""}
  </div>`;
}

/** The page body for a course. `perTier` sample questions at each of the 3 tiers per unit. */
export function renderCourse({ title, intro, units, makers, perTier = 3, seed = 2026 }) {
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
          seen.add(key); qs.push(question(it, tier)); got++;
        }
      }
      return `<h2>Unit ${u.num}. ${esc(u.title)} <span class="muted">· ${esc(u.strand)}</span></h2>
        <h3>Key ideas</h3><div class="box">${u.key.map((k) => `<p>${fmt(k)}</p>`).join("")}</div>
        <h3>Worked example</h3><div class="box ex">${u.example.map((k) => `<p>${fmt(k)}</p>`).join("")}</div>
        <h3>Explain it</h3><div class="box"><p><b>${fmt(u.explain.q)}</b></p><p>Model answer: ${fmt(u.explain.a)}</p></div>
        <h3>Tips for grown-ups</h3><div class="box tip">${u.tips.map((k) => `<p>${fmt(k)}</p>`).join("")}</div>
        <h3>Sample questions (${perTier} per level, new numbers every time in the app)</h3>${qs.join("")}`;
    }).join("");
    return `<h1>${esc(title)}</h1>${intro ? `<p>${intro}</p>` : ""}${body}`;
  } finally {
    Math.random = real;
  }
}

export function renderPage(opts) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(opts.title)}</title><meta name="claude:search" content="A printable review page of a math course's lessons and sample practice questions, one section per unit. Each unit shows the key idea, worked examples, tips, and questions at three difficulty tiers with model answers, steps and common mistakes. Plain document style with graphs drawn inline."><style>${PAGE_CSS}</style></head><body>${renderCourse(opts)}</body></html>`;
}
