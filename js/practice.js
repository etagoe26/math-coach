// One question at a time with instant feedback, hints, a handwriting scratchpad and a results screen.
// Items: {key?, unitId, q, a, strict?, self?, head?, fig?}
import { check, isSelfCheck, plain, diagnose, formNudge } from "./checker.js";
import { fmt, esc } from "./format.js";
import { FIGURES, graph, graphChoices } from "./figures.js";
import { markAnswer } from "./answers.js";
import { toHtml } from "./expr.js";
import { InkCanvas, inkToolbar } from "./ink.js";
import { markDay, recordMistake, fixMistake, level, LEVEL_TEXT, home, today, log } from "./store.js";
import { byTopic, minutes } from "./quiz.js";
import { ladder, tierMessage, levelCap, capNote, TIER_LABEL } from "./adapt.js";
import { OWL, say, runMessage, doneMessage, recordAnswer, badgeToast, goalRing, todayCount, DAILY_GOAL } from "./coach.js";

const SYMBOLS = ["−", "/", "×", "÷", "^", "√", "π", "(", ")", ",", "<", ">", "≤", "≥", "=", "°", "%", "$"];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// High-school items (with a `kind`) get a maths key row and a live preview of what was typed.
const HS_KEYS = ["x", "y", "²", "^", "√", "π", "(", ")", "/", "−"];
const INTERVAL_KEYS = ["≤", "≥", "<", ">", "∞", "∪", "[", "]", ","];
const keysFor = (it) => (it.kind ? [...HS_KEYS, ...(it.kind === "interval" ? INTERVAL_KEYS : []), ...(it.keys || [])] : SYMBOLS);
const figHtml = (it) => (it.fig && typeof it.fig === "object" && it.fig.graph ? graph(it.fig.graph) : it.fig && FIGURES[it.fig] ? FIGURES[it.fig]() : "");
/** The model answer as shown to her: restricted answers include their restrictions. */
export const answerText = (it) => (it.kind === "restricted" && it.restrict?.length ? `${it.a}, ${it.restrict.join(", ")}` : it.a);

/**
 * opts: { title, items, unitLookup(id) -> {key, example, title}, oneTry?, onFinish(result), exitHref,
 *         confidence? (ask 1-4 at the end),
 *         adaptive? { tier, count, make(tier) -> item },
 *         session? { kind, mode } (labels for the activity log: kind = unit, workbook, daily, mistakes, final, placement, topics;
 *                   mode = practice, learning or test),
 *         test? (test mode: no hints and no marks until the end, then a full review), showTopic? (unit name on each question) }
 * With `adaptive`, the first `count` questions are made one at a time at the current tier (harder after a run
 * of right answers, easier after misses), and `items` follow at the end (the "explain" questions).
 */
export function runPractice(host, opts) {
  const prep = (it) => ({ ...it, self: it.self ?? (it.kind || it.choices ? false : isSelfCheck(it.a)) });
  const ad = opts.adaptive ? { lad: ladder(opts.adaptive.tier), seen: new Set(), n: opts.adaptive.count } : null;
  const items = ad ? [] : opts.items.map(prep);
  const tail = ad ? (opts.items || []).map(prep) : [];
  const total = ad ? ad.n + tail.length : items.length;
  const ensure = (k) => {
    if (!ad || items[k]) return;
    if (k >= ad.n) { items[k] = tail[k - ad.n]; return; }
    let it;
    for (let g = 0; g < 25; g++) { it = opts.adaptive.make(ad.lad.tier); if (!ad.seen.has(JSON.stringify(it.q))) break; }
    ad.seen.add(JSON.stringify(it.q));
    items[k] = prep({ ...it, tier: ad.lad.tier });
  };
  const results = [];
  const scratch = new Map();
  const earned = [];
  let i = 0, run = 0, missRun = 0;
  const test = !!opts.test;
  const sid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t0 = Date.now();
  const sess = { kind: "practice", mode: test ? "test" : "practice", ...(opts.session || {}) };
  // Every answered question goes into the activity log for the Grown-ups search (on this tablet only).
  const logIt = (n, it, correct, given, tries, why, extra = {}) => log.put({
    id: `${sid}:${n}`, sid, kid: home.active, d: today(), ts: Date.now(), t0, kind: sess.kind, mode: sess.mode, title: opts.title || "",
    unitId: it.unitId || null, tier: it.tier || null, q: it.q, a: it.a, head: it.head || "", given: given ?? "", tries, correct, why: why || "",
    ...(it.review ? { review: true } : {}), ...extra,
  }).catch(() => {});
  const topicName = (it) => (opts.showTopic && it.unitId && opts.unitLookup(it.unitId) ? opts.unitLookup(it.unitId).title : "");
  const bubble = (cls, html) => `<div class="coach-say ${cls}"><span class="owl">${OWL}</span><div>${html}</div></div>`;

  const close = () => scratch.forEach((s) => s.ink.destroy());

  function renderQuestion() {
    ensure(i);
    const it = items[i];
    const tries = { n: 0, list: [] };
    let moved = null;
    const pct = Math.round((i / total) * 100);
    const fig = figHtml(it);
    const choicesHtml = it.choices ? (typeof it.choices[0] === "object" ? graphChoices(it.choices.map((c) => c.graph)) : `<div class="choice-grid text">${it.choices.map((c, k) => `<button type="button" class="choice" data-choice="${"ABCD"[k]}"><span class="choice-letter">${"ABCD"[k]}</span> ${fmt(c)}</button>`).join("")}</div>`) : "";
    host.innerHTML = `
      <div class="practice">
        <div class="ptop">
          <a class="btn ghost small" href="${opts.exitHref}">✕ Exit</a>
          <div class="pbar"><div style="width:${pct}%"></div></div>
          <span class="pcount">${i + 1} / ${total}</span>
        </div>
        <div class="card qcard">
          ${opts.title || it.tier ? `<div class="eyebrow">${esc(opts.title || "")}${topicName(it) ? ` · ${esc(topicName(it))}` : ""}${it.tier && !test ? ` <span class="tier t${it.tier}">${TIER_LABEL[it.tier]}</span>` : ""}</div>` : ""}
          ${it.head ? `<div class="qhead">${fmt(it.head)}</div>` : ""}
          ${fig}
          <div class="qtext">${fmt(it.q)}</div>
          ${it.self
            ? `<textarea class="ans self" rows="3" placeholder="Type your answer here, or work it out on the scratchpad below."></textarea>
               <div class="row"><button class="btn primary" data-act="reveal">Show the answer</button></div>`
            : it.choices
            ? `${choicesHtml}<input class="ans" type="hidden">`
            : `<div class="answer-row">
                 <input class="ans" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="text" enterkeyhint="done" placeholder="Your answer">
                 ${it.kind === "restricted" ? "" : `<button class="btn primary" data-act="check">${test ? (i + 1 < total ? "Next →" : "Finish") : "Check"}</button>`}
               </div>
               ${it.kind === "restricted" ? `<div class="answer-row"><input class="ans2" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Restrictions, e.g. x ≠ 1">
                 <button class="btn primary" data-act="check">${test ? (i + 1 < total ? "Next →" : "Finish") : "Check"}</button></div>` : ""}
               ${it.kind ? `<div class="expr-preview" aria-live="polite"></div>` : ""}
               <div class="symbols">${keysFor(it).map((s) => `<button class="sym" data-sym="${esc(s)}">${esc(s)}</button>`).join("")}</div>`}
          <div class="feedback" aria-live="polite"></div>
          <div class="row tools">
            ${opts.oneTry || test ? "" : `<button class="btn ghost" data-act="hint">\u{1F4A1} Hint</button>`}
            ${test ? `<button class="btn ghost" data-act="skip">Skip ⏭</button>` : ""}
            <button class="btn ghost" data-act="scratch">✏️ Scratchpad</button>
          </div>
          <div class="scratch-host" hidden></div>
        </div>
      </div>`;
    const input = host.querySelector(".ans");
    const input2 = host.querySelector(".ans2");
    const fb = host.querySelector(".feedback");
    const preview = host.querySelector(".expr-preview");
    let typing = input; // the box the maths keys type into
    if (input2) input2.addEventListener("focus", () => { typing = input2; });
    input.addEventListener("focus", () => { typing = input; });
    if (preview) input.addEventListener("input", () => { preview.innerHTML = input.value.trim() ? `<span class="muted small">You typed:</span> ${toHtml(input.value)}` : ""; });
    if (!it.self && !it.choices) setTimeout(() => input.focus({ preventScroll: true }), 50);

    const finish = (correct, given, why = "") => {
      results.push({ item: it, correct, given, n: i });
      logIt(i, it, correct, given, [...tries.list, ...(it.self ? [given] : [])].filter((x) => x !== undefined), why);
      markDay();
      if (correct) fixMistake(it);
      else recordMistake(it, given);
      if (ad && it.tier && !it.self) moved = ad.lad.step({ correct, firstTry: correct && tries.n === 1 });
      run = correct ? run + 1 : 0;
      missRun = correct ? 0 : missRun + 1;
      earned.push(...recordAnswer({ correct, secondTry: correct && tries.n === 2, run }));
    };
    const stepsHtml = () => it.steps?.length
      ? `<div class="callout ex"><div class="eyebrow">How to solve it</div><ol class="steps">${it.steps.map((x) => `<li>${fmt(x)}</li>`).join("")}</ol></div>` : "";
    const struggleHtml = () => missRun >= 3 && !opts.oneTry && missRun % 3 === 0
      ? bubble("calm", `<b>${say("struggle")}</b><br>Try one of these:
          <div class="row wrap">${it.unitId && opts.unitLookup(it.unitId) ? `<a class="btn small" href="#/u/${it.unitId}/learn">\u{1F4D6} Re-read the lesson</a>` : ""}
          <button class="btn small ghost" data-act="scratch">✏️ Draw it on the scratchpad</button>
          <button class="btn small ghost" data-act="next">☕ Keep going, slowly</button></div>
          <small class="muted">Taking a short break and coming back later also works really well.</small>`) : "";
    const tierHtml = () => (moved && i + 1 < ad.n ? `<div class="tier-msg">${tierMessage(moved, ad.lad.tier)}</div>` : "");
    const nextBtn = (label = "Next →") => `<button class="btn primary" data-act="next">${label}</button>`;

    host.querySelector(".qcard").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const act = b.dataset.act;
      if (b.dataset.sym) {
        const s = b.dataset.sym, box = typing;
        const p = box.selectionStart ?? box.value.length;
        box.value = box.value.slice(0, p) + s + box.value.slice(box.selectionEnd ?? p);
        box.focus();
        box.setSelectionRange(p + s.length, p + s.length);
        box.dispatchEvent(new Event("input"));
      } else if (b.dataset.choice) {
        if (fb.dataset.done) return;
        host.querySelectorAll(".choice").forEach((x) => x.classList.toggle("on", x === b));
        input.value = b.dataset.choice;
        doCheck();
      } else if (act === "check") doCheck();
      else if (act === "reveal") {
        fb.innerHTML = `<div class="model"><div class="eyebrow">Model answer</div>${fmt(it.a)}</div>
          <p class="muted">Compare it with yours. Be honest. Mistakes are how your brain learns!</p>
          <div class="row"><button class="btn good" data-act="self-yes">✅ I got it</button>
          <button class="btn warn" data-act="self-no">\u{1F501} Not yet</button></div>`;
        b.remove();
      } else if (act === "self-yes" || act === "self-no") {
        finish(act === "self-yes", input.value);
        if (act === "self-no") {
          fb.innerHTML = bubble("", "Honest checking is how you learn. It's saved in <b>My Mistakes</b> for another try.") + `<div class="row">${nextBtn()}</div>`;
          return;
        }
        advance();
      } else if (act === "next") advance();
      else if (act === "override") {
        const r = results[results.length - 1];
        r.correct = true; fixMistake(it);
        logIt(r.n, it, true, r.given, tries.list, "", { override: true });
        advance();
      } else if (act === "skip") { tries.list.push(""); finish(false, "", "Skipped"); advance(); }
      else if (act === "hint") showHint(it);
      else if (act === "scratch") toggleScratch(it);
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !it.self) { e.preventDefault(); if (input2) input2.focus(); else doCheck(); } });
    input2?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doCheck(); } });

    function doCheck() {
      if (fb.dataset.done) return;
      const raw = input.value, v2 = input2 ? input2.value : "";
      const v = input2 && v2.trim() ? `${raw}; ${v2}` : raw; // what gets logged and shown back
      if (!raw.trim()) { fb.innerHTML = bubble("", test ? "Type an answer, or tap <b>Skip</b> to come back to it in the review." : say("empty")); return; }
      // High-school items are marked by their maths (answers.js); everything else by the Grade 8 checker.
      const hs = it.kind ? markAnswer(raw, it, { restrict: v2 }) : null;
      if (hs?.unreadable) {
        const at = hs.unreadable.at, near = raw.slice(Math.max(0, at - 3), at + 3);
        fb.innerHTML = bubble("try", `I can't read that yet. ${esc(hs.unreadable.err)}${near.trim() ? `, near “<b>${esc(near)}</b>”` : ""}. Fix it and tap <b>Check</b> again.`);
        return;
      }
      const wrongForm = hs && hs.form === "wrong-form";
      const ok = hs ? hs.ok : check(raw, it.a, typeof it.q === "string" ? it.q : "", { strict: it.strict || !!it.choices, approx: it.approx });
      const whyOf = () => (hs ? hs.msg || "" : diagnose(raw, it.a, typeof it.q === "string" ? it.q : "", { strict: it.strict, traps: it.traps || [] }) || "");
      if (test) { // test mode: no marks yet, straight on to the next question
        tries.n = 1; tries.list.push(v);
        finish(ok, v, ok ? "" : whyOf());
        advance();
        return;
      }
      // Right value, wrong form (not simplified, not factored...): nudge once, like a teacher, without a wrong mark.
      const tidy = !opts.oneTry && !it.nudged ? (wrongForm ? hs.msg : ok && !hs ? formNudge(raw, it.a, `${typeof it.q === "string" ? it.q : ""} ${it.head || ""}`) : null) : null;
      if (tidy) {
        it.nudged = true;
        fb.innerHTML = bubble("try", `<div class="why">\u{1F50E} ${tidy}</div><small class="muted">Fix it and tap <b>Check</b> again.</small>`);
        return;
      }
      tries.n++;
      tries.list.push(v);
      if (ok) {
        fb.dataset.done = 1;
        input.classList.add("is-good");
        finish(true, v);
        const extra = runMessage(run);
        const msg = tries.n === 2 ? say("retry") : say("correct");
        fb.innerHTML = bubble("good", `<div class="good-msg">${msg}</div>${extra ? `<div class="run-msg">${extra}</div>` : ""}${tierHtml()}`)
          + badgeToast(earned.splice(0)) + `<div class="row">${nextBtn()}</div>`;
      } else if (tries.n === 1 && !opts.oneTry) {
        input.classList.add("is-bad");
        const why = whyOf();
        fb.innerHTML = bubble("try", `<div class="bad-msg">${say("firstWrong")}</div>
          ${why ? `<div class="why">\u{1F50E} ${why}</div>` : ""}
          <small class="muted">Stuck? Tap <b>\u{1F4A1} Hint</b> for ${it.steps?.length ? "a first step" : "a nudge"}.</small>`);
        setTimeout(() => input.classList.remove("is-bad"), 600);
      } else {
        fb.dataset.done = 1;
        const why = opts.oneTry ? null : whyOf();
        finish(false, v, why || "");
        fb.innerHTML = `<div class="bad-msg">The answer is <b>${fmt(answerText(it))}</b></div>
          ${why ? `<div class="why">\u{1F50E} ${why}</div>` : ""}
          ${opts.oneTry ? `<p class="muted">No problem. This just helps find your starting point.</p>` : stepsHtml() + bubble("", say(it.steps?.length ? "reveal" : "revealNoSteps") + tierHtml())}
          ${struggleHtml()}
          ${badgeToast(earned.splice(0))}
          <div class="row">${nextBtn()}${opts.oneTry ? "" : `<button class="btn ghost" data-act="override">I was right (I typed it differently)</button>`}</div>`;
      }
    }
  }

  function toggleScratch(it) {
    const box = host.querySelector(".scratch-host");
    box.hidden = !box.hidden;
    if (box.hidden) return;
    let s = scratch.get(it);
    if (!s) {
      const wrap = document.createElement("div");
      const ink = new InkCanvas(wrap, { height: 520, background: "grid", strokes: [] });
      s = { wrap, ink, bar: inkToolbar(ink) };
      scratch.set(it, s);
    }
    box.replaceChildren(s.bar, s.wrap);
    s.ink.resize();
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function showHint(it) {
    const u = opts.unitLookup(it.unitId);
    // Hints come one at a time, like a teacher: a nudge or first step first, the full method last.
    const tiers = [];
    if (it.steps?.length) {
      it.steps.forEach((x, k) => tiers.push({ t: `Step ${k + 1}`, h: `<p>${fmt(x)}</p>` }));
      if (u) tiers.push({ t: "Key idea for this unit", h: u.key.map((k) => `<p>${fmt(k)}</p>`).join("") });
    } else {
      tiers.push({ t: "Nudge", h: `<p>Read the question slowly. What is it asking you to find? Which numbers or words matter most?</p>
        <p>Try drawing it on the ✏️ scratchpad.</p>` });
      if (u) {
        tiers.push({ t: "Key idea", h: u.key.map((k) => `<p>${fmt(k)}</p>`).join("") });
        tiers.push({ t: "Worked example", h: u.example.map((k) => `<p>${fmt(k)}</p>`).join("") });
      }
    }
    let shown = 1;
    const dlg = document.createElement("div");
    dlg.className = "modal";
    const draw = () => {
      dlg.innerHTML = `<div class="modal-card">
        <div class="row between"><h3>${OWL} Coach Owl's hints</h3><button class="btn ghost small" data-close>✕</button></div>
        ${tiers.slice(0, shown).map((x) => `<div class="callout"><div class="eyebrow">${x.t}</div>${x.h}</div>`).join("")}
        <div class="row">${shown < tiers.length ? `<button class="btn" data-more>Show the next hint (${shown}/${tiers.length})</button>` : ""}
          <button class="btn primary" data-close>Got it, I'll try</button></div>
      </div>`;
    };
    draw();
    dlg.addEventListener("click", (e) => {
      if (e.target.closest("[data-more]")) { shown++; draw(); return; }
      if (e.target === dlg || e.target.closest("[data-close]")) dlg.remove();
    });
    document.body.append(dlg);
  }

  function advance() {
    i++;
    if (i < total) { renderQuestion(); window.scrollTo({ top: 0 }); }
    else renderDone();
  }

  function renderDone() {
    close();
    if (test) return renderTestDone();
    // In the high-school courses only machine-marked answers count toward the level (opts.machineLevel).
    const scored = opts.machineLevel ? results.filter((r) => !r.item.self) : results;
    const s = scored.filter((r) => r.correct).length, t = scored.length;
    const cap = levelCap(scored), raw = level(s, t), lv = Math.min(raw, cap);
    const auto = results.filter((r) => !r.item.self);
    const topRight = Math.max(0, ...results.filter((r) => r.correct && r.item.tier).map((r) => r.item.tier));
    const missed = results.filter((r) => !r.correct);
    host.innerHTML = `
      <div class="card done">
        <div class="big">${lv >= 3 ? "\u{1F31F}" : lv === 2 ? "\u{1F4AA}" : "\u{1F331}"}</div>
        <h2>You got ${s} out of ${t}</h2>
        <p class="level l${lv}">Level ${lv}: ${LEVEL_TEXT[lv]}</p>
        ${ad && topRight ? `<p class="muted">Hardest questions you got right: <span class="tier t${topRight}">${TIER_LABEL[topRight]}</span></p>` : ""}
        ${ad && capNote(cap, raw) ? `<p class="cap-note">${capNote(cap, raw)}</p>` : ""}
        <div class="coach-say"><span class="owl">${OWL}</span><div>${doneMessage(lv, s, t)}</div></div>
        <div class="goal-row">${goalRing(56)}<div><b>Today's goal</b><br><small class="muted">${todayCount() >= DAILY_GOAL ? "Done! Great job showing up today." : `${DAILY_GOAL - todayCount()} more question${DAILY_GOAL - todayCount() === 1 ? "" : "s"} to go`}</small></div></div>
        ${badgeToast(earned.splice(0))}
        ${topicTable()}
        ${opts.confidence ? `<div class="conf"><div class="eyebrow">How well do I get it?</div>
          ${[1, 2, 3, 4].map((n) => `<button class="btn conf-b" data-conf="${n}">${n}<small>${LEVEL_TEXT[n]}</small></button>`).join("")}</div>` : ""}
        ${missed.length ? `<details class="missed"><summary>Review the ${missed.length} I missed</summary>
          ${missed.map((r) => `<div class="miss"><div>${fmt(r.item.q)}</div><div class="muted">You wrote: ${esc(r.given || "(blank)")}</div><div><b>Answer:</b> ${fmt(answerText(r.item))}</div></div>`).join("")}</details>` : ""}
        <div class="row center">
          <button class="btn primary" data-act="again">Practise again</button>
          <a class="btn ghost" href="${opts.exitHref}">Done</a>
        </div>
      </div>`;
    opts.onFinish?.({ score: s, total: t, autoScore: auto.filter((r) => r.correct).length, autoTotal: auto.length, results, cap, endTier: ad?.lad.tier, mins: minutes(t0, Date.now()) });
    host.querySelector(".done").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.conf) {
        host.querySelectorAll(".conf-b").forEach((x) => x.classList.toggle("on", x === b));
        opts.onConfidence?.(+b.dataset.conf);
      } else if (b.dataset.act === "again") opts.onAgain?.();
    });
  }

  // Per-topic scores, for multi-topic tests and learning sessions.
  const topicTable = () => {
    const rows = byTopic(results);
    if (!opts.showTopic || rows.length < 2) return "";
    return `<table class="prog topic-scores"><tr><th>Topic</th><th>Right</th></tr>${rows.map((r) => {
      const u = opts.unitLookup(r.unitId);
      return `<tr><td>${esc(u ? u.title : r.unitId)}</td><td>${r.right} / ${r.total}</td></tr>`;
    }).join("")}</table>`;
  };

  function renderTestDone() {
    const s = results.filter((r) => r.correct).length, t = results.length, lv = level(s, t);
    const mins = minutes(t0, Date.now());
    host.innerHTML = `
      <div class="card done">
        <div class="big">${lv >= 3 ? "\u{1F31F}" : lv === 2 ? "\u{1F4AA}" : "\u{1F331}"}</div>
        <h2>Test score: ${s} out of ${t} (${t ? Math.round((s / t) * 100) : 0}%)</h2>
        <p class="level l${lv}">Level ${lv}: ${LEVEL_TEXT[lv]}</p>
        <p class="muted">Time: ${mins} min</p>
        <div class="coach-say"><span class="owl">${OWL}</span><div>${doneMessage(lv, s, t)}
          ${t - s ? `<br>The ${t - s} you missed are saved in <b>My Mistakes</b> so you can practise them.` : ""}</div></div>
        ${topicTable()}
        ${badgeToast(earned.splice(0))}
        <h3>Check your answers</h3>
        <ol class="test-review">${results.map((r) => `<li class="${r.correct ? "ok" : "no"}">
          ${r.item.head ? `<div class="muted small">${fmt(r.item.head)}</div>` : ""}<div>${fmt(r.item.q)}</div>
          <div>${r.correct ? "✅" : "❌"} You wrote: <b>${r.given ? esc(r.given) : "(skipped)"}</b>${r.correct ? "" : ` · Answer: <b>${fmt(answerText(r.item))}</b>`}</div>
          ${!r.correct && r.item.steps?.length ? `<details><summary>How to solve it</summary><ol class="steps">${r.item.steps.map((x) => `<li>${fmt(x)}</li>`).join("")}</ol></details>` : ""}
        </li>`).join("")}</ol>
        <div class="row center">
          <button class="btn primary" data-act="again">Try another test</button>
          <a class="btn ghost" href="${opts.exitHref}">Done</a>
        </div>
      </div>`;
    const auto = results.filter((r) => !r.item.self);
    opts.onFinish?.({ score: s, total: t, autoScore: auto.filter((r) => r.correct).length, autoTotal: auto.length, results, mins });
    host.querySelector(".done").addEventListener("click", (e) => { if (e.target.closest("[data-act=again]")) opts.onAgain?.(); });
  }

  renderQuestion();
  return { destroy: close };
}

export { plain };
