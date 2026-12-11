// Grade 12 Calculus and Vectors (MCV4U) question makers: new numbers every time, at three tiers (1 warm-up,
// 2 core, 3 challenge). Same item shape as genmhf4u.js. Every answer is computed from the numbers shown, and
// shapes are built backwards from a nice answer (integer critical numbers, Pythagorean ladders, …).
// Calculus with trig works in radians. Items carry what the tests recompute from:
//   lim {f | pw, a, side?}, fn + deriv | slope | tangent (+ at), poly + ask, opt {f, lo, hi, goal, ask}, rr, motion.

import { R, pick, nz, MINUS, T, int, par, fix, frac, choose, wrapMakers, lin, polyText, polyDeriv, polyAt, gcd, piFrac, vadd, vsub, vscale, dot, crossv, mag, vtext, shuffle } from "./gen-util.js";

const sup = (s) => String(s).replace(/\^\(([^()]*)\)/g, "<sup>$1</sup>").replace(/\^(−?\d+)/g, "<sup>$1</sup>").replace(/sqrt\(/g, "√(");
const P_ = (c, v = "x") => polyText(c, v);
const setOf = (vals) => [...new Set(vals)].sort((a, b) => a - b).map((v) => `x = ${int(v)}`).join(", ");
const tset = (vals) => [...new Set(vals)].sort((a, b) => a - b).map((v) => `t = ${int(v)}`).join(", ");
const pt = (x, y) => `(${int(x)}, ${int(y)})`;
/** (x − r), (x + 2), x */
const fac = (r) => (r === 0 ? "x" : `x ${r < 0 ? "+" : MINUS} ${Math.abs(r)}`);
const facB = (r) => (r === 0 ? "x" : `(${fac(r)})`);
/** " + 3h²", " − h²": a signed term after the first. */
const term = (c, v) => (c === 0 ? "" : ` ${c < 0 ? MINUS : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}${v}`);
const pb = (x) => (/\s|^−/.test(x) ? `(${x})` : x);
const coef = (k) => (k === 1 ? "" : k === -1 ? MINUS : int(k));
/** k xᵖ as text: "5", "−x", "3x^2". */
const mono = (k, p) => (p === 0 ? int(k) : `${coef(k)}x${p === 1 ? "" : `^${p}`}`);
const lim = (a, side = "") => `lim<sub>x→${int(a)}${side === "+" ? "⁺" : side === "-" ? "⁻" : ""}</sub>`;
const ZERO_ZERO = "Substituting gives 0/0, which means \"do more algebra\": factor (or rationalize) and cancel, then substitute.";
const mul = (a, b) => { const out = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return out; };
const inf = "∞", ninf = `${MINUS}∞`, DNE = "does not exist";
/** An x-window and y-window for a graph that shows f on [lo, hi]. */
function window(f, lo, hi) {
  let a = Infinity, b = -Infinity;
  for (let k = 0; k <= 60; k++) { const y = f(lo + ((hi - lo) * k) / 60); if (Number.isFinite(y)) { a = Math.min(a, y); b = Math.max(b, y); } }
  const pad = Math.max(2, Math.ceil((b - a) * 0.15));
  return [Math.floor(a) - pad, Math.ceil(b) + pad];
}

// ---- vectors
const VB = (n) => `<b>${n}</b>`;
/** √n simplified: [k, r] with n = k²r. */
const simp = (n) => { let k = 1, r = n; for (let f = 2; f * f <= r; f++) while (r % (f * f) === 0) { r /= f * f; k *= f; } return [k, r]; };
/** (num × √n) ÷ den, simplified: "7", "3√6", "5√2/2", "−√14/7". */
function surdText(num, n, den = 1) {
  if (num === 0) return "0";
  const [k, r] = simp(n); let N = num * k, D = den;
  if (D < 0) { N = -N; D = -D; }
  const g = gcd(Math.abs(N), D) || 1; N /= g; D /= g;
  const head = r === 1 ? int(N) : `${Math.abs(N) === 1 ? (N < 0 ? MINUS : "") : int(N)}√${r}`;
  return D === 1 ? head : `${head}/${D}`;
}
/** A random vector with no zero components (or some zeros allowed). */
const rv = (dim, lo = -5, hi = 5, zeros = false) => Array.from({ length: dim }, () => (zeros ? R(lo, hi) : nz(lo, hi)));
const parallel = (a, b) => (a.length === 2 ? a[0] * b[1] - a[1] * b[0] === 0 : crossv(a, b).every((x) => x === 0));
/** Integer vectors with integer length: [components, length]. */
const QUADS = [[[1, 2, 2], 3], [[2, 3, 6], 7], [[1, 4, 8], 9], [[2, 6, 9], 11], [[4, 4, 7], 9], [[2, 10, 11], 15], [[6, 6, 7], 11], [[3, 4, 12], 13]];
const TRIPLES = [[[3, 4], 5], [[5, 12], 13], [[6, 8], 10], [[8, 15], 17], [[7, 24], 25], [[9, 12], 15]];
function niceVec(dim) {
  const [c, m] = pick(dim === 2 ? TRIPLES : QUADS), v = shuffle(c.slice()).map((x) => (R(0, 1) ? -x : x));
  return [v, m];
}
/** "2x − y + 3z − 4 = 0" */
function planeText(n, D) {
  const out = [];
  n.forEach((c, i) => { if (c === 0) return; const v = "xyz"[i]; out.push(out.length ? `${c < 0 ? MINUS : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}${v}` : `${coef(c)}${v}`); });
  if (D) out.push(`${D < 0 ? MINUS : "+"} ${Math.abs(D)}`);
  return `${out.join(" ")} = 0`;
}
const lineText = (p, d, par = "t") => `r = ${vtext(p)} + ${par}${vtext(d)}`;
const sumText = (terms) => terms.map((x, i) => (i === 0 ? int(x) : x < 0 ? `(${int(x)})` : `${x}`)).join(" + ");
const gcdv = (v) => v.reduce((g, x) => gcd(g, Math.abs(x)), 0) || 1;

const G = {
  // ---------------------------------------------------------------- 1. Limits and rates of change
  mcv4u1(tier) {
    const t = T(tier, [0, 1, 3, 4, 5], [0, 1, 3, 4, 5, 6], [1, 2, 3, 5, 6]);
    if (t === 0) {
      const P = [nz(-3, 3), R(-6, 6), R(-9, 9)], a = R(-4, 4), v = polyAt(P, a);
      return { q: `Find ${lim(a)} (${sup(P_(P))}).`, a: int(v), kind: "num-exact", head: "Limit by substitution", lim: { f: P_(P), a },
        steps: [`A polynomial has no gaps or jumps, so the limit is just its value at x = ${int(a)}.`, `Substitute: f(${int(a)}) = <b>${int(v)}</b>`], traps: [] };
    }
    if (t === 1) {
      let r, s; do { r = R(-5, 5); s = R(-5, 5); } while (r === s);
      const k = tier === 1 ? 1 : pick([1, 1, 2, -1, 3]), N = mul([k, -k * r], [1, -s]), ans = k * (r - s);
      const f = `(${P_(N)})/(${fac(r)})`;
      return { q: `Find ${lim(r)} (${sup(P_(N))}) ÷ ${facB(r)}.`, a: int(ans), kind: "num-exact", head: "Limit with 0/0", lim: { f, a: r },
        steps: [`Substituting x = ${int(r)} gives 0/0, so factor the top: ${coef(k)}${facB(r)}${facB(s)}.`, `Cancel ${facB(r)} to leave ${sup(lin(k, -k * s))}, then substitute x = ${int(r)}.`, `${k === 1 ? "" : k === -1 ? `${MINUS}(` : `${int(k)}(`}${int(r)} ${s < 0 ? "+" : MINUS} ${Math.abs(s)}${k === 1 ? "" : ")"} = <b>${int(ans)}</b>`],
        traps: [{ v: "0", msg: ZERO_ZERO }] };
    }
    if (t === 2) {
      const c = R(1, 5), k = R(1, 3), ans = frac(1, 2 * c * k);
      const f = `(sqrt(x+${c * c})-${c})/(${k === 1 ? "x" : `${k}x`})`;
      return { q: `Find ${lim(0)} (√(x + ${c * c}) − ${c}) ÷ ${k === 1 ? "x" : `${k}x`}.`, a: ans, kind: "num-exact", head: "Limit by rationalizing", lim: { f, a: 0 },
        steps: [`Substituting gives 0/0. Multiply the top and bottom by the conjugate √(x + ${c * c}) + ${c}.`, `The top becomes (x + ${c * c}) − ${c * c} = x, which cancels: you get 1 ÷ (${k === 1 ? "" : k}(√(x + ${c * c}) + ${c})).`, `At x = 0: 1 ÷ (${k === 1 ? "" : `${k} × `}(${c} + ${c})) = <b>${ans}</b>`],
        traps: [{ v: "0", msg: ZERO_ZERO }] };
    }
    if (t === 3) {
      // Infinite, one-sided, jump and removable limits, as choices.
      const a = R(-3, 3), kind = pick(tier === 1 ? ["sq", "sq", "jump", "hole"] : ["sq", "odd", "one", "jump", "jumpL", "hole"]);
      if (kind === "jump" || kind === "jumpL") {
        let p, q; do { p = R(-4, 4); q = R(-4, 4); } while (p === q);
        const L = a + p, Rv = a + q, left = kind === "jumpL";
        const fq = `f(x) = ${sup(lin(1, p))} when x &lt; ${int(a)}, and f(x) = ${sup(lin(1, q))} when x ≥ ${int(a)}.`;
        const [y0, y1] = [Math.min(L, Rv) - 4, Math.max(L, Rv) + 4];
        const fig = { graph: { x: [a - 5, a + 5], y: [y0, y1], step: 1, ystep: 2, curves: [{ f: `x+(${p})`, domain: [a - 5, a] }, { f: `x+(${q})`, domain: [a, a + 5] }], points: [{ x: a, y: L, open: true }, { x: a, y: Rv }] } };
        const opts = left ? [int(L), int(Rv), DNE, inf] : [DNE, int(L), int(Rv), inf];
        return { q: `${fq} Find ${left ? lim(a, "-") : lim(a)} f(x).`, fig, ...choose(opts, 0), head: left ? "One-sided limit" : "Limit at a jump", lim: { pw: [`x+(${p})`, `x+(${q})`], a, side: left ? "-" : "" },
          steps: [`From the left, f(x) = ${sup(lin(1, p))} gets close to ${int(L)}. From the right, f(x) = ${sup(lin(1, q))} gets close to ${int(Rv)}.`, left ? `Only the left side matters for ${lim(a, "-")}.` : "The two sides don't agree.", left ? `<b>${int(L)}</b>` : `The limit <b>does not exist</b>.`], traps: [] };
      }
      if (kind === "hole") {
        let s; do { s = R(-4, 4); } while (s === a);
        const N = mul([1, -a], [1, -s]), v = a - s, f = `(${P_(N)})/(${fac(a)})`;
        return { q: `Find ${lim(a)} (${sup(P_(N))}) ÷ ${facB(a)}.`, ...choose([int(v), DNE, inf, v === 0 ? "1" : "0"], 0), head: "Limit at a hole", lim: { f, a },
          steps: [`Substituting gives 0/0: that is a hole, not a wall. Factor: ${facB(a)}${facB(s)} ÷ ${facB(a)} = ${sup(fac(s))}.`, `Values close to x = ${int(a)} are close to ${int(a)} ${s < 0 ? "+" : MINUS} ${Math.abs(s)}.`, `<b>${int(v)}</b>`], traps: [] };
      }
      const k = nz(-5, 5), den = kind === "sq" ? `${facB(a)}^2` : facB(a), f = `${k}/${den}`;
      const side = kind === "one" ? pick(["+", "-"]) : "";
      let right;
      if (kind === "sq") right = k > 0 ? 0 : 1;
      else if (kind === "odd") right = 2;
      else right = (k > 0) === (side === "+") ? 0 : 1;
      return { q: `Find ${lim(a, side)} ${int(k)} ÷ ${sup(den)}.`, ...choose([inf, ninf, DNE, "0"], right), head: kind === "one" ? "One-sided infinite limit" : "Infinite limit", lim: { f, a, side },
        steps: [`At x = ${int(a)} the bottom is 0 and the top is ${int(k)}, so the size of the values grows without bound. Check the sign on each side.`,
          kind === "sq" ? `${sup(den)} is positive on both sides, so f(x) has the sign of ${int(k)} on both sides.` : `${sup(den)} is negative just left of ${int(a)} and positive just right of it.`,
          right === 0 ? `<b>∞</b>` : right === 1 ? `<b>−∞</b>` : "The two sides go to opposite infinities: the limit <b>does not exist</b>."], traps: [] };
    }
    if (t === 4) {
      const P = tier === 1 ? [nz(-3, 3), R(-5, 5), R(-5, 5)] : [nz(-2, 2), R(-3, 3), R(-5, 5), R(-5, 5)];
      const a = R(-3, 2), b = a + R(1, 4), fa = polyAt(P, a), fb = polyAt(P, b), ans = frac(fb - fa, b - a);
      return { q: `Find the average rate of change of f(x) = ${sup(P_(P))} from x = ${int(a)} to x = ${int(b)}.`, a: ans, kind: "num-exact", head: "Average rate of change",
        steps: [`f(${int(b)}) = ${int(fb)} and f(${int(a)}) = ${int(fa)}.`, `Slope of the secant: (${int(fb)} − ${par(fa)}) ÷ (${int(b)} − ${par(a)}) = ${int(fb - fa)} ÷ ${b - a}.`, `<b>${ans}</b>`],
        traps: b - a > 1 && fb - fa !== 0 ? [{ v: int(fb - fa), msg: "Divide by the change in x as well: (f(b) − f(a)) ÷ (b − a)." }] : [] };
    }
    const P = [nz(-4, 4), R(-6, 6), R(-6, 6)], [p, q] = P;
    if (t === 5) {
      const a = R(-3, 4), ans = 2 * p * a + q;
      return { q: `Use first principles, ${"lim<sub>h→0</sub>"} (f(${int(a)} + h) − f(${int(a)})) ÷ h, to find the instantaneous rate of change of f(x) = ${sup(P_(P))} at x = ${int(a)}.`, a: int(ans), kind: "num-exact", head: "Rate by first principles", fn: P_(P), at: a, slope: true,
        steps: [`f(${int(a)} + h) − f(${int(a)}) = ${coef(p)}h²${ans === 0 ? "" : term(ans, "h")}, after expanding and cancelling.`, `Divide by h: ${coef(p)}h${ans === 0 ? "" : ` ${ans < 0 ? MINUS : "+"} ${Math.abs(ans)}`}. Now let h → 0.`, `<b>${int(ans)}</b>`],
        traps: polyAt(P, a) !== ans ? [{ v: int(polyAt(P, a)), msg: "That's f(a), the height of the graph. The rate of change is the slope of the tangent there." }] : [] };
    }
    const d = polyDeriv(P);
    return { q: `Use first principles to find f′(x) for f(x) = ${sup(P_(P))}.`, a: P_(d), kind: "expr", vars: ["x"], head: "Derivative by first principles", fn: P_(P), deriv: 1,
      steps: [`f(x + h) = ${coef(p)}(x + h)²${q === 0 ? "" : ` ${q < 0 ? MINUS : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q)}(x + h)`}${P[2] === 0 ? "" : ` ${P[2] < 0 ? MINUS : "+"} ${Math.abs(P[2])}`}. Expand: (x + h)² = x² + 2xh + h².`, `f(x + h) − f(x) = (${sup(P_([2 * p, q]))})h${term(p, "h²")}. Divide by h, then let h → 0.`, `<b>f′(x) = ${sup(P_(d))}</b>`],
      traps: [{ v: P_([p, q]), msg: "(x + h)² = x² + 2xh + h², so the x-term doubles: the derivative of ax² is 2ax." }] };
  },

  // ---------------------------------------------------------------- 2. Derivative rules
  mcv4u2(tier) {
    const t = T(tier, [0, 1, 4, 5], [0, 1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 6, 7]);
    if (t === 0) {
      const n = tier === 1 ? R(2, 3) : R(3, 4), P = [nz(-5, 5), ...Array.from({ length: n }, () => R(-7, 7))], d = polyDeriv(P), c = P.at(-1);
      const tr = c !== 0 ? [{ v: P_([...d.slice(0, -1), d.at(-1) + c]), msg: "The derivative of a constant is 0." }] : [];
      return { q: `Differentiate f(x) = ${sup(P_(P))}.`, a: P_(d), kind: "expr", vars: ["x"], head: "Power rule", fn: P_(P), deriv: 1, keys: ["^"],
        steps: ["Power rule on each term: d/dx xⁿ = n xⁿ⁻¹. A constant term gives 0.", `${P.map((k, i) => (k === 0 || i === n ? "" : `${mono(k, n - i)} → ${mono(k * (n - i), n - i - 1)}`)).filter(Boolean).map(sup).join(", ")}`, `<b>f′(x) = ${sup(P_(d))}</b>`], traps: tr };
    }
    if (t === 1) {
      const a = nz(-6, 6), form = pick(tier === 1 ? ["inv", "root"] : ["inv", "inv", "root", "xroot"]);
      if (form === "inv") {
        const k = R(1, 3), ans = `${int(-a * k)}/x^${k + 1}`;
        return { q: `Differentiate f(x) = ${int(a)} ÷ x${k === 1 ? "" : `<sup>${k}</sup>`}.`, a: ans, kind: "expr", vars: ["x"], head: "Power rule, negative powers", fn: `${a}/x^${k}`, deriv: 1, domain: [0.3, 4],
          steps: [`Rewrite: f(x) = ${int(a)}x<sup>${MINUS}${k}</sup>.`, `Power rule: ${int(a)} × (${MINUS}${k})x<sup>${MINUS}${k + 1}</sup> = ${int(-a * k)}x<sup>${MINUS}${k + 1}</sup>.`, `<b>f′(x) = ${int(-a * k)} ÷ x<sup>${k + 1}</sup></b>`],
          traps: [{ v: k === 1 ? `${int(-a)}` : `${int(-a * k)}/x${k - 1 === 1 ? "" : `^${k - 1}`}`, msg: k === 1 ? `One less than ${MINUS}1 is ${MINUS}2: the x stays on the bottom, as x², not cancelled away.` : `One less than ${MINUS}${k} is ${MINUS}${k + 1}, not ${MINUS}${k - 1}.` }] };
      }
      if (form === "root") {
        return { q: `Differentiate f(x) = ${a === 1 ? "" : a === -1 ? MINUS : int(a)}√x.`, a: `${int(a)}/(2sqrt(x))`, kind: "expr", vars: ["x"], head: "Power rule with a root", fn: `${a}*sqrt(x)`, deriv: 1, domain: [0.3, 5],
          steps: [`Rewrite: f(x) = ${int(a)}x<sup>1/2</sup>.`, `Power rule: ${int(a)} × ½ x<sup>${MINUS}1/2</sup>.`, `<b>f′(x) = ${int(a)} ÷ (2√x)</b>`],
          traps: [{ v: `${int(a)}*sqrt(x)/2`, msg: "One less than ½ is −½: the √x moves to the bottom." }] };
      }
      return { q: `Differentiate f(x) = ${a === 1 ? "" : a === -1 ? MINUS : int(a)}x√x.`, a: (3 * a) % 2 === 0 ? `${int((3 * a) / 2)}sqrt(x)` : `${int(3 * a)}sqrt(x)/2`, kind: "expr", vars: ["x"], head: "Power rule with a root", fn: `${a}*x*sqrt(x)`, deriv: 1, domain: [0.3, 5],
        steps: [`Rewrite: x√x = x<sup>3/2</sup>, so f(x) = ${int(a)}x<sup>3/2</sup>.`, `Power rule: ${int(a)} × 3/2 × x<sup>1/2</sup>.`, `<b>f′(x) = ${(3 * a) % 2 === 0 ? coef((3 * a) / 2) : int(3 * a)}√x${(3 * a) % 2 === 0 ? "" : " ÷ 2"}</b>`],
        traps: [{ v: `${int(a)}sqrt(x)`, msg: "x√x is x^(3/2), so bring down 3/2 as well." }] };
    }
    if (t === 2) {
      const a = nz(-4, 4), b = nz(-6, 6), c = nz(-3, 3), dd = R(-6, 6), F = [a, b], Gc = [c, 0, dd];
      const prod = mul(F, Gc), d = polyDeriv(prod);
      return { q: `Use the product rule to differentiate f(x) = (${sup(lin(a, b))})(${sup(P_(Gc))}).`, a: P_(d), kind: "expr", vars: ["x"], head: "Product rule", fn: P_(prod), deriv: 1,
        steps: [`Product rule: f′ = (first)′ × second + first × (second)′.`, `= ${coef(a)}(${sup(P_(Gc))}) + (${sup(lin(a, b))})(${sup(lin(2 * c, 0))})`, `Expand and collect: <b>f′(x) = ${sup(P_(d))}</b>`],
        traps: [{ v: P_([2 * a * c, 0]), msg: "The product rule is f′g + fg′, not f′ × g′." }] };
    }
    if (t === 3) {
      let a, b, c, d; do { a = nz(-4, 4); b = R(-6, 6); c = nz(-3, 3); d = nz(-6, 6); } while (a * d - b * c === 0);
      const top = a * d - b * c;
      return { q: `Use the quotient rule to differentiate f(x) = ${pb(sup(lin(a, b)))} ÷ ${pb(sup(lin(c, d)))}.`, a: `(${int(top)})/(${lin(c, d)})^2`, kind: "expr", vars: ["x"], head: "Quotient rule", fn: `(${lin(a, b)})/(${lin(c, d)})`, deriv: 1,
        steps: ["Quotient rule: (f′g − fg′) ÷ g².", `= (${coef(a)}(${sup(lin(c, d))}) − ${pb(sup(lin(a, b)))}(${int(c)})) ÷ (${sup(lin(c, d))})²`, `The x-terms cancel: <b>f′(x) = ${int(top)} ÷ ${pb(sup(lin(c, d)))}²</b>`],
        traps: [{ v: `(${int(-top)})/(${lin(c, d)})^2`, msg: "Order matters in the quotient rule: (f′g − fg′) ÷ g², the top's derivative first." }] };
    }
    if (t === 4) {
      if (tier > 1 && Math.random() < 0.35) {
        const a = R(1, 6), b = R(1, 9);
        return { q: `Differentiate f(x) = √(${sup(lin(a, b))}).`, a: `${a}/(2sqrt(${lin(a, b)}))`, kind: "expr", vars: ["x"], head: "Chain rule with a root", fn: `sqrt(${lin(a, b)})`, deriv: 1, domain: [0, 5],
          steps: [`Outside: √u, whose derivative is 1 ÷ (2√u). Inside: u = ${sup(lin(a, b))}, whose derivative is ${a}.`, "Chain rule: (outside)′ at the inside, times (inside)′.", `<b>f′(x) = ${a} ÷ (2√(${sup(lin(a, b))}))</b>`],
          traps: a !== 1 ? [{ v: `1/(2sqrt(${lin(a, b)}))`, msg: `Chain rule: multiply by the derivative of the inside, ${a}.` }] : [] };
      }
      const a = nz(-3, 3), b = nz(-5, 5), n = R(2, tier === 1 ? 3 : 5), inner = P_([a, 0, b]), e = n - 1;
      const pw = e === 1 ? "" : `^${e}`, pwH = e === 1 ? "" : `<sup>${e}</sup>`, du = sup(lin(2 * a, 0));
      return { q: `Differentiate f(x) = (${sup(inner)})<sup>${n}</sup>.`, a: `${int(2 * a * n)}x(${inner})${pw}`, kind: "expr", vars: ["x"], head: "Chain rule", fn: `(${inner})^${n}`, deriv: 1,
        steps: [`Outside: u<sup>${n}</sup>, derivative ${n}u${pwH}. Inside: u = ${sup(inner)}, derivative ${du}.`, `f′(x) = ${n}(${sup(inner)})${pwH} × ${pb(du)}`, `<b>f′(x) = ${int(2 * a * n)}x(${sup(inner)})${pwH}</b>`],
        traps: [{ v: `${n}(${inner})${pw}`, msg: `Chain rule: multiply by the derivative of the inside, ${lin(2 * a, 0)}.` }] };
    }
    const P = tier === 1 ? [nz(-3, 3), R(-5, 5), R(-6, 6)] : [nz(-2, 2), R(-4, 4), R(-5, 5), R(-6, 6)], d = polyDeriv(P), a = R(-3, 3), m = polyAt(d, a), y0 = polyAt(P, a);
    if (t === 5) {
      return { q: `Find the slope of the tangent to f(x) = ${sup(P_(P))} at x = ${int(a)}.`, a: int(m), kind: "num-exact", head: "Slope of a tangent", fn: P_(P), at: a, slope: true,
        steps: [`f′(x) = ${sup(P_(d))}.`, `f′(${int(a)}) = ${int(m)}`, `<b>${int(m)}</b>`],
        traps: y0 !== m ? [{ v: int(y0), msg: "That's f(a), the height. The slope of the tangent is f′(a)." }] : [] };
    }
    if (t === 6) {
      const b = y0 - m * a, ans = `y = ${lin(m, b)}`;
      return { q: `Find the equation of the tangent to f(x) = ${sup(P_(P))} at x = ${int(a)}. Write it as y = mx + b.`, a: ans, kind: "eq", vars: ["x", "y"], head: "Equation of a tangent", fn: P_(P), at: a, tangent: true,
        steps: [`Slope: f′(x) = ${sup(P_(d))}, so m = f′(${int(a)}) = ${int(m)}. Point: f(${int(a)}) = ${int(y0)}, so the line passes through (${int(a)}, ${int(y0)}).`, `y − ${par(y0)} = ${coef(m)}${facB(a)}`, `<b>${ans}</b>`],
        traps: a !== 0 && m !== 0 && b !== y0 ? [{ v: `y = ${lin(m, y0)}`, msg: `The line must pass through (${int(a)}, ${int(y0)}): use y − f(a) = m(x − a).` }] : [] };
    }
    const Q = [nz(-2, 2), R(-4, 4), R(-5, 5), R(-6, 6), R(-6, 6)], d1 = polyDeriv(Q), d2 = polyDeriv(d1);
    return { q: `Find f″(x) for f(x) = ${sup(P_(Q))}.`, a: P_(d2), kind: "expr", vars: ["x"], head: "Second derivative", fn: P_(Q), deriv: 2,
      steps: [`First derivative: f′(x) = ${sup(P_(d1))}.`, "Differentiate again.", `<b>f″(x) = ${sup(P_(d2))}</b>`],
      traps: [{ v: P_(d1), msg: "That's f′(x). Differentiate once more for f″(x)." }] };
  },

  // ---------------------------------------------------------------- 3. Curve sketching
  mcv4u3(tier) {
    const t = T(tier, [0, 1, 2, 5], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 6]);
    if (t === 6) {
      let a, b, c; do { a = nz(-4, 4); b = R(-6, 6); c = nz(-4, 4); } while (b === -a * c);
      const vert = Math.random() < 0.5;
      return { q: `f(x) = ${pb(sup(lin(a, b)))} ÷ ${facB(c)}. What is the equation of its ${vert ? "vertical" : "horizontal"} asymptote?`, a: vert ? `x = ${int(c)}` : `y = ${int(a)}`, kind: "eq", vars: ["x", "y"], head: "Asymptotes",
        steps: vert ? [`The bottom is 0 at x = ${int(c)}, and the top isn't (${int(a * c + b)}).`, "So the graph has a vertical asymptote there.", `<b>x = ${int(c)}</b>`]
          : ["Top and bottom have the same degree, so compare the leading coefficients.", `${sup(lin(a, 0))} ÷ x = ${int(a)} as x gets large.`, `<b>y = ${int(a)}</b>`],
        traps: vert ? [{ v: `x = ${int(-c)}`, msg: `Set the bottom to zero: ${fac(c)} = 0 gives x = ${int(c)}.` }] : (b !== a ? [{ v: `y = ${int(b)}`, msg: "Compare the leading terms: (ax + b) ÷ x → a as x grows." }] : []) };
    }
    // f′(x) = 3k(x − r)(x − s), with r + s even so every coefficient is an integer.
    let r, s; do { r = R(-4, 4); s = R(-4, 5); } while (r >= s || (r + s) % 2);
    const k = t === 5 ? 1 : pick([1, 1, -1]), c = R(-5, 5), P = [k, -1.5 * k * (r + s), 3 * k * r * s, c];
    const f = (x) => polyAt(P, x), m = (r + s) / 2, F = `f(x) = ${sup(P_(P))}`;
    const up = k > 0 ? `(${MINUS}∞, ${int(r)}) ∪ (${int(s)}, ∞)` : `(${int(r)}, ${int(s)})`, down = k > 0 ? `(${int(r)}, ${int(s)})` : `(${MINUS}∞, ${int(r)}) ∪ (${int(s)}, ∞)`;
    const dtext = `f′(x) = ${sup(P_(polyDeriv(P)))} = ${k === 1 ? 3 : MINUS + 3}${facB(r)}${facB(s)}`;
    if (t === 0) {
      return { q: `Find the critical numbers of ${F}.`, a: setOf([r, s]), kind: "set", head: "Critical numbers", poly: P, ask: "crit",
        steps: [dtext, "Critical numbers are where f′(x) = 0.", `<b>${setOf([r, s])}</b>`],
        traps: r !== -s ? [{ v: setOf([-r, -s]), msg: `Solve f′(x) = 0: ${fac(r)} = 0 gives x = ${int(r)}.` }] : [] };
    }
    if (t === 1) {
      const inc = Math.random() < 0.5;
      return { q: `On which intervals is ${F} ${inc ? "increasing" : "decreasing"}? Use interval notation.`, a: inc ? up : down, kind: "interval", head: inc ? "Increasing intervals" : "Decreasing intervals", poly: P, ask: inc ? "inc" : "dec", keys: ["∞", "∪"],
        steps: [dtext, `Sign chart for f′ with cuts at ${int(r)} and ${int(s)}: f′ is ${k > 0 ? "+, −, +" : "−, +, −"}.`, `f is ${inc ? "increasing where f′ > 0" : "decreasing where f′ < 0"}: <b>${inc ? up : down}</b>`],
        traps: [{ v: inc ? down : up, msg: `f is ${inc ? "increasing where f′(x) > 0" : "decreasing where f′(x) < 0"}: test a value in each interval.` }] };
    }
    if (t === 2) {
      const max = Math.random() < 0.5, at = (k > 0) === max ? r : s, other = at === r ? s : r;
      return { q: `Find the local ${max ? "maximum" : "minimum"} point of ${F}.`, a: pt(at, f(at)), kind: "point", head: `Local ${max ? "maximum" : "minimum"}`, poly: P, ask: max ? "max" : "min",
        steps: [dtext, `f′ changes from ${max ? "+ to −" : "− to +"} at x = ${int(at)}, so that is a local ${max ? "maximum" : "minimum"}.`, `f(${int(at)}) = ${int(f(at))}: <b>${pt(at, f(at))}</b>`],
        traps: [{ v: pt(other, f(other)), msg: `That's the local ${max ? "minimum" : "maximum"}: there f′ changes from ${max ? "− to +" : "+ to −"}.` }, { v: pt(at, 0), msg: `Give the point: its y-value is f(${int(at)}).` }].filter((x) => x.v !== pt(at, f(at))) };
    }
    if (t === 3) {
      return { q: `Find the point of inflection of ${F}.`, a: pt(m, f(m)), kind: "point", head: "Point of inflection", poly: P, ask: "infl",
        steps: [`f″(x) = ${sup(P_(polyDeriv(polyDeriv(P))))}, which is 0 at x = ${int(m)} and changes sign there.`, `f(${int(m)}) = ${int(f(m))}`, `<b>${pt(m, f(m))}</b>`],
        traps: [{ v: pt(r, f(r)), msg: "A point of inflection is where f″ changes sign, not where f′ = 0." }] };
    }
    if (t === 4) {
      const cu = Math.random() < 0.5, upI = k > 0 ? `(${int(m)}, ∞)` : `(${MINUS}∞, ${int(m)})`, dnI = k > 0 ? `(${MINUS}∞, ${int(m)})` : `(${int(m)}, ∞)`;
      return { q: `On which interval is ${F} concave ${cu ? "up" : "down"}? Use interval notation.`, a: cu ? upI : dnI, kind: "interval", head: "Concavity", poly: P, ask: cu ? "cu" : "cd", keys: ["∞"],
        steps: [`f″(x) = ${sup(P_(polyDeriv(polyDeriv(P))))}, which is 0 at x = ${int(m)}.`, `Concave up where f″ > 0, down where f″ < 0.`, `<b>${cu ? upI : dnI}</b>`],
        traps: [{ v: cu ? dnI : upI, msg: `Concave ${cu ? "up" : "down"} means f″(x) ${cu ? ">" : "<"} 0: test a value on each side of ${int(m)}.` }] };
    }
    // Read where f′ < 0 from the graph (k = 1: falling between the turning points).
    const [y0, y1] = window(f, r - 2, s + 2);
    const fig = { graph: { x: [r - 3, s + 3], y: [y0, y1], step: 1, ystep: Math.max(1, Math.round((y1 - y0) / 10)), curves: [{ f: P_(P).replace(/−/g, "-") }], points: [{ x: r, y: f(r) }, { x: s, y: f(s) }] } };
    return { q: `Here is the graph of y = f(x). On which interval is f′(x) &lt; 0?`, fig, ...choose([`(${int(r)}, ${int(s)})`, `(${MINUS}∞, ${int(r)})`, `(${int(s)}, ∞)`, `(${int(m)}, ∞)`], 0), head: "Reading f′ from a graph",
      steps: ["f′(x) < 0 where the graph is going down as you move right.", `The graph falls between its turning points at x = ${int(r)} and x = ${int(s)}.`, `<b>(${int(r)}, ${int(s)})</b>`], traps: [] };
  },

  // ---------------------------------------------------------------- 4. Optimization, related rates, motion
  mcv4u4(tier) {
    const t = T(tier, [0, 1, 2, 4, 6], [0, 1, 2, 3, 4, 5, 6], [2, 3, 4, 5, 6, 7]);
    if (t === 0) {
      const P = pick([200, 240, 320, 400, 480, 600, 800, 1000, 1200]), A = (P * P) / 8;
      return { q: `A farmer has ${P} m of fence to enclose a rectangular field along a straight river. No fence is needed along the river. What is the largest area she can enclose, in m²?`, a: String(A), kind: "num-exact", head: "Optimization: fencing",
        opt: { f: `x*(${P}-2*x)`, lo: 0, hi: P / 2, ask: "value" },
        steps: [`Let x be each side touching the river; the side parallel to it is ${P} − 2x. A(x) = x(${P} − 2x), for 0 ≤ x ≤ ${P / 2}.`, `A′(x) = ${P} − 4x = 0 at x = ${P / 4}. The ends give A = 0.`, `A(${P / 4}) = ${P / 4} × ${P / 2} = <b>${A} m²</b>`],
        traps: [{ v: String((P * P) / 16), msg: "A square isn't best here: the river side needs no fence, so the side along it can be longer." }] };
    }
    if (t === 1) {
      const S = 2 * R(5, 50), best = (S * S) / 4;
      return { q: `Two positive numbers add to ${S}. What is the largest possible value of their product?`, a: String(best), kind: "num-exact", head: "Optimization: largest product",
        opt: { f: `x*(${S}-x)`, lo: 0, hi: S, ask: "value" },
        steps: [`Let the numbers be x and ${S} − x. P(x) = x(${S} − x) = ${S}x − x².`, `P′(x) = ${S} − 2x = 0 at x = ${S / 2}.`, `P(${S / 2}) = ${S / 2} × ${S / 2} = <b>${best}</b>`],
        traps: [{ v: String(S / 2), msg: `That's each number. The question asks for the product: ${S / 2} × ${S / 2}.` }] };
    }
    if (t === 2) {
      const k = R(2, 10), L = 6 * k, vol = Math.random() < 0.5;
      const f = `x*(${L}-2*x)^2`;
      return { q: `An open-top box is made from a ${L} cm by ${L} cm sheet of cardboard by cutting equal squares from the corners and folding up the sides. ${vol ? "What is the largest possible volume, in cm³?" : "What size of square (side, in cm) gives the largest volume?"}`, a: String(vol ? 16 * k ** 3 : k), kind: "num-exact", head: "Optimization: open box",
        opt: { f, lo: 0, hi: L / 2, ask: vol ? "value" : "x" },
        steps: [`Cut squares of side x: V(x) = x(${L} − 2x)², for 0 ≤ x ≤ ${L / 2}.`, `V′(x) = (${L} − 2x)(${L} − 6x) = 0 at x = ${k} or x = ${L / 2}; x = ${L / 2} gives V = 0.`, vol ? `V(${k}) = ${k} × ${4 * k}² = <b>${16 * k ** 3} cm³</b>` : `<b>${k} cm</b>`],
        traps: [{ v: String(L / 2), msg: `x = ${L / 2} makes V′ = 0 too, but the volume there is 0: that's the smallest, not the largest.` }].filter((x) => x.v !== String(vol ? 16 * k ** 3 : k)) };
    }
    if (t === 3) {
      const V = pick([250, 330, 355, 400, 500, 600, 750, 1000]), r = Math.cbrt(V / (2 * Math.PI));
      return { q: `A closed can (a cylinder) must hold ${V} cm³. What radius makes its surface area as small as possible? Use a calculator. Round to 2 decimal places.`, a: fix(r, 2), kind: "num", head: "Optimization: a can", tol: 0.006,
        opt: { f: `2*pi*x^2+2*${V}/x`, lo: 0.5, hi: 20, goal: "min", ask: "x" },
        steps: [`Volume πr²h = ${V} gives h = ${V} ÷ (πr²). Surface area A(r) = 2πr² + 2πrh = 2πr² + ${2 * V} ÷ r.`, `A′(r) = 4πr − ${2 * V} ÷ r² = 0 gives r³ = ${V} ÷ (2π).`, `r = ∛(${V} ÷ (2π)) ≈ <b>${fix(r, 2)} cm</b>`],
        traps: [] };
    }
    if (t === 4) {
      const Rr = R(2, 12), k = R(1, 5), ans = `${2 * Rr * k}π`;
      return { q: `The radius of a circular ripple grows at ${k} cm/s. How fast is its area growing when the radius is ${Rr} cm? Give an exact answer in cm²/s.`, a: ans, kind: "num-exact", head: "Related rates: a circle", keys: ["π"],
        rr: { f: "pi*x^2", x0: Rr, rate: k },
        steps: ["A = πr². Differentiate with respect to t first: dA/dt = 2πr × dr/dt.", `Now substitute r = ${Rr} and dr/dt = ${k}: dA/dt = 2π × ${Rr} × ${k}.`, `<b>${ans} cm²/s</b>`],
        traps: [{ v: `${Rr * Rr}π`, msg: "That's the area. The question asks how fast it changes: dA/dt = 2πr × dr/dt." }, { v: "0", msg: "Differentiate A = πr² before substituting r: a number on its own has rate 0." }] };
    }
    if (t === 5) {
      const [x0, y0, L] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17]]), k = R(1, 3);
      const ans = frac(-x0 * k, y0);
      return { q: `A ${L} m ladder leans against a wall. Its foot slides away from the wall at ${k} m/s. At what rate is the height of the top changing when the foot is ${x0} m from the wall? Give the rate in m/s.`, a: ans, kind: "num-exact", head: "Related rates: a ladder",
        rr: { f: `sqrt(${L * L}-x^2)`, x0, rate: k },
        steps: [`x² + y² = ${L * L}. Differentiate with respect to t: 2x dx/dt + 2y dy/dt = 0.`, `When x = ${x0}, y = √(${L * L} − ${x0 * x0}) = ${y0}. So ${2 * x0} × ${k} + ${2 * y0} dy/dt = 0.`, `dy/dt = ${MINUS}${x0 * k} ÷ ${y0} = <b>${ans} m/s</b> (the top slides down)`],
        traps: [{ v: frac(x0 * k, y0), msg: "The top slides down, so its height is decreasing: the rate is negative." }] };
    }
    if (t === 6) {
      let p, q; do { p = R(1, 6); q = R(1, 7); } while (p >= q || (p + q) % 2);
      const S = [1, -1.5 * (p + q), 3 * p * q, R(0, 5)], v = polyDeriv(S), ac = polyDeriv(v), ask = pick(tier === 1 ? ["v", "a"] : ["v", "a", "rest"]), tt = R(0, 6);
      const st = `s(t) = ${sup(P_(S, "t"))}`;
      if (ask === "rest") return { q: `A particle moves so that ${st}, with s in metres and t ≥ 0 in seconds. At what times is it at rest?`, a: tset([p, q]), kind: "set", vars: ["t"], head: "Motion: at rest", motion: { s: S, t: 0, ask },
        steps: [`v(t) = s′(t) = ${sup(P_(v, "t"))} = 3(t − ${p})(t − ${q}).`, "At rest means v(t) = 0.", `<b>${tset([p, q])}</b>`], traps: [] };
      const val = polyAt(ask === "v" ? v : ac, tt), sv = polyAt(S, tt), vv = polyAt(v, tt);
      const tr = ask === "v" ? (sv !== val ? [{ v: int(sv), msg: "That's the position s(t). Velocity is s′(t)." }] : []) : (vv !== val ? [{ v: int(vv), msg: "That's the velocity. Acceleration is the derivative of velocity: s″(t)." }] : []);
      return { q: `A particle moves so that ${st}, with s in metres and t in seconds. Find its ${ask === "v" ? "velocity" : "acceleration"} at t = ${tt}.`, a: int(val), kind: "num-exact", head: ask === "v" ? "Motion: velocity" : "Motion: acceleration", motion: { s: S, t: tt, ask },
        steps: [`v(t) = s′(t) = ${sup(P_(v, "t"))}${ask === "a" ? `, and a(t) = v′(t) = ${sup(P_(ac, "t"))}` : ""}.`, `${ask === "v" ? "v" : "a"}(${tt}) = ${int(val)}`, `<b>${int(val)} m/s${ask === "a" ? "²" : ""}</b>`], traps: tr };
    }
    const D = pick([10, 20, 25, 30, 40, 50, 60, 80, 100]), r = R(2, 10), g = gcd(D, 4 * r * r), n = D / g, d = (4 * r * r) / g;
    const ans = d === 1 ? `${n}/π` : `${n}/(${d}π)`;
    return { q: `Air is pumped into a spherical balloon at ${D} cm³/s. How fast is the radius growing when the radius is ${r} cm? Give an exact answer in cm/s.`, a: ans, kind: "num-exact", head: "Related rates: a sphere", keys: ["π"],
      rr: { f: "4/3*pi*x^3", x0: r, dQ: D },
      steps: ["V = (4/3)πr³. Differentiate with respect to t: dV/dt = 4πr² × dr/dt.", `${D} = 4π × ${r * r} × dr/dt.`, `dr/dt = ${D} ÷ (${4 * r * r}π) = <b>${ans} cm/s</b>`],
      traps: [{ v: frac(D, 4 * r * r), msg: "Keep the π: dV/dt = 4πr² × dr/dt." }] };
  },
  // ---------------------------------------------------------------- 5. Exponential and trig derivatives (radians)
  mcv4u5(tier) {
    const t = T(tier, [0, 1, 3, 4, 6], [0, 1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6, 7, 8]);
    const rad = { kind: "expr", vars: ["x"], angle: "rad" };
    const CHAIN = "Chain rule: multiply by the derivative of the inside.";
    if (t === 0) {
      const f = pick(tier === 1 ? ["sin", "cos"] : ["sin", "cos", "sin", "cos", "tan"]), a = tier === 1 ? R(2, 5) : R(1, 6), b = f === "tan" || tier === 1 ? 0 : a === 1 ? nz(-4, 4) : R(-4, 4);
      const ins = lin(a, b), d = f === "sin" ? `${coef(a)}cos(${ins})` : f === "cos" ? `${coef(-a)}sin(${ins})` : `${coef(a)}sec(${ins})^2`;
      const show = f === "tan" ? `${coef(a)}sec<sup>2</sup>(${ins})` : d;
      const traps = [];
      if (a !== 1) traps.push({ v: f === "sin" ? `cos(${ins})` : f === "cos" ? `${MINUS}sin(${ins})` : `sec(${ins})^2`, msg: `${CHAIN} The inside ${ins} has derivative ${int(a)}.` });
      if (f === "cos") traps.push({ v: `${coef(a)}sin(${ins})`, msg: "Check the sign: d/dx cos x = −sin x." });
      const lo = f === "tan" ? -1.2 / a : -3, hi = f === "tan" ? 1.2 / a : 3;
      return { q: `Differentiate f(x) = ${f}(${ins}). (x is in radians.)`, a: d, ...rad, head: f === "tan" ? "Derivative of tan" : `Derivative of ${f}`, fn: `${f}(${ins})`, deriv: 1, domain: [lo, hi],
        steps: [f === "sin" ? "d/dx sin u = cos u." : f === "cos" ? "d/dx cos u = −sin u (note the minus sign)." : "d/dx tan u = sec² u.", `${CHAIN} Here u = ${ins}, so u′ = ${int(a)}.`, `<b>f′(x) = ${show}</b>`], traps };
    }
    if (t === 1) {
      const form = pick(tier === 1 ? ["xsin", "xcos"] : ["xsin", "xcos", "x2sin", "xexp", "expsin"]);
      const P = {
        xsin: ["x sin x", "x sin(x)", "sin(x) + x cos(x)", "cos(x)", "1 × sin x + x × cos x"],
        xcos: ["x cos x", "x cos(x)", `cos(x) ${MINUS} x sin(x)`, `${MINUS}sin(x)`, `1 × cos x + x × (${MINUS}sin x)`],
        x2sin: ["x<sup>2</sup> sin x", "x^2 sin(x)", "2x sin(x) + x^2 cos(x)", "2x cos(x)", "2x × sin x + x<sup>2</sup> × cos x"],
        xexp: ["x e<sup>x</sup>", "x e^x", "e^x + x e^x", "e^x", "1 × e<sup>x</sup> + x × e<sup>x</sup>"],
        expsin: ["e<sup>x</sup> sin x", "e^x sin(x)", "e^x sin(x) + e^x cos(x)", "e^x cos(x)", "e<sup>x</sup> × sin x + e<sup>x</sup> × cos x"],
      }[form];
      return { q: `Use the product rule to differentiate f(x) = ${P[0]}.`, a: P[2], ...rad, head: "Product rule with trig and e", fn: P[1], deriv: 1,
        steps: ["Product rule: (fg)′ = f′g + fg′.", `= ${P[4]}`, `<b>f′(x) = ${sup(P[2])}</b>`],
        traps: [{ v: P[3], msg: "That multiplies the two derivatives. The product rule is f′g + fg′." }] };
    }
    if (t === 2) {
      const f = pick(["sin", "cos"]), n = tier === 3 ? pick([2, 3]) : 2, a = tier === 3 ? pick([1, 2, 3]) : 1, ins = lin(a, 0);
      const g = f === "sin" ? "cos" : "sin", k = f === "sin" ? n * a : -n * a, pw = n - 1 === 1 ? "" : `^${n - 1}`;
      const ans = `${coef(k)}${f}(${ins})${pw}${g}(${ins})`;
      const traps = [{ v: `${int(n)}${f}(${ins})${pw}`, msg: `${CHAIN} The inside is ${f} ${ins}, whose derivative is ${f === "sin" ? "" : MINUS}${a === 1 ? "" : a}${g} ${ins}.` }];
      return { q: `Differentiate f(x) = ${f}<sup>${n}</sup>(${ins}). (x is in radians.)`, a: ans, ...rad, head: "Chain rule with a trig power", fn: `${f}(${ins})^${n}`, deriv: 1,
        steps: [`Think of it as u<sup>${n}</sup> with u = ${f}(${ins}).`, `Power rule on the outside, ${n}u${n === 2 ? "" : `<sup>${n - 1}</sup>`}, times u′ = ${f === "sin" ? "" : MINUS}${coef(a)}${g}(${ins}).`, `<b>f′(x) = ${sup(ans)}</b>`], traps };
    }
    if (t === 3) {
      const a = tier === 1 ? R(2, 6) : nz(-6, 6), b = tier === 1 ? 0 : R(-3, 3), c = pick([1, 1, 2, 3, 5]), ins = lin(a, b), ans = `${coef(c * a)}e^(${ins})`;
      const traps = a !== 1 ? [{ v: `${coef(c)}e^(${ins})`, msg: `${CHAIN} The inside ${ins} has derivative ${int(a)}, so multiply by ${int(a)}.` }] : [];
      return { q: `Differentiate f(x) = ${coef(c)}e<sup>${ins}</sup>.`, a: ans, ...rad, head: "Derivative of e to a power", fn: `${c}e^(${ins})`, deriv: 1, domain: [-1.5, 1.5],
        steps: ["d/dx eᵘ = eᵘ × u′: e to a power is its own derivative, times the inside's derivative.", `u = ${ins}, so u′ = ${int(a)}.`, `<b>f′(x) = ${sup(ans)}</b>`], traps };
    }
    if (t === 4) {
      const b = pick([2, 3, 5, 10]), k = tier === 3 ? pick([2, 3]) : 1, ex = lin(k, 0), ans = `${k === 1 ? "" : `${k} × `}${b}^(${ex}) ln(${b})`;
      const traps = [{ v: k === 1 ? `x × ${b}^(x ${MINUS} 1)` : `${k}x × ${b}^(${ex} ${MINUS} 1)`, msg: `The power rule needs a constant power. Here x is in the exponent: d/dx aˣ = aˣ ln a.` },
        { v: `${k === 1 ? "" : `${k} × `}${b}^(${ex})`, msg: `Don't forget the ln ${b}: d/dx aˣ = aˣ ln a.` }];
      return { q: `Differentiate f(x) = ${b}<sup>${ex}</sup>.`, a: ans, ...rad, head: "Derivative of aˣ", fn: `${b}^(${ex})`, deriv: 1, domain: [-1.5, 1.5],
        steps: ["d/dx aˣ = aˣ ln a (the exponent is the variable, so the power rule doesn't apply).", k === 1 ? "No chain factor here: the exponent is just x." : `Chain rule: the exponent ${ex} has derivative ${k}.`, `<b>f′(x) = ${sup(ans)}</b>`], traps };
    }
    if (t === 5) {
      const a = tier === 2 ? R(2, 5) : nz(-5, 5), c = pick([1, 1, 2, 3]), top = c * a;
      let b; do { b = nz(-6, 6); } while (gcd(Math.abs(top), gcd(Math.abs(a), Math.abs(b))) > 1);
      const ins = lin(a, b), ans = `${int(top)}/(${ins})`;
      const z = -b / a, domain = a > 0 ? [z + 0.2, z + 4] : [z - 4, z - 0.2];
      const traps = a !== 1 ? [{ v: `${int(c)}/(${ins})`, msg: `${CHAIN} d/dx ln(${ins}) = ${int(a)} ÷ (${ins}).` }] : [];
      return { q: `Differentiate f(x) = ${coef(c)}ln(${ins}).`, a: ans, ...rad, head: "Derivative of ln", fn: `${c}ln(${ins})`, deriv: 1, domain,
        steps: ["d/dx ln u = u′ ÷ u.", `u = ${ins}, so u′ = ${int(a)}${c === 1 ? "" : `, and the ${c} in front stays`}.`, `<b>f′(x) = ${int(top)} ÷ (${ins})</b>`], traps };
    }
    if (t === 6) {
      // sin and cos of nπ/6-type angles: [numerator, root, denominator] of the exact value.
      const V = { "1/6": [[1, 1, 2], [1, 3, 2]], "1/4": [[1, 2, 2], [1, 2, 2]], "1/3": [[1, 3, 2], [1, 1, 2]], "1/2": [[1, 1, 1], [0, 1, 1]], "2/3": [[1, 3, 2], [-1, 1, 2]], "3/4": [[1, 2, 2], [-1, 2, 2]], "5/6": [[1, 1, 2], [-1, 3, 2]], "1/1": [[0, 1, 1], [-1, 1, 1]] };
      const surd = ([n, r, d], k) => { let N = n * k; if (N === 0) return "0"; const g = gcd(Math.abs(N), d) || 1; N /= g; const D = d / g; const head = r === 1 ? int(N) : `${Math.abs(N) === 1 ? (N < 0 ? MINUS : "") : int(N)}√${r}`; return D === 1 ? head : `${head}/${D}`; };
      const f = pick(["sin", "cos"]), dbl = tier === 3 && R(0, 1) === 1, k = nz(-4, 4);
      const keys = dbl ? ["1/6", "1/4", "1/3", "1/2"] : tier === 1 ? ["1/6", "1/4", "1/3", "1/2"] : Object.keys(V);
      const key = pick(keys), [pn, pd] = key.split("/").map(Number), x0 = (Math.PI * pn) / pd;
      const at = (num, den) => { const g = gcd(num, den); return `${num / g}/${den / g}`; };
      const inK = dbl ? at(2 * pn, pd) : key, vv = V[inK];
      const mult = dbl ? 2 * k : k, ans = f === "sin" ? surd(vv[1], mult) : surd(vv[0], -mult);
      const fx = `${coef(k)}${f}(${dbl ? "2x" : "x"})`, xs = piFrac(pn, pd), ins = dbl ? piFrac(2 * pn, pd) : xs;
      const height = f === "sin" ? surd(vv[0], k) : surd(vv[1], k), wrongSign = f === "cos" ? surd(vv[0], mult) : null;
      const traps = [];
      if (height !== ans) traps.push({ v: height, msg: "That's f(a), the height. The slope is f′(a)." });
      if (wrongSign && wrongSign !== ans && wrongSign !== height) traps.push({ v: wrongSign, msg: "Check the sign: d/dx cos x = −sin x." });
      const d = f === "sin" ? `${coef(mult)}cos(${dbl ? "2x" : "x"})` : `${coef(-mult)}sin(${dbl ? "2x" : "x"})`;
      return { q: `Find the exact slope of the tangent to f(x) = ${fx} at x = ${xs}.`, a: ans, kind: "num-exact", angle: "rad", head: "Slope at a radian value", fn: fx.replace(MINUS, "-"), at: x0, slope: true,
        steps: [`f′(x) = ${d}${dbl ? " (chain rule: the inside 2x has derivative 2)" : ""}.`, `f′(${xs}) = ${d.replace(/\((2?x)\)$/, `(${ins})`)}. Use the exact value of ${f === "sin" ? "cos" : "sin"}(${ins}).`, `<b>${ans}</b>`], traps };
    }
    if (t === 7) {
      const decay = R(0, 2) === 0, P0 = decay ? pick([40, 60, 80, 120, 200]) : pick([200, 500, 800, 1200, 2500]), k = decay ? -pick([0.02, 0.03, 0.05, 0.08]) : pick([0.02, 0.03, 0.04, 0.06, 0.07]);
      const tt = pick([5, 8, 10, 12, 15, 20]), Pt = P0 * Math.exp(k * tt), rate = k * Pt, ans = fix(rate, 2), kk = fix(k, 2);
      const what = decay ? ["A radioactive sample has mass", "g", "g per year", "years", "At what rate is the mass changing"] : ["A bacteria culture has", "bacteria", "bacteria per hour", "hours", "How fast is it growing"];
      return { q: `${what[0]} P(t) = ${P0}e<sup>${kk}t</sup> ${what[1]} after t ${what[3]}. ${what[4]} at t = ${tt}? Round to 2 decimal places.`, a: ans, kind: "num", tol: 0.006, angle: "rad", head: decay ? "Exponential decay rate" : "Exponential growth rate",
        fn: `${P0}e^(${k}t)`, at: tt, slope: true,
        steps: [`P′(t) = ${P0} × ${k < 0 ? `(${kk})` : kk}e<sup>${kk}t</sup> = ${kk} × P(t).`, `P(${tt}) = ${P0}e<sup>${fix(k * tt, 2)}</sup> ≈ ${fix(Pt, 2)}.`, `P′(${tt}) ≈ ${kk} × ${fix(Pt, 2)} ≈ <b>${ans} ${what[2]}</b>${decay ? " (negative: it is shrinking)" : ""}`],
        traps: [{ v: fix(Pt, 2), msg: "That's P(t), the amount. The rate is P′(t) = kP(t)." }] };
    }
    // Tier 3: max or min of (x − p)eˣ or (p − x)eˣ, at x = p − 1.
    const p = R(-2, 4), up = R(0, 1) === 1, x0 = p - 1, ev = x0 === 0 ? "1" : x0 === 1 ? "e" : `e^(${int(x0)})`;
    const down = (q) => (q === 0 ? `${MINUS}x` : `(${int(q)} ${MINUS} x)`);
    const ans = `(${int(x0)}, ${up ? "" : MINUS}${ev})`, fxt = up ? `(${int(p)} ${MINUS} x)eˣ` : `${facB(p)}eˣ`.replace(/^x/, "x ");
    const fsrc = up ? `(${p} - x)e^x` : `(x - (${p}))e^x`;
    return { q: `Find the ${up ? "maximum" : "minimum"} point of f(x) = ${p === 0 ? (up ? `${MINUS}x eˣ` : "x eˣ") : fxt}. Give exact values.`, a: ans, kind: "point", angle: "rad", head: `${up ? "Maximum" : "Minimum"} of an exponential function`,
      ext: { f: fsrc, goal: up ? "max" : "min" },
      steps: [`Product rule: f′(x) = ${up ? (p === 0 ? `${MINUS}eˣ ${MINUS} xeˣ` : `${MINUS}eˣ + ${down(p)}eˣ`) : `eˣ + ${facB(p)}eˣ`} = ${up ? down(p - 1) : facB(p - 1)}eˣ.`, `eˣ is never 0, so f′(x) = 0 only at x = ${int(x0)}. f′ changes from ${up ? "+ to −" : "− to +"} there.`, `f(${int(x0)}) = ${up ? "" : MINUS}${sup(ev)}, so <b>${sup(ans)}</b>`],
      traps: [{ v: `(${int(p)}, 0)`, msg: "That's where f(x) = 0. A max or min is where f′(x) = 0." }] };
  },

  // ---------------------------------------------------------------- 6. Vectors
  mcv4u6(tier) {
    const t = T(tier, [0, 1, 2, 5], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4]);
    const dim = tier === 1 ? pick([2, 3]) : 3;
    if (t === 0) {
      const u = rv(dim, -6, 6, true), v = rv(dim, -6, 6, true);
      const [a, b] = tier === 1 ? pick([[1, 1], [1, -1], [2, 0]]) : tier === 2 ? pick([[2, -1], [1, -2], [3, 1], [2, 1]]) : pick([[3, -2], [2, -3], [-2, 3], [4, -1]]);
      const w = vadd(vscale(a, u), vscale(b, v)), name = `${coef(a)}${VB("u")}${b ? ` ${b < 0 ? MINUS : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}${VB("v")}` : ""}`;
      const flip = vadd(vscale(a, u), vscale(-b, v)), traps = b < 0 && vtext(flip) !== vtext(w) ? [{ v: vtext(flip), msg: "Watch the subtraction: subtract every component of the second vector." }] : [];
      return { q: `For ${VB("u")} = ${vtext(u)} and ${VB("v")} = ${vtext(v)}, find ${name}.`, a: vtext(w), kind: "vector", head: "Adding and scaling vectors",
        steps: ["Work component by component: multiply each by its scalar, then add.", `${name.replace(/<\/?b>/g, "")} = ${vtext(vscale(a, u))}${b ? ` + ${vtext(vscale(b, v))}` : ""}`, `<b>${vtext(w)}</b>`], traps };
    }
    if (t === 1) {
      const nice = tier < 3, [v, m] = nice ? niceVec(dim) : [rv(3, -6, 6), 0], ss = dot(v, v), ans = nice ? int(m) : surdText(1, ss);
      return { q: `Find the magnitude of ${VB("v")} = ${vtext(v)}. Give an exact answer.`, a: ans, kind: "num-exact", head: "Magnitude of a vector",
        steps: ["|v| = √(sum of the squares of the components).", `|v| = √(${v.map((x) => `${x < 0 ? `(${int(x)})` : x}²`).join(" + ")}) = √${ss}`, `<b>${ans}</b>`],
        traps: [{ v: String(ss), msg: "Take the square root: |v| = √(a² + b² + c²)." }] };
    }
    if (t === 2) {
      const A = rv(dim, -6, 6, true); let B = rv(dim, -6, 6, true);
      while (vtext(B) === vtext(A)) B = rv(dim, -6, 6, true);
      const ab = vsub(B, A), nm = (P) => `(${P.map(int).join(", ")})`;
      return { q: `Find the vector from A${nm(A)} to B${nm(B)}.`, a: vtext(ab), kind: "vector", head: "Vector between two points",
        steps: ["The vector from A to B is B − A: end minus start.", `[${B.map((b, i) => `${int(b)} − ${par(A[i])}`).join(", ")}]`, `<b>${vtext(ab)}</b>`],
        traps: [{ v: vtext(vsub(A, B)), msg: "That's A − B, the vector from B to A. From A to B is B − A (end minus start)." }] };
    }
    if (t === 3) {
      const nice = tier === 2, [v, m] = nice ? niceVec(3) : [rv(3, -5, 5), 0], ss = dot(v, v);
      const comp = v.map((x) => (nice ? frac(x, m) : surdText(x, 1, 1) === "0" ? "0" : `${int(x)}/√${ss}`));
      const ans = `[${comp.join(", ")}]`, shown = nice ? int(m) : `√${ss}`;
      return { q: `Find the unit vector in the direction of ${VB("v")} = ${vtext(v)}. Give exact components.`, a: ans, kind: "vector", head: "Unit vector",
        steps: ["A unit vector is v ÷ |v|: same direction, length 1.", `|v| = √${ss}${nice ? ` = ${m}` : ""}.`, `Divide each component by ${shown}: <b>${ans}</b>`],
        traps: [{ v: `[${v.map((x) => frac(x, ss)).join(", ")}]`, msg: "Divide by |v| (with the square root), not by |v|²." }] };
    }
    if (t === 4) {
      const boat = R(0, 1) === 1, p = boat ? pick([8, 10, 12, 15, 18]) : pick([180, 200, 240, 300, 350, 400]), w = boat ? pick([3, 4, 5, 6, 7]) : pick([20, 30, 40, 45, 50, 60, 75]);
      const sp = Math.hypot(p, w), th = (Math.atan(w / p) * 180) / Math.PI, askAng = R(0, 1) === 1;
      const story = boat ? `A boat heads straight across a river at ${p} km/h. The current flows downstream at ${w} km/h.` : `A plane flies due north at ${p} km/h. A wind blows due east at ${w} km/h.`;
      const ask = askAng ? (boat ? "At what angle to the straight-across direction does the boat actually travel?" : "At what angle east of north does the plane actually travel?") + " Round to 1 decimal place (degrees)." : "What is its resultant speed? Round to 1 decimal place.";
      const ans = askAng ? fix(th, 1) : fix(sp, 1);
      const traps = askAng ? [{ v: fix(90 - th, 1), msg: `Measure from the ${boat ? "straight-across direction" : "north line"}: tan θ = ${boat ? "current ÷ boat speed" : "wind speed ÷ airspeed"}.` }]
        : [{ v: String(p + w), msg: "Speeds only add when they point the same way. These are at right angles: use √(a² + b²)." }];
      return { q: `${story} ${ask}`, a: ans, kind: "num", tol: 0.051, head: boat ? "Resultant velocity: a boat" : "Resultant velocity: a plane",
        steps: [`The two velocities are at right angles, so the resultant is the hypotenuse of a right triangle with legs ${p} and ${w}.`,
          askAng ? `tan θ = ${w} ÷ ${p}, so θ = tan⁻¹(${w} ÷ ${p}).` : `Speed = √(${p}² + ${w}²) = √${p * p + w * w}.`, `≈ <b>${ans}${askAng ? "°" : " km/h"}</b>`], traps };
    }
    // Read u and v from the grid; pick u + v or u − v.
    let u, v;
    do { u = rv(2, -4, 4, true); v = rv(2, -4, 4, true); } while (parallel(u, v) || u.every((x) => !x) || v.every((x) => !x));
    const diff = tier > 1, opts = [vadd(u, v), vsub(u, v), vsub(v, u), vscale(-1, vadd(u, v))].map(vtext);
    if (new Set(opts).size < 4) return G.mcv4u6(tier);
    const right = diff ? 1 : 0;
    return { q: `The grid shows ${VB("u")} and ${VB("v")} drawn from the origin. Which is ${diff ? `${VB("u")} − ${VB("v")}` : `${VB("u")} + ${VB("v")}`}?`, ...choose(opts, right), head: "Vectors on a grid",
      fig: { graph: { x: [-5, 5], y: [-5, 5], vectors: [{ from: [0, 0], to: u, label: "u" }, { from: [0, 0], to: v, label: "v", color: "#c0392b" }], label: "Vectors u and v on a grid" } },
      steps: [`Read the components from the grid: u = ${vtext(u)}, v = ${vtext(v)}.`, diff ? "u − v = u + (−v): subtract component by component." : "Add tip-to-tail, or add the components.", `<b>${opts[right]}</b>`], traps: [] };
  },

  // ---------------------------------------------------------------- 7. Dot and cross products
  mcv4u7(tier) {
    const t = T(tier, [0, 1, 2, 3, 6], [0, 1, 2, 3, 4, 5, 6, 7], [1, 2, 4, 5, 6, 7, 8]);
    const dim = tier === 1 ? pick([2, 3]) : 3;
    const ORDER = "Order matters: b × a = −(a × b).";
    if (t === 0) {
      const u = rv(dim, -6, 6, true), v = rv(dim, -6, 6, true), d = dot(u, v), prods = u.map((x, i) => x * v[i]);
      const unsigned = prods.reduce((s2, x) => s2 + Math.abs(x), 0);
      return { q: `Find ${VB("u")} · ${VB("v")} for ${VB("u")} = ${vtext(u)} and ${VB("v")} = ${vtext(v)}.`, a: int(d), kind: "num-exact", head: "Dot product",
        steps: ["Multiply matching components, then add. The answer is a number, not a vector.", `${u.map((x, i) => `${par(x)} × ${par(v[i])}`).join(" + ")} = ${sumText(prods)}`, `<b>${int(d)}</b>`],
        traps: unsigned !== d ? [{ v: String(unsigned), msg: "Watch the signs: multiply each pair of components keeping their signs, then add." }] : [] };
    }
    if (t === 1) {
      let u, v;
      do { u = rv(dim, -5, 5, true); v = rv(dim, -5, 5, true); } while (parallel(u, v) || dot(u, v) === 0 || u.every((x) => !x) || v.every((x) => !x));
      const d = dot(u, v), c = d / (mag(u) * mag(v)), th = (Math.acos(c) * 180) / Math.PI, ans = fix(th, 1);
      return { q: `Find the angle between ${VB("u")} = ${vtext(u)} and ${VB("v")} = ${vtext(v)}. Round to 1 decimal place (degrees).`, a: ans, kind: "num", tol: 0.051, head: "Angle between vectors", ang: { u, v },
        steps: ["cos θ = (u · v) ÷ (|u||v|).", `u · v = ${int(d)}, |u| = √${dot(u, u)}, |v| = √${dot(v, v)}. cos θ = ${int(d)} ÷ √${dot(u, u) * dot(v, v)} ≈ ${fix(c, 4)}.`, `θ ≈ <b>${ans}°</b>`],
        traps: Math.abs(th - 90) > 1 ? [{ v: fix(180 - th, 1), msg: d < 0 ? "Keep the sign of u · v: a negative dot product means the angle is more than 90°." : "A positive dot product means the angle is less than 90°: check the sign of cos θ." }] : [] };
    }
    if (t === 2) {
      const rel = pick(["perp", "par", "neither"]), u = rv(3, -4, 4, true);
      if (u.every((x) => !x)) return G.mcv4u7(tier);
      let v;
      if (rel === "perp") { do { v = crossv(u, rv(3, -2, 2, true)); } while (v.every((x) => !x)); const g = gcdv(v); v = v.map((x) => x / g); }
      else if (rel === "par") v = vscale(pick([-3, -2, 2, 3]), u);
      else do { v = rv(3, -5, 5, true); } while (parallel(u, v) || dot(u, v) === 0 || v.every((x) => !x));
      const right = ["perp", "par", "neither"].indexOf(rel);
      return { q: `Are ${VB("u")} = ${vtext(u)} and ${VB("v")} = ${vtext(v)} perpendicular, parallel, or neither?`, ...choose(["Perpendicular", "Parallel", "Neither"], right), head: "Perpendicular or parallel?",
        steps: ["Perpendicular: u · v = 0. Parallel: v is a multiple of u (u × v = 0).", `u · v = ${int(dot(u, v))}${rel === "par" ? `, and v = ${int(v.find((x) => x) / u.find((x) => x))}u` : ""}.`, `<b>${["Perpendicular", "Parallel", "Neither"][right]}</b>`], traps: [] };
    }
    if (t === 3) {
      // u = [a, b, c], v = [k, d, e] with e chosen so that k is an integer.
      const k = nz(-6, 6), a = nz(-4, 4), b = nz(-4, 4), d = nz(-4, 4), c = pick([1, -1]), e = (-a * k - b * d) / c, u = [a, b, c], v = ["k", d, e];
      return { q: `Find k so that ${VB("u")} = ${vtext(u)} and ${VB("v")} = [k, ${int(d)}, ${int(e)}] are perpendicular.`, a: `k = ${int(k)}`, kind: "set", vars: ["k"], head: "Making vectors perpendicular",
        steps: ["Perpendicular means u · v = 0.", `${coef(a)}k + ${par(b)} × ${par(d)} + ${par(c)} × ${par(e)} = 0, so ${coef(a)}k ${b * d + c * e < 0 ? MINUS : "+"} ${Math.abs(b * d + c * e)} = 0.`, `<b>k = ${int(k)}</b>`], traps: [] };
    }
    if (t === 4) {
      let u, v;
      do { u = rv(3, -5, 5, true); v = rv(3, -4, 4, true); } while (dot(u, v) === 0 || v.every((x) => !x) || u.every((x) => !x) || parallel(u, v));
      const d = dot(u, v), vv = dot(v, v), uu = dot(u, u), ans = `[${v.map((x) => frac(d * x, vv)).join(", ")}]`, wrong = `[${u.map((x) => frac(d * x, uu)).join(", ")}]`;
      return { q: `Find the vector projection of ${VB("u")} = ${vtext(u)} on ${VB("v")} = ${vtext(v)}. Give exact components.`, a: ans, kind: "vector", head: "Vector projection", proj: { u, v, kind: "vec" },
        steps: ["Vector projection of u on v: ((u · v) ÷ |v|²) v. It points along v.", `u · v = ${int(d)} and |v|² = ${vv}, so it is (${frac(d, vv)})v.`, `<b>${ans}</b>`],
        traps: wrong !== ans ? [{ v: wrong, msg: "That's the projection of v on u. The projection on v is ((u · v) ÷ |v|²) v." }] : [] };
    }
    if (t === 5) {
      const nice = tier < 3; let u, v, m;
      do { u = rv(3, -6, 6, true); [v, m] = nice ? niceVec(3) : [rv(3, -4, 4), 0]; } while (dot(u, v) === 0 || u.every((x) => !x));
      const d = dot(u, v), vv = dot(v, v), ans = nice ? frac(d, m) : surdText(d, vv, vv) ;
      return { q: `Find the scalar projection of ${VB("u")} = ${vtext(u)} on ${VB("v")} = ${vtext(v)}. Give an exact answer.`, a: ans, kind: "num-exact", head: "Scalar projection", proj: { u, v, kind: "scal" },
        steps: ["Scalar projection of u on v: (u · v) ÷ |v|.", `u · v = ${int(d)} and |v| = √${vv}${nice ? ` = ${m}` : ""}.`, `<b>${ans}</b>`],
        traps: frac(d, vv) !== ans ? [{ v: frac(d, vv), msg: "That divides by |v|². The scalar projection divides by |v|." }] : [] };
    }
    if (t === 6) {
      let u, v;
      do { u = rv(3, -4, 4, true); v = rv(3, -4, 4, true); } while (parallel(u, v));
      const c = crossv(u, v), flip = [c[0], -c[1], c[2]];
      const traps = [{ v: vtext(crossv(v, u)), msg: ORDER }];
      if (c[1] !== 0) traps.push({ v: vtext(flip), msg: "Check the middle component: it is u₃v₁ − u₁v₃ (its sign is easy to flip)." });
      const [a1, a2, a3] = u, [b1, b2, b3] = v;
      return { q: `Find ${VB("u")} × ${VB("v")} for ${VB("u")} = ${vtext(u)} and ${VB("v")} = ${vtext(v)}.`, a: vtext(c), kind: "vector", head: "Cross product", cross: { u, v },
        steps: ["u × v = [u₂v₃ − u₃v₂, u₃v₁ − u₁v₃, u₁v₂ − u₂v₁].",
          `[${par(a2)} × ${par(b3)} − ${par(a3)} × ${par(b2)}, ${par(a3)} × ${par(b1)} − ${par(a1)} × ${par(b3)}, ${par(a1)} × ${par(b2)} − ${par(a2)} × ${par(b1)}]`,
          `<b>${vtext(c)}</b> (check: its dot product with u and with v is 0)`], traps };
    }
    if (t === 7) {
      const triangle = tier === 3 || R(0, 2) === 0;
      let A, B, C, u, v;
      do { A = rv(3, -3, 3, true); B = rv(3, -3, 3, true); C = rv(3, -3, 3, true); u = vsub(B, A); v = vsub(C, A); } while (parallel(u, v) || u.every((x) => !x) || v.every((x) => !x));
      const c = crossv(u, v), n2 = dot(c, c), ans = surdText(1, n2, triangle ? 2 : 1), whole = surdText(1, n2);
      const nm = (P) => `(${P.map(int).join(", ")})`;
      const q = triangle ? `Find the exact area of the triangle with vertices A${nm(A)}, B${nm(B)} and C${nm(C)}.` : `Find the exact area of the parallelogram with sides ${VB("u")} = ${vtext(u)} and ${VB("v")} = ${vtext(v)}.`;
      return { q, a: ans, kind: "num-exact", head: triangle ? "Area of a triangle" : "Area of a parallelogram", area: { u, v, half: triangle },
        steps: [triangle ? `Use two sides from A: AB = ${vtext(u)} and AC = ${vtext(v)}. The triangle is half the parallelogram: ½|AB × AC|.` : "The area of the parallelogram is |u × v|.",
          `${triangle ? "AB × AC" : "u × v"} = ${vtext(c)}, whose magnitude is √${n2}${whole !== `√${n2}` ? ` = ${whole}` : ""}.`, `<b>${ans}</b>`],
        traps: triangle ? [{ v: whole, msg: "A triangle is half the parallelogram: ½|AB × AC|." }] : [{ v: String(n2), msg: "Take the square root: the area is |u × v|." }] };
    }
    const F = rv(3, -8, 8, true), A = rv(3, -5, 5, true); let B;
    do { B = rv(3, -5, 5, true); } while (vtext(B) === vtext(A));
    const dd = vsub(B, A), W = dot(F, dd), nm = (P) => `(${P.map(int).join(", ")})`;
    return { q: `A force ${VB("F")} = ${vtext(F)} N moves an object from A${nm(A)} to B${nm(B)} (in metres). How much work is done, in joules?`, a: int(W), kind: "num-exact", head: "Work done by a force",
      steps: ["Work = F · d, where d is the displacement B − A.", `d = ${vtext(dd)}. F · d = ${sumText(F.map((x, i) => x * dd[i]))}.`, `<b>${int(W)} J</b>`],
      traps: dot(F, B) !== W ? [{ v: int(dot(F, B)), msg: "Use the displacement B − A, not the position of B." }] : [] };
  },

  // ---------------------------------------------------------------- 8. Lines and planes in 3-D
  mcv4u8(tier) {
    const t = T(tier, [0, 1, 2, 4], [0, 1, 2, 3, 4, 5, 6, 7, 8], [0, 3, 5, 6, 7, 8]);
    const nm = (P) => `(${P.map(int).join(", ")})`;
    if (t === 0) {
      const two = tier > 1 || R(0, 1) === 1, A = rv(3, -5, 5, true);
      let d, B;
      do { d = rv(3, -4, 4, true); } while (d.every((x) => !x));
      if (two) B = vadd(A, d);
      const ans = lineText(A, d), traps = [];
      if (!parallel(A.every((x) => !x) ? d : A, d)) traps.push({ v: lineText(d, A), msg: "The point comes first and the direction is multiplied by t: r = P + t d." });
      if (two && !parallel(B, d) && !B.every((x) => !x)) traps.push({ v: lineText(A, B), msg: "The direction is B − A, not B." });
      return { q: two ? `Find an equation of the line through A${nm(A)} and B${nm(B)}. Any form is fine (vector, parametric or symmetric).` : `Find an equation of the line through P${nm(A)} parallel to ${VB("d")} = ${vtext(d)}. Any form is fine.`,
        a: ans, kind: "line3d", head: two ? "Line through two points" : "Line through a point with a direction", pt: A, dir: d, thru: two ? [A, B] : undefined,
        steps: [two ? `A direction vector is B − A = ${vtext(d)}.` : `The direction vector is d = ${vtext(d)}.`, `Vector form: r = P + t d, with P = ${nm(A)}.`, `<b>${ans}</b> (any point on the line and any multiple of the direction also work)`], traps };
    }
    if (t === 1) {
      const P = rv(3, -5, 5, true); let d;
      do { d = rv(3, -3, 3, true); } while (d.some((x) => !x));
      const t0 = nz(-3, 3), on = R(0, 1) === 1, Q = vadd(P, vscale(t0, d));
      if (!on) Q[R(0, 2)] += pick([-1, 1]);
      const ts = Q.map((q, i) => frac(q - P[i], d[i]));
      return { q: `Is the point Q${nm(Q)} on the line ${lineText(P, d)}?`, ...choose(["Yes", "No"], on ? 0 : 1), head: "Is a point on the line?", online: { pt: P, dir: d, q: Q },
        steps: ["Write the parametric equations and solve each one for t.", `x gives t = ${ts[0]}, y gives t = ${ts[1]}, z gives t = ${ts[2]}.`, on ? `The same t every time: <b>yes</b> (t = ${int(t0)}).` : "The t-values don't agree: <b>no</b>."], traps: [] };
    }
    if (t === 2) {
      const n = rv(3, -5, 5, true), P = rv(3, -5, 5, true);
      if (n.every((x) => !x)) return G.mcv4u8(tier);
      const D = -dot(n, P), ans = planeText(n, D);
      return { q: `Find the equation of the plane through P${nm(P)} with normal ${VB("n")} = ${vtext(n)}. Write it as Ax + By + Cz + D = 0.`, a: ans, kind: "plane", head: "Plane from a point and a normal", pt: P, n,
        steps: [`The normal gives A, B, C: ${planeText(n, 0).replace(" = 0", "")} + D = 0.`, `Substitute P: ${sumText(n.map((c, i) => c * P[i]))} + D = 0, so D = ${int(D)}.`, `<b>${ans}</b>`],
        traps: D !== 0 ? [{ v: planeText(n, -D), msg: "Substitute the point to find D: Ax₀ + By₀ + Cz₀ + D = 0, so D = −(Ax₀ + By₀ + Cz₀)." }] : [] };
    }
    if (t === 3) {
      let A, B, C, n;
      do { A = rv(3, -3, 3, true); B = rv(3, -3, 3, true); C = rv(3, -3, 3, true); n = crossv(vsub(B, A), vsub(C, A)); } while (n.every((x) => !x));
      const g = gcdv(n); n = n.map((x) => x / g);
      const D = -dot(n, A), ans = planeText(n, D);
      return { q: `Find the equation of the plane through A${nm(A)}, B${nm(B)} and C${nm(C)}. Write it as Ax + By + Cz + D = 0.`, a: ans, kind: "plane", head: "Plane through three points", pts: [A, B, C],
        steps: [`Two directions in the plane: AB = ${vtext(vsub(B, A))} and AC = ${vtext(vsub(C, A))}.`, `A normal is AB × AC = ${vtext(crossv(vsub(B, A), vsub(C, A)))}${g > 1 ? `, or ${vtext(n)} after dividing by ${g}` : ""}. Substitute A to find D = ${int(D)}.`, `<b>${ans}</b>`],
        traps: D !== 0 ? [{ v: planeText(n, -D), msg: "Substitute a point to find D: Ax₀ + By₀ + Cz₀ + D = 0, so D = −(Ax₀ + By₀ + Cz₀)." }] : [] };
    }
    if (t === 4) {
      const n = rv(3, -6, 6, true), D = nz(-9, 9);
      if (n.every((x) => !x)) return G.mcv4u8(tier);
      const moved = tier > 1 && n[2] !== 0 && R(0, 1) === 1;
      const eq = moved ? `${planeText([n[0], n[1], 0], 0).replace(" = 0", "")} = ${coef(-n[2])}z ${D > 0 ? MINUS : "+"} ${Math.abs(D)}` : planeText(n, D);
      const traps = [{ v: `[${[n[0], n[1], n[2], D].map(int).join(", ")}]`, msg: "The normal is the coefficients of x, y and z only: leave out the constant." }];
      if (moved) traps.push({ v: vtext([n[0], n[1], -n[2]]), msg: "Move every term to one side first (Ax + By + Cz + D = 0), then read A, B and C." });
      if (n[0] === 0 && n[1] === 0) return G.mcv4u8(tier);
      return { q: `Write down a normal vector [A, B, C] of the plane ${eq}, using its coefficients.`, a: vtext(n), kind: "vector", anyMultiple: true, head: "Normal of a plane",
        steps: [moved ? `Move every term to one side: ${planeText(n, D)}.` : "In Ax + By + Cz + D = 0, the normal is [A, B, C].", "Read the coefficients of x, y and z (the constant is not part of it).", `<b>${vtext(n)}</b>`], traps };
    }
    if (t === 5) {
      let P, d, n, Q, t0, half;
      for (;;) {
        P = rv(3, -4, 4, true); d = rv(3, -3, 3, true); n = rv(3, -3, 3, true); half = tier === 3 && R(0, 1) === 1;
        const tn = half ? pick([-3, -1, 1, 3]) : nz(-3, 3);
        if (d.every((x) => !x) || dot(n, d) === 0) continue;
        const twice = vadd(vscale(2, P), vscale(tn, d)), nq2 = dot(n, twice);
        if (half && nq2 % 2 !== 0) continue;
        t0 = half ? tn / 2 : tn; Q = half ? twice.map((x) => x / 2) : vadd(P, vscale(tn, d)); break;
      }
      const D = -dot(n, Q), ans = `(${Q.map((x) => frac(Math.round(2 * x), 2)).join(", ")})`, ts = frac(Math.round(2 * t0), 2);
      const k = dot(n, d), c0 = dot(n, P) + D;
      return { q: `Find the point where the line ${lineText(P, d)} meets the plane ${planeText(n, D)}.`, a: ans, kind: "point", head: "Where a line meets a plane", meet: { pt: P, dir: d, n, d: D },
        steps: [`Parametric: x = ${lin(d[0], P[0], "t")}, y = ${lin(d[1], P[1], "t")}, z = ${lin(d[2], P[2], "t")}. Substitute into the plane.`, `Collecting terms: ${lin(k, c0, "t")} = 0, so t = ${ts}.`, `Put t = ${ts} back into the line: <b>${ans}</b>`],
        traps: [{ v: ts, msg: "That's the value of t. Put it back into the line's equations to get the point." }] };
    }
    if (t === 6) {
      const kind = tier === 1 ? pick(["parallel", "intersect"]) : pick(["parallel", "intersect", "skew", "coincident"]);
      let p1, d1, p2, d2;
      for (;;) {
        p1 = rv(3, -4, 4, true); d1 = rv(3, -3, 3, true);
        if (d1.every((x) => !x)) continue;
        if (kind === "parallel" || kind === "coincident") {
          d2 = vscale(pick([-2, -1, 2]), d1);
          p2 = kind === "coincident" ? vadd(p1, vscale(nz(-2, 2), d1)) : vadd(p1, rv(3, -2, 2, true));
          if (kind === "parallel" && parallel(vsub(p2, p1), d1)) continue;
        } else {
          d2 = rv(3, -3, 3, true);
          if (d2.every((x) => !x) || parallel(d1, d2)) continue;
          const Q = vadd(p1, vscale(nz(-2, 2), d1));
          p2 = vsub(Q, vscale(nz(-2, 2), d2));
          if (kind === "skew") p2 = vadd(p2, pick([[1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]]));
          const w = vsub(p2, p1), tp = dot(w, crossv(d1, d2));
          if (kind === "skew" ? tp === 0 : tp !== 0) continue;
        }
        break;
      }
      const opts = ["Parallel (they never meet)", "Intersecting", "Skew (not parallel, never meet)", "Coincident (the same line)"], right = ["parallel", "intersect", "skew", "coincident"].indexOf(kind);
      const why = { parallel: "The directions are multiples of each other, but a point of one line is not on the other.", coincident: "The directions are multiples, and a point of one line is on the other.",
        intersect: "The directions are not parallel, and solving the parametric equations gives one s and t that work in all three.", skew: "The directions are not parallel, but no s and t satisfy all three equations." }[kind];
      return { q: `How are the lines ${lineText(p1, d1, "s")} and ${lineText(p2, d2)} related?`, ...choose(opts, right), head: "Two lines in 3-D", lines: [[p1, d1], [p2, d2]],
        steps: ["First compare the directions: are they multiples of each other?", why, `<b>${opts[right]}</b>`], traps: [] };
    }
    if (t === 7) {
      const nice = tier < 3, [n, m] = nice ? niceVec(3) : [rv(3, -5, 5), 0], P = rv(3, -6, 6, true), D = nz(-12, 12);
      if (n.every((x) => !x)) return G.mcv4u8(tier);
      const top = dot(n, P) + D, nn = dot(n, n), val = Math.abs(top) / Math.sqrt(nn), ans = nice ? frac(Math.abs(top), m) : fix(val, 2);
      if (top === 0) return G.mcv4u8(tier);
      const traps = [];
      if (Math.abs(top) !== Math.abs(top) / (nice ? m : Math.sqrt(nn)) && (nice ? String(Math.abs(top)) !== ans : fix(Math.abs(top), 2) !== ans)) traps.push({ v: String(Math.abs(top)), msg: "Divide by |n| = √(A² + B² + C²)." });
      if (top < 0 && nice) traps.push({ v: frac(top, m), msg: "A distance is never negative: take the absolute value." });
      return { q: `Find the distance from P${nm(P)} to the plane ${planeText(n, D)}.${nice ? " Give an exact answer." : " Round to 2 decimal places."}`, a: ans, kind: nice ? "num-exact" : "num", tol: nice ? undefined : 0.006,
        head: "Distance from a point to a plane", dist: { p: P, n, d: D },
        steps: ["Distance = |Ax₀ + By₀ + Cz₀ + D| ÷ √(A² + B² + C²).", `Top: |${sumText([...n.map((c, i) => c * P[i]), D])}| = ${Math.abs(top)}. Bottom: √${nn}${nice ? ` = ${m}` : ""}.`, `<b>${ans}</b>`], traps };
    }
    const kind = pick(["parallel", "coincident", "line", "line"]), n1 = rv(3, -4, 4, true);
    if (n1.every((x) => !x)) return G.mcv4u8(tier);
    const D1 = nz(-8, 8), k = pick([-2, 2, 3]);
    let n2 = vscale(k, n1), D2 = k * D1;
    if (kind === "parallel") D2 += pick([-3, -1, 1, 3]);
    if (kind === "line") { do { n2 = rv(3, -4, 4, true); } while (n2.every((x) => !x) || parallel(n1, n2)); D2 = nz(-8, 8); }
    const opts = ["Parallel (they never meet)", "Coincident (the same plane)", "They meet in a line"], right = ["parallel", "coincident", "line"].indexOf(kind);
    return { q: `How do the planes ${planeText(n1, D1)} and ${planeText(n2, D2)} meet?`, ...choose(opts, right), head: "Two planes", planes: [[n1, D1], [n2, D2]],
      steps: [`Compare the normals ${vtext(n1)} and ${vtext(n2)}: are they multiples?`, kind === "line" ? "They aren't, so the planes cross in a line." : `Yes (× ${int(k)}). Multiply the whole first equation by ${int(k)} and compare the constants.`, `<b>${opts[right]}</b>`], traps: [] };
  },
};

export const GENMCV4U = wrapMakers(G);
