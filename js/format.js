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
  "Polynomial and Rational Functions": "#2e8b57", "Exponential and Logarithmic Functions": "#8e44ad",
  "Counting and Probability": "#2f6db5", "Probability Distributions": "#8e44ad", "Organization of Data for Analysis": "#16808a", "Statistical Analysis": "#d35400",
  "Rate of Change": "#2f6db5", "Derivatives and Their Applications": "#8e44ad", "Geometry and Algebra of Vectors": "#16808a",
};

export function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

// The symbol key row under an answer box. High-school items (with a `kind`) get the maths keys plus the
// item's own extras, each key once; older items get the Grade 8 symbol row.
const SYMBOLS = ["−", "/", "×", "÷", "^", "√", "π", "(", ")", ",", "<", ">", "≤", "≥", "=", "°", "%", "$"];
const HS_KEYS = ["x", "y", "²", "^", "√", "π", "(", ")", "/", "−"];
const INTERVAL_KEYS = ["≤", "≥", "<", ">", "∞", "∪", "[", "]", ","];
export const keysFor = (it) => (it.kind ? [...new Set([...HS_KEYS, ...(it.kind === "interval" ? INTERVAL_KEYS : []), ...(it.keys || [])])] : SYMBOLS);

// Answers are stored the way she may type them ("-3"); show a real minus sign. Leaves powers (x^-1) alone.
export const minus = (s) => String(s).replace(/(^|[\s(\[=,])-(?=\d)/g, "$1−");
