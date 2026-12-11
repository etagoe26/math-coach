// Notebook pages: Cornell notes (cue column + handwriting + summary), typed pages, blank, graph and dot paper.
// Every page has a subject and a topic, an "Ask my teacher" flag, and optional photos with captions.
import { pages, today, state } from "./store.js";
import { InkCanvas, inkToolbar } from "./ink.js";
import { esc } from "./format.js";
import { subjectList, pageDefaults, topicSuggestions, pageTopic } from "./nbcore.js";

export const PAGE_TYPES = {
  cornell: { label: "Cornell notes", icon: "\u{1F4D3}", bg: "lines" },
  typed: { label: "Typed page", icon: "⌨️", bg: "none" },
  vocab: { label: "Vocabulary", icon: "\u{1F5E3}️", bg: "lines" },
  blank: { label: "Blank page", icon: "\u{1F4C4}", bg: "none" },
  graph: { label: "Graph paper", icon: "\u{1F4D0}", bg: "grid" },
  dots: { label: "Dot paper", icon: "⚫", bg: "dots" },
};
/** Her subjects (or the defaults), plus any subject the given pages use. */
export const mySubjects = (pageList = []) => subjectList(state.notebook?.subjects, pageList);

export function newPage({ id, type = "cornell", subject = "Math", title = "", topic = "" } = {}) {
  const now = Date.now();
  return {
    id: id || "p" + now.toString(36) + Math.random().toString(36).slice(2, 6),
    type, subject, title, topic, flag: false, photos: [], vocab: [], date: today(), cue: "", summary: "", typed: "", strokes: [],
    height: type === "cornell" ? 1300 : type === "typed" ? 700 : type === "vocab" ? 600 : 1500, created: now, updated: now,
  };
}

/** Render the editor for a page into host. Creates the page from `defaults` if it doesn't exist yet. */
export async function openEditor(host, id, defaults = {}, { onDelete, lockTitle = false, extras } = {}) {
  const stored = await pages.get(id);
  let page = stored || newPage({ id, ...defaults });
  page = { ...page, ...pageDefaults(page) };
  if (!page.topic && pageTopic(page)) page.topic = pageTopic(page); // unit notes: the unit name is the topic
  const t = PAGE_TYPES[page.type] || PAGE_TYPES.cornell;
  const all = await pages.all();
  const subjects = mySubjects([page]);
  const typedMain = page.type === "typed";
  host.innerHTML = `
    <div class="note-editor">
      <div class="note-head">
        <input class="note-title" placeholder="Page title" value="${esc(page.title)}" ${lockTitle ? "readonly" : ""}>
        <select class="note-subject" aria-label="Subject">${subjects.map((s) => `<option value="${esc(s.name)}" ${s.name === page.subject ? "selected" : ""}>${s.emoji} ${esc(s.name)}</option>`).join("")}</select>
        <input class="note-topic" list="topic-list" placeholder="Topic (e.g. Verbs)" aria-label="Topic" value="${esc(page.topic)}">
        <datalist id="topic-list"></datalist>
        <span class="note-date">${esc(page.date)}</span>
        <button class="btn ghost small flag-btn" data-act="flag" aria-pressed="${page.flag}">❓ Ask my teacher</button>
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
        </div>` : typedMain ? `
        <div class="typed-main">
          <textarea class="typed lined" rows="14" placeholder="In your own words: short phrases, not copying">${esc(page.typed)}</textarea>
        </div>
        <div class="eyebrow">Sketches</div>
        <div class="ink-host full"></div>` : page.type === "vocab" ? `
        <div class="vocab-host"></div>
        <div class="eyebrow">Handwriting (optional)</div>
        <div class="ink-host full"></div>` : `<div class="ink-host full"></div>`}
      ${typedMain ? "" : `<details class="typed-box" ${page.typed ? "open" : ""}>
        <summary>⌨️ Typed notes (optional)</summary>
        <textarea class="typed lined" rows="5" placeholder="In your own words: short phrases, not copying">${esc(page.typed)}</textarea>
      </details>`}
      <div class="photos-host"></div>
      <div class="row between">
        <button class="btn ghost" data-act="space">➕ More space</button>
        ${onDelete ? `<button class="btn danger ghost" data-act="delete">Delete page</button>` : ""}
      </div>
    </div>`;

  const fillTopics = () => {
    host.querySelector("#topic-list").innerHTML = topicSuggestions(all, page.subject).map((x) => `<option value="${esc(x)}">`).join("");
  };
  fillTopics();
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
  bindText(".note-topic", "topic");
  bindText(".cue", "cue");
  bindText(".summary", "summary");
  bindText(".typed", "typed");
  host.querySelector(".note-subject").addEventListener("change", (e) => { page.subject = e.target.value; fillTopics(); persist(); });
  const flagBtn = host.querySelector('[data-act="flag"]');
  flagBtn.addEventListener("click", () => {
    page.flag = !page.flag;
    flagBtn.setAttribute("aria-pressed", String(page.flag));
    persist();
  });
  host.querySelector('[data-act="space"]').addEventListener("click", () => ink.addSpace());
  host.querySelector('[data-act="delete"]')?.addEventListener("click", async () => {
    if (!confirm("Delete this page? This can't be undone.")) return;
    clearTimeout(timer);
    await extras?.onDeletePage?.(page);
    await pages.del(page.id);
    onDelete();
  });
  if (page.type === "vocab") vocabEditor(host.querySelector(".vocab-host"), { get: () => page, set: (p) => { page = p; }, persist });
  // Photos (and anything else that edits the page) work on the same page object and save through persist.
  extras?.mount?.(host.querySelector(".photos-host"), { get: () => page, set: (p) => { page = p; }, persist });
  if (!stored) await pages.put(page);
  return { destroy: () => { ink.destroy(); } };
}

// ------------------------------------------------------------------ vocabulary table (languages)
// Rows of word · meaning · example sentence · note. In v25 Review, each row with a word and a meaning becomes two cards.
const VOCAB_FIELDS = [["word", "Word"], ["meaning", "Meaning"], ["example", "Example sentence"], ["note", "Note (e.g. gender)"]];
const rowId = () => "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function vocabEditor(host, ed) {
  if (!(ed.get().vocab || []).length) ed.set({ ...ed.get(), vocab: [{ id: rowId(), word: "", meaning: "", example: "", note: "" }] });
  const draw = (focusId) => {
    const rows = ed.get().vocab;
    host.innerHTML = `<table class="vocab"><thead><tr>${VOCAB_FIELDS.map(([, l]) => `<th>${l}</th>`).join("")}<th></th></tr></thead>
      <tbody>${rows.map((r) => `<tr data-id="${esc(r.id)}">${VOCAB_FIELDS.map(([f, l]) =>
        `<td data-label="${l}"><input data-f="${f}" value="${esc(r[f] || "")}" aria-label="${l}" autocomplete="off"></td>`).join("")}
        <td><button class="btn ghost small" data-rmrow aria-label="Remove this word">✕</button></td></tr>`).join("")}</tbody></table>
      <button class="btn ghost" data-act="addrow">➕ Add a word</button>`;
    if (focusId) host.querySelector(`tr[data-id="${focusId}"] [data-f="word"]`)?.focus();
  };
  const addRow = () => {
    const id = rowId();
    ed.set({ ...ed.get(), vocab: [...ed.get().vocab, { id, word: "", meaning: "", example: "", note: "" }] });
    ed.persist();
    draw(id);
  };
  host.addEventListener("input", (e) => {
    const inp = e.target.closest("[data-f]");
    if (!inp) return;
    const id = inp.closest("tr").dataset.id, f = inp.dataset.f;
    ed.set({ ...ed.get(), vocab: ed.get().vocab.map((r) => (r.id === id ? { ...r, [f]: inp.value } : r)) });
    ed.persist();
  });
  host.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.dataset?.f === "note") { e.preventDefault(); addRow(); }
  });
  host.addEventListener("click", (e) => {
    if (e.target.closest('[data-act="addrow"]')) return addRow();
    const rm = e.target.closest("[data-rmrow]");
    if (!rm) return;
    const id = rm.closest("tr").dataset.id, row = ed.get().vocab.find((r) => r.id === id);
    const filled = VOCAB_FIELDS.some(([f]) => String(row?.[f] || "").trim());
    if (filled && !confirm("Remove this word from the page?")) return;
    ed.set({ ...ed.get(), vocab: ed.get().vocab.filter((r) => r.id !== id) });
    ed.persist();
    draw();
  });
  draw();
}
