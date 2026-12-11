// Shared helpers for the high-school question makers (gen9.js, gen10.js, ...): random numbers,
// number formatting with a real minus sign, and the clash filter every maker's items go through.

import { markAnswer } from "./answers.js";
import { check, plain } from "./checker.js";

export const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (arr) => arr[R(0, arr.length - 1)];
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = R(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const nz = (a, b) => { let v; do v = R(a, b); while (v === 0); return v; };
export const MINUS = "−";
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const clampTier = (t) => Math.min(Math.max(t || 2, 1), 3);
export const T = (tier, ...lists) => pick(lists[clampTier(tier) - 1]);
export const int = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
export const par = (n) => (n < 0 ? `(${int(n)})` : String(n));
export const fix = (x, d) => { const s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); return s.startsWith("-") ? MINUS + s.slice(1) : s; };
export const dec = (x, d = 4) => fix(x, d).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
/** "3x + 5", "−x − 2", "4x", "7": a linear expression in v. */
export function lin(a, b, v = "x") {
  const first = a === 0 ? "" : a === 1 ? v : a === -1 ? `${MINUS}${v}` : `${int(a)}${v}`;
  if (!first) return int(b);
  if (b === 0) return first;
  return `${first} ${b < 0 ? MINUS : "+"} ${Math.abs(b)}`;
}
/** A signed term after the first: " + 3x", " − x". */
export const sterm = (c, v = "x") => (c === 0 ? "" : ` ${c < 0 ? MINUS : "+"} ${Math.abs(c) === 1 && v ? "" : Math.abs(c)}${v}`);
/** A fraction in lowest terms: "2/3", "−5", "−1/4". */
export function frac(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  n /= g; d /= g;
  return d === 1 ? int(n) : `${n < 0 ? MINUS : ""}${Math.abs(n)}/${d}`;
}
/** nπ/d in lowest terms: "π/6", "5π/6", "−π/2", "2π", "0". */
export function piFrac(n, d) {
  if (n === 0) return "0";
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  n /= g; d /= g;
  return `${n < 0 ? MINUS : ""}${Math.abs(n) === 1 ? "" : Math.abs(n)}π${d === 1 ? "" : `/${d}`}`;
}
export const line = (m, b) => `y = ${lin(m, b)}`;
export const LETTERS = "ABCD";
/** Pick-one item: shuffles options, the right one marked by `right` index. */
export function choose(options, right) {
  const order = shuffle(options.map((_, i) => i));
  return { choices: order.map((i) => options[i]), a: LETTERS[order.indexOf(right)], strict: true };
}

// A common-mistake message must never fire on the right answer (with some numbers, 2 × 2 = 2²).
// Mistake checks with long decimals (−2.666...) would never match what she types, and duplicates add nothing.
export function withoutClashes(it) {
  const q = typeof it.q === "string" ? it.q : "";
  const hits = (v) => (it.kind ? markAnswer(String(v), it).ok : check(plain(String(v)), it.a, q, { strict: it.strict, approx: true }));
  const nice = (v) => typeof v !== "number" || (Number.isFinite(v) && Math.abs(v * 100 - Math.round(v * 100)) < 1e-9);
  const seen = new Set();
  return { ...it, traps: (it.traps || []).filter((t) => nice(t.v) && !seen.has(String(t.v)) && seen.add(String(t.v)) && !hits(t.v)) };
}
/** Wrap a course's raw makers: clamp the tier and drop traps that clash with the answer. */
export const wrapMakers = (G) => Object.fromEntries(Object.entries(G).map(([id, f]) => [id, (tier = 2) => withoutClashes(f(clampTier(tier)))]));

/** A numerator or denominator in brackets, unless it is one term already: "x", "3", "−2x". */
export const br = (s) => (/^−?\d*x?$/.test(String(s)) && String(s) !== "" ? String(s) : `(${s})`);

// ------------------------------------------------------------------ counting and statistics (MDM4U)
export const fact = (n) => { let f = 1; for (let k = 2; k <= n; k++) f *= k; return f; };
export const nPr = (n, r) => { if (r > n) return 0; let p = 1; for (let k = n - r + 1; k <= n; k++) p *= k; return p; };
export const nCr = (n, r) => { if (r > n || r < 0) return 0; r = Math.min(r, n - r); let c = 1; for (let i = 1; i <= r; i++) c = (c * (n - r + i)) / i; return Math.round(c); };
/** v rounded to n places, half away from zero, as a number (0.30856 → 0.3086). */
export const round = (v, n) => { const k = 10 ** n, a = Number((Math.abs(v) * k).toPrecision(12)); return (Math.sign(v) || 1) * Math.round(a) / k; };
/** erf by its series for |x| ≤ 3, and erfc by a continued fraction beyond (good to about 1e-14). */
function erf(x) {
  const ax = Math.abs(x);
  if (ax <= 3) {
    let term = ax, sum = ax;
    for (let n = 1; n < 200 && Math.abs(term) > 1e-17 * Math.abs(sum); n++) { term *= (-ax * ax) / n; sum += term / (2 * n + 1); }
    return Math.sign(x) * (2 / Math.sqrt(Math.PI)) * sum;
  }
  let K = ax;
  for (let k = 60; k >= 1; k--) K = ax + (k / 2) / K;
  return Math.sign(x) * (1 - Math.exp(-ax * ax) / (Math.sqrt(Math.PI) * K));
}
/** Φ(z): the area under the standard normal curve to the left of z. */
export const normCdf = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
/** Φ⁻¹(p), by bisection on normCdf. */
export function normInv(p) {
  let lo = -10, hi = 10;
  for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (normCdf(mid) < p) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
export const binomPmf = (n, k, p) => nCr(n, k) * p ** k * (1 - p) ** (n - k);
/** Summary of a data list. Quartiles are the medians of the lower and upper halves (the middle value left out). */
export function stats(data) {
  const s = [...data].sort((a, b) => a - b), n = s.length;
  const med = (a) => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);
  const lower = s.slice(0, Math.floor(n / 2)), upper = s.slice(Math.ceil(n / 2));
  const mean = s.reduce((a, b) => a + b, 0) / n, ss = s.reduce((a, b) => a + (b - mean) ** 2, 0);
  return { n, mean, median: med(s), q1: med(lower), q3: med(upper), min: s[0], max: s[n - 1], popSd: Math.sqrt(ss / n), sampSd: Math.sqrt(ss / (n - 1)) };
}
/** Least-squares line y = mx + b and the correlation r for [[x, y], …]. */
export function linReg(pts) {
  const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
  const m = sxy / sxx;
  return { m, b: my - m * mx, r: sxy / Math.sqrt(sxx * syy) };
}

// ---- vectors (MCV4U): plain arrays of components
export const vadd = (a, b) => a.map((x, i) => x + b[i]);
export const vsub = (a, b) => a.map((x, i) => x - b[i]);
export const vscale = (k, a) => a.map((x) => k * x);
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export const crossv = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const mag = (a) => Math.sqrt(dot(a, a));
export const vtext = (a) => `[${a.map((x) => int(x + 0)).join(", ")}]`;

// ---- polynomials: coefficients highest power first, [3, 0, −4, 1] = 3x³ − 4x + 1
export function polyText(c, v = "x") {
  const n = c.length - 1, out = [];
  c.forEach((k, i) => {
    if (k === 0) return;
    const p = n - i, a = Math.abs(k);
    const body = p === 0 ? String(a) : `${a === 1 ? "" : a}${v}${p === 1 ? "" : `^${p}`}`;
    out.push(out.length ? `${k < 0 ? " − " : " + "}${body}` : `${k < 0 ? MINUS : ""}${body}`);
  });
  return out.join("") || "0";
}
export const polyDeriv = (c) => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));
export const polyAt = (c, x) => c.reduce((s, k) => s * x + k, 0);
