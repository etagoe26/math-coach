export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Content markup -> HTML. Content strings are trusted (they ship with the app); user text must use esc(). */
export function fmt(s) {
  if (s == null) return "";
  if (typeof s === "object" && s.code != null) {
    return (s.prompt ? `<p>${fmt(s.prompt)}</p>` : "") + `<pre class="code">${esc(s.code)}</pre>`;
  }
  return String(s).replace(/\^\{?([-−]?[\dnt]+)\}?/g, "<sup>$1</sup>");
}

export const STRAND_COLOR = {
  Number: "#2f6db5", Algebra: "#2e8b57", Data: "#8e44ad", "Spatial Sense": "#d35400", "Financial Literacy": "#16808a",
  "Geometry & Measurement": "#d35400",
  "Analytic Geometry": "#2f6db5", "Quadratic Relations": "#2e8b57", Trigonometry: "#d35400",
  "Characteristics of Functions": "#2f6db5", "Exponential Functions": "#8e44ad", "Discrete Functions": "#16808a", "Trigonometric Functions": "#d35400",
};

export function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
