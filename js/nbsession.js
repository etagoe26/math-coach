// A Notebook Review session: see the cue, write your answer first, Show, then rate yourself.
// Writing before looking is the point (retrieval practice); the pad is practice space and isn't saved.
import { InkCanvas } from "./ink.js";
import { esc } from "./format.js";
import { PAGE_TYPES } from "./notebook.js";
import { inkExtent } from "./nbreview.js";

/**
 * cards: today's cards (nbreview.js shape). pages: her pages (for cue answers). subjects: [{name, emoji, color}].
 * onRate(card, r) is called after each rating; onDone(results) at the end.
 */
export function runReview(host, { cards, pages, subjects, onRate, onDone }) {
  let i = 0, pad = null, notes = null;
  const results = [];
  const byId = new Map(pages.map((p) => [p.id, p]));
  const subj = (n) => subjects.find((s) => s.name === n) || { emoji: "\u{1F4C1}", color: "#6b7280" };
  const cleanup = () => { pad?.destroy(); notes?.destroy(); pad = notes = null; };

  const show = () => {
    cleanup();
    const c = cards[i], s = subj(c.subject), page = byId.get(c.pageId);
    const ask = c.kind === "vocab" ? (c.dir === "fwd" ? "What does this mean?" : "How do you say this?") : "From your notes:";
    host.innerHTML = `<div class="card rv-card" style="--c:${esc(s.color)}">
      <div class="rv-head" data-subject="${esc(c.subject)}">${s.emoji} ${esc(c.subject)}${c.topic ? ` · ${esc(c.topic)}` : ""}<span class="muted">card ${i + 1} of ${cards.length}</span></div>
      <p class="muted small">${ask}</p>
      <div class="rv-prompt">${esc(c.prompt)}</div>
      <div class="rv-pad">
        <div class="eyebrow">Write your answer first</div>
        <div class="rv-ink"></div>
        <textarea class="rv-type lined" rows="3" placeholder="Type your answer" hidden></textarea>
        <div class="row wrap">
          <button class="btn primary" data-show>Show answer</button>
          <button class="btn ghost small" data-typeit>⌨️ Type instead</button>
          <button class="btn ghost small" data-show>Skip writing</button>
        </div>
      </div>
      <div class="rv-answer" hidden>
        <p class="muted small">Check against your notes. How did you do?</p>
        <div class="row wrap rv-rate">
          <button class="btn primary" data-rate="got">✅ Got it</button>
          <button class="btn ghost" data-rate="nearly">\u{1F90F} Nearly</button>
          <button class="btn ghost" data-rate="not">\u{1F501} Not yet</button>
        </div>
        ${c.kind === "vocab" ? `<div class="rv-other">${esc(c.answer)}</div>
          ${c.extra?.example ? `<p><i>${esc(c.extra.example)}</i></p>` : ""}${c.extra?.note ? `<p class="muted">${esc(c.extra.note)}</p>` : ""}`
        : `<div class="eyebrow">Your notes${page ? `: ${esc(page.title || c.topic || "")}` : ""}</div>
          ${inkExtent(page?.strokes) ? `<div class="rv-notes"></div>` : `<p class="muted small">No handwriting on this page.</p>`}
          ${page?.summary ? `<div class="eyebrow green">Summary</div><p>${esc(page.summary)}</p>` : ""}
          ${page?.typed ? `<div class="eyebrow">Typed notes</div><p class="rv-typed">${esc(page.typed)}</p>` : ""}`}
        ${page ? `<p><a href="#/note/${encodeURIComponent(page.id)}">Open the page</a></p>` : ""}
      </div></div>`;
    pad = new InkCanvas(host.querySelector(".rv-ink"), { height: 220, background: "lines" });
    host.querySelector("[data-typeit]").onclick = (e) => {
      const ta = host.querySelector(".rv-type");
      ta.hidden = !ta.hidden;
      host.querySelector(".rv-ink").hidden = !ta.hidden;
      e.target.textContent = ta.hidden ? "⌨️ Type instead" : "✍️ Write instead";
      if (!ta.hidden) ta.focus();
    };
    host.querySelectorAll("[data-show]").forEach((b) => b.onclick = () => {
      host.querySelector(".rv-pad").hidden = true;
      host.querySelector(".rv-answer").hidden = false;
      // The page's handwriting, read-only. The cue column stays hidden: the cue is the question.
      const nh = host.querySelector(".rv-notes");
      if (nh && page) {
        const t = PAGE_TYPES[page.type] || PAGE_TYPES.cornell;
        const h = Math.min(page.height || 1300, inkExtent(page.strokes) + 60); // stop just below the last line she wrote
        notes = new InkCanvas(nh, { strokes: [...(page.strokes || [])], height: Math.max(200, h), background: t.bg });
      }
    });
    host.querySelectorAll("[data-rate]").forEach((b) => b.onclick = () => {
      results.push({ id: c.id, r: b.dataset.rate });
      onRate(c, b.dataset.rate);
      i++;
      if (i < cards.length) show(); else { cleanup(); onDone(results); }
    });
  };
  show();
  return { destroy: cleanup };
}
