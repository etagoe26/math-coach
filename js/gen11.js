// Grade 11 Functions (MCR3U) question makers: new numbers every time, at three tiers (1 warm-up, 2 core,
// 3 challenge). Same item shape as gen9.js and gen10.js. Every answer is computed from the same random
// numbers shown in the question, and shapes are built backwards from a nice answer. Angles are degrees.

import { R, pick, shuffle, nz, MINUS, gcd, T, int, par, fix, dec, lin, frac, choose, wrapMakers } from "./gen-util.js";
import { triangle } from "./figures.js";

const pt = (x, y) => `(${int(x)}, ${int(y)})`;
const XY = ["x", "y"];
const co = (n) => (n === 1 ? "" : n === -1 ? MINUS : int(n)); // coefficient in front of a bracket or function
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
const sup = (s) => s.replace(/\^2/g, "²").replace(/\^3/g, "³");
/** "(x − 3)", "(x + 2)", "x" for a shift inside a bracket. */
const sh = (d, v = "x") => (d === 0 ? v : `${v} ${d < 0 ? "+" : MINUS} ${Math.abs(d)}`);
const fx = (d) => `(x ${d < 0 ? "+" : MINUS} ${Math.abs(d)})`; // a linear factor (x − d)
const tail = (c) => (c === 0 ? "" : ` ${c < 0 ? MINUS : "+"} ${Math.abs(c)}`);
const setOf = (vals) => [...new Set(vals)].map((v) => `x = ${v}`).join(", ");

// Parent functions for transformations: how to write f(inner) for the checker and for her.
const PARENTS = [
  { id: "sq", name: "x²", of: (u) => `(${u})^2`, g: (u) => `(${u})^2` },
  { id: "rt", name: "√x", of: (u) => `√(${u})`, g: (u) => `sqrt(${u})` },
  { id: "ab", name: "|x|", of: (u) => `|${u}|`, g: (u) => `abs(${u})` },
  { id: "rc", name: "1/x", of: (u) => `1/(${u})`, g: (u) => `1/(${u})` },
];
/** k(x − d) as text: "x − 3", "2(x − 3)", "−x", "2x". */
const inner = (k, d) => (k === 1 ? sh(d) : d === 0 ? `${co(k)}x` : `${co(k)}(${sh(d)})`);
/** y = a·f(k(x − d)) + c written out for a parent. Reciprocals keep a on top: a/(…). */
function tf(P, a, k, d, c, forGraph = false) {
  const u = inner(k, d);
  const body = P.id === "rc" ? `${a === 1 ? "1" : a === -1 ? `${MINUS}1` : int(a)}/(${u})` : `${co(a)}${(forGraph ? P.g : P.of)(u)}`;
  return `${body}${tail(c)}`;
}
const words = (a, k, d, c) => {
  const w = [];
  if (Math.abs(a) !== 1) w.push(Math.abs(a) > 1 ? `stretched vertically by a factor of ${Math.abs(a)}` : `compressed vertically by a factor of ${dec(Math.abs(a), 2)}`);
  if (a < 0) w.push("reflected in the x-axis");
  if (Math.abs(k) !== 1) w.push(`compressed horizontally by a factor of 1/${Math.abs(k)}`);
  if (k < 0) w.push("reflected in the y-axis");
  if (d) w.push(`moved ${Math.abs(d)} ${d > 0 ? "right" : "left"}`);
  if (c) w.push(`moved ${Math.abs(c)} ${c > 0 ? "up" : "down"}`);
  return w.length > 1 ? `${w.slice(0, -1).join(", ")} and ${w[w.length - 1]}` : w[0];
};

const G = {
  // ------------------------------------------------------------ 1. Functions, domain and range
  g11u1(tier) {
    const t = T(tier, [0, 1, 2, 5], [1, 2, 3, 5], [2, 3, 4, 5]);
    if (t === 0) {
      const xs = shuffle([-3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 4), fn = Math.random() < 0.5;
      const pairs = xs.map((x) => [x, R(-6, 6)]);
      if (!fn) { const [x, y] = pairs[R(0, 3)]; pairs.push([x, y + nz(-3, 3)]); }
      const shown = shuffle(pairs);
      const opts = ["Yes, it is a function", "No, it is not a function"];
      return { ...choose(opts, fn ? 0 : 1), q: `Is this relation a function?<br>{${shown.map(([x, y]) => pt(x, y)).join(", ")}}`, head: "Is it a function?",
        steps: ["A function gives each x-value exactly one y-value.", fn ? "Every x-value here appears once." : "One x-value appears twice, with two different y-values.", `<b>${opts[fn ? 0 : 1]}</b>`], traps: [] };
    }
    if (t === 1) {
      const p = nz(-3, 3), q = R(-6, 6), r = R(-9, 9), a = nz(-4, 4);
      const v = p * a * a + q * a + r, f = poly([p, q, r]);
      const traps = a < 0 ? [{ v: -p * a * a + q * a + r, msg: `Square the whole number: (${int(a)})² = ${a * a}, which is positive.` }] : [];
      return { q: `f(x) = ${sup(f)}. Find f(${int(a)}).`, a: String(v), head: "Function notation",
        steps: [`Replace every x with (${int(a)}).`, `f(${int(a)}) = ${co(p)}(${int(a)})²${q ? ` ${q < 0 ? MINUS : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q)}(${int(a)})` : ""}${tail(r)}`, `= <b>${int(v)}</b>`], traps };
    }
    if (t === 2) {
      // Domain or range of a square-root or quadratic function.
      const h = nz(-6, 6), k = nz(-6, 6), sq = Math.random() < 0.5, a = pick([1, 2, 3, -1, -2]);
      const f = sq ? `y = ${co(a)}√(${sh(h)})${tail(k)}` : `y = ${co(a)}(${sh(h)})²${tail(k)}`;
      const askDom = sq && Math.random() < 0.5;
      const ans = askDom ? `x ≥ ${int(h)}` : a > 0 ? `y ≥ ${int(k)}` : `y ≤ ${int(k)}`;
      const traps = askDom ? (h !== k ? [{ v: `y ≥ ${int(k)}`, msg: "That's the range (the y-values). The domain is the x-values allowed." }] : [])
        : [{ v: a > 0 ? `y ≤ ${int(k)}` : `y ≥ ${int(k)}`, msg: a > 0 ? "a is positive, so the graph starts at y = k and goes up." : "a is negative: the graph is reflected, so it goes down from y = k." },
          ...(sq && h !== k ? [{ v: `x ≥ ${int(h)}`, msg: "That's the domain (the x-values). The range is the y-values that come out." }] : [])];
      return { q: `What is the ${askDom ? "domain" : "range"} of ${f}?`, a: ans, kind: "interval", head: "Domain and range",
        steps: [sq ? `√ needs ${sh(h)} ≥ 0, so x ≥ ${int(h)}. The smallest value of the root is 0, at x = ${int(h)}, giving y = ${int(k)}.`
          : `The vertex is (${int(h)}, ${int(k)}). Every x is allowed.`,
        askDom ? "The domain is the x-values." : `a = ${int(a)} is ${a > 0 ? "positive, so y goes up from" : "negative, so y goes down from"} ${int(k)}.`, `<b>${ans}</b>`], traps };
    }
    if (t === 3) {
      const m = pick([2, 3, 4, 5, -2, -3, -4]), b = nz(-9, 9);
      const inv = m > 0 ? `y = (x ${b < 0 ? "+" : MINUS} ${Math.abs(b)})/${m}` : `y = (${int(b)} − x)/${-m}`;
      return { q: `f(x) = ${lin(m, b)}. Find the inverse, f⁻¹(x).`, a: inv, kind: "eq", vars: XY, fx: lin(m, b).replace(/−/g, "-"), head: "Inverse functions",
        steps: [`Write y = ${lin(m, b)}, then swap x and y: x = ${lin(m, b, "y")}.`, `Solve for y: ${b < 0 ? "add" : "subtract"} ${Math.abs(b)}, then divide by ${int(m)}.`, `<b>f⁻¹(x) = ${inv.slice(4)}</b>`],
        traps: [{ v: `y = 1/(${lin(m, b)})`, msg: "That's 1/f(x), the reciprocal. The inverse undoes f: swap x and y, then solve for y." },
          { v: m > 0 ? `y = (x ${b < 0 ? MINUS : "+"} ${Math.abs(b)})/${m}` : `y = (${int(-b)} − x)/${-m}`, msg: `Undo f in reverse order: first undo the ${b < 0 ? MINUS : "+"} ${Math.abs(b)}, then the × ${int(m)}.` }] };
    }
    if (t === 4) {
      const h = R(-4, 4), k = R(-4, 4), a = pick([1, 2]);
      if (h === 0) return G.g11u1(tier); // keep a real shift so the steps read cleanly
      const f = `${co(a)}(${sh(h)})²${tail(k)}`;
      const inv = `y = ${a === 1 ? `√(${sh(k)})` : `√((${sh(k)})/${a})`}${tail(h)}`;
      return { q: `f(x) = ${f}, for x ≥ ${int(h)}. Find f⁻¹(x).`, a: inv, kind: "eq", vars: XY, fx: `${a}(x - (${h}))^2 + (${k})`, xmin: h, head: "Inverse of a quadratic",
        steps: [`Swap x and y: x = ${co(a)}(y ${h < 0 ? "+" : MINUS} ${Math.abs(h)})²${tail(k)}.`, `${k ? `${k < 0 ? "Add" : "Subtract"} ${Math.abs(k)}${a > 1 ? `, divide by ${a}` : ""}` : a > 1 ? `Divide by ${a}` : "Take the square root"}, then take the positive square root (x ≥ ${int(h)}) and ${h < 0 ? "subtract" : "add"} ${Math.abs(h)}.`, `<b>f⁻¹(x) = ${inv.slice(4)}</b>`],
        traps: [{ v: `y = ${a === 1 ? `√(${sh(-k)})` : `√((${sh(-k)})/${a})`}${tail(h)}`, msg: `Undo the ${tail(k).trim()} first: the inverse has (x ${k < 0 ? "+" : MINUS} ${Math.abs(k)}) under the root.` }] };
    }
    // Read f(a) from a graph.
    const m = nz(-2, 2), b = R(-3, 3), a = R(-3, 3), quad = tier === 3 && Math.random() < 0.5;
    const h = R(-2, 2), k = R(-4, 1), f = quad ? `(x - (${h}))^2 + (${k})` : `${m}x + (${b})`;
    const val = quad ? (a - h) ** 2 + k : m * a + b;
    if (Math.abs(val) > 8) return G.g11u1(tier);
    return { q: `The graph shows y = f(x). What is f(${int(a)})?`, a: String(val), head: "Reading a function from its graph",
      fig: { graph: { x: [-6, 6], y: [-8, 8], step: 1, ystep: 2, curves: [{ f }], label: "y = f(x)" } },
      steps: [`Find x = ${int(a)} on the x-axis.`, "Go up or down to the graph and read the y-value.", `f(${int(a)}) = <b>${int(val)}</b>`],
      traps: [] };
  },

  // ------------------------------------------------------------ 2. Transformations
  g11u2(tier) {
    const t = T(tier, [0, 1, 2, 4], [0, 1, 2, 3, 4], [0, 1, 3, 4]);
    const P = PARENTS[R(0, tier === 1 ? 2 : 3)];
    if (t === 0) {
      // Where a point moves: (x, y) → (x/k + d, ay + c).
      const a = pick([1, 2, 3, -1, -2]), k = tier === 1 ? 1 : pick([1, 2, -1, 3]), d = nz(-5, 5), c = nz(-5, 5);
      const x = k * nz(-3, 3), y = nz(-4, 4);
      const img = [x / k + d, a * y + c];
      const traps = [{ v: pt(img[0] - 2 * d, img[1]), msg: `(x − d) with d = ${int(d)} moves the graph ${d > 0 ? "right" : "left"}: add ${int(d)} to x.` }];
      if (k !== 1) traps.push({ v: pt(k * x + d, img[1]), msg: `k = ${int(k)} compresses horizontally: divide x by ${int(k)}, don't multiply.` });
      return { q: `The point ${pt(x, y)} is on y = f(x). Where does it move on y = ${co(a)}f(${inner(k, d)})${tail(c)}?`, a: pt(...img), kind: "point", vars: XY, head: "Moving a point",
        steps: [`a = ${int(a)}, k = ${int(k)}, d = ${int(d)}, c = ${int(c)}. Use (x, y) → (x/k + d, ay + c).`, `x: ${int(x)} ÷ ${par(k)} + ${par(d)} = ${int(img[0])}. y: ${int(a)} × ${par(y)} + ${par(c)} = ${int(img[1])}.`, `<b>${pt(...img)}</b>`], traps };
    }
    if (t === 1) {
      // Write the equation from words.
      const a = pick(tier === 1 ? [2, 3, -1] : [2, 3, -1, -2, 4]), k = tier === 3 ? pick([1, 2, 3, -1]) : 1, d = nz(-5, 5), c = nz(-6, 6);
      if (P.id === "sq" && k !== 1) return G.g11u2(tier); // k(x − d) squared is just a different a: keep it clean
      const ans = `y = ${tf(P, a, k, d, c)}`;
      return { q: `The graph of f(x) = ${P.name} is ${words(a, k, d, c)}. Write the equation of the new function.`, a: ans, kind: "eq", vars: XY, head: "Equation from a description",
        steps: [`a = ${int(a)}${k !== 1 ? `, k = ${int(k)}` : ""}, d = ${int(d)} (${d > 0 ? "right" : "left"}), c = ${int(c)} (${c > 0 ? "up" : "down"}).`, "Put them into y = a·f(k(x − d)) + c.", `<b>${sup(ans)}</b>`],
        traps: [{ v: `y = ${tf(P, a, k, -d, c)}`, msg: `Moving ${d > 0 ? "right" : "left"} ${Math.abs(d)} gives (x ${d > 0 ? MINUS : "+"} ${Math.abs(d)}) inside: the sign inside is the opposite.` }] };
    }
    if (t === 2) {
      // Describe the transformation (k = 1).
      const a = pick([2, 3, -2, 0.5]), d = nz(-5, 5), c = nz(-5, 5);
      const opts = [words(a, 1, d, c), words(a, 1, -d, c), words(a, 1, d, -c), words(-a, 1, d, c)];
      const eq = `y = ${a === 0.5 ? "0.5" : co(a)}f(${sh(d)})${tail(c)}`;
      return { ...choose(opts, 0), q: `How is the graph of ${eq} related to the graph of y = f(x)?`, head: "Describing transformations",
        steps: [`a = ${dec(a, 1)}: ${Math.abs(a) > 1 ? "a vertical stretch" : "a vertical compression"}${a < 0 ? " and a reflection in the x-axis" : ""}.`, `(x ${d > 0 ? MINUS : "+"} ${Math.abs(d)}) moves it ${d > 0 ? "right" : "left"} ${Math.abs(d)}; ${tail(c).trim()} moves it ${c > 0 ? "up" : "down"} ${Math.abs(c)}.`, `<b>${opts[0]}</b>`], traps: [] };
    }
    if (t === 3) {
      // Domain or range after a transformation of √x or x².
      const a = pick([2, 3, -1, -2]), d = nz(-6, 6), c = nz(-6, 6), root = Math.random() < 0.6;
      const f = root ? `y = ${co(a)}√(${sh(d)})${tail(c)}` : `y = ${co(a)}(${sh(d)})²${tail(c)}`;
      const askDom = root && Math.random() < 0.5;
      const ans = askDom ? `x ≥ ${int(d)}` : a > 0 ? `y ≥ ${int(c)}` : `y ≤ ${int(c)}`;
      return { q: `What is the ${askDom ? "domain" : "range"} of ${f}?`, a: ans, kind: "interval", head: "Domain and range after a transformation",
        steps: [`The starting point (${root ? "where the root is 0" : "the vertex"}) moves to (${int(d)}, ${int(c)}).`, askDom ? `The root needs x ≥ ${int(d)}.` : `a = ${int(a)} is ${a > 0 ? "positive: y goes up" : "negative: y goes down"} from ${int(c)}.`, `<b>${ans}</b>`],
        traps: askDom ? [] : [{ v: a > 0 ? `y ≤ ${int(c)}` : `y ≥ ${int(c)}`, msg: a > 0 ? "a is positive, so the graph goes up from y = c." : "a is negative: the reflection makes the graph go down from y = c." }] };
    }
    // Pick the graph.
    const Q = PARENTS[R(0, 2)], a = pick([1, 2, -1]), d = nz(-4, 4), c = nz(-4, 4);
    const spec = (A, D, C) => ({ x: [-8, 8], y: [-8, 8], step: 2, ystep: 2, curves: [{ f: tf(Q, A, 1, D, C, true).replace(/−/g, "-") }] });
    const opts = [spec(a, d, c), spec(a, -d, c), spec(a, d, -c), spec(-a, d, c)];
    return { ...choose(opts.map((g) => ({ graph: g })), 0), q: `Which graph shows y = ${tf(Q, a, 1, d, c)}?`, head: "Graphing transformations",
      steps: [`Start from y = ${Q.name}. Its key point (0, 0) moves to (${int(d)}, ${int(c)}).`, a < 0 ? "a is negative: it opens the other way (reflected in the x-axis)." : "a is positive: no reflection.", "Pick the graph with that starting point and direction."], traps: [] };
  },

  // ------------------------------------------------------------ 3. Quadratic functions and equivalent expressions
  g11u3(tier) {
    const t = T(tier, [0, 1, 2, 4], [0, 1, 2, 3, 4], [1, 3, 4, 5]);
    if (t === 0) {
      const a = pick(tier === 1 ? [1, -1] : [1, -1, 2, -2, 3]), h = nz(-6, 6), k = R(-9, 9), cs = [a, -2 * a * h, a * h * h + k];
      const word = a > 0 ? "minimum" : "maximum", asPoint = Math.random() < 0.5;
      const f = `f(x) = ${sup(poly(cs))}`;
      return asPoint
        ? { q: `${f}. Complete the square to find the vertex.`, a: pt(h, k), kind: "point", vars: XY, head: "Vertex by completing the square",
          steps: [`${a === 1 ? "" : `Factor ${int(a)} from the x-terms. `}Half of ${int(-2 * h)} is ${int(-h)}: (x ${h < 0 ? "+" : MINUS} ${Math.abs(h)})² = ${sup(poly([1, -2 * h, h * h]))}.`, `f(x) = ${co(a)}(${sh(h)})²${tail(k)}.`, `<b>${pt(h, k)}</b>`],
          traps: [{ v: pt(-h, k), msg: "Watch the sign: (x − h)² has its vertex at x = h." }] }
        : { q: `${f}. What is its ${word} value?`, a: String(k), head: "Maximum or minimum",
          steps: [`a = ${int(a)} is ${a > 0 ? "positive, so it has a minimum" : "negative, so it has a maximum"}.`, `Completing the square: f(x) = ${co(a)}(${sh(h)})²${tail(k)}.`, `The ${word} value is k = <b>${int(k)}</b>`],
          traps: h !== k ? [{ v: h, msg: "That's the x-value where it happens. The question asks for the value of f, the y-coordinate." }] : [] };
    }
    if (t === 1) {
      // Where a line meets a parabola.
      const r = nz(-6, 6), s = R(-6, 6), m = nz(-4, 4), n = R(-8, 8);
      const p = m - (r + s), q = n + r * s;
      const traps = r === -s || r === s ? [] : [{ v: setOf([int(-r), int(-s)]), msg: "Check the signs: x − 3 = 0 gives x = 3, not −3." }];
      return { q: `At which x-values does the line y = ${lin(m, n)} meet the parabola y = ${sup(poly([1, p, q]))}?`, a: setOf([int(r), int(s)]), kind: "set", head: "A line meets a parabola",
        steps: [`Set them equal: ${sup(poly([1, p, q]))} = ${lin(m, n)}.`, `Move everything to one side: ${sup(poly([1, p - m, q - n]))} = 0, which factors as ${fx(r)}${r === s ? "²" : fx(s)} = 0.`, `<b>${setOf([int(r), int(s)])}</b>`], traps };
    }
    if (t === 2) {
      const want = R(0, 2); let p, q, m, n, D;
      do { p = R(-6, 6); q = R(-8, 8); m = R(-4, 4); n = R(-8, 8); D = (p - m) ** 2 - 4 * (q - n); } while ((want === 0 && D <= 0) || (want === 1 && D !== 0) || (want === 2 && D >= 0));
      const opts = ["2 points", "1 point", "No points"];
      return { ...choose(opts, want), q: `How many times does the line y = ${lin(m, n)} meet the parabola y = ${sup(poly([1, p, q]))}?`, head: "How many intersections?",
        steps: [`Set them equal and move everything to one side: ${sup(poly([1, p - m, q - n]))} = 0.`, `Discriminant: b² − 4ac = ${par(p - m)}² − 4(1)${par(q - n)} = ${int(D)}.`, `Positive: 2. Zero: 1. Negative: none. <b>${opts[want]}</b>`], traps: [] };
    }
    if (t === 3) {
      const a = R(2, 3), p = nz(-5, 5), q = nz(-5, 5), r = nz(-6, 6);
      const first = mul([a], mul([1, p], [1, p])), second = mul([1, q], [1, r]);
      const cs = first.map((x, i) => x - second[i]);
      return { q: `Expand and simplify: ${a}(${sh(-p)})^2 − (${sh(-q)})(${sh(-r)})`, a: poly(cs), kind: "expr", form: "expanded", vars: ["x"], head: "Equivalent expressions",
        steps: [`${a}(${sh(-p)})² = ${sup(poly(first))}.`, `(${sh(-q)})(${sh(-r)}) = ${sup(poly(second))}. Subtract all of it: change every sign.`, `<b>${sup(poly(cs))}</b>`],
        traps: [{ v: poly(first.map((x, i) => x + second[i])), msg: "Subtract the whole second product: every one of its terms changes sign." }] };
    }
    if (t === 4) {
      // Simplify a rational expression and state restrictions.
      let a, b, c; do { a = nz(-6, 6); b = nz(-6, 6); c = nz(-6, 6); } while (new Set([a, b, c]).size < 3);
      const mono = tier >= 2 && Math.random() < 0.4;
      if (mono) {
        // (g x² − g a x)/(x² − a²) = g x/(x + a)
        const g = R(2, 5), A = Math.abs(a);
        const num = poly([g, -g * A, 0]), den = poly([1, 0, -A * A]);
        return { q: `Simplify and state the restrictions: (${num})/(${den})`, a: `${g}x/(x + ${A})`, kind: "restricted", vars: ["x"], restrict: [`x ≠ ${A}`, `x ≠ ${MINUS}${A}`], dens: [`x^2 - ${A * A}`], head: "Simplifying rational expressions",
          steps: [`Factor: ${g}x(x − ${A}) on top, (x − ${A})(x + ${A}) below.`, `Cancel (x − ${A}). The original denominator is 0 at x = ${A} and x = ${MINUS}${A}.`, `<b>${g}x/(x + ${A}), x ≠ ${A}, x ≠ ${MINUS}${A}</b>`], traps: [] };
      }
      const num = poly(mul([1, -a], [1, -b])), den = poly(mul([1, -a], [1, -c]));
      return { q: `Simplify and state the restrictions: (${num})/(${den})`, a: `${fx(b)}/${fx(c)}`, kind: "restricted", vars: ["x"], restrict: [`x ≠ ${int(a)}`, `x ≠ ${int(c)}`], dens: [`(x - (${a}))*(x - (${c}))`], head: "Simplifying rational expressions",
        steps: [`Factor: ${fx(a)}${fx(b)} on top, ${fx(a)}${fx(c)} below.`, `Cancel ${fx(a)}. The original denominator is 0 at x = ${int(a)} and x = ${int(c)}.`, `<b>${fx(b)}/${fx(c)}, x ≠ ${int(a)}, x ≠ ${int(c)}</b>`], traps: [] };
    }
    // Multiply or divide rational expressions.
    let a, b, c, p; do { a = nz(-6, 6); b = nz(-6, 6); c = nz(-6, 6); p = nz(-6, 6); } while (new Set([a, b, c, p]).size < 4);
    const top1 = poly(mul([1, -a], [1, -p]));
    if (Math.random() < 0.5) {
      const res = `${fx(a)}/${fx(c)}`;
      return { q: `Simplify and state the restrictions: (${top1})/${fx(b)} × ${fx(b)}/(${poly(mul([1, -p], [1, -c]))})`, a: res, kind: "restricted", vars: ["x"],
        restrict: [`x ≠ ${int(b)}`, `x ≠ ${int(p)}`, `x ≠ ${int(c)}`], dens: [`x - (${b})`, `(x - (${p}))*(x - (${c}))`], head: "Multiplying rational expressions",
        steps: [`Factor: ${fx(a)}${fx(p)}/${fx(b)} × ${fx(b)}/(${fx(p)}${fx(c)}).`, `Cancel ${fx(b)} and ${fx(p)}. Restrictions: every zero of an original denominator, x = ${int(b)}, ${int(p)}, ${int(c)}.`, `<b>${res}, x ≠ ${int(b)}, x ≠ ${int(p)}, x ≠ ${int(c)}</b>`], traps: [] };
    }
    const res = `${fx(a)}${fx(c)}/${fx(b)}`;
    return { q: `Simplify and state the restrictions: (${top1})/${fx(b)} ÷ ${fx(p)}/${fx(c)}`, a: res, kind: "restricted", vars: ["x"],
      restrict: [`x ≠ ${int(b)}`, `x ≠ ${int(c)}`, `x ≠ ${int(p)}`], dens: [`x - (${b})`, `x - (${c})`, `x - (${p})`], head: "Dividing rational expressions",
      steps: [`Multiply by the reciprocal: ${fx(a)}${fx(p)}/${fx(b)} × ${fx(c)}/${fx(p)}.`, `Cancel ${fx(p)}. Restrictions: x = ${int(b)} and x = ${int(c)} (denominators), and x = ${int(p)}, which makes the fraction you divide by equal 0.`, `<b>${res}, x ≠ ${int(b)}, x ≠ ${int(c)}, x ≠ ${int(p)}</b>`],
      traps: [] };
  },

  // ------------------------------------------------------------ 4. Exponent laws
  g11u4(tier) {
    const t = T(tier, [0, 1, 2, 4], [0, 1, 2, 3, 4], [0, 2, 3, 4]);
    if (t === 0) {
      const opts = [[4, 2], [9, 2], [16, 2], [25, 2], [36, 2], [49, 2], [8, 3], [27, 3], [64, 3], [125, 3], [16, 4], [81, 4], [32, 5]];
      const [b, n] = pick(opts), root = Math.round(b ** (1 / n)), neg = tier >= 2 && Math.random() < 0.5;
      const m = pick([1, 2, 3].filter((x) => gcd(x, n) === 1 && root ** x <= 1000));
      const val = root ** m, ex = `${neg ? MINUS : ""}${m}/${n}`;
      const ans = neg ? `1/${val}` : String(val);
      const traps = neg ? [{ v: `${MINUS}1/${val}`, msg: "A negative exponent means the reciprocal, not a negative number." }, { v: String(val), msg: "The exponent is negative: take the reciprocal." }] : [];
      if (m > 1 && Number.isInteger((b * m) / n)) traps.push({ v: neg ? `1/${(b * m) / n}` : String((b * m) / n), msg: "Don't multiply the base by the exponent. Take the root first, then the power." });
      return { q: `Evaluate ${b}^(${ex}). Give an exact answer.`, a: ans, kind: "num-exact", form: "exact", head: "Rational exponents",
        steps: [`${n === 2 ? "√" : n === 3 ? "∛" : `${n}th root of `}${b} = ${root}${neg ? ", and the negative exponent means the reciprocal" : ""}.`, m > 1 ? `Then the power: ${root}^${m} = ${val}${neg ? `, so the answer is 1/${val}` : ""}.` : neg ? `The reciprocal of ${root} is 1/${root}.` : `So ${b}^(1/${n}) = ${root}.`, `<b>${ans}</b>`], traps };
    }
    if (t === 1) {
      const a = R(2, 6), b = R(2, 6), p = R(1, 5), q = R(1, 4), r = R(1, 5), s = R(1, 4);
      const ans = `${a * b}x^${p + r}y^${q + s}`;
      const e1 = (v, n) => (n === 1 ? v : `${v}^${n}`);
      return { q: `Simplify: (${a}${e1("x", p)}${e1("y", q)})(${b}${e1("x", r)}${e1("y", s)})`, a: ans, kind: "expr", form: "simplified", vars: XY, head: "Product of powers",
        steps: [`Multiply the numbers: ${a} × ${b} = ${a * b}.`, `Same base: add the exponents. x: ${p} + ${r} = ${p + r}; y: ${q} + ${s} = ${q + s}.`, `<b>${sup(ans)}</b>`],
        traps: [{ v: `${a * b}x^${p * r}y^${q * s}`, msg: "When you multiply powers of the same base, add the exponents (don't multiply them)." }] };
    }
    if (t === 2) {
      const a = R(2, 4), p = R(1, 4), q = R(1, 3), n = R(2, 3);
      const ans = `${a ** n}x^${p * n}y^${q * n}`;
      return { q: `Simplify: (${a}${p === 1 ? "x" : `x^${p}`}${q === 1 ? "y" : `y^${q}`})^${n}`, a: ans, kind: "expr", form: "simplified", vars: XY, head: "Power of a power",
        steps: [`Raise every factor to the power ${n}: ${a}^${n} = ${a ** n}.`, `Power of a power: multiply the exponents. x: ${p} × ${n} = ${p * n}; y: ${q} × ${n} = ${q * n}.`, `<b>${sup(ans)}</b>`],
        traps: [{ v: `${a}x^${p * n}y^${q * n}`, msg: `Raise the number to the power too: ${a}^${n} = ${a ** n}.` }, { v: `${a ** n}x^${p + n}y^${q + n}`, msg: "For a power of a power, multiply the exponents." }] };
    }
    if (t === 3) {
      // Quotient with negative exponents, answer with positive exponents only.
      const p = nz(-4, 5), q = nz(-3, 4), r = nz(-3, 5), s = nz(-3, 4);
      const ex = p - r, ey = q - s;
      if (ex === 0 || ey === 0 || (ex > 0 && ey > 0)) return G.g11u4(tier);
      const part = (v, e) => (Math.abs(e) === 1 ? v : `${v}^${Math.abs(e)}`);
      const top = [ex > 0 ? part("x", ex) : "", ey > 0 ? part("y", ey) : ""].join("") || "1";
      const bot = [ex < 0 ? part("x", ex) : "", ey < 0 ? part("y", ey) : ""].join("");
      const ans = `${top}/${bot.length > 1 && /x.*y/.test(bot) ? `(${bot})` : bot}`;
      const pw = (v, e) => (e === 1 ? v : `${v}^${e < 0 ? `(${e})` : e}`);
      return { q: `Simplify, and write the answer with positive exponents: ${pw("x", p)}${pw("y", q)} / (${pw("x", r)}${pw("y", s)})`.replace(/\(-/g, `(${MINUS}`), a: ans, kind: "expr", form: "positive-exp", vars: XY, head: "Negative exponents",
        steps: [`Dividing: subtract the exponents. x: ${int(p)} − ${par(r)} = ${int(ex)}; y: ${int(q)} − ${par(s)} = ${int(ey)}.`, "A negative exponent moves the power to the denominator: x^(−n) = 1/xⁿ.", `<b>${sup(ans)}</b>`],
        traps: [] };
    }
    // Simplify radicals.
    const m = pick([2, 3, 5, 6, 7]), k = R(2, 6);
    if (tier === 3 && Math.random() < 0.6) {
      const k2 = R(2, 5), a = R(1, 4), b = nz(-3, 4), total = a * k + b * k2;
      if (total === 0 || k2 === k) return G.g11u4(tier);
      const ans = `${total === 1 ? "" : total === -1 ? MINUS : int(total)}√${m}`;
      return { q: `Simplify: ${a === 1 ? "" : a}√${k * k * m} ${b < 0 ? MINUS : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}√${k2 * k2 * m}`, a: ans, kind: "num-exact", form: "radical", head: "Adding radicals",
        steps: [`√${k * k * m} = ${k}√${m} and √${k2 * k2 * m} = ${k2}√${m}.`, `Now they are like roots: ${a * k}√${m} ${b < 0 ? MINUS : "+"} ${Math.abs(b * k2)}√${m}.`, `<b>${ans}</b>`],
        traps: [{ v: `√${a * a * k * k * m + b * b * k2 * k2 * m}`, msg: "√a + √b isn't √(a + b). Simplify each root first, then add like roots." }] };
    }
    return { q: `Write √${k * k * m} in simplest radical form.`, a: `${k}√${m}`, kind: "num-exact", form: "radical", head: "Simplifying radicals",
      steps: [`Find the biggest square factor: ${k * k * m} = ${k * k} × ${m}.`, `√${k * k * m} = √${k * k} × √${m} = ${k}√${m}.`, `<b>${k}√${m}</b>`],
      traps: [{ v: `${m}√${k}`, msg: `The square root of ${k * k} is ${k}; it comes out in front, and ${m} stays inside.` }] };
  },

  // ------------------------------------------------------------ 5. Exponential functions
  g11u5(tier) {
    const t = T(tier, [1, 2, 3, 5], [0, 1, 2, 3, 4, 5], [0, 1, 3, 4]);
    if (t === 0) {
      const grow = Math.random() < 0.5, r = R(2, 15), P = 100 * R(5, 90), n = R(3, 12);
      const b = grow ? 1 + r / 100 : 1 - r / 100, val = P * b ** n;
      const what = grow ? `A town of ${P} people grows by ${r}% a year.` : `A car worth $${P} loses ${r}% of its value each year.`;
      const ask = grow ? `About how many people live there after ${n} years? Use a calculator. Round to the nearest whole number.` : `What is it worth after ${n} years? Use a calculator. Round to the nearest whole number.`;
      return { q: `${what} ${ask}`, a: String(Math.round(val)), head: grow ? "Exponential growth" : "Exponential decay",
        steps: [`The factor each year is b = 1 ${grow ? "+" : MINUS} ${dec(r / 100, 2)} = ${dec(b, 2)}.`, `${P} × ${dec(b, 2)}^${n}`, `≈ <b>${Math.round(val)}</b>`],
        traps: [{ v: Math.round(P * (grow ? r / 100 : r / 100) ** n), msg: grow ? `Use the growth factor 1 + ${dec(r / 100, 2)}, not ${dec(r / 100, 2)}.` : `Use the decay factor 1 − ${dec(r / 100, 2)} = ${dec(b, 2)}, not ${dec(r / 100, 2)}.` },
          { v: Math.round(grow ? P * (1 + (r / 100) * n) : P * (1 - (r / 100) * n)), msg: "That's simple (linear) change. Each year multiplies by the same factor, so use a power." }].filter((x) => x.v > 0) };
    }
    if (t === 1) {
      const h = pick([2, 3, 4, 5, 6, 8, 10, 12, 20, 25]), m = R(1, 5), A0 = pick([100, 200, 400, 640, 800, 1000, 1600, 3200]);
      if ((A0 / 2 ** m) % 1 !== 0 || tier === 3) {
        // Not a whole number of half-lives: calculator.
        const tt = h * R(1, 5) + R(1, h - 1), val = A0 * 0.5 ** (tt / h);
        return { q: `A substance has a half-life of ${h} years. A sample starts at ${A0} g. How much is left after ${tt} years? Use a calculator. Round to 1 decimal place.`, a: fix(val, 1), head: "Half-life",
          steps: [`A = A₀(1/2)^(t/h) = ${A0}(1/2)^(${tt}/${h}).`, `Type the exponent as (${tt} ÷ ${h}), so no digits are lost: ${A0} × 0.5^(${tt} ÷ ${h})`, `≈ <b>${fix(val, 1)} g</b>`],
          traps: [{ v: +fix(A0 * 0.5 * (tt / h), 1), msg: "Half-life halves the amount each period: use a power, (1/2)^(t/h)." }].filter((x) => Math.abs(x.v - val) > 0.2) };
      }
      return { q: `A substance has a half-life of ${h} years. A sample starts at ${A0} g. How much is left after ${h * m} years, in grams?`, a: String(A0 / 2 ** m), head: "Half-life",
        steps: [`${h * m} years is ${m} half-li${m === 1 ? "fe" : "ves"}.`, `Halve it ${m} time${m === 1 ? "" : "s"}: ${A0} × (1/2)^${m} = ${A0} ÷ ${2 ** m}.`, `<b>${A0 / 2 ** m} g</b>`],
        traps: m > 1 ? [{ v: A0 - (A0 / 2) * m > 0 ? A0 - (A0 / 2) * m : -1, msg: "Each half-life halves what is left: don't subtract the same amount each time." }].filter((x) => x.v > 0) : [] };
    }
    if (t === 2) {
      const kind = R(0, 2), xs = [0, 1, 2, 3, 4];
      const a = R(2, 6), d = nz(-5, 5), b = pick([2, 3]);
      const ys = xs.map((x) => (kind === 0 ? a + d * x : kind === 1 ? a * x * x + d * x + 1 : a * b ** x));
      const opts = ["Linear", "Quadratic", "Exponential"];
      return { ...choose(opts, kind), q: `Is this relation linear, quadratic or exponential?<br>x: ${xs.join(", ")}<br>y: ${ys.map(int).join(", ")}`, head: "Linear, quadratic or exponential?",
        steps: ["First differences equal → linear. Second differences equal → quadratic. Equal ratios (each y ÷ the one before) → exponential.",
          kind === 0 ? `First differences are all ${int(d)}.` : kind === 1 ? `Second differences are all ${2 * a}.` : `Each y is ${b} times the one before.`, `<b>${opts[kind]}</b>`], traps: [] };
    }
    if (t === 3) {
      const a = nz(-5, 6), b = pick([2, 3, 4, 5, 0.5]), x2 = R(1, 3);
      const y2 = a * b ** x2;
      const bs = Math.abs(a) === 1 && b !== 0.5 ? String(b) : `(${b === 0.5 ? "1/2" : b})`;
      const ans = `y = ${co(a)}${bs}^x`;
      return { q: `An exponential function y = a · bˣ passes through (0, ${int(a)}) and ${pt(x2, y2)}. Find its equation.`, a: ans, kind: "eq", vars: XY, head: "Equation of an exponential",
        steps: [`At x = 0, y = a, so a = ${int(a)}.`, `${int(y2)} = ${int(a)} · b^${x2}, so b^${x2} = ${dec(y2 / a, 4)} and b = ${b === 0.5 ? "1/2" : b}.`, `<b>${sup(ans)}</b>`],
        traps: [{ v: `y = ${int(y2)}(${b === 0.5 ? "1/2" : b})^x`, msg: "a is the y-value at x = 0." }] };
    }
    if (t === 4) {
      // Same base.
      if (tier === 3 && Math.random() < 0.6) {
        let r, u, v, p, q, x; let tries = 0;
        do { r = pick([2, 3]); u = R(1, 3); v = R(1, 3); p = R(-3, 3); q = R(-3, 3); x = (v * q - u * p) / (u - v); tries++; } while ((u === v || !Number.isInteger(x) || x === 0) && tries < 200);
        if (u === v || !Number.isInteger(x)) return G.g11u5(2);
        const ex = (k) => (k === 0 ? "x" : `(x ${k < 0 ? MINUS : "+"} ${Math.abs(k)})`);
        const um = (u, k) => (u === 1 ? ex(k).replace(/^\((.*)\)$/, "$1") : `${u}${ex(k)}`); // 3(x + 3), x − 1
        return { q: `Solve: ${r ** u}^${ex(p)} = ${r ** v}^${ex(q)}`, a: `x = ${int(x)}`, kind: "set", head: "Solving with a common base",
          steps: [`Write both with base ${r}: ${r ** u} = ${r}^${u} and ${r ** v} = ${r}^${v}.`, `${r}^(${um(u, p)}) = ${r}^(${um(v, q)}), so ${um(u, p)} = ${um(v, q)}.`, `<b>x = ${int(x)}</b>`], traps: [] };
      }
      const b = pick([2, 3, 5]), n = b === 2 ? R(3, 7) : b === 3 ? R(2, 4) : R(2, 3), p = pick([1, 1, 2]), x = R(-2, 4), q = n - p * x;
      const e = `${p === 1 ? "x" : `${p}x`}${q ? ` ${q < 0 ? MINUS : "+"} ${Math.abs(q)}` : ""}`;
      return { q: `Solve: ${b}^${e === "x" ? "x" : `(${e})`} = ${b ** n}`, a: `x = ${int(x)}`, kind: "set", head: "Solving with a common base",
        steps: [`${b ** n} = ${b}^${n}, so ${e} = ${n}.`, `Solve: ${p === 1 ? "x" : `${p}x`} = ${int(n - q)}.`, `<b>x = ${int(x)}</b>`],
        traps: Number.isInteger((b ** n - q) / p) && (b ** n - q) / p !== x ? [{ v: `x = ${int((b ** n - q) / p)}`, msg: `Write ${b ** n} as a power of ${b} first, then set the exponents equal.` }] : [] };
    }
    const a = nz(-4, 4), b = pick([2, 3, 0.5]), c = nz(-6, 6);
    const bs = Math.abs(a) === 1 && b !== 0.5 ? String(b) : `(${b === 0.5 ? "1/2" : b})`;
    return { q: `What is the equation of the horizontal asymptote of y = ${co(a)}${bs}^x${tail(c)}?`, a: `y = ${int(c)}`, kind: "eq", vars: XY, head: "Asymptotes",
      fig: { graph: { x: [-6, 6], y: [-10, 10], step: 1, ystep: 2, curves: [{ f: `${a}*${b}^x + (${c})` }], asymptotes: [{ y: c }] } },
      steps: [`${bs}^x gets closer and closer to 0 but never reaches it.`, `So y gets closer to 0 ${c < 0 ? MINUS : "+"} ${Math.abs(c)} = ${int(c)}.`, `<b>y = ${int(c)}</b>`],
      traps: a !== c ? [{ v: `y = ${int(a)}`, msg: "a stretches the graph. The asymptote moves with the vertical shift c." }] : [] };
  },

  // ------------------------------------------------------------ 6. Sequences and series
  g11u6(tier) {
    const t = T(tier, [0, 1, 4, 5], [0, 1, 2, 3, 4, 5], [1, 2, 3, 5]);
    const NT = ["n", "t"];
    const list = (f, k = 4) => [1, 2, 3, 4].slice(0, k).map((n) => int(f(n))).join(", ");
    if (t === 0) {
      const a = R(-10, 20), d = nz(-6, 9), n = R(10, 40), v = a + (n - 1) * d;
      return { q: `Find t<sub>${n}</sub> for the arithmetic sequence ${list((k) => a + (k - 1) * d)}, …`, a: String(v), head: "The nth term",
        steps: [`a = ${int(a)} and d = ${int(d)}. Use t<sub>n</sub> = a + (n − 1)d.`, `t<sub>${n}</sub> = ${int(a)} + (${n} − 1)(${int(d)}) = ${int(a)} + ${par(n - 1)}(${int(d)})`, `= <b>${int(v)}</b>`],
        traps: [{ v: a + n * d, msg: "The first term already counts as one step: use (n − 1)d, not nd." }] };
    }
    if (t === 1) {
      if (Math.random() < 0.5) {
        const a = R(-8, 15), d = nz(-6, 7), b = a - d;
        const ans = `t = ${lin(d, b, "n")}`;
        return { q: `Write the general term t<sub>n</sub> for the arithmetic sequence ${list((k) => a + (k - 1) * d)}, …`, a: ans, kind: "eq", vars: NT, keys: ["n", "="], head: "The general term",
          steps: [`a = ${int(a)} and d = ${int(d)}. t<sub>n</sub> = a + (n − 1)d = ${int(a)} ${d < 0 ? MINUS : "+"} ${Math.abs(d) === 1 ? "" : Math.abs(d)}(n − 1).`, `Expand and collect: ${co(d)}n${tail(b)}.`, `<b>t<sub>n</sub> = ${lin(d, b, "n")}</b>`],
          traps: [{ v: `t = ${lin(d, a, "n")}`, msg: "The first term already counts as one step: use (n − 1)d, not nd." }] };
      }
      const a = nz(-5, 6), r = pick([2, 3, 4, 5]); // positive r: (−2)^(n − 1) has no value between whole n
      const rs = String(r);
      const ans = `t = ${co(a)}${Math.abs(a) === 1 ? rs : `(${r})`}^(n − 1)`;
      return { q: `Write the general term t<sub>n</sub> for the geometric sequence ${list((k) => a * r ** (k - 1))}, …`, a: ans, kind: "eq", vars: NT, keys: ["n", "^", "="], head: "The general term",
        steps: [`a = ${int(a)}, and each term is ${int(r)} times the one before, so r = ${int(r)}.`, "Use t<sub>n</sub> = a·r<sup>n − 1</sup>.", `<b>t<sub>n</sub> = ${co(a)}${Math.abs(a) === 1 ? rs : `(${r})`}<sup>n − 1</sup></b>`],
        traps: [{ v: `t = ${co(a)}(${r})^n`, msg: "The first term has no factor of r: the exponent is n − 1." }] };
    }
    if (t === 2) {
      const a = R(-10, 20), d = nz(2, 9), n = R(12, 60), L = a + (n - 1) * d;
      return { q: `How many terms are in the arithmetic sequence ${list((k) => a + (k - 1) * d, 3)}, …, ${int(L)}?`, a: String(n), head: "Number of terms",
        steps: [`a = ${int(a)}, d = ${d} and the last term is ${int(L)}. Solve ${int(L)} = ${int(a)} + (n − 1)(${d}).`, `n − 1 = (${int(L)} − ${par(a)}) ÷ ${d} = ${n - 1}`, `n = <b>${n}</b>`],
        traps: [{ v: n - 1, msg: "That counts the steps between terms. Add 1 for the first term." }] };
    }
    if (t === 3) {
      if (Math.random() < 0.5) {
        const a = R(-10, 20), d = nz(-5, 8), n = R(10, 40), S = (n * (2 * a + (n - 1) * d)) / 2;
        return { q: `Find the sum of the first ${n} terms of the arithmetic series ${[0, 1, 2].map((k) => par(a + k * d)).join(" + ")} + …`, a: String(S), head: "Arithmetic series",
          steps: [`a = ${int(a)}, d = ${int(d)}, n = ${n}. Use S<sub>n</sub> = n/2 · [2a + (n − 1)d].`, `S<sub>${n}</sub> = ${n}/2 · [2(${int(a)}) + ${n - 1}(${int(d)})] = ${n}/2 · ${par(2 * a + (n - 1) * d)}`, `= <b>${int(S)}</b>`],
          traps: [{ v: (n * (2 * a + n * d)) / 2, msg: "Use (n − 1)d inside the brackets." }] };
      }
      const a = nz(-5, 6), r = pick([2, 3, -2]), n = r === 3 ? R(5, 8) : R(6, 10), S = (a * (r ** n - 1)) / (r - 1);
      return { q: `Find the sum of the first ${n} terms of the geometric series ${[0, 1, 2].map((k) => par(a * r ** k)).join(" + ")} + …`, a: String(S), head: "Geometric series",
        steps: [`a = ${int(a)}, r = ${int(r)}, n = ${n}. Use S<sub>n</sub> = a(r<sup>n</sup> − 1)/(r − 1).`, `S<sub>${n}</sub> = ${co(a)}(${par(r)}<sup>${n}</sup> − 1)/(${int(r)} − 1) = ${co(a)}(${int(r ** n - 1)})${r - 1 === 1 ? "" : `/${par(r - 1)}`}`, `= <b>${int(S)}</b>`],
        traps: [{ v: a * r ** n, msg: "That is a single term. The sum adds all the terms: S = a(rⁿ − 1)/(r − 1)." }] };
    }
    if (t === 4) {
      const t1 = R(-5, 8), m = pick([1, 2, 3, -1, -2]), c = nz(-5, 6), k = R(4, 5);
      const ts = [t1]; for (let i = 1; i < k; i++) ts.push(m * ts[i - 1] + c);
      if (Math.abs(ts[k - 1]) > 400) return G.g11u6(tier);
      const rule = `${m === 1 ? "" : m === -1 ? MINUS : `${m}`}t<sub>n − 1</sub>${tail(c)}`;
      return { q: `A sequence has t<sub>1</sub> = ${int(t1)} and t<sub>n</sub> = ${rule}. Find t<sub>${k}</sub>.`, a: String(ts[k - 1]), head: "Recursive formulas",
        steps: ["Each term comes from the one before it. Start at t<sub>1</sub> and apply the rule again and again.", ts.map((v, i) => `t<sub>${i + 1}</sub> = ${int(v)}`).join(", "), `<b>t<sub>${k}</sub> = ${int(ts[k - 1])}</b>`],
        traps: ts[k - 2] !== ts[k - 1] ? [{ v: ts[k - 2], msg: `That is t<sub>${k - 1}</sub>. Apply the rule once more.` }] : [] };
    }
    const C = (n, r) => { let v = 1; for (let i = 1; i <= r; i++) v = (v * (n - i + 1)) / i; return v; };
    if (tier === 1 || Math.random() < 0.3) {
      const n = R(4, 8), r = R(1, n - 1);
      return { q: `In Pascal's triangle the top row is row 0, and each row starts with term 0. What is term ${r} of row ${n}?`, a: String(C(n, r)), head: "Pascal's triangle",
        steps: ["Each entry is the sum of the two entries above it. Row 4 is 1, 4, 6, 4, 1.", `Row ${n}: ${Array.from({ length: n + 1 }, (_, i) => C(n, i)).join(", ")}`, `Term ${r} is <b>${C(n, r)}</b>.`],
        traps: [] };
    }
    const n = R(3, 6), p = R(1, n - 1), b = nz(-3, 3), A = pick([1, 1, 2, 3]);
    const coef = C(n, p) * A ** p * b ** (n - p);
    const base = `${A === 1 ? "" : A}x ${b < 0 ? MINUS : "+"} ${Math.abs(b)}`;
    return { q: `In the expansion of (${base})<sup>${n}</sup>, what is the coefficient of x${p === 1 ? "" : `<sup>${p}</sup>`}?`, a: String(coef), head: "Binomial expansion",
      steps: [`Row ${n} of Pascal's triangle: ${Array.from({ length: n + 1 }, (_, i) => C(n, i)).join(", ")}.`, `The x${p === 1 ? "" : `<sup>${p}</sup>`} term is ${C(n, p)}(${A === 1 ? "" : A}x)${p === 1 ? "" : `<sup>${p}</sup>`}(${int(b)})${n - p === 1 ? "" : `<sup>${n - p}</sup>`}.`, `Coefficient: ${C(n, p)} × ${A ** p} × ${par(b ** (n - p))} = <b>${int(coef)}</b>`],
      traps: coef !== C(n, p) ? [{ v: C(n, p), msg: `That is the Pascal number only. Multiply by the powers of the other parts too.` }] : [] };
  },

  // ------------------------------------------------------------ 7. Financial applications
  g11u7(tier) {
    const t = T(tier, [0, 1, 4], [0, 1, 2, 3, 4], [1, 2, 3]);
    const CMP = [{ w: "annually", n: 1, e: "year" }, { w: "semi-annually", n: 2, e: "6 months" }, { w: "quarterly", n: 4, e: "3 months" }, { w: "monthly", n: 12, e: "month" }];
    const rate = pick([2, 3, 4, 4.5, 5, 6, 8]), C = pick(CMP), yrs = R(2, 10), i = rate / 100 / C.n, N = C.n * yrs;
    const m = (v) => `$${v.toFixed(2)}`, cent = "Round to the nearest cent.";
    const rs = `${dec(rate, 2)}%/year, compounded ${C.w}`;
    // i is shown as a division (0.02 ÷ 12), never rounded: a rounded i can miss the cent.
    const iS = C.n === 1 ? dec(rate / 100, 4) : `${dec(rate / 100, 4)} ÷ ${C.n}`, iP = C.n === 1 ? iS : `(${iS})`;
    const iStep = C.n === 1 ? `i = ${dec(rate, 2)}% = ${iS} per year, and n = ${yrs} years.` : `i = ${dec(rate, 2)}% ÷ ${C.n} = ${iS} per ${C.e}, and n = ${C.n} × ${yrs} = ${N} periods. Keep every digit: type ${iS} into the calculator.`;
    const perMsg = `Divide the annual rate by ${C.n}: interest is paid ${C.n} times a year, so i = ${dec(rate, 2)}% ÷ ${C.n}.`;
    const tr = (v, msg) => ({ v: v.toFixed(2), msg });
    if (t === 0) {
      const P = R(5, 60) * 100, A = P * (1 + i) ** N;
      const traps = [tr(P * (1 + (rate / 100) * yrs), "That's simple interest. Compound interest also earns interest on the interest: A = P(1 + i)ⁿ.")];
      if (C.n > 1) traps.push(tr(P * (1 + rate / 100) ** N, perMsg));
      return { q: `$${P} is invested at ${rs}, for ${yrs} years. What is it worth at the end? ${cent}`, a: m(A), head: "Compound interest",
        steps: [iStep, `A = P(1 + i)ⁿ = ${P}(1 + ${iS})<sup>${N}</sup>`, `≈ <b>${m(A)}</b>`], traps };
    }
    if (t === 1) {
      const A = R(10, 80) * 100, P = A / (1 + i) ** N;
      const traps = [tr(A / (1 + (rate / 100) * yrs), "That's simple interest. Use the compound formula: P = A ÷ (1 + i)ⁿ.")];
      if (C.n > 1) traps.push(tr(A / (1 + rate / 100) ** N, perMsg));
      return { q: `How much must be invested today at ${rs}, to have $${A} in ${yrs} years? ${cent}`, a: m(P), head: "Present value",
        steps: [iStep, `P = A(1 + i)<sup>−n</sup> = ${A}(1 + ${iS})<sup>−${N}</sup>`, `≈ <b>${m(P)}</b>`], traps };
    }
    if (t === 2 || t === 3) {
      const Rp = R(5, 50) * 10;
      const fv = (Rp * ((1 + i) ** N - 1)) / i, pv = (Rp * (1 - (1 + i) ** -N)) / i;
      const traps = [tr(Rp * N, "That is only the deposits added up. The interest they earn grows the total.")];
      if (C.n > 1) traps.push(tr(t === 2 ? (Rp * ((1 + rate / 100) ** N - 1)) / (rate / 100) : (Rp * (1 - (1 + rate / 100) ** -N)) / (rate / 100), perMsg));
      if (t === 2)
        return { q: `She deposits $${Rp} at the end of every ${C.e} into an account earning ${rs}. How much is in the account after ${yrs} years? ${cent}`, a: m(fv), head: "Future value of an annuity",
          steps: [iStep, `FV = R[(1 + i)ⁿ − 1] ÷ i = ${Rp}[(1 + ${iS})<sup>${N}</sup> − 1] ÷ ${iP}`, `≈ <b>${m(fv)}</b>`], traps };
      return { q: `A loan, at ${rs}, is repaid with payments of $${Rp} at the end of every ${C.e} for ${yrs} years. How much was borrowed? ${cent}`, a: m(pv), head: "Present value of an annuity",
        steps: [iStep, `PV = R[1 − (1 + i)<sup>−n</sup>] ÷ i = ${Rp}[1 − (1 + ${iS})<sup>−${N}</sup>] ÷ ${iP}`, `≈ <b>${m(pv)}</b>`], traps };
    }
    if (Math.random() < 0.5) {
      // Only rate/compounding pairs whose i ends within 4 places, so it is marked exactly.
      if (!Number.isInteger(+(i * 1e4).toFixed(6))) return G.g11u7(tier);
      return { q: `Money is invested at ${rs}. What is i, the interest rate per compounding period? Write it as a number, not a percent.`, a: String(+i.toFixed(4)), head: "Rate per period",
        steps: [`Interest is paid ${C.n} time${C.n === 1 ? "" : "s"} a year.`, `i = ${dec(rate, 2)}% ÷ ${C.n} = ${dec(rate / C.n, 4)}%`, `As a number: <b>${+i.toFixed(4)}</b>`],
        traps: C.n > 1 ? [{ v: rate / 100, msg: perMsg }] : [] };
    }
    return { q: `Money is invested at ${rs}, for ${yrs} years. How many compounding periods, n, are there?`, a: String(N), head: "Number of periods",
      steps: [`Interest is paid ${C.n} time${C.n === 1 ? "" : "s"} a year.`, `n = ${C.n} × ${yrs}`, `= <b>${N}</b>`],
      traps: C.n > 1 ? [{ v: yrs, msg: `That is the number of years. Multiply by ${C.n} periods per year.` }] : [] };
  },

  // ------------------------------------------------------------ 8. Trigonometric ratios of any angle
  g11u8(tier) {
    const t = T(tier, [0, 2, 3], [0, 1, 2, 3, 4, 5], [1, 4, 5]);
    const quad = (th) => (th < 90 ? 1 : th < 180 ? 2 : th < 270 ? 3 : 4);
    const S3 = "√3/2", S2 = "√2/2";
    const neg = (s) => (s === "0" ? "0" : s.startsWith(MINUS) ? s.slice(1) : `${MINUS}${s}`);
    const CAST = { 1: "all three ratios are positive", 2: "only sin is positive", 3: "only tan is positive", 4: "only cos is positive" };
    if (t === 0) {
      const ref = pick([30, 45, 60]), q = R(1, 4), th = [ref, 180 - ref, 180 + ref, 360 - ref][q - 1], f = pick(["sin", "cos", "tan"]);
      const base = { sin: { 30: "1/2", 45: S2, 60: S3 }, cos: { 30: S3, 45: S2, 60: "1/2" }, tan: { 30: "1/√3", 45: "1", 60: "√3" } }[f][ref];
      const sign = { sin: [1, 1, -1, -1], cos: [1, -1, -1, 1], tan: [1, -1, 1, -1] }[f][q - 1];
      const a = sign > 0 ? base : neg(base), ratio = Math[f]((th * Math.PI) / 180);
      return { q: `Find the exact value of ${f} ${th}°.`, a, kind: "num-exact", form: "exact", ratio, head: "Special angles",
        steps: [`${th}° is in quadrant ${q}, and its reference angle is ${ref}°.`, `${f} ${ref}° = ${base}. In quadrant ${q}, ${CAST[q]}, so ${f} ${th}° is ${sign > 0 ? "positive" : "negative"}.`, `<b>${f} ${th}° = ${a}</b>`],
        traps: [{ v: neg(a), msg: `Check the sign: in quadrant ${q}, ${CAST[q]}.` }] };
    }
    if (t === 1) {
      const [X, Y, Rr] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]);
      const x = X * pick([1, -1]), y = Y * pick([1, -1]), f = pick(["sin", "cos", "tan"]);
      const top = f === "cos" ? x : y, bot = f === "tan" ? x : Rr, g = gcd(Math.abs(top), Math.abs(bot));
      const a = frac(top / g, bot / g), q = x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3;
      return { q: `The point P${pt(x, y)} is on the terminal arm of angle θ in standard position. Find the exact value of ${f} θ.`, a, kind: "num-exact", form: "exact", ratio: top / bot, head: "Ratios from a point",
        steps: [`r = √(x² + y²) = √(${par(x)}² + ${par(y)}²) = ${Rr}`, f === "sin" ? "sin θ = y/r" : f === "cos" ? "cos θ = x/r" : "tan θ = y/x", `<b>${f} θ = ${a}</b> (θ is in quadrant ${q})`],
        traps: [{ v: frac(-top / g, bot / g), msg: `Keep the signs of x and y: P is in quadrant ${q}.` }] };
    }
    if (t === 2) {
      let th; do { th = R(91, 359); } while (th % 90 === 0);
      const q = quad(th), ref = [th, 180 - th, th - 180, 360 - th][q - 1];
      const wrong = [null, th - 90, 180 - th, th - 180][q - 1];
      return { q: `What is the reference angle for ${th}°?`, a: String(ref), head: "Reference angles",
        steps: [`${th}° is in quadrant ${q}.`, ["", "In quadrant 2: 180° − θ.", "In quadrant 3: θ − 180°.", "In quadrant 4: 360° − θ."][q - 1], `${["", `180° − ${th}°`, `${th}° − 180°`, `360° − ${th}°`][q - 1]} = <b>${ref}°</b>`],
        traps: wrong > 0 && wrong < 90 && wrong !== ref ? [{ v: wrong, msg: "The reference angle is measured to the x-axis, not the y-axis." }] : [] };
    }
    if (t === 3) {
      // Words, not < and >: the question is HTML.
      const q = R(1, 4), P = "positive", N = "negative";
      const sn = q <= 2 ? P : N, cs = q === 1 || q === 4 ? P : N, tn = q === 1 || q === 3 ? P : N;
      const [f1, s1] = Math.random() < 0.5 ? ["cos", cs] : ["sin", sn];
      const cond = `${f1} θ is ${s1} and tan θ is ${tn}`;
      const opts = ["Quadrant 1", "Quadrant 2", "Quadrant 3", "Quadrant 4"];
      return { ...choose(opts, q - 1), q: `For an angle θ in standard position, ${cond}. Which quadrant is its terminal arm in?`, head: "The CAST rule",
        steps: ["CAST: quadrant 1 All positive, 2 Sin, 3 Tan, 4 Cos.", `Only quadrant ${q} has ${f1} θ ${s1} and tan θ ${tn}.`, `<b>${opts[q - 1]}</b>`], traps: [] };
    }
    if (t === 4) {
      const f = pick(["sin", "cos", "tan"]), sgn = pick([1, -1]);
      const opt = { sin: [["1/2", 30], ["√2/2", 45], ["√3/2", 60]], cos: [["1/2", 60], ["√2/2", 45], ["√3/2", 30]], tan: [["1", 45], ["√3", 60], ["1/√3", 30]] }[f];
      const [k, ref] = pick(opt);
      const qs = { sin: sgn > 0 ? [1, 2] : [3, 4], cos: sgn > 0 ? [1, 4] : [2, 3], tan: sgn > 0 ? [1, 3] : [2, 4] }[f];
      const at = (q) => [ref, 180 - ref, 180 + ref, 360 - ref][q - 1];
      const ans = qs.map(at), kv = sgn > 0 ? k : `${MINUS}${k}`;
      const wrongQs = [1, 2, 3, 4].filter((q) => !qs.includes(q)).map(at);
      return { q: `Solve ${f} θ = ${kv} for 0° ≤ θ ≤ 360°.`, a: ans.map((v) => `θ = ${v}°`).join(", "), kind: "set", keys: ["θ", "°", "="], head: "Solving for θ",
        steps: [`The reference angle is ${ref}°, because ${f} ${ref}° = ${k}.`, `${f} θ is ${sgn > 0 ? "positive" : "negative"} in quadrants ${qs.join(" and ")}.`, `<b>${ans.map((v) => `θ = ${v}°`).join(", ")}</b>`],
        traps: [{ v: `${ref}`, msg: "There are two angles between 0° and 360°. Use CAST to find both." },
          ...(sgn < 0 ? [{ v: `${MINUS}${ref}`, msg: "Give angles between 0° and 360°: use CAST to place them in the right quadrants." }] : []),
          { v: wrongQs.join(", "), msg: `Check the sign: ${f} θ is ${sgn > 0 ? "positive" : "negative"} in quadrants ${qs.join(" and ")}.` }] };
    }
    const ID = [["tan θ cos θ", "sin θ", "tan θ = sin θ / cos θ, so the cos θ cancels."], ["(1 − cos²θ)/sin θ", "sin θ", "1 − cos²θ = sin²θ, and sin²θ ÷ sin θ = sin θ."],
      ["sin θ / tan θ", "cos θ", "Dividing by tan θ = sin θ / cos θ is multiplying by cos θ / sin θ."], ["(1 − sin²θ)/cos θ", "cos θ", "1 − sin²θ = cos²θ, and cos²θ ÷ cos θ = cos θ."],
      ["sin θ · (1/cos θ)", "tan θ", "sin θ / cos θ = tan θ."], ["cos²θ tan θ / sin θ", "cos θ", "tan θ = sin θ / cos θ, so cos²θ · sin θ / (cos θ · sin θ) = cos θ."],
      ["tan θ cos θ / sin θ", "1", "tan θ cos θ = sin θ, and sin θ ÷ sin θ = 1."], ["sin²θ + cos²θ + tan θ cos θ", "1 + sin θ", "sin²θ + cos²θ = 1, and tan θ cos θ = sin θ."]];
    const [e, ans, why] = pick(tier === 3 ? ID : ID.slice(0, 6));
    return { q: `Simplify to a single trig ratio (or a number): ${e}`, a: ans, kind: "expr", vars: ["θ"], angle: "deg", form: "one-ratio", keys: ["sin", "cos", "tan", "θ", "²"], head: "Trig identities",
      steps: ["Use tan θ = sin θ / cos θ and sin²θ + cos²θ = 1.", why, `<b>${ans}</b>`], traps: [] };
  },

  // ------------------------------------------------------------ 9. Sine law, cosine law and the ambiguous case
  g11u9(tier) {
    const t = T(tier, [0, 1, 2], [0, 1, 2, 3, 4], [1, 3, 4, 5]);
    const deg = Math.PI / 180, rd = "Use a calculator. Round to 1 decimal place.";
    const radMsg = "Is your calculator in degrees (DEG)? In radian mode the answer comes out wrong.";
    const num1 = (q, val, radVal, fig, head, steps, extra = []) => {
      const rad = Number.isFinite(radVal) && Math.abs(radVal - val) >= 0.2 ? [{ v: +fix(radVal, 1).replace(MINUS, "-"), msg: radMsg }] : [];
      return { q: `${q} ${rd}`, a: fix(val, 1), fig: { tri: fig }, head, steps: [...steps, `≈ <b>${fix(val, 1)}</b>`], traps: [...rad, ...extra] };
    };
    if (t === 0) {
      const kind = R(0, 2), obt = Math.random() < 0.2;
      let A, a, b, h;
      if (obt) { A = R(100, 140); b = R(8, 25); a = kind === 0 ? R(Math.max(3, b - 8), b) : R(b + 1, b + 10); }
      else {
        let ok = false;
        for (let k = 0; k < 200 && !ok; k++) {
          A = R(25, 65); b = R(10, 30); h = b * Math.sin(A * deg);
          if (kind === 0) { a = R(2, Math.floor(h - 0.5)); ok = a >= 2 && a < h - 0.4; }
          else if (kind === 2) { a = R(Math.ceil(h + 0.5), b - 1); ok = a > h + 0.4 && a < b; }
          else { a = R(b, b + 10); ok = true; }
        }
        if (!ok) return G.g11u9(tier);
      }
      const n = obt ? (a > b ? 1 : 0) : kind;
      const opts = ["No triangle", "Exactly one triangle", "Two triangles"];
      const steps = obt ? [`∠A = ${A}° is obtuse, so side a must be the longest side.`, a > b ? `a = ${a} > b = ${b}: one triangle.` : `a = ${a} ≤ b = ${b}: no triangle.`, `<b>${opts[n]}</b>`]
        : [`∠A is acute. The height is h = b sin A = ${b} sin ${A}° ≈ ${dec(h, 1)}.`, n === 0 ? `a = ${a} < h: side a is too short to reach.` : n === 2 ? `h < a = ${a} < b = ${b}: side a can swing to two places.` : `a = ${a} ≥ b = ${b}: only one triangle.`, `<b>${opts[n]}</b>`];
      return { ...choose(opts, n), q: `In △ABC, ∠A = ${A}°, a = ${a} and b = ${b}. How many triangles are possible?`, head: "The ambiguous case", steps, traps: [] };
    }
    if (t === 1) {
      let A, a, b, B1, B2, two, ok = false;
      for (let k = 0; k < 300 && !ok; k++) {
        A = R(25, 65); b = R(10, 30); two = Math.random() < 0.75;
        const h = b * Math.sin(A * deg);
        a = two ? R(Math.ceil(h + 0.5), b - 1) : R(b, b + 8);
        const s = (b * Math.sin(A * deg)) / a;
        if (!(s < 1)) continue;
        B1 = Math.asin(s) / deg; B2 = 180 - B1;
        ok = B1 < 80 && (two ? a > h + 0.4 && a < b && A + B2 < 177 : true);
      }
      if (!ok) return G.g11u9(tier);
      const vals = two ? [B1, B2] : [B1];
      const ans = vals.map((v) => `${fix(v, 1)}°`).join(", ");
      return { q: `In △ABC, ∠A = ${A}°, a = ${a} and b = ${b}. Find all possible values of ∠B. ${rd}`, a: ans, kind: "set", keys: ["°"], ssa: { A, a, b }, head: "The ambiguous case",
        fig: { tri: { sides: { BC: `a = ${a}`, CA: `b = ${b}` }, angles: { A: `${A}°`, B: "?" } } },
        steps: [`Sine law: sin B = b sin A ÷ a = ${b} sin ${A}° ÷ ${a} ≈ ${dec(Math.sin(B1 * deg), 4)}, so one answer is ∠B ≈ ${fix(B1, 1)}°.`,
          two ? `180° − ${fix(B1, 1)}° = ${fix(B2, 1)}° also works, because ${A}° + ${fix(B2, 1)}° < 180°.` : `180° − ${fix(B1, 1)}° = ${fix(B2, 1)}° does not fit: ${A}° + ${fix(B2, 1)}° ≥ 180°.`, `<b>∠B ≈ ${ans}</b>`],
        traps: two ? [{ v: fix(B1, 1), msg: `There is a second triangle: 180° − ${fix(B1, 1)}° also fits with ∠A = ${A}°.` }] : [{ v: `${fix(B1, 1)}, ${fix(B2, 1)}`, msg: `${fix(B2, 1)}° doesn't fit: with ∠A = ${A}° the angles would add to more than 180°.` }] };
    }
    if (t === 2) {
      let A, B; do { A = R(20, 125); B = R(15, 130); } while (180 - A - B < 15);
      const a = R(6, 25), b = (a * Math.sin(B * deg)) / Math.sin(A * deg);
      return num1(`In △ABC, ∠A = ${A}°, ∠B = ${B}° and a = ${a}. Find b.`, b, (a * Math.sin(B)) / Math.sin(A), { sides: { BC: `a = ${a}`, CA: "b = ?" }, angles: { A: `${A}°`, B: `${B}°` } }, "Sine law",
        ["We know ∠A with its opposite side a, and ∠B: use the sine law.", `b = ${a} sin ${B}° ÷ sin ${A}°`]);
    }
    if (t === 3) {
      const a = R(5, 25), b = R(5, 25), C = R(95, 145);
      const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(C * deg)), radV = Math.sqrt(Math.max(0, a * a + b * b - 2 * a * b * Math.cos(C)));
      return num1(`In △ABC, a = ${a}, b = ${b} and ∠C = ${C}°. Find c.`, c, radV, { pts: [[0, 0], [8, 0], [3.5, 1.5]], names: ["A", "B", "C"], sides: { BC: `${a}`, CA: `${b}`, AB: "?" }, angles: { C: `${C}°` } }, "Cosine law",
        ["Two sides and the angle between them: use the cosine law. cos C is negative for an obtuse angle, so c² gets bigger.", `c² = ${a}² + ${b}² − 2(${a})(${b}) cos ${C}°, then take the square root.`]);
    }
    if (t === 4) {
      let a, b, c; do { a = R(6, 22); b = R(6, 22); c = R(6, 30); } while (!(a + b > c + 1 && a + c > b + 1 && b + c > a + 1 && c * c > a * a + b * b + 10));
      const cosC = (a * a + b * b - c * c) / (2 * a * b), C = Math.acos(cosC) / deg;
      return num1(`In △ABC, a = ${a}, b = ${b} and c = ${c}. Find ∠C, in degrees.`, C, Math.acos(cosC), { pts: [[0, 0], [8, 0], [3.5, 1.5]], names: ["A", "B", "C"], sides: { BC: `${a}`, CA: `${b}`, AB: `${c}` }, angles: { C: "?" } }, "Cosine law: an angle",
        ["Three sides: use the cosine law for the angle.", `cos C = (${a}² + ${b}² − ${c}²) ÷ (2 × ${a} × ${b}) = ${dec(cosC, 4)}. It is negative, so ∠C is obtuse.`]);
    }
    // 3-D: a tower seen from two points on the ground.
    const al = R(35, 75), be = R(35, 75), d = R(40, 150), e = R(20, 50);
    const FA = (d * Math.sin(be * deg)) / Math.sin((180 - al - be) * deg), h = FA * Math.tan(e * deg);
    return num1(`Points A and B are ${d} m apart on level ground, and F is the foot of a tower. ∠FAB = ${al}° and ∠FBA = ${be}°. From A, the angle of elevation to the top of the tower is ${e}°. How tall is the tower, in metres?`, h, NaN,
      { names: ["A", "B", "F"], sides: { AB: `${d} m` }, angles: { A: `${al}°`, B: `${be}°` }, label: "Triangle ABF on the ground" }, "Problems in 3-D",
      [`In △ABF on the ground, ∠F = 180° − ${al}° − ${be}° = ${180 - al - be}°. Sine law: AF = ${d} sin ${be}° ÷ sin ${180 - al - be}° ≈ ${dec(FA, 2)} m.`, `The tower stands straight up from F: height = AF tan ${e}° ≈ ${dec(FA, 2)} tan ${e}°`],
      [{ v: +FA.toFixed(1), msg: "That is the distance AF along the ground. Use the angle of elevation to find the height." }]);
  },

  // ------------------------------------------------------------ 10. Sinusoidal functions
  g11u10(tier) {
    const t = T(tier, [0, 1, 2], [0, 1, 2, 3, 4], [1, 2, 3, 4]);
    const deg = Math.PI / 180, rd = "Round to 1 decimal place.";
    const radMsg = "Is your calculator in degrees (DEG)? In radian mode the answer comes out wrong.";
    const kin = (k, d) => (k === 1 ? sh(d) : d === 0 ? `${k}x` : `${k}(${sh(d)})`);
    const eqn = (f, a, k, d, c) => `y = ${co(a)}${f}(${kin(k, d)})${tail(c)}`;
    if (t === 0) {
      const f = pick(["sin", "cos"]), a = pick([1, 2, 3, 4, 5]) * pick([1, -1]), k = pick([2, 3, 4, 6, 0.5]), d = pick([-60, -45, -30, 0, 15, 30, 45, 60, 90]), c = R(-6, 6);
      const P = [["amplitude", Math.abs(a)], ["period, in degrees", 360 / k], ["phase shift, in degrees (positive means right, negative means left)", d], ["vertical shift", c], ["maximum value", Math.abs(a) + c], ["minimum value", c - Math.abs(a)]];
      const [what, v] = pick(P);
      const traps = [];
      if (what.startsWith("period") && k !== 360 / k) traps.push({ v: k, msg: `k = ${k} is how many cycles fit in 360°. The period is 360° ÷ ${k}.` });
      if (what === "amplitude") traps.push({ v: 2 * Math.abs(a), msg: "That is the full height from the minimum to the maximum. The amplitude is half of it." });
      if (what.startsWith("phase") && d !== 0) traps.push({ v: -d, msg: "y = a sin(k(x − d)) moves the graph d to the right. Read the sign inside the bracket carefully." });
      const why = { amplitude: `The amplitude is |a| = ${Math.abs(a)}.`, "period, in degrees": `The period is 360° ÷ k = 360° ÷ ${k}.`, "vertical shift": `c = ${int(c)} moves the axis to y = ${int(c)}.`,
        "maximum value": `The axis is y = ${int(c)} and the amplitude is ${Math.abs(a)}: maximum = ${int(c)} + ${Math.abs(a)}.`, "minimum value": `The axis is y = ${int(c)} and the amplitude is ${Math.abs(a)}: minimum = ${int(c)} − ${Math.abs(a)}.` }[what]
        || `Inside the bracket, x ${d < 0 ? "+" : MINUS} ${Math.abs(d)} means the graph moves ${Math.abs(d)}° ${d < 0 ? "left" : "right"}.`;
      return { q: `For ${eqn(f, a, k, d, c)}, what is the ${what}?`, a: String(v), head: "Reading the equation",
        steps: ["y = a sin(k(x − d)) + c: |a| is the amplitude, 360°/k the period, d the phase shift and c the vertical shift.", why, `<b>${int(v)}</b>`], traps };
    }
    if (t === 1) {
      const a = pick([1, 2, 3, 4, 5]), k = pick([2, 3, 4, 0.5]), d = pick([-60, -45, -30, 15, 30, 45, 60]), c = nz(-5, 5);
      const ans = eqn("sin", a, k, d, c);
      return { q: `A sine function has amplitude ${a}, period ${360 / k}°, a phase shift of ${Math.abs(d)}° ${d > 0 ? "right" : "left"} and a vertical shift of ${Math.abs(c)} ${c > 0 ? "up" : "down"}. Write its equation.`,
        a: ans, kind: "eq", vars: XY, angle: "deg", keys: ["sin", "cos", "="], head: "Equation from a description",
        steps: [`a = ${a} and c = ${int(c)}.`, `Period = 360° ÷ k, so k = 360° ÷ ${360 / k}° = ${k}. Phase shift ${Math.abs(d)}° ${d > 0 ? "right" : "left"} means x ${d > 0 ? MINUS : "+"} ${Math.abs(d)}.`, `<b>${ans}</b>`],
        traps: k !== 360 / k ? [{ v: eqn("sin", a, 360 / k, d, c), msg: "k is not the period. k = 360° ÷ period." }] : [] };
    }
    if (t === 2) {
      const f = pick(["sin", "cos"]), a = pick([1, 2, 3, 4]) * pick([1, -1]), k = pick([1, 2, 0.5]), c = R(-3, 3);
      const curve = `${a}*${f}(${k}*x) + (${c})`;
      const ans = f === "sin" ? eqn("sin", a, k, 0, c) : eqn("sin", a, k, -90 / k, c);
      const X = k === 0.5 ? [0, 720] : [0, 360], lo = c - Math.abs(a) - 1, hi = c + Math.abs(a) + 1;
      return { q: "Write an equation for this sinusoidal function (x is in degrees).", a: ans, kind: "eq", vars: XY, angle: "deg", keys: ["sin", "cos", "="], head: "Equation from a graph",
        fig: { graph: { x: X, y: [lo, hi], step: 90, ystep: 1, curves: [{ f: curve }], angle: "deg" } },
        steps: [`Max ${int(Math.abs(a) + c)}, min ${int(c - Math.abs(a))}: the axis is y = ${int(c)} and the amplitude is ${Math.abs(a)}.`,
          `One full cycle takes ${360 / k}°, so k = 360 ÷ ${360 / k} = ${k}. At x = 0 the graph is ${f === "sin" ? "on the axis" : a > 0 ? "at a maximum" : "at a minimum"}${f === "sin" ? (a > 0 ? ", going up" : ", going down (so a is negative)") : ""}.`,
          `<b>${ans}</b>${f === "cos" ? ` (or ${eqn("cos", a, k, 0, c)})` : ""}`],
        traps: k !== 1 ? [{ v: eqn(f, a, 360 / k, 0, c), msg: "k is not the period. k = 360° ÷ period." }] : [] };
    }
    if (t === 3) {
      const Tp = pick([40, 60, 72, 90, 120, 180]), k = 360 / Tp, r = R(8, 30), hc = r + R(1, 3), tt = R(5, Tp - 5);
      const v = -r * Math.cos(k * tt * deg) + hc;
      const rad = Math.abs(-r * Math.cos(k * tt) + hc - v) >= 0.2 ? [{ v: +(-r * Math.cos(k * tt) + hc).toFixed(1), msg: radMsg }] : [];
      return { q: `A Ferris wheel has a radius of ${r} m and its centre is ${hc} m above the ground. It turns once every ${Tp} s, and she gets on at the bottom at t = 0. Her height is h(t) = ${MINUS}${r}cos(${k}t) + ${hc}, with the angle in degrees. How high is she after ${tt} s? ${rd}`,
        a: fix(v, 1), head: "Ferris wheel",
        steps: [`Substitute t = ${tt}: h = ${MINUS}${r}cos(${k} × ${tt}°) + ${hc} = ${MINUS}${r}cos(${k * tt}°) + ${hc}`, `cos(${k * tt}°) ≈ ${dec(Math.cos(k * tt * deg), 4)}`, `h ≈ <b>${fix(v, 1)}</b> m`], traps: rad };
    }
    const A = R(2, 6), Tp = 12, k = 30, d = R(1, 5), c = A + R(3, 8), tt = R(0, 23);
    const v = A * Math.sin(k * (tt - d) * deg) + c;
    const radV = A * Math.sin(k * (tt - d)) + c, tr = Math.abs(radV - v) >= 0.2 ? [{ v: +radV.toFixed(1), msg: radMsg }] : [];
    if (Math.random() < 0.4)
      return { q: `The depth of water in a harbour is d(t) = ${A}sin(${k}(t − ${d})) + ${c} metres, where t is hours after midnight and the angle is in degrees. What is the depth at high tide, in metres?`, a: String(A + c), head: "Tides",
        steps: ["High tide is the maximum: sin is at most 1.", `d = ${A}(1) + ${c}`, `= <b>${A + c}</b> m`], traps: [{ v: c, msg: "That is the average depth. High tide adds the amplitude." }] };
    return { q: `The depth of water in a harbour is d(t) = ${A}sin(${k}(t − ${d})) + ${c} metres, where t is hours after midnight and the angle is in degrees. Find the depth at t = ${tt} h. ${rd}`, a: fix(v, 1), head: "Tides",
      steps: [`Substitute t = ${tt}: d = ${A}sin(${k}(${tt} − ${d})) + ${c} = ${A}sin(${int(k * (tt - d))}°) + ${c}`, `sin(${int(k * (tt - d))}°) ≈ ${dec(Math.sin(k * (tt - d) * deg), 4)}`, `d ≈ <b>${fix(v, 1)}</b> m`], traps: tr };
  },
};

export const GEN11 = wrapMakers(G);
