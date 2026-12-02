// Notebook pages: Cornell notes (cue column + handwriting + summary), blank pages and graph paper.
import { pages, today } from "./store.js";
import { InkCanvas, inkToolbar } from "./ink.js";
import { esc } from "./format.js";

export const SUBJECTS = ["Math", "Science", "English", "French", "History", "Geography", "Other"];
export const PAGE_TYPES = {
  cornell: { label: "Cornell notes", icon: "\u{1F4D3}", bg: "lines" },
  blank: { label: "Blank page", icon: "\u{1F4C4}", bg: "none" },
  graph: { label: "Graph paper", icon: "\u{1F4D0}", bg: "grid" },
};

export function newPage({ id, type = "cornell", subject = "Math", title = "" } = {}) {
  const now = Date.now();
  return {
    id: id || "p" + now.toString(36) + Math.random().toString(36).slice(2, 6),
    type, subject, title, date: today(), cue: "", summary: "", typed: "", strokes: [],
    height: type === "cornell" ? 1300 : 1500, created: now, updated: now,
  };
}

/** Render the editor for a page into host. Creates the page from `defaults` if it doesn't exist yet. */
export async function openEditor(host, id, defaults = {}, { onDelete, lockTitle = false } = {}) {
  let page = (await pages.get(id)) || newPage({ id, ...defaults });
  const t = PAGE_TYPES[page.type] || PAGE_TYPES.cornell;
  host.innerHTML = `
    <div class="note-editor">
      <div class="note-head">
        <input class="note-title" placeholder="Page title (topic)" value="${esc(page.title)}" ${lockTitle ? "readonly" : ""}>
        <select class="note-subject">${SUBJECTS.map((s) => `<option ${s === page.subject ? "selected" : ""}>${s}</option>`).join("")}</select>
        <span class="note-date">${esc(page.date)}</span>
        <span class="saved muted">Saved ✓</span>
      </div>
      <div class="ink-toolbar-host sticky"></div>
      ${page.type === "cornell" ? `
        <div class="cornell">
          <div class="cue-col">
            <div class="eyebrow purple">Cue column</div>
            <textarea class="cue lined" placeholder="After class: questions and key words">${esc(page.cue)}</textarea>
          </div>
          <div class="notes-col">
            <div class="eyebrow">Notes: short phrases, examples, drawings</div>
            <div class="ink-host"></div>
          </div>
        </div>
        <div class="summary-box">
          <div class="eyebrow green">Summary: in my own words (2-3 sentences)</div>
          <textarea class="summary lined" rows="3" placeholder="What was this lesson about?">${esc(page.summary)}</textarea>
        </div>` : `<div class="ink-host full"></div>`}
      <details class="typed-box" ${page.typed ? "open" : ""}>
        <summary>⌨️ Typed notes (optional)</summary>
        <textarea class="typed lined" rows="5" placeholder="Prefer typing? Write here.">${esc(page.typed)}</textarea>
      </details>
      <div class="row between">
        <button class="btn ghost" data-act="space">➕ More space</button>
        ${onDelete ? `<button class="btn danger ghost" data-act="delete">Delete page</button>` : ""}
      </div>
    </div>`;

  const savedEl = host.querySelector(".saved");
  let timer;
  const persist = () => {
    savedEl.textContent = "Saving…";
    clearTimeout(timer);
    timer = setTimeout(async () => {
      page = { ...page, strokes: ink.strokes, height: ink.height, updated: Date.now() };
      await pages.put(page);
      savedEl.textContent = "Saved ✓";
    }, 600);
  };
  const ink = new InkCanvas(host.querySelector(".ink-host"), {
    strokes: page.strokes, height: page.height, background: t.bg, onChange: persist,
  });
  host.querySelector(".ink-toolbar-host").append(inkToolbar(ink));

  const bindText = (sel, field) => {
    const el = host.querySelector(sel);
    if (el) el.addEventListener("input", () => { page[field] = el.value; persist(); });
  };
  bindText(".note-title", "title");
  bindText(".cue", "cue");
  bindText(".summary", "summary");
  bindText(".typed", "typed");
  host.querySelector(".note-subject").addEventListener("change", (e) => { page.subject = e.target.value; persist(); });
  host.querySelector('[data-act="space"]').addEventListener("click", () => ink.addSpace());
  host.querySelector('[data-act="delete"]')?.addEventListener("click", async () => {
    if (!confirm("Delete this page? This can't be undone.")) return;
    clearTimeout(timer);
    await pages.del(page.id);
    onDelete();
  });
  if (!(await pages.get(page.id))) await pages.put(page);
  return { destroy: () => { ink.destroy(); } };
}
