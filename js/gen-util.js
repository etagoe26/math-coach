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
