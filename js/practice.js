// One question at a time with instant feedback, hints, a handwriting scratchpad and a results screen.
// Items: {key?, unitId, q, a, strict?, self?, head?, fig?}
import { check, isSelfCheck, plain, diagnose, formNudge } from "./checker.js";
import { fmt, esc } from "./format.js";
import { FIGURES } from "./figures.js";
import { InkCanvas, inkToolbar } from "./ink.js";
import { markDay, recordMistake, fixMistake, level, LEVEL_TEXT } from "./store.js";
import { OWL, say, runMessage, doneMessage, recordAnswer, badgeToast, goalRing, todayCount, DAILY_GOAL } from "./coach.js";

const SYMBOLS = ["−", "/", "×", "÷", "^", "√", "π", "(", ")", ",", "<", ">", "≤", "≥", "=", "°", "%", "$"];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

/**
 * opts: { title, items, unitLookup(id) -> {key, example, title}, oneTry?, onFinish(result), exitHref,
 *         confidence? (ask 1-4 at the end) }
 */
export function runPractice(host, opts) {
  const items = opts.items.map((it) => ({ ...it, self: it.self ?? isSelfCheck(it.a) }));
  const results = [];
  const scratch = new Map();
  const earned = [];
  let i = 0, run = 0, missRun = 0;
  const bubble = (cls, html) => `<div class="coach-say ${cls}"><span class="owl">${OWL}</span><div>${html}</div></div>`;

  const close = () => scratch.forEach((s) => s.ink.destroy());

  function renderQuestion() {
    const it = items[i];
    const tries = { n: 0 };
    const pct = Math.round((i / items.length) * 100);
    const fig = it.fig && FIGURES[it.fig] ? FIGURES[it.fig]() : "";
    host.innerHTML = `
      <div class="practice">
        <div class="ptop">
          <a class="btn ghost small" href="${opts.exitHref}">✕ Exit</a>
          <div class="pbar"><div style="width:${pct}%"></div></div>
          <span class="pcount">${i + 1} / ${items.length}</span>
        </div>
        <div class="card qcard">
          ${opts.title ? `<div class="eyebrow">${esc(opts.title)}</div>` : ""}
          ${it.head ? `<div class="qhead">${fmt(it.head)}</div>` : ""}
          ${fig}
          <div class="qtext">${fmt(it.q)}</div>
          ${it.self
            ? `<textarea class="ans self" rows="3" placeholder="Type your answer here, or work it out on the scratchpad below."></textarea>
               <div class="row"><button class="btn primary" data-act="reveal">Show the answer</button></div>`
            : `<div class="answer-row">
                 <input class="ans" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="text" enterkeyhint="done" placeholder="Your answer">
                 <button class="btn primary" data-act="check">Check</button>
               </div>
               <div class="symbols">${SYMBOLS.map((s) => `<button class="sym" data-sym="${esc(s)}">${esc(s)}</button>`).join("")}</div>`}
          <div class="feedback" aria-live="polite"></div>
          <div class="row tools">
            ${opts.oneTry ? "" : `<button class="btn ghost" data-act="hint">\u{1F4A1} Hint</button>`}
            <button class="btn ghost" data-act="scratch">✏️ Scratchpad</button>
          </div>
          <div class="scratch-host" hidden></div>
        </div>
      </div>`;
    const input = host.querySelector(".ans");
    const fb = host.querySelector(".feedback");
    if (!it.self) setTimeout(() => input.focus({ preventScroll: true }), 50);

    const finish = (correct, given) => {
      results.push({ item: it, correct, given });
      markDay();
      if (correct) fixMistake(it);
      else recordMistake(it, given);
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
    const nextBtn = (label = "Next →") => `<button class="btn primary" data-act="next">${label}</button>`;

    host.querySelector(".qcard").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const act = b.dataset.act;
      if (b.dataset.sym) {
        const s = b.dataset.sym;
        const p = input.selectionStart ?? input.value.length;
        input.value = input.value.slice(0, p) + s + input.value.slice(input.selectionEnd ?? p);
        input.focus();
        input.setSelectionRange(p + s.length, p + s.length);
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
      else if (act === "override") { results[results.length - 1].correct = true; fixMistake(it); advance(); }
      else if (act === "hint") showHint(it);
      else if (act === "scratch") toggleScratch(it);
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !it.self) { e.preventDefault(); doCheck(); } });

    function doCheck() {
      if (fb.dataset.done) return;
      const v = input.value;
      if (!v.trim()) { fb.innerHTML = bubble("", say("empty")); return; }
      const ok = check(v, it.a, typeof it.q === "string" ? it.q : "", { strict: it.strict, approx: it.approx });
      // Right value, wrong form (not simplified, not scientific notation): nudge once, like a teacher, without a wrong mark.
      const tidy = ok && !opts.oneTry && !it.nudged ? formNudge(v, it.a, `${typeof it.q === "string" ? it.q : ""} ${it.head || ""}`) : null;
      if (tidy) {
        it.nudged = true;
        fb.innerHTML = bubble("try", `<div class="why">\u{1F50E} ${tidy}</div><small class="muted">Fix it and tap <b>Check</b> again.</small>`);
        return;
      }
      tries.n++;
      if (ok) {
        fb.dataset.done = 1;
        input.classList.add("is-good");
        finish(true, v);
        const extra = runMessage(run);
        const msg = tries.n === 2 ? say("retry") : say("correct");
        fb.innerHTML = bubble("good", `<div class="good-msg">${msg}</div>${extra ? `<div class="run-msg">${extra}</div>` : ""}`)
          + badgeToast(earned.splice(0)) + `<div class="row">${nextBtn()}</div>`;
      } else if (tries.n === 1 && !opts.oneTry) {
        input.classList.add("is-bad");
        const why = diagnose(v, it.a, typeof it.q === "string" ? it.q : "", { strict: it.strict, traps: it.traps || [] });
        fb.innerHTML = bubble("try", `<div class="bad-msg">${say("firstWrong")}</div>
          ${why ? `<div class="why">\u{1F50E} ${why}</div>` : ""}
          <small class="muted">Stuck? Tap <b>\u{1F4A1} Hint</b> for ${it.steps?.length ? "a first step" : "a nudge"}.</small>`);
        setTimeout(() => input.classList.remove("is-bad"), 600);
      } else {
        fb.dataset.done = 1;
        const why = opts.oneTry ? null : diagnose(v, it.a, typeof it.q === "string" ? it.q : "", { strict: it.strict, traps: it.traps || [] });
        finish(false, v);
        fb.innerHTML = `<div class="bad-msg">The answer is <b>${fmt(it.a)}</b></div>
          ${why ? `<div class="why">\u{1F50E} ${why}</div>` : ""}
          ${opts.oneTry ? `<p class="muted">No problem. This just helps find your starting point.</p>` : stepsHtml() + bubble("", say(it.steps?.length ? "reveal" : "revealNoSteps"))}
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
    if (i < items.length) { renderQuestion(); window.scrollTo({ top: 0 }); }
    else renderDone();
  }

  function renderDone() {
    close();
    const s = results.filter((r) => r.correct).length, t = results.length;
    const lv = level(s, t);
    const missed = results.filter((r) => !r.correct);
    host.innerHTML = `
      <div class="card done">
        <div class="big">${lv >= 3 ? "\u{1F31F}" : lv === 2 ? "\u{1F4AA}" : "\u{1F331}"}</div>
        <h2>You got ${s} out of ${t}</h2>
        <p class="level l${lv}">Level ${lv}: ${LEVEL_TEXT[lv]}</p>
        <div class="coach-say"><span class="owl">${OWL}</span><div>${doneMessage(lv, s, t)}</div></div>
        <div class="goal-row">${goalRing(56)}<div><b>Today's goal</b><br><small class="muted">${todayCount() >= DAILY_GOAL ? "Done! Great job showing up today." : `${DAILY_GOAL - todayCount()} more question${DAILY_GOAL - todayCount() === 1 ? "" : "s"} to go`}</small></div></div>
        ${badgeToast(earned.splice(0))}
        ${opts.confidence ? `<div class="conf"><div class="eyebrow">How well do I get it?</div>
          ${[1, 2, 3, 4].map((n) => `<button class="btn conf-b" data-conf="${n}">${n}<small>${LEVEL_TEXT[n]}</small></button>`).join("")}</div>` : ""}
        ${missed.length ? `<details class="missed"><summary>Review the ${missed.length} I missed</summary>
          ${missed.map((r) => `<div class="miss"><div>${fmt(r.item.q)}</div><div class="muted">You wrote: ${esc(r.given || "(blank)")}</div><div><b>Answer:</b> ${fmt(r.item.a)}</div></div>`).join("")}</details>` : ""}
        <div class="row center">
          <button class="btn primary" data-act="again">Practise again</button>
          <a class="btn ghost" href="${opts.exitHref}">Done</a>
        </div>
      </div>`;
    opts.onFinish?.({ score: s, total: t, results });
    host.querySelector(".done").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.conf) {
        host.querySelectorAll(".conf-b").forEach((x) => x.classList.toggle("on", x === b));
        opts.onConfidence?.(+b.dataset.conf);
      } else if (b.dataset.act === "again") opts.onAgain?.();
    });
  }

  renderQuestion();
  return { destroy: close };
}

export { plain };
