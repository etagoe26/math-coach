// Grade 10 (MPM2D) question makers: new numbers every time, at three tiers (1 warm-up, 2 core,
// 3 challenge). Same item shape as gen9.js. Every answer is computed from the same random numbers
// shown in the question; shapes are built backwards from a nice answer so the numbers stay friendly.

import { R, pick, nz, MINUS, gcd, T, int, par, fix, dec, lin, sterm, frac, choose, wrapMakers } from "./gen-util.js";
import { triangle } from "./figures.js";

const pt = (x, y) => `(${int(x)}, ${int(y)})`;
const XY = ["x", "y"];
/** "3x − 2y = 7": a linear equation in standard form (A, B non-zero). */
const std = (A, B, C) => `${lin(A, 0, "x")}${sterm(B, "y")} = ${int(C)}`;
/** A polynomial from its coefficients, highest power first: [2, −3, 1] → "2x^2 − 3x + 1". */
function poly(cs, v = "x") {
  const n = cs.length - 1;
  let out = "";
  cs.forEach((c, i) => {
    if (c === 0) return;
    const p = n - i, pow = p === 0 ? "" : p === 1 ? v : `${v}^${p}`;
    const mag = Math.abs(c) === 1 && p > 0 ? "" : String(Math.abs(c));
    out += out ? ` ${c < 0 ? MINUS : "+"} ${mag}${pow}` : `${c < 0 ? MINUS : ""}${mag}${pow}`;
  });
  return out || "0";
}
const mul = (a, b) => { const out = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return out; };
const add = (a, b) => { const n = Math.max(a.length, b.length), pa = Array(n - a.length).fill(0).concat(a), pb = Array(n - b.length).fill(0).concat(b); return pa.map((x, i) => x + pb[i]); };
const scale = (a, k) => a.map((x) => x * k);
/** "(2x − 5)" from px + r. */
const bin = (p, r) => `(${lin(p, r)})`;
const len2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
/** "y = −2(x + 3)^2 + 5": vertex form. */
function vf(a, h, k) {
  const A = a === 1 ? "" : a === -1 ? MINUS : a === 0.5 ? "0.5" : a === -0.5 ? `${MINUS}0.5` : int(a);
  const sq = h === 0 ? "x^2" : `(x ${h < 0 ? "+" : MINUS} ${Math.abs(h)})^2`;
  return `y = ${A}${sq}${k === 0 ? "" : ` ${k < 0 ? MINUS : "+"} ${Math.abs(k)}`}`;
}
const co = (n) => (n === 1 ? "" : n === -1 ? MINUS : int(n)); // coefficient in front of a bracket
const KEYS_PM = ["±", ","]; // added to the usual key row
/** Slope-intercept line through (x, y) with integer slope s. */
const lineThrough = (s, x, y) => `y = ${lin(s, y - s * x)}`;

const G = {
  // ------------------------------------------------------------ 1. Linear systems
  g10u1(tier) {
    const t = T(tier, [0, 2, 5], [0, 1, 3, 4, 5], [1, 3, 4]);
    const big = tier === 3 ? 7 : 5;
    if (t === 0) {
      const x0 = R(-6, 6), y0 = R(-6, 6), m = nz(-4, 4), b = y0 - m * x0;
      let a, c; do { a = nz(-5, 5); c = nz(-5, 5); } while (a + c * m === 0);
      const d = a * x0 + c * y0;
      return { q: `Solve by substitution:<br>y = ${lin(m, b)}<br>${std(a, c, d)}`, a: pt(x0, y0), kind: "point", vars: XY, head: "Substitution",
        steps: [`Replace y in the second equation with ${lin(m, b)}.`, `${int(a)}x ${c < 0 ? MINUS : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}${lin(m, b) === "x" ? "x" : `(${lin(m, b)})`} = ${int(d)}, so x = ${int(x0)}.`, `y = ${co(m)}(${int(x0)}) ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${int(y0)}. Answer: <b>${pt(x0, y0)}</b>`],
        traps: [{ v: pt(y0, x0), msg: "The point is (x, y): x first." }] };
    }
    if (t === 1) {
      const x0 = R(-6, 6), y0 = R(-6, 6);
      let a1, b1, a2, b2; do { a1 = nz(-big, big); b1 = nz(-big, big); a2 = nz(-big, big); b2 = nz(-big, big); } while (a1 * b2 - a2 * b1 === 0);
      const c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0;
      return { q: `Solve by elimination:<br>${std(a1, b1, c1)}<br>${std(a2, b2, c2)}`, a: pt(x0, y0), kind: "point", vars: XY, head: "Elimination",
        steps: [`Make the x-coefficients match: multiply the first equation by ${int(a2)} and the second by ${int(a1)}.`, `Subtract to remove x, and solve: y = ${int(y0)}.`, `Put y = ${int(y0)} back into the first equation: x = ${int(x0)}. Answer: <b>${pt(x0, y0)}</b>`],
        traps: [{ v: pt(y0, x0), msg: "The point is (x, y): x first." }] };
    }
    if (t === 2) {
      const m = nz(-4, 4), b = R(-6, 6), k = pick([2, 3, -2]);
      const kind = R(0, 2); // 0 one, 1 none, 2 infinitely many
      const second = kind === 0 ? (() => { let m2; do m2 = nz(-4, 4); while (m2 === m); return std(-m2 * k, k, R(-6, 6) * k); })()
        : std(-m * k, k, (kind === 1 ? b + nz(-4, 4) : b) * k);
      const opts = ["One solution", "No solution", "Infinitely many solutions"];
      return { ...choose(opts, kind), q: `How many solutions does this system have?<br>y = ${lin(m, b)}<br>${second}`, head: "Number of solutions",
        steps: ["Write the second equation as y = mx + b by dividing by its y-coefficient.", "Different slopes: one solution. Same slope, different intercept: none. Same line: infinitely many.", `Here: <b>${opts[kind]}</b>.`], traps: [] };
    }
    if (t === 3) {
      const p = R(8, 20), c = R(4, p - 2), A = R(20, 90), C = R(20, 90), n = A + C, total = p * A + c * C;
      return { q: `A school play sold ${n} tickets for $${total}. Adult tickets cost $${p} and student tickets cost $${c}. How many adult tickets were sold?`, a: String(A), head: "Linear systems in words",
        steps: [`Let a = adult tickets and s = student tickets: a + s = ${n} and ${p}a + ${c}s = ${total}.`, `Multiply the first by ${c} and subtract: ${p - c}a = ${total - c * n}.`, `a = <b>${A}</b>`],
        traps: [{ v: C, msg: "That's the number of student tickets. The question asks for adult tickets." }] };
    }
    if (t === 4) {
      const r1 = R(3, 9), r2 = R(1, r1 - 1), g = R(4, 20), f1 = R(10, 30), f2 = f1 + (r1 - r2) * g;
      return { q: `Phone plan A costs $${f1} a month plus $${r1} per GB. Plan B costs $${f2} a month plus $${r2} per GB. For how many GB do the plans cost the same?`, a: String(g), head: "Linear systems in words",
        steps: [`Plan A: C = ${f1} + ${r1}g. Plan B: C = ${f2} + ${r2}g.`, `Set them equal: ${f1} + ${r1}g = ${f2} + ${r2}g, so ${r1 - r2}g = ${f2 - f1}.`, `g = <b>${g}</b>`],
        traps: [{ v: f1 + r1 * g, msg: "That's the cost when they match. The question asks for the number of GB." }] };
    }
    const x0 = R(-4, 4), y0 = R(-4, 4);
    const m1 = nz(-3, 3); let m2; do m2 = nz(-3, 3); while (m2 === m1);
    const b1 = y0 - m1 * x0, b2 = y0 - m2 * x0;
    return { q: `Where do the two lines intersect?`, a: pt(x0, y0), kind: "point", vars: XY, head: "Solving by graphing",
      fig: { graph: { x: [-8, 8], y: [-8, 8], step: 2, curves: [{ f: lin(m1, b1) }, { f: lin(m2, b2) }], label: "Two lines crossing" } },
      steps: ["The solution is the point where the lines cross.", `Read it from the grid, then check in both: y = ${lin(m1, b1)} and y = ${lin(m2, b2)}.`, `<b>${pt(x0, y0)}</b>`],
      traps: [{ v: pt(y0, x0), msg: "The point is (x, y): x first." }] };
  },

  // ------------------------------------------------------------ 2. Length, midpoint, circles
  g10u2(tier) {
    const t = T(tier, [0, 1, 6], [0, 2, 3, 4, 6], [2, 3, 4, 5]);
    if (t === 0) {
      const x1 = R(-9, 9), y1 = R(-9, 9), x2 = x1 + 2 * nz(-5, 5), y2 = y1 + 2 * nz(-5, 5);
      const M = [(x1 + x2) / 2, (y1 + y2) / 2];
      return { q: `Find the midpoint of A${pt(x1, y1)} and B${pt(x2, y2)}.`, a: pt(...M), kind: "point", vars: XY, head: "Midpoint",
        steps: ["Average the x's and average the y's.", `x: (${int(x1)} + ${par(x2)})/2 = ${int(M[0])}; y: (${int(y1)} + ${par(y2)})/2 = ${int(M[1])}.`, `<b>${pt(...M)}</b>`],
        traps: [{ v: pt(x2 - x1, y2 - y1), msg: "That's the change from A to B. The midpoint averages: add, then divide by 2." }] };
    }
    if (t === 1) {
      const [dx, dy] = pick([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [8, 15]]).map((v) => v * pick([1, -1]));
      const x1 = R(-6, 6), y1 = R(-6, 6), L = Math.hypot(dx, dy);
      return { q: `Find the length of the segment from ${pt(x1, y1)} to ${pt(x1 + dx, y1 + dy)}.`, a: String(L), kind: "num-exact", head: "Length of a segment",
        steps: [`Run = ${int(dx)}, rise = ${int(dy)}.`, `√(${par(dx)}² + ${par(dy)}²) = √${L * L}`, `= <b>${L}</b>`],
        traps: [{ v: String(Math.abs(dx) + Math.abs(dy)), msg: "Don't add the run and rise: square them, add, then take the square root." }] };
    }
    if (t === 2) {
      let dx, dy, n; do { dx = nz(-7, 7); dy = nz(-7, 7); n = dx * dx + dy * dy; } while (Number.isInteger(Math.sqrt(n)));
      const x1 = R(-6, 6), y1 = R(-6, 6);
      return { q: `Find the exact length of the segment from ${pt(x1, y1)} to ${pt(x1 + dx, y1 + dy)}. (Leave it as a square root.)`, a: `√${n}`, kind: "num-exact", form: "exact", head: "Exact length",
        steps: [`Run = ${int(dx)}, rise = ${int(dy)}.`, `√(${dx * dx} + ${dy * dy}) = <b>√${n}</b>`, `√${n} is about ${dec(Math.sqrt(n), 2)}.`],
        traps: [{ v: String(Math.abs(dx) + Math.abs(dy)), msg: "Don't add the run and rise: square them, add, then take the square root." }] };
    }
    if (t === 3) {
      const a = nz(-8, 8), b = nz(-8, 8), r2 = a * a + b * b;
      return { q: `A circle has its centre at the origin and passes through ${pt(a, b)}. What is its equation?`, a: `x^2 + y^2 = ${r2}`, kind: "eq", vars: XY, head: "Equation of a circle",
        steps: ["x² + y² = r², and r is the distance from (0, 0) to the point.", `r² = ${par(a)}² + ${par(b)}² = ${r2}`, `<b>x² + y² = ${r2}</b>`],
        traps: Number.isInteger(Math.sqrt(r2)) ? [{ v: `x^2 + y^2 = ${Math.sqrt(r2)}`, msg: "The right side is r², not r." }] : [] };
    }
    if (t === 4) {
      const r2 = pick([25, 36, 49, 64, 81, 100, 169]);
      const kind = R(0, 2); // 0 on, 1 inside, 2 outside
      let x, y; do { x = R(-13, 13); y = R(-13, 13); } while ((kind === 0 ? x * x + y * y !== r2 : kind === 1 ? x * x + y * y >= r2 : x * x + y * y <= r2) || (kind && Math.abs(x * x + y * y - r2) > 40));
      const opts = ["On the circle", "Inside the circle", "Outside the circle"];
      return { ...choose(opts, kind), q: `Where is the point ${pt(x, y)} compared with the circle x² + y² = ${r2}?`, head: "Points and circles",
        steps: [`Work out x² + y² = ${x * x} + ${y * y} = ${x * x + y * y}.`, `Compare with r² = ${r2}: equal → on, less → inside, more → outside.`, `<b>${opts[kind]}</b>`], traps: [] };
    }
    if (t === 5) {
      const x1 = R(-8, 8), y1 = R(-8, 8), mx = R(-6, 6), my = R(-6, 6);
      const x2 = 2 * mx - x1, y2 = 2 * my - y1;
      return { q: `M${pt(mx, my)} is the midpoint of AB, and A is ${pt(x1, y1)}. Find B.`, a: pt(x2, y2), kind: "point", vars: XY, head: "Missing endpoint",
        steps: ["From A to M is half the trip; B is the same step again.", `x: ${int(mx)} + (${int(mx)} − ${par(x1)}) = ${int(x2)}; y: ${int(my)} + (${int(my)} − ${par(y1)}) = ${int(y2)}.`, `<b>${pt(x2, y2)}</b>`],
        traps: [{ v: pt((x1 + mx) / 2, (y1 + my) / 2), msg: "That's the midpoint of A and M. M is in the middle, so B is as far past M as A is before it." }] };
    }
    const r = R(2, 13), sq = Math.random() < 0.6, n = sq ? r * r : (() => { let v; do v = R(5, 120); while (Number.isInteger(Math.sqrt(v))); return v; })();
    return { q: `What is the radius of the circle x² + y² = ${n}?${sq ? "" : " Give the exact value."}`, a: sq ? String(r) : `√${n}`, kind: "num-exact", form: "exact", head: "Radius from the equation",
      steps: ["x² + y² = r², so r² is the number on the right.", `r = √${n}`, `<b>${sq ? r : `√${n}`}</b>`],
      traps: [{ v: String(n), msg: `That's r². The radius is its square root.` }] };
  },

  // ------------------------------------------------------------ 3. Shapes on the coordinate plane
  g10u3(tier) {
    const t = T(tier, [0, 3], [0, 1, 2, 3, 4], [1, 2, 4, 5]);
    if (t === 0) {
      let x1, y1, x2, y2; do { x1 = R(-6, 6); y1 = R(-6, 6); x2 = R(-6, 6); y2 = R(-6, 6); } while (x1 === x2 || y1 === y2);
      const n = y2 - y1, d = x2 - x1;
      return { q: `What is the slope of a line <b>perpendicular</b> to the segment from ${pt(x1, y1)} to ${pt(x2, y2)}?`, a: frac(-d, n), kind: "expr", vars: [], head: "Perpendicular slopes",
        steps: [`Slope of the segment: (${int(y2)} − ${par(y1)}) / (${int(x2)} − ${par(x1)}) = ${frac(n, d)}.`, "Perpendicular: flip it and change the sign (negative reciprocal).", `<b>${frac(-d, n)}</b>`],
        traps: [{ v: frac(d, n), msg: "Flip it AND change the sign: perpendicular slopes multiply to −1." }, { v: frac(-n, d), msg: "Change the sign AND flip it: that's only the negative." }, { v: frac(n, d), msg: "That's the slope of the segment itself. Perpendicular means the negative reciprocal." }] };
    }
    if (t === 1) {
      const Mx = R(-4, 4), My = R(-4, 4), ux = nz(-4, 4), uy = R(-4, 4);
      const A = [Mx - ux, My - uy], B = [Mx + ux, My + uy];
      const dx = nz(-3, 3), m = nz(-3, 3), C = [Mx + dx, My + m * dx];
      if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) === 0) return G.g10u3(tier);
      return { q: `Triangle A${pt(...A)}, B${pt(...B)}, C${pt(...C)}. Find the equation of the <b>median from C</b>, in the form y = mx + b.`, a: lineThrough(m, Mx, My), kind: "eq", form: "slope-intercept", vars: XY, head: "Median",
        steps: [`Midpoint of AB: ${pt(Mx, My)}.`, `Slope from C to it: (${int(C[1])} − ${par(My)}) / (${int(C[0])} − ${par(Mx)}) = ${int(m)}.`, `Through ${pt(Mx, My)}: <b>${lineThrough(m, Mx, My)}</b>`],
        traps: [] };
    }
    if (t === 2) {
      const Mx = R(-4, 4), My = R(-4, 4), u = nz(-4, 4), v = pick([1, -1]);
      const A = [Mx - u, My - v], B = [Mx + u, My + v], s = -u / v;
      return { q: `Find the equation of the <b>perpendicular bisector</b> of A${pt(...A)} and B${pt(...B)}, in the form y = mx + b.`, a: lineThrough(s, Mx, My), kind: "eq", form: "slope-intercept", vars: XY, head: "Perpendicular bisector",
        steps: [`Midpoint: ${pt(Mx, My)}. Slope of AB: ${frac(2 * v, 2 * u)}.`, `Perpendicular slope: ${int(s)}.`, `Through the midpoint: <b>${lineThrough(s, Mx, My)}</b>`],
        traps: Math.abs(u) === 1 ? [{ v: lineThrough(v / u, Mx, My), msg: "A perpendicular bisector uses the negative reciprocal of AB's slope, not AB's slope." }] : [] };
    }
    if (t === 3) {
      // Build each kind, then classify from the coordinates so the answer is always what the numbers say.
      const A = [R(-4, 2), R(-4, 2)], p = nz(-3, 3), q = nz(-3, 3), want = R(0, 3);
      let B, C;
      if (want === 0) { B = [A[0] + p, A[1] + q]; C = [A[0] - q, A[1] + p]; }
      else if (want === 1) { B = [A[0] + p, A[1] + q]; C = [A[0] - 2 * q, A[1] + 2 * p]; }
      else if (want === 2 && Math.abs(p) !== Math.abs(q)) { B = [A[0] + p, A[1] + q]; C = [A[0] + q, A[1] + p]; }
      else { do { B = [R(-5, 5), R(-5, 5)]; C = [R(-5, 5), R(-5, 5)]; } while ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) === 0); }
      const L = [len2(A, B), len2(B, C), len2(C, A)];
      const right = dot([B[0] - A[0], B[1] - A[1]], [C[0] - A[0], C[1] - A[1]]) === 0 || dot([A[0] - B[0], A[1] - B[1]], [C[0] - B[0], C[1] - B[1]]) === 0 || dot([A[0] - C[0], A[1] - C[1]], [B[0] - C[0], B[1] - C[1]]) === 0;
      const iso = L[0] === L[1] || L[1] === L[2] || L[0] === L[2];
      const opts = ["Right isosceles", "Right scalene", "Isosceles, not right-angled", "Scalene, not right-angled"];
      const k = right ? (iso ? 0 : 1) : iso ? 2 : 3;
      return { ...choose(opts, k), q: `Classify the triangle with vertices A${pt(...A)}, B${pt(...B)} and C${pt(...C)}.`, head: "Classifying triangles",
        steps: [`Side lengths squared: AB² = ${L[0]}, BC² = ${L[1]}, CA² = ${L[2]}.`, "Equal lengths → isosceles. Two sides with slopes multiplying to −1 (or a² + b² = c²) → right-angled.", `<b>${opts[k]}</b>`], traps: [] };
    }
    if (t === 4) {
      const A = [R(-5, 0), R(-5, 0)], p = R(1, 3), q = R(-2, 2) || 1, want = R(0, 3);
      let v;
      if (want === 0) v = [-q, p];
      else if (want === 1) v = [-2 * q, 2 * p];
      else if (want === 2 && Math.abs(p) !== Math.abs(q)) v = [q, p];
      else v = [p + R(1, 2), q + R(2, 3)];
      const u = [p, q], B = [A[0] + u[0], A[1] + u[1]], Cc = [B[0] + v[0], B[1] + v[1]], D = [A[0] + v[0], A[1] + v[1]];
      if (u[0] * v[1] - u[1] * v[0] === 0) return G.g10u3(tier);
      const rightA = dot(u, v) === 0, eq = dot(u, u) === dot(v, v);
      const opts = ["Square", "Rectangle (not a square)", "Rhombus (not a square)", "Parallelogram (no right angles, sides not all equal)"];
      const k = rightA ? (eq ? 0 : 1) : eq ? 2 : 3;
      return { ...choose(opts, k), q: `ABCD has vertices A${pt(...A)}, B${pt(...B)}, C${pt(...Cc)}, D${pt(...D)}. What is the most exact name for it?`, head: "Classifying quadrilaterals",
        steps: [`AB = DC and AD = BC as steps, so it is a parallelogram. AB² = ${dot(u, u)}, AD² = ${dot(v, v)}.`, `Slopes of AB and AD: ${frac(u[1], u[0])} and ${v[0] ? frac(v[1], v[0]) : "undefined (vertical)"}. ${rightA ? "Perpendicular: right angles." : "Not perpendicular."}`, `<b>${opts[k]}</b>`], traps: [] };
    }
    // altitude from C to AB
    const P0 = [R(-5, 0), R(-5, 0)], u = nz(-3, 3), v = pick([1, -1]), k = R(2, 3);
    const A = P0, B = [P0[0] + k * u, P0[1] + k * v];
    let C; do C = [R(-5, 5), R(-5, 5)]; while ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) === 0);
    const s = -u / v;
    return { q: `Triangle A${pt(...A)}, B${pt(...B)}, C${pt(...C)}. Find the equation of the <b>altitude from C</b>, in the form y = mx + b.`, a: lineThrough(s, C[0], C[1]), kind: "eq", form: "slope-intercept", vars: XY, head: "Altitude",
      steps: [`Slope of AB: ${frac(k * v, k * u)}.`, `The altitude is perpendicular to AB: slope ${int(s)}.`, `Through C: <b>${lineThrough(s, C[0], C[1])}</b>`],
      traps: (k * u) % 2 === 0 && k % 2 === 0 ? [{ v: lineThrough(s, A[0] + (k * u) / 2, A[1] + (k * v) / 2), msg: "An altitude goes through the vertex C, not the midpoint of AB." }] : [] };
  },

  // ------------------------------------------------------------ 4. Multiplying polynomials
  g10u4(tier) {
    const t = T(tier, [0, 2, 3], [1, 2, 3, 4], [1, 4, 5]);
    const E = (q, cs, head, steps, traps) => ({ q: `Expand and simplify: ${q}`, a: poly(cs), kind: "expr", form: "expanded", vars: ["x"], head, steps: [...steps, `<b>${poly(cs)}</b>`], traps });
    if (t === 0) {
      const a = nz(-9, 9), b = nz(-9, 9);
      return E(`${bin(1, a)}${bin(1, b)}`, [1, a + b, a * b], "Multiplying binomials",
        [`x · x = x², x · ${par(b)} + ${par(a)} · x = ${int(a + b)}x, ${par(a)} · ${par(b)} = ${int(a * b)}.`], [{ v: poly([1, 0, a * b]), msg: "Don't forget the middle terms: x times each number." }, { v: poly([1, a + b, -a * b]), msg: "Check the sign of the last term: a negative times a negative is positive." }]);
    }
    if (t === 1) {
      const p = R(2, tier === 3 ? 6 : 4), q = R(1, 4), a = nz(-7, 7), b = nz(-7, 7);
      const cs = mul([p, a], [q, b]);
      return E(`${bin(p, a)}${bin(q, b)}`, cs, "Multiplying binomials",
        [`First: ${p}x · ${q === 1 ? "x" : q + "x"} = ${p * q}x². Outside + inside: ${int(p * b)}x ${a * q < 0 ? MINUS : "+"} ${Math.abs(a * q)}x = ${int(cs[1])}x. Last: ${int(a)} · ${par(b)} = ${int(a * b)}.`], [{ v: poly([p * q, 0, a * b]), msg: "Don't forget the middle terms (outside and inside products)." }]);
    }
    if (t === 2) {
      const p = tier === 1 ? 1 : R(1, 3), a = nz(-9, 9), cs = mul([p, a], [p, a]);
      return E(`${bin(p, a)}^2`, cs, "Perfect squares",
        [`(a + b)² = a² + 2ab + b²: ${poly([p, 0])} squared, twice the product ${int(cs[1])}x, and ${par(a)}² = ${a * a}.`], [{ v: poly([p * p, 0, a * a]), msg: `(${lin(p, a)})² isn't ${poly([p * p, 0, a * a])}: don't forget the middle term 2ab.` }, { v: poly([p * p, 0, -a * a]), msg: "That's a difference of squares. Squaring a bracket gives a middle term and a positive last term." }]);
    }
    if (t === 3) {
      const p = R(1, 5), a = R(1, 9);
      return E(`${bin(p, a)}${bin(p, -a)}`, [p * p, 0, -a * a], "Difference of squares",
        [`(a + b)(a − b) = a² − b²: the middle terms cancel.`, `${p === 1 ? "x" : `(${p}x)`}² − ${a}²`], [{ v: poly([p * p, 0, a * a]), msg: "The last term is (+a)(−a), which is negative." }]);
    }
    if (t === 4) {
      const k = nz(-5, 5), a = nz(-4, 4), b = R(-6, 6), c = nz(-9, 9);
      const cs = [k * a, k * b, k * c, 0];
      return E(`${k === 1 ? "" : k === -1 ? MINUS : int(k)}x(${poly([a, b, c])})`, cs, "Monomial × polynomial",
        [`Multiply each term by ${int(k)}x: the powers go up by 1.`], [{ v: poly([k * a, k * b, k * c]), msg: "Multiplying by x raises every power by 1." }]);
    }
    const p = R(1, 3), a = nz(-6, 6), q = R(1, 3), b = nz(-6, 6), r = R(1, 2), c = nz(-5, 5);
    const first = mul([p, a], [q, b]), sq = mul([r, c], [r, c]), cs = add(first, scale(sq, -1));
    return E(`${bin(p, a)}${bin(q, b)} − ${bin(r, c)}^2`, cs, "Expand and simplify",
      [`${bin(p, a)}${bin(q, b)} = ${poly(first)}.`, `${bin(r, c)}² = ${poly(sq)}. Subtract the whole bracket: change every sign.`], [{ v: poly(add(first, sq)), msg: "Subtract all of (…)²: every one of its terms changes sign." }]);
  },

  // ------------------------------------------------------------ 5. Factoring
  g10u5(tier) {
    const t = T(tier, [0, 1, 3], [0, 1, 2, 3, 4], [2, 4, 5]);
    const F = (cs, a, head, steps, traps = []) => ({ q: `Factor fully: ${poly(cs)}`, a, kind: "expr", form: "factored", vars: ["x"], head, steps: [...steps, `<b>${a.replace(/\^2/g, "²")}</b>`], traps });
    if (t === 0) {
      const g = R(2, 9); let a, b; do { a = nz(-6, 6); b = nz(-9, 9); } while (gcd(a, b) !== 1);
      const withX = Math.random() < 0.5;
      const cs = withX ? [g * a, g * b, 0] : [g * a, g * b];
      const neg = a < 0, Gc = neg ? -g : g, A = neg ? -a : a, B = neg ? -b : b, f = withX ? `${int(Gc)}x` : int(Gc);
      return F(cs, `${f}${bin(A, B)}`, "Common factor", [`The greatest common factor is ${withX ? `${g}x` : g}.${neg ? ` The first term is negative, so take out ${f}.` : ""}`, `Divide each term by ${f}: ${lin(A, B)}.`]);
    }
    if (t === 1) {
      const r = nz(-9, 9), s = nz(-9, 9);
      return F([1, r + s, r * s], `${bin(1, r)}${bin(1, s)}`, "Trinomials x² + bx + c",
        [`Two numbers that multiply to ${int(r * s)} and add to ${int(r + s)}: ${int(r)} and ${int(s)}.`],
        r === -s ? [] : [{ v: `${bin(1, -r)}${bin(1, -s)}`, msg: "Check the signs: expand it back and compare the middle term." }]);
    }
    if (t === 2) {
      let p, r, q, s; do { p = R(2, 5); q = R(1, 3); r = nz(-7, 7); s = nz(-7, 7); } while (gcd(p, r) !== 1 || gcd(q, s) !== 1);
      const cs = mul([p, r], [q, s]);
      return F(cs, `${bin(p, r)}${bin(q, s)}`, "Trinomials ax² + bx + c",
        [`a × c = ${int(cs[0] * cs[2])}. Two numbers that multiply to ${int(cs[0] * cs[2])} and add to ${int(cs[1])}: ${int(p * s)} and ${int(q * r)}.`, `Split the middle term and group.`],
        [{ v: `${bin(p, -r)}${bin(q, -s)}`, msg: "Check the signs: expand it back and compare the middle term." }]);
    }
    if (t === 3) {
      let p, a; do { p = R(1, tier === 1 ? 1 : 5); a = R(1, 12); } while (gcd(p, a) !== 1);
      return F([p * p, 0, -a * a], `${bin(p, -a)}${bin(p, a)}`, "Difference of squares",
        [`${p === 1 ? "" : p * p}x² = (${poly([p, 0])})² and ${a * a} = ${a}².`, "a² − b² = (a − b)(a + b)."], [{ v: `${bin(p, -a)}^2`, msg: "(a − b)² has a middle term. A difference of squares is (a − b)(a + b)." }]);
    }
    if (t === 4) {
      let p, a; do { p = R(1, 4); a = nz(-9, 9); } while (gcd(p, a) !== 1);
      const cs = mul([p, a], [p, a]);
      return F(cs, `${bin(p, a)}^2`, "Perfect square trinomials",
        [`First and last terms are squares: (${poly([p, 0])})² and ${Math.abs(a)}².`, `The middle term is 2 × ${poly([p, 0])} × ${int(a)} = ${int(cs[1])}x, so it's a perfect square.`], [{ v: `${bin(p, a)}${bin(p, -a)}`, msg: "That's a difference of squares; this trinomial has a middle term, so it's a perfect square." }]);
    }
    const k = R(2, 5) * pick([1, 1, -1]), r = nz(-7, 7), s = nz(-7, 7);
    const cs = scale([1, r + s, r * s], k);
    return F(cs, `${int(k)}${bin(1, r)}${bin(1, s)}`, "Common factor, then trinomial",
      [`Common factor ${int(k)} first: ${int(k)}(${poly([1, r + s, r * s])}).`, `Then two numbers that multiply to ${int(r * s)} and add to ${int(r + s)}: ${int(r)} and ${int(s)}.`],
      [{ v: `${bin(1, r)}${bin(1, s)}`, msg: `Don't drop the common factor ${int(k)}.` }]);
  },
  // ------------------------------------------------------------ 6. Quadratic relations & vertex form
  g10u6(tier) {
    const t = T(tier, [0, 2, 3, 4], [0, 1, 2, 3, 4, 6], [1, 3, 5, 6]);
    const a = pick([1, -1, 2, -2, 3, -3, 0.5, -0.5].slice(0, tier === 1 ? 2 : 8)), h = nz(-5, 5), k = nz(-6, 6);
    const eq = vf(a, h, k);
    if (t === 0) return { q: `What is the vertex of ${eq}?`, a: pt(h, k), kind: "point", vars: XY, head: "Vertex form",
      steps: ["In y = a(x − h)² + k the vertex is (h, k).", `The bracket is (x ${h < 0 ? "+" : MINUS} ${Math.abs(h)}), so h = ${int(h)}; k = ${int(k)}.`, `<b>${pt(h, k)}</b>`],
      traps: [{ v: pt(-h, k), msg: "Watch the sign of h: (x − 3) means h = 3, and (x + 3) means h = −3." }] };
    if (t === 1) {
      const d = nz(-3, 3), A = pick([1, -1, 2, -2, 3]), x1 = h + d, y1 = A * d * d + k;
      return { q: `A parabola has its vertex at ${pt(h, k)} and passes through ${pt(x1, y1)}. Find its equation in vertex form.`, a: vf(A, h, k), kind: "eq", form: "vertex", vars: XY, head: "Equation from the vertex",
        steps: [`Start with y = a(x ${h < 0 ? "+" : MINUS} ${Math.abs(h)})² ${k < 0 ? MINUS : "+"} ${Math.abs(k)}.`, `Put in ${pt(x1, y1)}: ${int(y1)} = a(${int(d)})² ${k < 0 ? MINUS : "+"} ${Math.abs(k)}, so ${d * d}a = ${int(y1 - k)} and a = ${int(A)}.`, `<b>${vf(A, h, k).replace(/\^2/g, "²")}</b>`],
        traps: [{ v: vf(A, -h, k), msg: "Watch the sign of h: a vertex at x = h gives the bracket (x − h)." }] };
    }
    if (t === 2) return { q: `${eq} has either a maximum or a minimum. What is that value?`, a: int(k), head: "Maximum or minimum",
      steps: [`a = ${dec(a, 1)} is ${a > 0 ? "positive: it opens up, so it has a minimum" : "negative: it opens down, so it has a maximum"}.`, "The max or min value is the y-coordinate of the vertex, k.", `<b>${int(k)}</b>`],
      traps: [{ v: h, msg: "That's the x-coordinate of the vertex. The max or min value is the y-value, k." }] };
    if (t === 3) {
      const spec = (A, H, K) => ({ x: [-8, 8], y: [-10, 10], step: 2, ystep: 2, curves: [{ f: `${A}(x - (${H}))^2 + ${K}` }] });
      const opts = [spec(a, h, k), spec(a, -h, k), spec(-a, h, k), spec(a, h, -k)];
      return { ...choose(opts.map((g) => ({ graph: g })), 0), q: `Which graph shows ${eq}?`, head: "Graphing vertex form",
        steps: [`Vertex ${pt(h, k)}.`, `a = ${dec(a, 1)}: opens ${a > 0 ? "up" : "down"}.`, "Pick the graph with that vertex and direction."], traps: [] };
    }
    if (t === 4) return { q: `What is the equation of the axis of symmetry of ${eq}?`, a: `x = ${int(h)}`, kind: "eq", vars: ["x"], head: "Axis of symmetry",
      steps: ["The axis of symmetry is the vertical line through the vertex: x = h.", `h = ${int(h)}.`, `<b>x = ${int(h)}</b>`],
      traps: [{ v: `x = ${int(-h)}`, msg: "Watch the sign: (x − 3) means the axis is x = 3." }, { v: `x = ${int(k)}`, msg: "That's k. The axis goes through the vertex's x-value, h." }] };
    if (t === 5) {
      const A = pick([2, 3, 4, 0.5]), refl = Math.random() < 0.5, H = nz(-5, 5), K = nz(-6, 6), aa = refl ? -A : A;
      return { q: `The parabola y = x² is ${A < 1 ? `compressed vertically by a factor of ${dec(A, 1)}` : `stretched vertically by a factor of ${A}`}${refl ? ", reflected in the x-axis," : ","} moved ${Math.abs(H)} ${H < 0 ? "left" : "right"} and ${Math.abs(K)} ${K < 0 ? "down" : "up"}. Write its equation in vertex form.`, a: vf(aa, H, K), kind: "eq", form: "vertex", vars: XY, head: "Transformations",
        steps: [`a = ${dec(aa, 1)} (${refl ? "negative for the reflection" : "positive: no reflection"}).`, `${H < 0 ? "Left" : "Right"} ${Math.abs(H)}: h = ${int(H)}. ${K < 0 ? "Down" : "Up"} ${Math.abs(K)}: k = ${int(K)}.`, `<b>${vf(aa, H, K).replace(/\^2/g, "²")}</b>`],
        traps: [{ v: vf(aa, -H, K), msg: `Moving ${H < 0 ? "left" : "right"} ${Math.abs(H)} gives (x ${H < 0 ? "+" : MINUS} ${Math.abs(H)}): the sign inside is the opposite.` }] };
    }
    const yi = a * h * h + k, co6 = a === 1 ? "" : a === -1 ? MINUS : dec(a, 1);
    return { q: `What is the y-intercept of ${eq}?`, a: dec(yi, 2), head: "y-intercept",
      steps: ["The y-intercept is where x = 0.", `y = ${co6}(0 ${h < 0 ? "+" : MINUS} ${Math.abs(h)})² ${k < 0 ? MINUS : "+"} ${Math.abs(k)} = ${co6}(${h * h}) ${k < 0 ? MINUS : "+"} ${Math.abs(k)}`, `<b>${dec(yi, 2)}</b>`],
      traps: [{ v: k, msg: "k is the y-value of the vertex, not the y-intercept. Put x = 0 in." }] };
  },

  // ------------------------------------------------------------ 7. Solving quadratic equations
  g10u7(tier) {
    const t = T(tier, [0, 2], [0, 1, 2, 4], [1, 3, 4]);
    const setA = (vals) => [...new Set(vals)].map((v) => `x = ${v}`).join(", ");
    if (t === 0) {
      const r = nz(-9, 9), s = Math.random() < 0.15 ? r : nz(-9, 9), abc = [1, -(r + s), r * s];
      return { q: `Solve: ${poly(abc)} = 0`, a: setA([int(r), int(s)]), kind: "set", abc, keys: KEYS_PM, head: "Solving by factoring",
        steps: [`Factor: ${bin(1, -r)}${r === s ? "²" : bin(1, -s)} = 0.`, "Set each factor equal to 0.", `<b>${setA([int(r), int(s)])}</b>`],
        traps: r === -s || r === s ? [] : [{ v: setA([int(-r), int(-s)]), msg: "Check the signs: x − 3 = 0 gives x = 3, not −3." }] };
    }
    if (t === 1) {
      let p, r; do { p = R(2, 4); r = nz(-9, 9); } while (gcd(p, r) !== 1);
      const s = nz(-6, 6), abc = mul([p, -r], [1, -s]);
      return { q: `Solve: ${poly(abc)} = 0`, a: setA([frac(r, p), int(s)]), kind: "set", abc, keys: KEYS_PM, head: "Solving by factoring",
        steps: [`Factor: ${bin(p, -r)}${bin(1, -s)} = 0.`, `${lin(p, -r)} = 0 gives x = ${frac(r, p)}; ${lin(1, -s)} = 0 gives x = ${int(s)}.`, `<b>${setA([frac(r, p), int(s)])}</b>`],
        traps: [{ v: setA([frac(-r, p), int(-s)]), msg: "Check the signs: x − 3 = 0 gives x = 3, not −3." }] };
    }
    if (t === 2) {
      const want = R(0, 2); let a, b, c, D;
      do { a = nz(-3, 3); b = R(-9, 9); c = nz(-9, 9); D = b * b - 4 * a * c; } while ((want === 0 && D <= 0) || (want === 1 && D !== 0) || (want === 2 && D >= 0));
      const opts = ["Two solutions", "One solution", "No real solutions"];
      return { ...choose(opts, want), q: `How many real solutions does ${poly([a, b, c])} = 0 have?`, head: "The discriminant",
        steps: [`Discriminant: b² − 4ac = ${par(b)}² − 4(${int(a)})(${int(c)}) = ${int(D)}.`, "Positive: two. Zero: one. Negative: none.", `<b>${opts[want]}</b>`], traps: [] };
    }
    if (t === 3) {
      let a, b, c, D; do { a = R(1, 3); b = R(-9, 9); c = nz(-9, 9); D = b * b - 4 * a * c; } while (D <= 0 || Number.isInteger(Math.sqrt(D)));
      const ans = `x = (${int(-b)} ± √${D})/${2 * a}`;
      return { q: `Solve with the quadratic formula: ${poly([a, b, c])} = 0. Give exact answers.`, a: ans, kind: "set", form: "exact", abc: [a, b, c], keys: KEYS_PM, head: "The quadratic formula",
        steps: [`a = ${a}, b = ${int(b)}, c = ${int(c)}.`, `b² − 4ac = ${b * b} − ${4 * a * c < 0 ? `(${int(4 * a * c)})` : 4 * a * c} = ${D}.`, `x = <b>${ans.replace(/^x = /, "")}</b> (about ${dec((-b + Math.sqrt(D)) / (2 * a), 2)} and ${dec((-b - Math.sqrt(D)) / (2 * a), 2)})`],
        traps: [{ v: `x = (${int(b)} ± √${D})/${2 * a}`, msg: "The formula starts with −b: change the sign of b." }] };
    }
    const A = pick(tier === 3 ? [1, 2, -1, 3] : [1, 1, -1]), h = nz(-6, 6), k = R(-9, 9);
    const cs = [A, -2 * A * h, A * h * h + k];
    return { q: `Complete the square to write y = ${poly(cs)} in vertex form.`, a: vf(A, h, k), kind: "eq", form: "vertex", vars: XY, head: "Completing the square",
      steps: [A === 1 ? `Half of ${int(cs[1])} is ${int(-h)}; add and subtract ${h * h}.` : `Factor ${int(A)} out of the x-terms: y = ${co(A)}(${poly([1, -2 * h, 0])}) ${cs[2] < 0 ? MINUS : "+"} ${Math.abs(cs[2])}. Half of ${int(-2 * h)} is ${int(-h)}.`,
        `(x ${h < 0 ? "+" : MINUS} ${Math.abs(h)})² = ${poly([1, -2 * h, h * h])}, so the constant left over is ${int(k)}.`, `<b>${vf(A, h, k).replace(/\^2/g, "²")}</b>`],
      traps: [{ v: vf(A, -h, k), msg: "Check the sign inside the bracket: expand it back and compare the x-term." }] };
  },

  // ------------------------------------------------------------ 8. Quadratic applications & modelling
  g10u8(tier) {
    const t = T(tier, [0, 1, 2], [0, 1, 2, 3, 4], [3, 4, 5]);
    if (t === 0 || t === 1) {
      const tv = R(1, 4), c = R(0, 30), b = 10 * tv, top = 5 * tv * tv + c;
      const h = `h = ${poly([-5, b, c], "t")}`;
      return t === 0
        ? { q: `A ball's height in metres after t seconds is ${h}. What is its maximum height, in metres?`, a: String(top), head: "Maximum height",
          steps: [`The vertex is at t = −b/(2a) = −${b}/(2 × (−5)) = ${tv}.`, `h = −5(${tv})² + ${b}(${tv}) + ${c} = ${top}.`, `<b>${top} m</b>`], traps: [{ v: tv, msg: "That's the time it takes. The question asks for the height." }] }
        : { q: `A ball's height in metres after t seconds is ${h}. After how many seconds does it reach its maximum height?`, a: String(tv), head: "Time of the maximum",
          steps: [`The maximum is at the vertex: t = −b/(2a).`, `t = −${b}/(2 × (−5)) = ${tv}.`, `<b>${tv} s</b>`], traps: [{ v: top, msg: "That's the maximum height. The question asks when." }] };
    }
    if (t === 2) {
      const L = 4 * R(5, 30), x = L / 4, area = x * (L - 2 * x);
      return { q: `A farmer has ${L} m of fence for three sides of a rectangular pen against a barn wall. What is the largest possible area, in m²?`, a: String(area), head: "Maximum area",
        steps: [`Sides touching the barn: x. The opposite side: ${L} − 2x. A = x(${L} − 2x).`, `Zeros at x = 0 and x = ${L / 2}, so the vertex is at x = ${x}.`, `A = ${x} × ${L - 2 * x} = <b>${area} m²</b>`],
        traps: [{ v: x, msg: "That's the width that gives the most area. The question asks for the area itself." }, { v: (L / 4) ** 2, msg: "The pen isn't a square here: the barn is one side, so the side opposite it is 2x." }] };
    }
    if (t === 3) {
      const k = R(2, 10), xs = R(2, 10), p0 = R(5, 30), n0 = k * (2 * xs + p0);
      return { q: `A club sells ${n0} tickets a week at $${p0} each. For every $1 increase in price, it sells ${k} fewer tickets. What ticket price gives the most revenue, in dollars?`, a: String(p0 + xs), head: "Maximum revenue",
        steps: [`Let x = number of $1 increases. Revenue R = (${p0} + x)(${n0} − ${k}x).`, `Zeros: x = −${p0} and x = ${n0 / k}. Halfway: x = ${xs}.`, `Best price: ${p0} + ${xs} = <b>$${p0 + xs}</b>`],
        traps: [{ v: xs, msg: "That's how many $1 increases. Add it to the starting price." }] };
    }
    if (t === 4) {
      const L = 4 * R(3, 12), N = L / 2 + R(1, 4), best = (L / 4) * (L / 2);
      return { q: { prompt: "This Python program tries every whole-number width x for a pen against a barn. What does it print?", code: `best = 0\nfor x in range(0, ${N}):\n    area = x * (${L} - 2 * x)\n    if area > best:\n        best = area\nprint(best)` },
        a: String(best), head: "Modelling with code",
        steps: [`It works out x(${L} − 2x) for x = 0, 1, …, ${N - 1} and keeps the biggest.`, `The parabola's vertex is at x = ${L / 4}, a whole number in the range.`, `${L / 4} × ${L / 2} = <b>${best}</b>`],
        traps: [{ v: L / 4, msg: "That's the best x. The program prints the best area." }] };
    }
    const T0 = R(2, 6), s = R(1, 3);
    const cs = scale(mul([1, -T0], [1, s]), -5);
    return { q: `A rock is thrown from a cliff. Its height above the water, in metres, after t seconds is h = ${poly(cs, "t")}. After how many seconds does it hit the water?`, a: String(T0), head: "Zeros in context",
      steps: [`Set h = 0: ${poly(cs, "t")} = 0. Divide by −5: ${poly([1, s - T0, -T0 * s], "t")} = 0.`, `Factor: (t − ${T0})(t + ${s}) = 0, so t = ${T0} or t = −${s}.`, `Time can't be negative: <b>${T0} s</b>`],
      traps: [{ v: s, msg: `Check the signs: t + ${s} = 0 gives t = −${s}, and a time can't be negative.` }] };
  },

  // ------------------------------------------------------------ 9. Similar triangles
  g10u9(tier) {
    const t = T(tier, [0, 1, 4], [0, 2, 3, 4], [0, 2, 3]);
    const ks = tier === 3 ? [1.5, 2.5, 0.5, 1.25, 0.75] : [2, 3, 1.5, 0.5];
    if (t === 0) {
      const k = pick(ks), ab = 2 * R(2, 8), bc = 2 * R(2, 9), de = ab * k, ef = bc * k;
      return { q: `△ABC ~ △DEF. AB = ${ab}, BC = ${bc} and DE = ${dec(de, 2)}. Find EF.`, a: dec(ef, 2), head: "Missing sides",
        fig: { tri: { names: ["D", "E", "F"], sides: { DE: dec(de, 2), EF: "?" } } },
        steps: [`Scale factor from ABC to DEF: DE/AB = ${dec(de, 2)}/${ab} = ${dec(k, 2)}.`, `EF = BC × ${dec(k, 2)} = ${bc} × ${dec(k, 2)}.`, `<b>${dec(ef, 2)}</b>`],
        traps: [{ v: +(bc + de - ab).toFixed(2), msg: "Similar triangles are scaled by multiplying, not by adding the same amount." }, { v: +(bc / k).toFixed(2), msg: "The ratio is upside down: DEF is the image, so multiply by DE/AB." }] };
    }
    if (t === 1) {
      const k = pick(ks), ab = 2 * R(2, 8);
      return { q: `△ABC ~ △DEF with AB = ${ab} and DE = ${dec(ab * k, 2)}. What is the scale factor from △ABC to △DEF?`, a: dec(k, 2), head: "Scale factor",
        steps: ["Scale factor = image side ÷ original side.", `${dec(ab * k, 2)} ÷ ${ab}`, `<b>${dec(k, 2)}</b>`], traps: [{ v: +(1 / k).toFixed(2), msg: "Divide the new triangle's side by the original's: DE ÷ AB." }] };
    }
    if (t === 2) {
      const h = pick([1.5, 1.6, 1.8, 2]), s = pick([1, 2, 2.5, 3, 4]), k = R(3, 12), S = s * k, H = h * k;
      return { q: `A ${dec(h, 1)} m post casts a ${dec(s, 1)} m shadow. At the same time, a tree casts a ${dec(S, 1)} m shadow. How tall is the tree, in metres?`, a: dec(H, 2), head: "Indirect measurement",
        steps: ["The sun makes similar triangles: height/shadow is the same for both.", `h/${dec(S, 1)} = ${dec(h, 1)}/${dec(s, 1)}, so h = ${dec(S, 1)} × ${dec(h, 1)} ÷ ${dec(s, 1)}.`, `<b>${dec(H, 2)} m</b>`],
        traps: [{ v: +(S * s / h).toFixed(2), msg: "The ratio is upside down: height ÷ shadow must match for both." }] };
    }
    if (t === 3) {
      const p = R(2, 6), q = R(1, 6), m = pick(tier === 3 ? [1.5, 2, 2.5, 3] : [2, 3, 4]), de = p * m, bc = (p + q) * m;
      return { q: `In △ABC, D is on AB and E is on AC with DE ∥ BC. AD = ${p}, DB = ${q} and DE = ${dec(de, 2)}. Find BC.`, a: dec(bc, 2), head: "Parallel lines make similar triangles",
        steps: ["DE ∥ BC, so △ADE ~ △ABC.", `AB = ${p} + ${q} = ${p + q}. BC/DE = AB/AD = ${p + q}/${p}.`, `BC = ${dec(de, 2)} × ${p + q}/${p} = <b>${dec(bc, 2)}</b>`],
        traps: [{ v: +(de * (p + q) / q).toFixed(2), msg: "Compare AD with the whole side AB = AD + DB, not with DB." }, { v: +(de * q / p).toFixed(2), msg: "Use the whole side AB = AD + DB: the big triangle is ABC." }] };
    }
    const A = R(30, 80), B = R(30, 150 - A), C = 180 - A - B;
    return { q: `△ABC ~ △DEF. ∠A = ${A}° and ∠B = ${B}°. What is ∠F, in degrees?`, a: String(C), head: "Angles in similar triangles",
      steps: ["Similar triangles have equal matching angles: ∠F matches ∠C.", `∠C = 180° − ${A}° − ${B}° = ${C}°.`, `<b>${C}°</b>`],
      traps: [{ v: B, msg: "∠F matches ∠C (third letter with third letter), not ∠B." }] };
  },

  // ------------------------------------------------------------ 10. Right-triangle trigonometry
  g10u10(tier) {
    const t = T(tier, [0, 1, 2], [0, 1, 2, 3, 4], [3, 4, 5]);
    const deg = Math.PI / 180, rd = "Use a calculator. Round to 1 decimal place.";
    const radMsg = "Is your calculator in degrees (DEG)? In radian mode the answer comes out wrong.";
    const make = (q, val, radVal, fig, head, steps) => {
      // Only the real radian-mode value, and only when it is clearly different from the answer.
      const rad = Number.isFinite(radVal) && Math.abs(radVal - val) >= 0.2 ? [{ v: +fix(radVal, 1).replace(MINUS, "-"), msg: radMsg }] : [];
      return { q: `${q} ${rd}`, a: fix(val, 1), fig: { tri: fig }, head, steps: [...steps, `≈ <b>${fix(val, 1)}</b>`], traps: rad };
    };
    const A = R(15, 75), s = R(5, 30);
    if (t === 0) return make(`In right △ABC, ∠C = 90°, ∠A = ${A}° and AB = ${s} cm. Find BC, in cm.`, s * Math.sin(A * deg), s * Math.sin(A), { sides: { AB: `${s} cm`, BC: "?" }, angles: { A: `${A}°` }, right: "C" },
      "Sine", ["AB is the hypotenuse; BC is opposite ∠A. SOH: sin A = opposite/hypotenuse.", `BC = ${s} sin ${A}°`]);
    if (t === 1) return make(`In right △ABC, ∠C = 90°, ∠A = ${A}° and AB = ${s} cm. Find AC, in cm.`, s * Math.cos(A * deg), s * Math.cos(A), { sides: { AB: `${s} cm`, CA: "?" }, angles: { A: `${A}°` }, right: "C" },
      "Cosine", ["AB is the hypotenuse; AC is adjacent to ∠A. CAH: cos A = adjacent/hypotenuse.", `AC = ${s} cos ${A}°`]);
    if (t === 2) return make(`In right △ABC, ∠C = 90°, ∠A = ${A}° and AC = ${s} m. Find BC, in m.`, s * Math.tan(A * deg), s * Math.tan(A), { sides: { CA: `${s} m`, BC: "?" }, angles: { A: `${A}°` }, right: "C" },
      "Tangent", ["AC is adjacent to ∠A and BC is opposite. TOA: tan A = opposite/adjacent.", `BC = ${s} tan ${A}°`]);
    if (t === 3) {
      let o, hyp; do { o = R(3, 20); hyp = R(o + 2, 30); } while (o >= hyp);
      const ang = Math.asin(o / hyp) / deg;
      return make(`In right △ABC, ∠C = 90°, BC = ${o} and AB = ${hyp}. Find ∠A, in degrees.`, ang, Math.asin(o / hyp), { sides: { AB: String(hyp), BC: String(o) }, angles: { A: "?" }, right: "C" },
        "Finding an angle", [`BC is opposite ∠A and AB is the hypotenuse: sin A = ${o}/${hyp}.`, `∠A = sin⁻¹(${o}/${hyp})`]);
    }
    if (t === 4) {
      const d = R(10, 60), e = R(20, 65);
      return make(`From a point ${d} m from the base of a building, the angle of elevation to the top is ${e}°. How tall is the building, in metres?`, d * Math.tan(e * deg), d * Math.tan(e), { names: ["P", "T", "B"], sides: { PB: `${d} m`, TB: "h" }, angles: { P: `${e}°` }, right: "B" },
        "Angle of elevation", ["The height is opposite the angle and the distance is adjacent: tan.", `h = ${d} tan ${e}°`]);
    }
    return make(`In right △ABC, ∠C = 90°, ∠A = ${A}° and BC = ${s} cm. Find the hypotenuse AB, in cm.`, s / Math.sin(A * deg), s / Math.sin(A), { sides: { BC: `${s} cm`, AB: "?" }, angles: { A: `${A}°` }, right: "C" },
      "Finding the hypotenuse", ["BC is opposite ∠A: sin A = BC/AB, so AB = BC ÷ sin A.", `AB = ${s} ÷ sin ${A}°`]);
  },

  // ------------------------------------------------------------ 11. Acute triangles: sine law and cosine law
  g10u11(tier) {
    const t = T(tier, [0, 2], [0, 1, 2, 3], [1, 3, 4]);
    const deg = Math.PI / 180, rd = "Use a calculator. Round to 1 decimal place.";
    const radMsg = "Is your calculator in degrees (DEG)? In radian mode the answer comes out wrong.";
    const out = (q, val, radVal, angles, fig, head, steps, extra = []) => {
      const rad = Number.isFinite(radVal) && Math.abs(radVal - val) >= 0.2 ? [{ v: +fix(radVal, 1).replace(MINUS, "-"), msg: radMsg }] : [];
      return { q: `${q} ${rd}`, a: fix(val, 1), angles, fig: { tri: fig }, head, steps: [...steps, `≈ <b>${fix(val, 1)}</b>`], traps: [...rad, ...extra] };
    };
    const acuteAngles = () => { let A, B; do { A = R(40, 85); B = R(40, 85); } while (A + B <= 95 || 180 - A - B < 20); return [A, B, 180 - A - B]; };
    if (t === 0) {
      const [A, B, C] = acuteAngles(), a = R(6, 25), b = (a * Math.sin(B * deg)) / Math.sin(A * deg);
      return out(`In acute △ABC, ∠A = ${A}°, ∠B = ${B}° and a = ${a}. Find b.`, b, (a * Math.sin(B)) / Math.sin(A), [A, B, C], { sides: { BC: `a = ${a}`, CA: "b = ?" }, angles: { A: `${A}°`, B: `${B}°` } },
        "Sine law: a side", ["We know ∠A with its opposite side a, and ∠B: use the sine law.", `b/sin ${B}° = ${a}/sin ${A}°, so b = ${a} sin ${B}° ÷ sin ${A}°`]);
    }
    if (t === 1) {
      const [A, B0] = acuteAngles(), a = R(8, 25), b = +((a * Math.sin(B0 * deg)) / Math.sin(A * deg)).toFixed(1);
      const B = Math.asin((b * Math.sin(A * deg)) / a) / deg, C = 180 - A - B;
      if (!(B < 90 && C < 90 && C > 0)) return G.g10u11(tier);
      return out(`In acute △ABC, ∠A = ${A}°, a = ${a} and b = ${dec(b, 1)}. Find ∠B, in degrees.`, B, Math.asin((b * Math.sin(A)) / a), [A, B, C], { sides: { BC: `a = ${a}`, CA: `b = ${dec(b, 1)}` }, angles: { A: `${A}°`, B: "?" } },
        "Sine law: an angle", ["We know ∠A with its opposite side a, and side b: use the sine law.", `sin B = ${dec(b, 1)} sin ${A}° ÷ ${a}, then ∠B = sin⁻¹(…)`]);
    }
    if (t === 2 || t === 4) {
      let a, b, C, c, ang;
      do {
        a = R(5, 25); b = R(5, 25); C = R(35, 85);
        c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(C * deg));
        const A = Math.acos((b * b + c * c - a * a) / (2 * b * c)) / deg; ang = [A, 180 - A - C, C];
      } while (ang.some((x) => !(x > 0 && x < 89)));
      const radV = Math.sqrt(Math.max(0, a * a + b * b - 2 * a * b * Math.cos(C)));
      const wrongOrder = Math.sqrt(Math.abs((a * a + b * b - 2 * a * b) * Math.cos(C * deg)));
      const q = t === 2 ? `In acute △ABC, a = ${a}, b = ${b} and ∠C = ${C}°. Find c.`
        : `Two hikers leave a trailhead on straight paths ${C}° apart. One walks ${a} km and the other walks ${b} km. How far apart are they, in km?`;
      return out(q, c, radV, ang, { sides: { BC: `${a}`, CA: `${b}`, AB: "?" }, angles: { C: `${C}°` } }, "Cosine law: a side",
        ["Two sides and the angle between them: use the cosine law.", `c² = ${a}² + ${b}² − 2(${a})(${b}) cos ${C}°, then take the square root.`],
        [{ v: +wrongOrder.toFixed(1), msg: "Multiply 2ab by cos C first, then subtract: c² = a² + b² − (2ab cos C)." }]);
    }
    let a, b, c; do { a = R(6, 20); b = R(6, 20); c = R(6, 20); } while (!(a * a + b * b > c * c + 4 && a * a + c * c > b * b + 4 && b * b + c * c > a * a + 4));
    const cosC = (a * a + b * b - c * c) / (2 * a * b), C = Math.acos(cosC) / deg;
    const A = Math.acos((b * b + c * c - a * a) / (2 * b * c)) / deg;
    return out(`In acute △ABC, a = ${a}, b = ${b} and c = ${c}. Find ∠C, in degrees.`, C, Math.acos(cosC), [A, 180 - A - C, C], { sides: { BC: `${a}`, CA: `${b}`, AB: `${c}` }, angles: { C: "?" } },
      "Cosine law: an angle", ["Three sides: use the cosine law for the angle.", `cos C = (${a}² + ${b}² − ${c}²) / (2 × ${a} × ${b}) = ${dec(cosC, 4)}, then ∠C = cos⁻¹(…)`]);
  },
};

export const GEN10 = wrapMakers(G);
