// Notebook photos: pick from the camera or gallery, shrink on the tablet, and show each one with a caption box.
// The research behind the caption: a photo helps only when she writes what it shows in her own words.
import { photoStore, photosAvailable } from "./store.js";
import { fitSize } from "./nbcore.js";
import { esc } from "./format.js";

/** Ask for one photo (camera or gallery). Resolves to the File, or null if she cancels. */
export function pickPhoto() {
  return new Promise((resolve) => {
    // No "capture" attribute: on Android it would open the camera only. Without it Chrome offers camera AND gallery.
    const input = Object.assign(document.createElement("input"), { type: "file", accept: "image/*" });
    input.style.display = "none";
    input.addEventListener("change", () => { resolve(input.files[0] || null); input.remove(); });
    input.addEventListener("cancel", () => { resolve(null); input.remove(); });
    document.body.append(input);
    input.click();
  });
}

/** Shrink a photo to at most 1600 px on its longest side, as a JPEG (quality 0.8). */
export async function shrink(file) {
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { throw new Error("That file isn't a photo this tablet can open."); }
  const { w, h } = fitSize(bmp.width, bmp.height);
  const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff"; // transparent PNGs would turn black as JPEG
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  return { data: c.toDataURL("image/jpeg", 0.8), w, h };
}
const newId = () => "ph" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/** Add a photo File to a page: shrink it, store it, and add { id, w, h, caption } to the page. */
export async function addPhoto(file, ed) {
  const { data, w, h } = await shrink(file);
  const page = ed.get(), id = newId();
  await photoStore.put({ id, page: page.id, data });
  ed.set({ ...page, photos: [...(page.photos || []), { id, w, h, caption: "" }] });
  ed.persist();
  return id;
}

/** The editor's photo section (openEditor's `extras`). */
export const photoExtras = {
  async mount(host, ed) {
    const ok = await photosAvailable();
    const render = async () => {
      const list = ed.get().photos || [];
      host.innerHTML = `<div class="photos">
        ${ok ? `<button class="btn ghost" data-act="addphoto">\u{1F4F7} Add photo</button>`
          : `<p class="muted small">Photos need this browser's storage, which isn't available here.</p>`}
        <p class="photo-err small" hidden></p>
        ${list.map((ph) => `<figure class="photo-card" data-id="${esc(ph.id)}">
          <img alt="" width="${ph.w}" height="${ph.h}">
          <textarea class="photo-caption lined" rows="2" placeholder="What does this show? (in your own words)">${esc(ph.caption || "")}</textarea>
          <p class="photo-hint muted small" ${ph.caption ? "hidden" : ""}>Add a line about this photo.</p>
          <button class="btn ghost small danger" data-rmphoto>Remove photo</button></figure>`).join("")}</div>`;
      for (const fig of host.querySelectorAll(".photo-card")) {
        const rec = await photoStore.get(fig.dataset.id);
        if (rec) fig.querySelector("img").src = rec.data;
        else fig.querySelector("img").alt = "Photo missing (restore a full backup to bring it back)";
        const cap = fig.querySelector(".photo-caption");
        cap.addEventListener("input", () => {
          const page = ed.get();
          ed.set({ ...page, photos: page.photos.map((p) => (p.id === fig.dataset.id ? { ...p, caption: cap.value } : p)) });
          fig.querySelector(".photo-hint").hidden = !!cap.value.trim();
          ed.persist();
        });
        fig.querySelector("[data-rmphoto]").addEventListener("click", async () => {
          if (!confirm("Remove this photo from the page?")) return;
          const page = ed.get();
          ed.set({ ...page, photos: page.photos.filter((p) => p.id !== fig.dataset.id) });
          await photoStore.del(fig.dataset.id);
          ed.persist();
          render();
        });
      }
      host.querySelector('[data-act="addphoto"]')?.addEventListener("click", async () => {
        const file = await pickPhoto();
        if (!file) return;
        const err = host.querySelector(".photo-err");
        try { await addPhoto(file, ed); render(); } catch (e) { err.textContent = e.message; err.hidden = false; }
      });
    };
    await render();
  },
  /** Deleting a page deletes its photos too. */
  async onDeletePage(page) {
    for (const ph of page.photos || []) await photoStore.del(ph.id);
  },
};
