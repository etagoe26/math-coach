// Grade 12 Advanced Functions (MHF4U) question makers: new numbers every time, at three tiers (1 warm-up,
// 2 core, 3 challenge). Same item shape as gen9.js–gen11.js. Every answer is computed from the same random
// numbers shown in the question, and shapes are built backwards from a nice answer. Angles are radians
// unless the question shows "°".

import { R, pick, nz, MINUS, gcd, T, int, par, fix, dec, lin, frac, choose, piFrac, wrapMakers, br } from "./gen-util.js";
import { parse, evaluate } from "./expr.js";

const pt = (x, y) => `(${x}, ${y})`;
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
const fromRoots = (rs, a = 1) => rs.reduce((acc, r) => mul(acc, [1, -r]), [a]);
const valAt = (cs, x) => cs.reduce((acc, c) => acc * x + c, 0);
const sup = (s) => s.replace(/\^2/g, "²").replace(/\^3/g, "³").replace(/\^4/g, "⁴").replace(/\^5/g, "⁵").replace(/\^6/g, "⁶");
const ascii = (s) => s.replace(/−/g, "-");
/** (x − r), (x + 2), x: a linear factor for a root. */
const fac = (r) => (r === 0 ? "x" : `(x ${r < 0 ? "+" : MINUS} ${Math.abs(r)})`);
/** Factors for roots, a root that repeats written once with a power: (x − 1)^2(x + 3). Zero first, so "x(x − 2)". */
function factors(rs) {
  const by = new Map();
  for (const r of rs) by.set(r, (by.get(r) || 0) + 1);
  return [...by.entries()].sort((p, q) => (p[0] === 0 ? -1 : q[0] === 0 ? 1 : p[0] - q[0])).map(([r, m]) => `${fac(r)}${m > 1 ? `^${m}` : ""}`).join("");
}
/** P with x replaced by (a), for a hint: "2(−3)³ − (−3)² + 4". */
function subst(cs, a) {
  const n = cs.length - 1, pw = ["", "", "²", "³", "⁴"];
  let out = "";
  cs.forEach((c, i) => {
    if (c === 0) return;
    const p = n - i, mag = Math.abs(c) === 1 && p > 0 ? "" : String(Math.abs(c)), term = `${mag}${p > 0 ? `(${int(a)})${pw[p]}` : ""}`;
    out += out ? ` ${c < 0 ? MINUS : "+"} ${term}` : `${c < 0 ? MINUS : ""}${term}`;
  });
  return out;
}
const SUBD = "₀₁₂₃₄₅₆₇₈₉", SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** "log₂", "log₁₀" shown as "log": a log name with its base as a subscript. */
const lg = (b) => (b === 10 ? "log" : `log${String(b).split("").map((c) => SUBD[+c]).join("")}`);
/** An integer exponent as superscript: 5 → "⁵", −3 → "⁻³". */
const supN = (n) => `${n < 0 ? "⁻" : ""}${String(Math.abs(n)).split("").map((c) => SUPD[+c]).join("")}`;
/** x as a power of its smallest base: 8 → "2³", 27 → "3³". */
const baseOf = (x) => { for (const p of [2, 3, 5, 7]) { let k = 0, y = x; while (y % p === 0) { y /= p; k++; } if (y === 1 && k) return `${p}${supN(k)}`; } return String(x); };
const add = (a, b) => { const n = Math.max(a.length, b.length), A = [...Array(n - a.length).fill(0), ...a], B = [...Array(n - b.length).fill(0), ...b]; return A.map((x, i) => x + B[i]); };
/** f(g(x)) for coefficient lists. */
const compose = (f, g) => f.reduce((r, c) => add(mul(r, g), [c]), [0]);
/** f written with "inner" in place of x: 2(2x + 1)^2 + 3(2x + 1) − 1. */
function polyOf(cs, inner) {
  const n = cs.length - 1;
  let out = "";
  cs.forEach((c, i) => {
    if (c === 0) return;
    const p = n - i, pow = p === 0 ? "" : p === 1 ? inner : `${inner}^${p}`;
    const mag = Math.abs(c) === 1 && p > 0 ? "" : String(Math.abs(c));
    out += out ? ` ${c < 0 ? MINUS : "+"} ${mag}${pow}` : `${c < 0 ? MINUS : ""}${mag}${pow}`;
  });
  return out || "0";
}
const ord = (n) => ["", "1st", "2nd", "3rd", "4th"][n];
const tail = (c) => (c === 0 ? "" : ` ${c < 0 ? MINUS : "+"} ${Math.abs(c)}`);
const setOf = (vals) => [...new Set(vals)].sort((a, b) => a - b).map((v) => `x = ${int(v)}`).join(", ");
const inf = (v) => (v === -Infinity ? `${MINUS}∞` : v === Infinity ? "∞" : int(v));
/** Interval text from pieces [{lo, hi, lc, hc}]: "(−∞, −2] ∪ [1, 3)". */
const ivl = (ps) => ps.map((p) => `${p.lc && Number.isFinite(p.lo) ? "[" : "("}${inf(p.lo)}, ${inf(p.hi)}${p.hc && Number.isFinite(p.hi) ? "]" : ")"}`).join(" ∪ ");
const OPS = { ">": (v) => v > 0, "≥": (v) => v > 0, "<": (v) => v < 0, "≤": (v) => v < 0 };

// Exact trig values, as typed.
const EXACT = [["0", 0], ["1", 1], [`${MINUS}1`, -1], ["1/2", 0.5], [`${MINUS}1/2`, -0.5], ["√2/2", Math.SQRT2 / 2], [`${MINUS}√2/2`, -Math.SQRT2 / 2],
  ["√3/2", Math.sqrt(3) / 2], [`${MINUS}√3/2`, -Math.sqrt(3) / 2], ["√3/3", Math.sqrt(3) / 3], [`${MINUS}√3/3`, -Math.sqrt(3) / 3], ["√3", Math.sqrt(3)],
  [`${MINUS}√3`, -Math.sqrt(3)], ["2", 2], [`${MINUS}2`, -2], ["√2", Math.SQRT2], [`${MINUS}√2`, -Math.SQRT2], ["2√3/3", (2 * Math.sqrt(3)) / 3], [`${MINUS}2√3/3`, (-2 * Math.sqrt(3)) / 3],
  ["(√6 − √2)/4", (Math.sqrt(6) - Math.SQRT2) / 4], ["(√6 + √2)/4", (Math.sqrt(6) + Math.SQRT2) / 4], ["(√2 − √6)/4", (Math.SQRT2 - Math.sqrt(6)) / 4],
  [`${MINUS}(√6 + √2)/4`, -(Math.sqrt(6) + Math.SQRT2) / 4], ["2 − √3", 2 - Math.sqrt(3)], ["2 + √3", 2 + Math.sqrt(3)], [`${MINUS}2 − √3`, -2 - Math.sqrt(3)], ["√3 − 2", Math.sqrt(3) - 2]];
const exact = (v) => (EXACT.find(([, x]) => Math.abs(x - v) < 1e-9) || [null])[0];
const TRIGF = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x), cot: (x) => 1 / Math.tan(x) };
const quad = (x) => { const t = ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return t < Math.PI / 2 ? 1 : t < Math.PI ? 2 : t < 1.5 * Math.PI ? 3 : 4; };
const RADMODE = "Check your calculator is in radian mode (RAD). In degree mode the answer comes out wrong.";

const G = {
  // ------------------------------------------------------------ 1. Polynomial functions
  mhf4u1(tier) {
    const t = T(tier, [0, 1, 2, 3, 6], [0, 1, 2, 3, 4, 5, 6], [1, 2, 4, 5, 6]);
    if (t === 0) {
      const n = R(2, 6), a = nz(-4, 4), cs = [a, ...Array.from({ length: n }, () => R(-6, 6))];
      const even = n % 2 === 0;
      const opts = ["It falls to the left and rises to the right.", "It rises to the left and falls to the right.", "It rises at both ends.", "It falls at both ends."];
      const right = even ? (a > 0 ? 2 : 3) : a > 0 ? 0 : 1;
      return { ...choose(opts, right), q: `What is the end behaviour of y = ${sup(poly(cs))}?`, head: "End behaviour",
        steps: [`The leading term is ${sup(poly([a, ...Array(n).fill(0)]))}: degree ${n} (${even ? "even" : "odd"}), and a = ${int(a)} is ${a > 0 ? "positive" : "negative"}.`,
          even ? "Even degree: both ends go the same way." : "Odd degree: the ends go opposite ways.", `<b>${opts[right]}</b>`], traps: [] };
    }
    if (t === 1) {
      const kind = R(0, 2), deg = tier === 1 ? 4 : 5;
      const cs = Array.from({ length: deg + 1 }, (_, i) => { const p = deg - i; if (kind === 0 && p % 2) return 0; if (kind === 1 && p % 2 === 0) return 0; return R(-5, 5); });
      if (kind === 2 && !(cs.some((c, i) => c && (deg - i) % 2) && cs.some((c, i) => c && (deg - i) % 2 === 0))) return G.mhf4u1(tier);
      if (cs.filter((c) => c).length < 2) return G.mhf4u1(tier);
      const opts = ["Even", "Odd", "Neither"];
      return { ...choose(opts, kind), q: `Is f(x) = ${sup(poly(cs))} even, odd, or neither?`, head: "Even and odd functions",
        steps: ["Find f(−x): replace every x with (−x). Even powers stay the same; odd powers change sign.",
          kind === 0 ? "Every power is even, so f(−x) = f(x): it is symmetric in the y-axis." : kind === 1 ? "Every power is odd (no constant), so f(−x) = −f(x): it has point symmetry about the origin." : "It has both even and odd powers, so f(−x) is neither f(x) nor −f(x).",
          `<b>${opts[kind]}</b>`], traps: [] };
    }
    if (t === 2) {
      const n = tier === 1 ? pick([2, 3]) : pick([2, 3, 4]);
      if (tier === 3 || Math.random() < 0.5) {
        const fact = [1, 1, 2, 6, 24][n], a = nz(-5, 5), D = a * fact;
        return { q: `The ${ord(n)} differences of a polynomial function are all ${int(D)} (x goes up by 1 each time). What is its leading coefficient?`, a: String(a), head: "Finite differences",
          steps: [`Constant ${ord(n)} differences mean degree ${n}.`, `The constant difference is a × ${n}! = a × ${fact}.`, `a = ${int(D)} ÷ ${fact} = <b>${int(a)}</b>`],
          traps: [{ v: D, msg: `Divide by ${n}! = ${fact}: the constant difference is a × n!.` }] };
      }
      const cs = [nz(-3, 3), ...Array.from({ length: n }, () => R(-5, 5))];
      const ys = [0, 1, 2, 3, 4, 5].map((x) => valAt(cs, x));
      return { q: `A polynomial function has these values. What is its degree?<br>x: 0, 1, 2, 3, 4, 5<br>y: ${ys.map(int).join(", ")}`, a: String(n), head: "Finite differences",
        steps: ["Subtract each y-value from the next one, then do it again with those differences.", `The ${ord(n)} differences are all the same.`, `<b>Degree ${n}</b>`],
        traps: [{ v: n + 1, msg: "Count how many times you took differences before they were all the same." }] };
    }
    if (t === 3) {
      const n = R(3, 6), cs = [nz(-4, 4), ...Array.from({ length: n }, () => R(-6, 6))], zeros = Math.random() < 0.4;
      return { q: `What is the greatest number of ${zeros ? "x-intercepts (real zeros)" : "turning points"} that y = ${sup(poly(cs))} can have?`, a: String(zeros ? n : n - 1), head: "Degree, zeros and turning points",
        steps: [`The degree is ${n}.`, zeros ? `A degree-${n} polynomial has at most ${n} zeros.` : `A degree-${n} polynomial has at most ${n} − 1 turning points.`, `<b>${zeros ? n : n - 1}</b>`],
        traps: [{ v: zeros ? n - 1 : n, msg: zeros ? "That's the most turning points. A degree-n polynomial can have n zeros." : "That's the most zeros. Turning points: at most one fewer than the degree." }] };
    }
    if (t === 4) {
      // Equation from zeros (one may be double) and a point.
      let rs; do { rs = [R(-4, 4), R(-4, 4), R(-4, 4)]; } while (new Set(rs).size < (tier === 3 ? 2 : 3));
      if (tier !== 3 && new Set(rs).size < 3) return G.mhf4u1(tier);
      const a = nz(-3, 3);
      let x0; do { x0 = R(-3, 3); } while (rs.includes(x0));
      const prod = rs.reduce((p, r) => p * (x0 - r), 1), y0 = a * prod;
      const fs = factors(rs), uniq = [...new Set(rs)].sort((p, q) => p - q);
      const dbl = uniq.find((r) => rs.filter((s) => s === r).length === 2);
      const desc = dbl === undefined ? `zeros ${uniq.map(int).join(", ")}` : `a double zero at ${int(dbl)} and a zero at ${int(uniq.find((r) => r !== dbl))}`;
      const traps = a !== 1 ? [{ v: `y = ${fs}`, msg: "Use the point to find a: put it into y = a(…)(…)(…) and solve." }] : [];
      return { q: `A cubic function has ${desc}, and passes through ${pt(int(x0), int(y0))}. Find its equation, in factored form.`, a: `y = ${co(a)}${fs}`, kind: "eq", form: "factored", vars: XY, head: "Equation from the zeros",
        steps: [`The family is y = a${sup(fs)}.`, `Put in ${pt(int(x0), int(y0))}: ${int(y0)} = a × ${par(prod)}, so a = ${int(a)}.`, `<b>y = ${co(a)}${sup(fs)}</b>`], traps };
    }
    if (t === 5) {
      let rs; do { rs = tier === 1 ? [R(-5, 5), R(-5, 5)] : [R(-5, 5), R(-5, 5), R(-5, 5)]; } while (new Set(rs).size < 2 || rs.every((r) => r === 0));
      if (tier === 3) rs.push(rs[0]);
      const a = nz(-3, 3), f = `y = ${co(a)}${sup(factors(rs))}`;
      const neg = rs.map((r) => -r);
      return { q: `What are the zeros of ${f}?`, a: setOf(rs), kind: "set", head: "Zeros from factored form",
        steps: ["Each factor is 0 at one value: x − r = 0 gives x = r.", `The factors give ${[...new Set(rs)].map((r) => `x = ${int(r)}`).join(", ")}.`, `<b>${setOf(rs)}</b>`],
        traps: [{ v: setOf(neg), msg: "Watch the signs: x − 3 = 0 gives x = 3, and x + 2 = 0 gives x = −2." }] };
    }
    // Pick the graph: a double zero (touches) and a single zero (crosses).
    let r, s; do { r = R(-4, 4); s = R(-4, 4); } while (Math.abs(r - s) < 2 || r === -s);
    const a = pick([1, -1]);
    const spec = (A, dz, sz) => ({ x: [-6, 6], y: [-20, 20], step: 1, ystep: 5, curves: [{ f: `${A}*(x-(${dz}))^2*(x-(${sz}))` }] });
    const opts = [spec(a, r, s), spec(a, s, r), spec(-a, r, s), spec(a, -r, -s)];
    return { ...choose(opts.map((g) => ({ graph: g })), 0), q: `Which graph shows y = ${co(a)}${sup(factors([r, r, s]))}?`, head: "Graphing polynomials",
      steps: [`At x = ${int(r)} the zero is double: the graph touches the x-axis and turns back.`, `At x = ${int(s)} the zero is single: the graph crosses.`,
        `The leading coefficient is ${a > 0 ? "positive" : "negative"}, and the degree is 3: it ${a > 0 ? "falls to the left and rises to the right" : "rises to the left and falls to the right"}.`], traps: [] };
  },

  // ------------------------------------------------------------ 2. Polynomial equations and inequalities
  mhf4u2(tier) {
    const t = T(tier, [0, 1, 3, 4], [0, 1, 2, 3, 4, 5], [0, 2, 3, 4, 5]);
    if (t === 0) {
      // Divide P(x) by x − a (or by 2x − b at the challenge tier): quotient.
      const lin2 = tier === 3 && Math.random() < 0.5;
      const Q = [nz(-3, 3), R(-5, 5), R(-6, 6)], rem = R(-9, 9);
      if (lin2) {
        const b = pick([1, 3, 5, -1, -3]);
        const P = mul([2, -b], Q); P[P.length - 1] += rem;
        const dv = `2x ${b < 0 ? "+" : MINUS} ${Math.abs(b)}`;
        return { q: `Divide P(x) = ${sup(poly(P))} by ${dv}. What is the quotient?`, a: poly(Q), kind: "expr", form: "expanded", vars: ["x"], head: "Dividing polynomials", P: poly(P), dv, rem,
          steps: [`Long division: ${sup(poly(P))} ÷ (${dv}). Divide the leading terms each time, multiply back, and subtract.`, `The quotient is ${sup(poly(Q))}, with remainder ${int(rem)}.`, `Check: (${dv})(${sup(poly(Q))}) ${rem < 0 ? MINUS : "+"} ${Math.abs(rem)} = P(x). <b>${sup(poly(Q))}</b>`], traps: [] };
      }
      const a = nz(-4, 4), P = mul([1, -a], Q); P[P.length - 1] += rem;
      // Synthetic division with the wrong sign (by x + a instead).
      const wrong = []; P.reduce((acc, c, i) => { const v = c + acc * -a; if (i < P.length - 1) wrong.push(v); return v; }, 0);
      const syn = []; P.reduce((acc, c) => { const v = c + acc * a; syn.push(v); return v; }, 0);
      return { q: `Divide P(x) = ${sup(poly(P))} by ${fac(a)}. What is the quotient?`, a: poly(Q), kind: "expr", form: "expanded", vars: ["x"], head: "Dividing polynomials", P: poly(P), dv: ascii(fac(a)), rem,
        steps: [`Synthetic division by ${int(a)} (the value that makes ${fac(a)} zero): coefficients ${P.map(int).join(", ")}.`, `Bring down, multiply by ${int(a)}, add: ${syn.map(int).join(", ")}. The last number, ${int(rem)}, is the remainder.`, `<b>${sup(poly(Q))}</b>`],
        traps: [{ v: poly(wrong), msg: `Divide by ${int(a)}, the value that makes ${fac(a)} zero: the sign flips.` }] };
    }
    if (t === 1) {
      const a = nz(-4, 4), P = [nz(-3, 3), R(-6, 6), R(-6, 6), R(-9, 9)];
      const v = valAt(P, a), w = valAt(P, -a);
      return { q: `What is the remainder when P(x) = ${sup(poly(P))} is divided by ${fac(a)}?`, a: int(v), head: "Remainder theorem",
        steps: [`The remainder is P(${int(a)}), since ${fac(a)} is 0 at x = ${int(a)}.`, `P(${int(a)}) = ${subst(P, a)}`, `= <b>${int(v)}</b>`],
        traps: [{ v: w, msg: `Use x = ${int(a)}, the value that makes ${fac(a)} zero.` }] };
    }
    if (t === 2) {
      const a = nz(-3, 3), k = nz(-5, 5), c = R(-9, 9), e = -(a ** 3 + k * a * a + c * a);
      if (e === 0) return G.mhf4u2(tier);
      const kw = -(((-a) ** 3) + c * -a + e) / (a * a);
      return { q: `x ${a < 0 ? "+" : MINUS} ${Math.abs(a)} is a factor of P(x) = x³ + kx²${c ? ` ${c < 0 ? MINUS : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}x` : ""}${tail(e)}. Find k.`, a: String(k), head: "Factor theorem",
        steps: [`x ${a < 0 ? "+" : MINUS} ${Math.abs(a)} is a factor, so P(${int(a)}) = 0.`, `(${int(a)})³ + k(${int(a)})²${c ? ` ${c < 0 ? MINUS : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}(${int(a)})` : ""}${tail(e)} = 0, so ${a * a === 1 ? "" : a * a}k ${a ** 3 + c * a + e < 0 ? MINUS : "+"} ${Math.abs(a ** 3 + c * a + e)} = 0.`, `k = <b>${int(k)}</b>`],
        traps: Number.isInteger(kw) ? [{ v: kw, msg: `Use P(${int(a)}) = 0: x ${a < 0 ? "+" : MINUS} ${Math.abs(a)} is zero at x = ${int(a)}.` }] : [] };
    }
    if (t === 3) {
      // Factor a cubic with integer zeros.
      let rs; do { rs = [nz(-5, 5), R(-5, 5), R(-5, 5)]; } while (new Set(rs).size < 3);
      const P = fromRoots(rs), f = factors(rs);
      return { q: `Factor fully: P(x) = ${sup(poly(P))}`, a: f, kind: "expr", form: "factored", vars: ["x"], head: "Factoring a cubic",
        steps: [`Try values that divide the constant term ${int(P[3])}: P(${int(rs[0])}) = 0, so ${fac(rs[0])} is a factor.`, `Divide to get the quadratic ${sup(poly(fromRoots(rs.slice(1))))}, and factor it.`, `<b>${sup(f)}</b>`],
        traps: [{ v: factors(rs.map((r) => -r)), msg: "Watch the signs: if P(2) = 0, the factor is x − 2." }] };
    }
    if (t === 4) {
      let rs, P;
      if (tier === 3 && Math.random() < 0.5) {
        let p, q; do { p = R(1, 4); q = R(1, 5); } while (p === q);
        rs = [p, -p, q, -q]; P = mul([1, 0, -p * p], [1, 0, -q * q]);
      } else {
        do { rs = [R(-5, 5), R(-5, 5), R(-5, 5)]; } while (new Set(rs).size < 3);
        P = fromRoots(rs, tier === 1 ? 1 : pick([1, 1, 2, -1]));
      }
      return { q: `Solve ${sup(poly(P))} = 0.`, a: setOf(rs), kind: "set", head: "Solving polynomial equations",
        steps: [rs.length === 4 ? `It is a quadratic in x²: let u = x², and factor.` : `Find one zero by trying values that divide the constant term ${int(P[P.length - 1])}, then divide and factor the quadratic.`,
          `${sup(poly(P))} = ${co(P[0])}${sup(factors(rs))}`, `<b>${setOf(rs)}</b>`],
        traps: [{ v: setOf(rs.map((r) => -r)), msg: "Watch the signs: x − 3 = 0 gives x = 3." }] };
    }
    // Polynomial inequality.
    let rs; do { rs = [R(-5, 5), R(-5, 5), R(-5, 5)]; } while (new Set(rs).size < 3);
    rs.sort((p, q) => p - q);
    const L = pick([1, -1]), op = pick([">", "≥", "<", "≤"]), closed = op === "≥" || op === "≤";
    const ends = [-Infinity, ...rs, Infinity], sign = (i) => L * (-1) ** (3 - i);
    const want = (i) => OPS[op](sign(i)), other = (i) => !OPS[op](sign(i));
    const pick_ = (f, cl) => ends.slice(0, -1).map((lo, i) => ({ lo, hi: ends[i + 1], lc: cl, hc: cl })).filter((_, i) => f(i));
    const ans = ivl(pick_(want, closed)), comp = ivl(pick_(other, closed));
    const P = fromRoots(rs, L), shown = tier === 3 ? sup(poly(P)) : `${co(L)}${sup(factors(rs))}`;
    const word = op === ">" || op === "≥" ? "positive" : "negative";
    return { q: `Solve ${shown} ${op} 0. Give the answer in interval notation.`, a: ans, kind: "interval", head: "Polynomial inequalities", keys: ["≤", "≥", "∞", "∪"],
      steps: [`${tier === 3 ? `Factor: ${co(L)}${sup(factors(rs))}. ` : ""}The zeros ${rs.map(int).join(", ")} split the number line into 4 pieces.`,
        `Test a value in each piece. The sign is ${[0, 1, 2, 3].map((i) => (sign(i) > 0 ? "+" : MINUS)).join(", ")} from left to right.`, `Keep the ${word} pieces${closed ? ", with the zeros included" : ""}: <b>${ans}</b>`],
      traps: [{ v: comp, msg: `Those are the pieces where it is ${word === "positive" ? "negative" : "positive"}. Test a value in each piece.` }] };
  },

  // ------------------------------------------------------------ 3. Rational functions
  mhf4u3(tier) {
    const t = T(tier, [0, 1, 2, 3, 6], [0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 4, 5, 6]);
    if (t === 0) {
      let qs; do { qs = tier === 1 ? [R(-6, 6)] : [R(-6, 6), R(-6, 6)]; } while (new Set(qs).size < qs.length);
      let p; do { p = R(-6, 6); } while (qs.includes(p));
      const D = fromRoots(qs), N = lin(1, -p);
      return { q: `What are the vertical asymptotes of f(x) = ${br(N)}/${br(sup(poly(D)))}?`, a: setOf(qs), kind: "set", head: "Vertical asymptotes", N, D: poly(D),
        steps: [qs.length > 1 ? `Factor the denominator: ${factors(qs)}.` : `The denominator is 0 at x = ${int(qs[0])}.`, `The numerator is not 0 there, so nothing cancels.`, `<b>${setOf(qs)}</b>`],
        traps: [{ v: `x = ${int(p)}`, msg: "That's where the numerator is 0: an x-intercept, not an asymptote." }] };
    }
    if (t === 1) {
      const lower = tier === 3 && Math.random() < 0.4;
      if (lower) {
        const a = nz(-5, 5), b = R(-6, 6), D = [1, R(-5, 5), R(1, 9)];
        return { q: `What is the horizontal asymptote of f(x) = ${br(lin(a, b))}/${br(sup(poly(D)))}?`, a: "y = 0", kind: "eq", vars: XY, head: "Horizontal asymptotes",
          steps: ["Compare the degrees: 1 on top, 2 on the bottom.", "The bottom grows faster, so f(x) gets close to 0.", "<b>y = 0</b>"],
          traps: [{ v: `y = ${int(a)}`, msg: "The bottom has the higher degree, so the asymptote is y = 0." }] };
      }
      let a, b, c, d; do { a = nz(-6, 6); b = R(-6, 6); c = nz(-4, 4); d = R(-6, 6); } while (a * d === b * c || d === 0 || frac(a, c) === frac(b, d));
      const sq = tier === 3;
      const top = sq ? sup(poly([a, 0, b])) : lin(a, b), bot = sq ? sup(poly([c, d, 0])) : lin(c, d);
      return { q: `What is the horizontal asymptote of f(x) = ${br(top)}/${br(bot)}?`, a: `y = ${frac(a, c)}`, kind: "eq", vars: XY, head: "Horizontal asymptotes",
        steps: [`The degrees are equal (${sq ? 2 : 1} on top and bottom).`, `Divide the leading coefficients: ${int(a)} ÷ ${int(c)}.`, `<b>y = ${frac(a, c)}</b>`],
        traps: sq ? [] : [{ v: `y = ${frac(b, d)}`, msg: "Use the leading coefficients (the x terms), not the constants." }] };
    }
    if (t === 2) {
      let h, p, q; do { h = R(-5, 5); p = R(-5, 5); q = R(-5, 5); } while (h === p || h === q || p === q);
      const N = fromRoots([h, p]), D = fromRoots([h, q]);
      const y = frac(h - p, h - q);
      return { q: `f(x) = (${sup(poly(N))})/(${sup(poly(D))}). Where is the hole in the graph?`, a: pt(int(h), y), kind: "point", head: "Hole", N: poly(N), D: poly(D),
        steps: [`Factor: ${factors([h, p])} / (${factors([h, q])}). The factor ${fac(h)} cancels, so there is a hole at x = ${int(h)}.`, `What's left is ${fac(p)}/${fac(q)}. At x = ${int(h)}: (${int(h)} ${p < 0 ? "+" : MINUS} ${Math.abs(p)}) ÷ (${int(h)} ${q < 0 ? "+" : MINUS} ${Math.abs(q)}) = ${y}.`, `<b>${pt(int(h), y)}</b>`],
        traps: [{ v: pt(int(q), "0"), msg: `x = ${int(q)} is a vertical asymptote: the factor ${fac(q)} does not cancel. The hole is where a factor cancels.` }] };
    }
    if (t === 3) {
      const two = tier === 3;
      let qs; do { qs = two ? [R(-6, 6), R(-6, 6)] : [R(-6, 6)]; } while (new Set(qs).size < qs.length);
      qs.sort((x, y) => x - y);
      const b = R(-6, 6), D = fromRoots(qs);
      const f = two ? `1/${br(sup(poly(D)))}` : `${br(lin(1, b))}/${br(fac(qs[0]).replace(/^\(|\)$/g, ""))}`;
      if (!two && -b === qs[0]) return G.mhf4u3(tier);
      const ends = [-Infinity, ...qs, Infinity], ans = ivl(ends.slice(0, -1).map((lo, i) => ({ lo, hi: ends[i + 1] })));
      return { q: `What is the domain of f(x) = ${f}?`, a: ans, kind: "interval", head: "Domain of a rational function", keys: ["≠", "∞", "∪"],
        steps: [two ? `Factor the denominator: ${factors(qs)}.` : `The denominator is 0 at x = ${int(qs[0])}.`, `Leave out ${qs.map((q) => `x = ${int(q)}`).join(" and ")}: every other real number is allowed.`, `<b>${qs.map((q) => `x ≠ ${int(q)}`).join(", ")}</b>, that is ${ans}`],
        traps: two || b === 0 ? [] : [{ v: `x ≠ ${int(-b)}`, msg: "Only the denominator matters: leave out where the bottom is 0." }] };
    }
    if (t === 4) {
      let x0, p, k, m; do { x0 = R(-6, 6); p = R(-6, 6); k = pick([2, 3, -1, -2, 4]); m = k * (x0 - p) - x0; } while (x0 === p || m === -p || Math.abs(m) > 15);
      return { q: `Solve ${br(lin(1, m))}/${br(lin(1, -p))} = ${int(k)}.`, a: `x = ${int(x0)}`, kind: "set", head: "Rational equations",
        steps: [`Multiply both sides by (${lin(1, -p)}), with x ≠ ${int(p)}: ${lin(1, m)} = ${co(k)}(${lin(1, -p)}).`, `${lin(1, m)} = ${lin(k, -k * p)}, so ${lin(1 - k, 0)} = ${int(-k * p - m)}.`, `x = <b>${int(x0)}</b> (and ${int(x0)} ≠ ${int(p)}, so it works)`],
        traps: [] };
    }
    if (t === 5) {
      let a, b; do { a = R(-6, 6); b = R(-6, 6); } while (a === b);
      const op = pick([">", "≥", "<", "≤"]), eq = op === "≥" || op === "≤", lo = Math.min(a, b), hi = Math.max(a, b);
      const P = (l, h, lc, hc) => ({ lo: l, hi: h, lc, hc });
      const out = op === ">" || op === "≥";
      const mk = (closeB) => (out ? [P(-Infinity, lo, false, eq && (lo === a || closeB)), P(hi, Infinity, eq && (hi === a || closeB), false)] : [P(lo, hi, eq && (lo === a || closeB), eq && (hi === a || closeB))]);
      const ans = ivl(mk(false));
      const comp = ivl(out ? [P(lo, hi, eq && lo === a, eq && hi === a)] : [P(-Infinity, lo, false, eq && lo === a), P(hi, Infinity, eq && hi === a, false)]);
      const traps = [{ v: comp, msg: `Those are the pieces where it is ${out ? "negative" : "positive"}. Test a value in each piece.` }];
      if (eq) traps.push({ v: ivl(mk(true)), msg: `The function is undefined at x = ${int(b)} (a vertical asymptote), so that end is always open.` });
      return { q: `Solve ${br(lin(1, -a))}/${br(lin(1, -b))} ${op} 0. Give the answer in interval notation.`, a: ans, kind: "interval", head: "Rational inequalities", keys: ["≤", "≥", "∞", "∪"],
        steps: [`The top is 0 at x = ${int(a)}; the bottom is 0 at x = ${int(b)}. They split the number line into 3 pieces.`, `Test a value in each piece: it is positive outside, and negative between ${int(lo)} and ${int(hi)}.`,
          `${eq ? `x = ${int(a)} is included (the top is 0); x = ${int(b)} is not (undefined). ` : ""}<b>${ans}</b>`], traps };
    }
    // Pick the graph: y = a/(x − q) + c with its asymptotes.
    const a = pick([1, 2, 3, -1, -2]), q = nz(-4, 4), c = nz(-4, 4);
    const spec = (A, Q, C) => ({ x: [-8, 8], y: [-8, 8], step: 2, ystep: 2, asymptotes: [{ x: Q }, { y: C }], curves: [{ f: `${A}/(x-(${Q}))+(${C})` }] });
    const opts = [spec(a, q, c), spec(a, -q, c), spec(a, q, -c), spec(-a, q, c)];
    return { ...choose(opts.map((g) => ({ graph: g })), 0), q: `Which graph shows y = ${int(a)}/${fac(q)}${tail(c)}?`, head: "Graphing rational functions",
      steps: [`The vertical asymptote is where ${fac(q)} = 0: x = ${int(q)}.`, `As x gets large, ${int(a)}/${fac(q)} gets close to 0, so the horizontal asymptote is y = ${int(c)}.`,
        `a = ${int(a)} is ${a > 0 ? "positive: the branches are top-right and bottom-left of the asymptotes" : "negative: the branches are top-left and bottom-right"}.`], traps: [] };
  },

  // ------------------------------------------------------------ 4. Radian measure and trigonometric functions
  mhf4u4(tier) {
    const t = T(tier, [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6], [0, 2, 3, 4, 5, 6]);
    if (t === 0) {
      const deg = tier === 1 ? 30 * R(1, 12) : tier === 2 ? pick([30, 45, 60, 90]) * R(1, 6) : 15 * R(1, 24);
      if (deg > 360) return G.mhf4u4(tier);
      const g = gcd(deg, 180), n = deg / g, d = 180 / g, ans = piFrac(n, d);
      return { q: `Change ${deg}° to radians. Give the exact value, in terms of π.`, a: ans, kind: "num-exact", form: "exact", head: "Degrees to radians", rad: { n, d }, deg, keys: ["π"],
        steps: ["Multiply by π/180.", `${deg} × π/180 = ${deg}π/180`, `= <b>${ans}</b>`],
        traps: [{ v: deg, msg: "That's in degrees. Multiply by π/180 to get radians." }] };
    }
    if (t === 1) {
      const d = pick([2, 3, 4, 6, 9, 12]), n = R(1, 2 * d);
      if (gcd(n, d) !== 1) return G.mhf4u4(tier);
      const deg = (180 * n) / d;
      return { q: `Change ${piFrac(n, d)} radians to degrees.`, a: String(deg), head: "Radians to degrees",
        steps: ["Multiply by 180/π: the π cancels.", `${piFrac(n, d)} × 180/π = ${n === 1 ? "" : `${n} × `}180 ÷ ${d}`, `= <b>${deg}°</b>`], traps: [] };
    }
    if (t === 2) {
      const r = R(3, 15);
      if (tier === 3) {
        const deg = pick([20, 40, 50, 70, 80, 100, 110, 130, 140, 160]), a = (r * deg * Math.PI) / 180;
        return { q: `A circle has radius ${r} cm. Find the length of the arc cut off by a central angle of ${deg}°. Use a calculator. Round to 1 decimal place.`, a: fix(a, 1), head: "Arc length",
          steps: [`Change the angle to radians: θ = ${deg}π/180 = ${piFrac(deg, 180)}.`, `a = rθ = ${r} × ${piFrac(deg, 180)} = ${piFrac(r * deg, 180)}. Type ${r} × ${deg}π ÷ 180 into the calculator.`, `≈ <b>${fix(a, 1)} cm</b>`],
          traps: [{ v: r * deg, msg: `Change ${deg}° to radians first: a = rθ only works with θ in radians.` }] };
      }
      if (Math.random() < 0.5) {
        const th = pick([0.5, 1.2, 1.5, 2, 2.5, 0.8, 3]), a = +(r * th).toFixed(4);
        return { q: `A circle has radius ${r} cm. Find the length of the arc cut off by a central angle of ${th} radians.`, a: dec(a, 4), head: "Arc length",
          steps: ["a = rθ, with θ in radians.", `a = ${r} × ${th}`, `= <b>${dec(a, 4)} cm</b>`], traps: [] };
      }
      const d = pick([2, 3, 4, 6]), n = R(1, 2 * d - 1);
      return { q: `A circle has radius ${r} cm. Find the exact length of the arc cut off by a central angle of ${piFrac(n, d)}, in terms of π.`, a: piFrac(r * n, d), kind: "num-exact", form: "exact", head: "Arc length", keys: ["π"],
        steps: ["a = rθ, with θ in radians.", `a = ${r} × ${piFrac(n, d)}`, `= <b>${piFrac(r * n, d)} cm</b>`], traps: [] };
    }
    if (t === 3) {
      const fs = tier === 3 ? ["sin", "cos", "tan", "sec", "csc", "cot"] : ["sin", "cos", "tan"];
      const f = pick(fs), d = pick([6, 4, 3]), n = tier === 1 ? 1 : R(1, 2 * d - 1);
      const x = (n * Math.PI) / d, v = TRIGF[f](x), s = exact(v);
      if (!s || Math.abs(v) > 1e6 || gcd(n, d) !== 1) return G.mhf4u4(tier);
      const rx = x % Math.PI, ref = piFrac(Math.round((Math.min(rx, Math.PI - rx) * d) / Math.PI), d);
      const qd = quad(x), neg = exact(-v);
      return { q: `Find the exact value of ${f}(${piFrac(n, d)}).`, a: s, kind: "num-exact", form: "exact", head: "Special angles in radians", keys: ["√"],
        steps: [`${piFrac(n, d)} is in quadrant ${qd}, with reference angle ${ref}.`, `By CAST, ${f} is ${v > 0 ? "positive" : v < 0 ? "negative" : "0"} there.`, `${f}(${piFrac(n, d)}) = <b>${s}</b>`],
        traps: v !== 0 && neg ? [{ v: neg, msg: `Check the sign: in quadrant ${qd}, ${f} is ${v > 0 ? "positive" : "negative"} (CAST).` }] : [] };
    }
    if (t === 4) {
      const f = pick(["sin", "cos"]), a = nz(-4, 4), c = R(-3, 3);
      const kk = tier === 3 ? pick([[1, 2], [1, 3], [3, 2], [2, 1], [4, 1]]) : [pick([2, 3, 4, 6]), 1];
      const [kn, kd] = kk, kx = kd === 1 ? `${kn}x` : `${kn === 1 ? "" : kn}x/${kd}`;
      const y = `y = ${co(a)}${f}(${kx})${tail(c)}`;
      if (Math.random() < 0.6) {
        const per = piFrac(2 * kd, kn);
        return { q: `What is the period of ${y}? Give the exact value, in terms of π.`, a: per, kind: "num-exact", form: "exact", head: "Period in radians", keys: ["π"],
          steps: [`k = ${kd === 1 ? kn : `${kn}/${kd}`}.`, `The period is 2π ÷ k = 2π ÷ ${kd === 1 ? kn : `(${kn}/${kd})`}.`, `= <b>${per}</b>`],
          traps: [{ v: kn / kd, msg: "The period is 2π ÷ k, not k." }, { v: (360 * kd) / kn, msg: "That's the period in degrees. In radians it's 2π ÷ k." }] };
      }
      return { q: `What is the amplitude of ${y}?`, a: String(Math.abs(a)), head: "Amplitude",
        steps: ["The amplitude is |a|, half the distance from the minimum to the maximum.", `a = ${int(a)}`, `<b>${Math.abs(a)}</b>`],
        traps: [{ v: 2 * Math.abs(a), msg: "That's the whole height from minimum to maximum. The amplitude is half of it." }] };
    }
    if (t === 5) {
      // The equation from a graph, x in radians.
      const f = pick(["sin", "cos"]), a = pick([1, 2, 3, -1, -2]), c = R(-2, 2), k = tier === 3 ? pick([1, 2, 0.5]) : pick([1, 2]);
      const kx = k === 1 ? "x" : k === 2 ? "2x" : "x/2", xmax = k === 0.5 ? 4 * Math.PI : 2 * Math.PI;
      const model = `y = ${co(a)}${f}(${kx})${tail(c)}`, A = Math.abs(a);
      const fig = { graph: { x: [0, xmax], y: [c - A - 1, c + A + 1], xpi: k === 0.5 ? 1 : 2, ystep: 1, angle: "rad", curves: [{ f: `${a}*${f}(${k}*x)+(${c})` }] } };
      const other = k === 1 ? null : k === 2 ? "x/2" : "2x";
      return { q: `Write an equation for this graph, as y = a ${f}(kx) + c, with x in radians.`, a: model, kind: "eq", vars: XY, angle: "rad", fig, head: "Equation from a graph (radians)", keys: ["sin", "cos", "π"],
        steps: [`The middle line is y = ${int(c)}, and the amplitude is ${A}${a < 0 ? (f === "sin" ? "; it goes down first, so a is negative" : "; it starts at a minimum, so a is negative") : ""}.`,
          `One cycle takes ${k === 1 ? "2π" : k === 2 ? "π" : "4π"}, so k = 2π ÷ ${k === 1 ? "2π" : k === 2 ? "π" : "4π"} = ${k === 0.5 ? "1/2" : k}.`, `<b>${model}</b>`],
        traps: other ? [{ v: `y = ${co(a)}${f}(${other})${tail(c)}`, msg: "Count how many cycles fit in 2π: that number is k, and the period is 2π ÷ k." }] : [] };
    }
    // Calculator in radian mode.
    const f = pick(["sin", "cos", "tan"]), x = pick([0.4, 0.7, 1.2, 1.9, 2.5, 3.6, 4.1, 5.3, 0.9, 2.2]);
    const val = TRIGF[f](x), degVal = TRIGF[f]((x * Math.PI) / 180);
    const traps = Math.abs(degVal - val) >= 0.02 ? [{ v: +degVal.toFixed(2), msg: RADMODE }] : [];
    return { q: `Use a calculator in radian mode. Find ${f}(${x}). Round to 2 decimal places.`, a: fix(val, 2), kind: "set", head: "Trig values on a calculator", calc: { val, degVal },
      steps: ["Set the calculator to RAD: here x is in radians.", `${f}(${x})`, `≈ <b>${fix(val, 2)}</b>`], traps };
  },

  // ------------------------------------------------------------ 5. Trigonometric identities and equations
  mhf4u5(tier) {
    const t = T(tier, [0, 1, 3], [0, 1, 2, 3], [0, 1, 2, 3]);
    if (t === 0) {
      // Compound angles from special angles.
      const SPLIT = [[15, 45, -30], [75, 45, 30], [105, 60, 45], [165, 135, 30], [195, 150, 45], [255, 210, 45], [285, 240, 45], [345, 300, 45], [15, 60, -45], [105, 135, -30]];
      const [A, p, q] = pick(SPLIT), f = pick(tier === 1 ? ["sin", "cos"] : ["sin", "cos", "tan"]);
      const rad = tier > 1 && Math.random() < 0.6;
      const v = TRIGF[f]((A * Math.PI) / 180), s = exact(v);
      const name = rad ? `${f}(${piFrac(A, 180)})` : `${f} ${A}°`, pn = rad ? piFrac(p, 180) : `${p}°`, qn = rad ? piFrac(Math.abs(q), 180) : `${Math.abs(q)}°`;
      const op = q < 0 ? MINUS : "+";
      const S = (d) => exact(Math.sin((d * Math.PI) / 180)), C = (d) => exact(Math.cos((d * Math.PI) / 180));
      const formula = f === "sin" ? `sin(a ${op} b) = sin a cos b ${op} cos a sin b` : f === "cos" ? `cos(a ${op} b) = cos a cos b ${q < 0 ? "+" : MINUS} sin a sin b` : `tan(a ${op} b) = (tan a ${op} tan b) ÷ (1 ${q < 0 ? "+" : MINUS} tan a tan b)`;
      const sub = f === "sin" ? `(${S(p)})(${C(Math.abs(q))}) ${op} (${C(p)})(${S(Math.abs(q))})` : f === "cos" ? `(${C(p)})(${C(Math.abs(q))}) ${q < 0 ? "+" : MINUS} (${S(p)})(${S(Math.abs(q))})` : "simplify, and rationalize the denominator";
      const naive = f === "tan" ? null : `${f === "sin" ? S(p) : C(p)} ${op} ${f === "sin" ? S(Math.abs(q)) : C(Math.abs(q))}`;
      return { q: `Find the exact value of ${name}.`, a: s, kind: "num-exact", form: "exact", head: "Compound angles", keys: ["√"],
        steps: [`${rad ? piFrac(A, 180) : `${A}°`} = ${pn} ${op} ${qn}.`, `${formula}: ${sub}.`, `= <b>${s}</b>`],
        traps: naive ? [{ v: naive, msg: `${f}(a ${op} b) isn't ${f} a ${op} ${f} b. Use the compound angle formula.` }] : [] };
    }
    if (t === 1) {
      const [p, q, h] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
      const giveSin = Math.random() < 0.5;
      // Quadrant II when sin is given (cos < 0); quadrant III or IV when cos is given.
      const qd = giveSin ? 2 : pick([3, 4]);
      const sn = giveSin ? p : qd === 3 ? -p : -p, cn = giveSin ? -q : qd === 3 ? -q : q;
      const ask = tier === 1 ? "sin" : pick(["sin", "cos"]);
      const num = ask === "sin" ? 2 * sn * cn : cn * cn - sn * sn, ans = frac(num, h * h);
      const given = giveSin ? `sin x = ${frac(sn, h)}` : `cos x = ${frac(cn, h)}`;
      const traps = ask === "sin" ? [{ v: frac(-num, h * h), msg: `In quadrant ${qd}, ${giveSin ? "cos" : "sin"} x is ${giveSin ? "negative" : sn < 0 ? "negative" : "positive"}: check its sign.` },
        { v: frac(2 * (giveSin ? sn : cn), h), msg: `sin 2x is 2 sin x cos x, not 2 ${giveSin ? "sin" : "cos"} x.` }] : [];
      return { q: `${given}, and x is in quadrant ${qd}. Find the exact value of ${ask} 2x.`, a: ans, kind: "num-exact", form: "exact", head: "Double angles",
        steps: [`From the ${p}-${q}-${h} triangle: ${giveSin ? `cos x = ${frac(cn, h)}` : `sin x = ${frac(sn, h)}`} (the sign from quadrant ${qd}).`,
          ask === "sin" ? `sin 2x = 2 sin x cos x = 2(${frac(sn, h)})(${frac(cn, h)})` : `cos 2x = cos²x − sin²x = (${frac(cn, h)})² − (${frac(sn, h)})²`, `= <b>${ans}</b>`], traps };
    }
    if (t === 2) {
      const SIMP = [["2sin x cos x", "sin(2x)", [["2sin x", "sin 2x is 2 sin x cos x: the 2 and both ratios make sin 2x."]]], ["sec x cos x", "1"], ["(1 − cos(2x))/(2sin x)", "sin x"],
        ["cos^2 x − sin^2 x", "cos(2x)"], ["tan x cos x", "sin x"], ["(1 − cos^2 x)/sin x", "sin x"], ["sin x/tan x", "cos x"], ["1 + tan^2 x", "sec^2 x", [["1", "1 + tan²x is sec²x; sin²x + cos²x is the one that equals 1."]]],
        ["csc x sin x", "1"], ["(sec^2 x − 1)/tan x", "tan x"], ["sin x csc x + cot^2 x", "csc^2 x"], ["cos x tan x + sin x", "2sin x"], ["2cos^2 x − 1", "cos(2x)"],
        ["sin(2x)/(2cos x)", "sin x"], ["1 − 2sin^2 x", "cos(2x)"], ["cot x sin x", "cos x"], ["sin^2 x + cos^2 x + tan^2 x", "sec^2 x"]];
      const [e, m, tr = []] = pick(tier === 1 ? SIMP.slice(0, 9) : SIMP);
      return { q: `Simplify to a single trig ratio (or a number): ${sup(e)}`, a: m, kind: "expr", form: "one-ratio", vars: ["x"], angle: "rad", head: "Simplifying with identities", keys: ["sin", "cos", "tan", "sec", "csc", "cot"],
        steps: ["Write everything in sin and cos, or use sin²x + cos²x = 1, 1 + tan²x = sec²x, sin 2x = 2 sin x cos x and cos 2x = cos²x − sin²x.", `${sup(e)} = ${sup(m)}`, `<b>${sup(m)}</b>`],
        traps: tr.map(([v, msg]) => ({ v, msg })) };
    }
    // Solve on 0 ≤ x ≤ 2π.
    const EQS = [
      [1, "2sin x − 1"], [1, "2sin x + 1"], [1, "2cos x − 1"], [1, "2cos x + 1"], [1, "√2 sin x − 1"], [1, "√2 cos x + 1"], [1, "2sin x − √3"], [1, "2cos x + √3"], [1, "sin x + 1"], [1, "cos x − 1"],
      [2, "tan x − 1"], [2, "tan x + 1"], [2, "tan x − √3"], [2, "√3 tan x − 1"],
      [2, "2sin^2 x − sin x − 1"], [2, "2cos^2 x − 3cos x + 1"], [2, "2sin^2 x − 1"], [2, "4cos^2 x − 3"], [2, "tan^2 x − 1"], [3, "2sin^2 x + sin x"], [3, "cos^2 x − cos x"],
      [3, "sin 2x − sin x"], [3, "2sin x cos x − cos x"], [3, "cos 2x + cos x"], [3, "2sin 2x − √3"], [3, "2cos^2 x + 3sin x − 3"]];
    const [, lhs] = pick(EQS.filter(([lv]) => lv <= tier && (tier === 1 || lv >= tier - 1)));
    const sols = [];
    for (let k = 0; k <= 24; k++) {
      const x = (k * Math.PI) / 12, v = evalTrig(lhs, x);
      if (Number.isFinite(v) && Math.abs(v) < 1e-9) sols.push(k);
    }
    if (!sols.length) return G.mhf4u5(tier);
    const ans = sols.map((k) => piFrac(k, 12)).join(", ");
    const traps = [{ v: sols.map((k) => 15 * k).join(", "), msg: "Give the angles in radians: 30° is π/6." }];
    if (sols.length > 1) traps.push({ v: piFrac(sols[0], 12), msg: "There's more than one: use CAST to find every angle between 0 and 2π." });
    return { q: `Solve for 0 ≤ x ≤ 2π. Give exact answers. ${sup(lhs)} = 0`, a: ans, kind: "set", form: "exact", head: "Solving trig equations", eqf: lhs, keys: ["π", ","],
      steps: [/\^2|2x/.test(lhs) ? "Write it in one ratio (use an identity if there's a 2x), then factor like a quadratic." : "Get the ratio on its own.",
        "Find the reference angle, then use CAST for every angle in 0 ≤ x ≤ 2π with that sign.", `<b>x = ${ans}</b>`], traps };
  },
  // ------------------------------------------------------------ 6. Exponential and logarithmic functions
  mhf4u6(tier) {
    const t = T(tier, [0, 1, 2, 5, 6], [0, 1, 2, 3, 4, 5, 6], [0, 2, 3, 4, 5, 6]);
    if (t === 0) {
      if (tier === 3 && Math.random() < 0.5) {
        const [b, x, n, d] = pick([[4, 8, 3, 2], [8, 4, 2, 3], [9, 27, 3, 2], [27, 9, 2, 3], [16, 8, 3, 4], [8, 16, 4, 3], [4, 32, 5, 2], [25, 125, 3, 2]]);
        return { q: `Evaluate ${lg(b)} ${x}.`, a: frac(n, d), head: "Evaluating logs", logv: { b, x },
          steps: [`Write both as powers of the same base: ${b} = ${baseOf(b)} and ${x} = ${baseOf(x)}.`, `${lg(b)} ${x} asks: ${b} to what power is ${x}? (${baseOf(b)})^y = ${baseOf(x)}.`, `y = <b>${frac(n, d)}</b>`],
          traps: [] };
      }
      const b = pick(tier === 1 ? [2, 3, 10] : [2, 3, 4, 5, 10]), e = tier === 1 ? R(1, 5) : R(-3, 5);
      if (b ** e > 100000 || e === 0) return G.mhf4u6(tier);
      const x = b ** e, xs = e < 0 ? `1/${b ** -e}` : String(x);
      if (tier > 1 && Math.random() < 0.25) {
        const k = R(2, 6);
        return { q: `Evaluate ln e${supN(k)}.`, a: String(k), head: "Evaluating logs", logv: { b: Math.E, x: Math.E ** k },
          steps: ["ln means log base e.", `ln e${supN(k)} asks: e to what power is e${supN(k)}?`, `<b>${k}</b>`], traps: [] };
      }
      return { q: `Evaluate ${lg(b)} ${xs}.`, a: int(e), head: "Evaluating logs", logv: { b, x },
        steps: [`${lg(b)} ${xs} asks: ${b} to what power is ${xs}?`, `${b}${supN(e)} = ${xs}`, `<b>${int(e)}</b>`],
        traps: e > 1 ? [{ v: x / b, msg: `It asks for the power: ${b} to what power is ${x}? Not ${x} ÷ ${b}.` }] : [] };
    }
    if (t === 1) {
      const b = pick([2, 3, 5, 10]), e = R(2, 4), x = b ** e, toLog = Math.random() < 0.5;
      const L = (bb, xx, yy) => `${lg(bb)} ${xx} = ${yy}`;
      if (toLog) {
        const opts = [...new Set([L(b, x, e), L(e, x, b), L(b, e, x), L(x, b, e), L(x, e, b), L(e, b, x)])].slice(0, 4);
        return { ...choose(opts, 0), q: `Which is ${b}${supN(e)} = ${x} written in logarithmic form?`, head: "Exponential and log form",
          steps: ["b<sup>y</sup> = x is the same as log_b x = y.", `The base is ${b} and the exponent is ${e}.`, `<b>${L(b, x, e)}</b>`], traps: [] };
      }
      const E = (bb, yy, xx) => `${bb}${supN(yy)} = ${xx}`;
      const opts = [...new Set([E(b, e, x), E(e, b, x), E(x, e, b), E(b, x, e), E(e, x, b), E(x, b, e)])].slice(0, 4);
      return { ...choose(opts, 0), q: `Which is ${L(b, x, e)} written in exponential form?`, head: "Exponential and log form",
        steps: ["log_b x = y is the same as b<sup>y</sup> = x.", `The base is ${b}, and the log (${e}) is the exponent.`, `<b>${E(b, e, x)}</b>`], traps: [] };
    }
    if (t === 2) {
      const L = tier === 3 ? pick(["log", "ln", "log_2"]) : "log", m = R(1, 4), n = R(1, 4), three = tier > 1 && Math.random() < 0.5, p = R(1, 3);
      const cf = (c) => (c === 1 ? "" : String(c)), pw = (v, c) => (c === 1 ? v : `${v}^${c}`);
      const shownL = L === "log_2" ? lg(2) : L;
      const sumTxt = `${cf(m)}${shownL} x + ${cf(n)}${shownL} y${three ? ` − ${cf(p)}${shownL} z` : ""}`;
      const inside = three ? `(${pw("x", m)}${pw("y", n)})/${pw("z", p)}` : `${pw("x", m)}${pw("y", n)}`;
      const model = `${L}(${inside})`;
      return { q: `Write as a single logarithm: ${sup(sumTxt)}`, a: model, kind: "expr", form: "one-log", vars: ["x", "y", "z"], head: "Log laws: one logarithm", keys: ["log", "ln", "log_"],
        steps: ["A number in front becomes a power: n log x = log(xⁿ).", `Adding logs multiplies inside${three ? "; subtracting divides" : ""}.`, `<b>${sup(model)}</b>`],
        traps: [{ v: `${L}(${pw("x", m)} + ${pw("y", n)})`, msg: "log x + log y is log(xy), not log(x + y)." }] };
    }
    if (t === 3) {
      const m = R(2, 5), n = R(1, 4), p = R(1, 3);
      const inside = `(x^${m}${n === 1 ? "y" : `y^${n}`})/${p === 1 ? "z" : `z^${p}`}`;
      const model = `${m}log x + ${n === 1 ? "" : n}log y − ${p === 1 ? "" : p}log z`;
      return { q: `Expand, using the log laws: log(${sup(inside)})`, a: model, kind: "expr", form: "expand-log", vars: ["x", "y", "z"], head: "Log laws: expanding", keys: ["log"],
        steps: ["log of a product: add the logs; log of a quotient: subtract.", "A power comes down in front: log(xⁿ) = n log x.", `<b>${model}</b>`],
        traps: [{ v: `${m}log x + ${n === 1 ? "" : n}log y + ${p === 1 ? "" : p}log z`, msg: "Dividing by z means subtracting log z." }] };
    }
    if (t === 4) {
      let b, x; do { b = pick([3, 5, 6, 7, 2]); x = R(5, 90); } while (Number.isInteger(Math.log(x) / Math.log(b) + 1e-12) || Math.abs(Math.round(Math.log(x) / Math.log(b)) - Math.log(x) / Math.log(b)) < 1e-9);
      const v = Math.log(x) / Math.log(b), w = Math.log10(x) - Math.log10(b);
      return { q: `Use a calculator. Find ${lg(b)} ${x}. Round to 2 decimal places.`, a: fix(v, 2), kind: "set", head: "Change of base",
        steps: [`Change of base: ${lg(b)} ${x} = log ${x} ÷ log ${b}.`, `Type log(${x}) ÷ log(${b}) into the calculator, with every digit.`, `≈ <b>${fix(v, 2)}</b>`],
        traps: Math.abs(w - v) > 0.01 ? [{ v: +w.toFixed(2), msg: `Change of base divides: log ${x} ÷ log ${b}, not log ${x} − log ${b}.` }] : [] };
    }
    if (t === 5) {
      const d = nz(-6, 6), c = R(-4, 4), b = pick([2, 3, 10]);
      const f = `y = ${b === 10 ? "log" : lg(b)}(${lin(1, -d)})${tail(c)}`;
      return { q: `What is the domain of ${f}?`, a: `x > ${int(d)}`, kind: "interval", head: "Domain of a log function", keys: ["≤", "≥", "∞"],
        steps: ["You can only take the log of a positive number.", `${lin(1, -d)} > 0, so x > ${int(d)}.`, `<b>x > ${int(d)}</b>, that is (${int(d)}, ∞)`],
        traps: [{ v: `(${int(-d)}, ∞)`, msg: `${lin(1, -d)} > 0 gives x > ${int(d)}: check the sign.` }, { v: `y > ${int(c)}`, msg: "That's about y. The domain is the x-values allowed." }] };
    }
    // Pick the graph: y = log_2(x − d) + c with its asymptote.
    const d = nz(-4, 4), c = nz(-3, 3), s = pick([1, -1]);
    const spec = (S, D, C) => ({ x: [-6, 10], y: [-6, 6], step: 2, ystep: 2, asymptotes: [{ x: D }], curves: [{ f: `${S}*log_2(x-(${D}))+(${C})` }] });
    const opts = [spec(s, d, c), spec(s, -d, c), spec(s, d, -c), spec(-s, d, c)];
    return { ...choose(opts.map((g) => ({ graph: g })), 0), q: `Which graph shows y = ${s < 0 ? MINUS : ""}${lg(2)}(${lin(1, -d)})${tail(c)}?`, head: "Graphing log functions",
      steps: [`The vertical asymptote is where ${lin(1, -d)} = 0: x = ${int(d)}.`, `The point (1, 0) on y = ${lg(2)} x moves to (${int(1 + d)}, ${int(c)}).`, s < 0 ? "The minus in front reflects it in the x-axis: it goes down to the right." : "It rises slowly to the right."], traps: [] };
  },

  // ------------------------------------------------------------ 7. Logarithmic equations and applications
  mhf4u7(tier) {
    const t = T(tier, [0, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3]);
    if (t === 0 || t === 1) {
      let b, c; do { b = pick([2, 3, 5, 7]); c = R(5, 60); } while (Math.abs(Math.log(c) / Math.log(b) - Math.round(Math.log(c) / Math.log(b))) < 1e-9);
      const shift = tier === 3 ? pick([0, 1, -2]) : 0, two = tier === 3 && shift === 0;
      const ex = two ? "2x" : shift === 0 ? "x" : `x ${shift < 0 ? "+" : MINUS} ${Math.abs(shift)}`;
      const exact = two ? `log ${c}/(2log ${b})` : `log ${c}/log ${b}${shift ? ` ${shift > 0 ? "+" : MINUS} ${Math.abs(shift)}` : ""}`;
      const v = (two ? Math.log(c) / (2 * Math.log(b)) : Math.log(c) / Math.log(b)) + shift;
      const eq = `${b}<sup>${ex}</sup> = ${c}`;
      const st = [`Take the log of both sides: ${two ? "2x" : shift ? `(${ex})` : "x"} log ${b} = log ${c}.`, `${two ? "2x" : ex} = log ${c} ÷ log ${b}${two ? ", so x = log " + c + " ÷ (2 log " + b + ")" : shift ? `, so x = log ${c} ÷ log ${b} ${shift > 0 ? "+" : MINUS} ${Math.abs(shift)}` : ""}.`];
      if (t === 0) {
        return { q: `Solve ${eq}. Give the exact answer, using logarithms.`, a: exact, kind: "num-exact", form: "exact", head: "Exponential equations (exact)", keys: ["log", "ln"],
          steps: [...st, `<b>x = ${exact}</b>`],
          traps: two || shift ? [] : [{ v: `log ${c} − log ${b}`, msg: `Divide: x = log ${c} ÷ log ${b}, not log ${c} − log ${b}.` }] };
      }
      const w = Math.log10(c) - Math.log10(b) + shift;
      return { q: `Solve ${eq}. Use a calculator. Round to 2 decimal places.`, a: fix(v, 2), kind: "set", head: "Exponential equations", keys: ["log", "ln"],
        steps: [...st, `Type it into the calculator with every digit: ≈ <b>${fix(v, 2)}</b>`],
        traps: two || Math.abs(w - v) < 0.01 ? [] : [{ v: +w.toFixed(2), msg: `Divide: log ${c} ÷ log ${b}, not log ${c} − log ${b}.` }] };
    }
    if (t === 2) {
      if (tier === 1) {
        const b = pick([2, 3, 10]), n = R(1, 3), a = R(-6, 6), x0 = b ** n - a;
        return { q: `Solve ${b === 10 ? "log" : lg(b)}(${lin(1, a)}) = ${n}.`, a: `x = ${int(x0)}`, kind: "set", head: "Log equations",
          steps: [`Write it in exponential form: ${lin(1, a)} = ${b}${supN(n)} = ${b ** n}.`, `x = ${b ** n}${tail(-a)}`, `<b>x = ${int(x0)}</b>`], traps: [] };
      }
      // log_b x + log_b(x − k) = n, with one root rejected.
      const [b, n, P] = pick([[2, 3, 8], [2, 4, 16], [3, 2, 9], [3, 3, 27], [10, 2, 100], [2, 5, 32], [5, 2, 25], [6, 1, 6], [2, 1, 2], [3, 1, 3]]);
      const pairs = []; for (let q = 1; q * q < P; q++) if (P % q === 0) pairs.push([P / q, q]);
      if (!pairs.length) return G.mhf4u7(tier);
      const [p, q] = pick(pairs), k = p - q, L = b === 10 ? "log" : lg(b);
      const EXTR = `Check it in the original equation: ${L}(${int(-q)}) is undefined (log of a negative number), so x = ${int(-q)} is rejected.`;
      return { q: `Solve ${L} x + ${L}(x − ${k}) = ${n}.`, a: `x = ${p}`, kind: "set", head: "Log equations", extr: -q,
        steps: [`Combine: ${L}(x(x − ${k})) = ${n}, so x² − ${k === 1 ? "" : k}x = ${P}.`, `x² − ${k === 1 ? "" : k}x − ${P} = 0, so (x − ${p})(x + ${q}) = 0: x = ${p} or x = ${int(-q)}.`, `x = ${int(-q)} makes ${L}(${int(-q)}) undefined, so reject it. <b>x = ${p}</b>`],
        traps: [{ v: `x = ${p}, x = ${int(-q)}`, msg: EXTR }, { v: `x = ${int(-q)}`, msg: EXTR }] };
    }
    // Applications.
    const kind = T(tier, [0, 2, 3], [0, 1, 2, 3, 4], [0, 1, 4]);
    if (kind === 0) {
      const r = pick([2, 3, 4, 5, 6, 8, 2.5, 3.5]), v = Math.log(2) / Math.log(1 + r / 100);
      return { q: `An investment grows by ${r}% a year. How many years does it take to double? Use a calculator. Round to 1 decimal place.`, a: fix(v, 1), head: "Doubling time",
        steps: [`2 = (1 + ${dec(r / 100, 3)})ᵗ, so t = log 2 ÷ log ${dec(1 + r / 100, 3)}.`, "Type it in with every digit.", `≈ <b>${fix(v, 1)} years</b>`],
        traps: [{ v: +fix(100 / r, 1), msg: "That's simple growth. Compound growth: solve 2 = (1 + r)ᵗ with logs." }] };
    }
    if (kind === 1) {
      const h = pick([5, 8, 12, 20, 30]), A0 = pick([100, 200, 500, 800]), A = pick([10, 25, 40, 60, 75]), v = (h * Math.log(A / A0)) / Math.log(0.5);
      if (A >= A0) return G.mhf4u7(tier);
      return { q: `A substance has a half-life of ${h} years. How long does it take ${A0} g to decay to ${A} g? Use a calculator. Round to 1 decimal place.`, a: fix(v, 1), head: "Half-life: solving for time",
        steps: [`${A} = ${A0}(1/2)^(t/${h}), so (1/2)^(t/${h}) = ${A} ÷ ${A0}.`, `t = ${h} × log(${A} ÷ ${A0}) ÷ log(0.5)`, `≈ <b>${fix(v, 1)} years</b>`], traps: [] };
    }
    if (kind === 2) {
      const m = pick([1, 2, 3, 4, 5, 6, 7, 8, 9]), k = R(2, 11), v = -Math.log10(m * 10 ** -k);
      return { q: `A solution has [H⁺] = ${m === 1 ? "" : `${m} × `}10${supN(-k)} mol/L. What is its pH? (pH = −log[H⁺].) Use a calculator. Round to 1 decimal place.`, a: fix(v, 1), head: "pH",
        steps: [`pH = −log(${m === 1 ? "" : `${m} × `}10${supN(-k)})`, ...(m === 1 ? [] : [`= ${k} − log ${m}`]), `≈ <b>${fix(v, 1)}</b>`], traps: [] };
    }
    if (kind === 3) {
      let m1, m2; do { m1 = R(3, 9); m2 = R(2, 8); } while (m1 - m2 < 1 || m1 - m2 > 4);
      return { q: `How many times as intense is a magnitude ${m1} earthquake as a magnitude ${m2} earthquake?`, a: String(10 ** (m1 - m2)), head: "Richter scale",
        steps: [`Each step up the scale is 10 times as intense. The difference is ${m1} − ${m2} = ${m1 - m2}.`, `10${supN(m1 - m2)}`, `= <b>${10 ** (m1 - m2)}</b>`],
        traps: [{ v: 10 * (m1 - m2), msg: `Each step multiplies by 10: it's 10${supN(m1 - m2)}, not 10 × ${m1 - m2}.` }, ...(m1 - m2 > 1 ? [{ v: m1 - m2, msg: "That's the difference in magnitude. Each step multiplies the intensity by 10." }] : [])] };
    }
    let d1, d2; do { d1 = 10 * R(4, 12); d2 = 10 * R(2, 10); } while (d1 - d2 < 10 || d1 - d2 > 40);
    return { q: `Sound level is β = 10 log(I/I₀) decibels. How many times as intense is ${/^8/.test(String(d1)) ? "an" : "a"} ${d1} dB sound as a ${d2} dB sound?`, a: String(10 ** ((d1 - d2) / 10)), head: "Decibels",
      steps: [`Every 10 dB is 10 times as intense. ${d1} − ${d2} = ${d1 - d2} dB.`, `10^(${d1 - d2} ÷ 10) = 10${supN((d1 - d2) / 10)}`, `= <b>${10 ** ((d1 - d2) / 10)}</b>`],
      traps: [{ v: d1 - d2, msg: "That's the difference in decibels. Every 10 dB multiplies the intensity by 10." }] };
  },

  // ------------------------------------------------------------ 8. Rates of change
  mhf4u8(tier) {
    const t = T(tier, [0, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3]);
    if (t === 0) {
      const expo = tier === 3 && Math.random() < 0.4;
      const cs = expo ? null : tier === 1 ? [nz(-3, 3), R(-6, 6), R(-9, 9)] : [nz(-2, 2), R(-4, 4), R(-6, 6), R(-9, 9)];
      const f = expo ? (x) => 2 ** x : (x) => valAt(cs, x), name = expo ? "2ˣ" : sup(poly(cs));
      let a, b; do { a = R(-3, 3); b = R(-2, 5); } while (b <= a || (expo && a < 0));
      const fa = f(a), fb = f(b), ans = frac(fb - fa, b - a);
      const traps = [{ v: fb - fa, msg: `Divide the change in y by the change in x (${b} − ${par(a)} = ${b - a}).` }];
      if (fb !== fa) traps.push({ v: frac(b - a, fb - fa), msg: "That's upside down: the rate is Δy ÷ Δx." });
      if (Number.isInteger((fa + fb) / 2)) traps.push({ v: (fa + fb) / 2, msg: "That's the average of the two y-values. The rate is (f(b) − f(a)) ÷ (b − a)." });
      return { q: `f(x) = ${name}. Find the average rate of change from x = ${int(a)} to x = ${int(b)}.`, a: ans, head: "Average rate of change",
        steps: [`f(${int(b)}) = ${int(fb)} and f(${int(a)}) = ${int(fa)}.`, `(${int(fb)} − ${par(fa)}) ÷ (${int(b)} − ${par(a)}) = ${int(fb - fa)} ÷ ${b - a}`, `= <b>${ans}</b>`], traps: traps.filter((x) => typeof x.v === "string" || Number.isFinite(x.v)) };
    }
    if (t === 1) {
      const expo = tier === 3 && Math.random() < 0.4;
      const cs = [nz(-3, 3), R(-5, 5), R(-6, 6)], f = expo ? (x) => 3 ** x : (x) => valAt(cs, x), name = expo ? "3ˣ" : sup(poly(cs));
      const a = expo ? R(0, 3) : R(-3, 4), h = 0.001, v = (f(a + h) - f(a)) / h;
      return { q: `f(x) = ${name}. Estimate the instantaneous rate of change at x = ${int(a)}, using (f(${int(a)} + h) − f(${int(a)})) ÷ h with h = 0.001. Use a calculator. Round to 2 decimal places.`, a: fix(v, 2), kind: "set", head: "Instantaneous rate of change",
        steps: [`Work out f(${dec(a + h, 3)}) and f(${int(a)}) on the calculator, keeping every digit.`, `(f(${dec(a + h, 3)}) − f(${int(a)})) ÷ 0.001`, `≈ <b>${fix(v, 2)}</b>`],
        traps: [{ v: +fix(f(a + h) - f(a), 2), msg: "Divide by h = 0.001: the rate is the change in y ÷ the change in x." }] };
    }
    if (t === 2) {
      let r, s; do { r = R(-5, 3); s = R(-3, 5); } while (s - r < 2 || s - r > 6 || (r + s) % 2);
      const a = pick([1, -1]), hx = (r + s) / 2, neg = Math.random() < 0.5;
      const fig = { graph: { x: [-7, 7], y: [-10, 10], step: 1, ystep: 2, curves: [{ f: `${a}*(x-(${r}))*(x-(${s}))` }] } };
      const opts = [`when x is less than ${int(hx)}`, `when x is greater than ${int(hx)}`, `when x is between ${int(r)} and ${int(s)}`, "for every x"];
      // Up-opening: falls (negative rate) left of the vertex. Down-opening: rises there.
      const right = (a > 0) === neg ? 0 : 1;
      return { ...choose(opts, right), q: `The graph shows y = f(x). Where is the instantaneous rate of change ${neg ? "negative" : "positive"}?`, fig, head: "Rates of change from a graph",
        steps: ["The rate of change is the slope of the tangent: negative where the graph falls, positive where it rises.", `The turning point is at x = ${int(hx)}.`, `<b>${opts[right]}</b>`], traps: [] };
    }
    const p = R(1, 5), q = R(0, 10), t1 = R(0, 4), t2 = t1 + R(1, 5), s = (x) => p * x * x + q * x;
    const ans = frac(s(t2) - s(t1), t2 - t1);
    return { q: `A ball rolls down a ramp. Its distance is s(t) = ${sup(poly([p, q, 0], "t"))} metres after t seconds. What is its average speed from t = ${t1} s to t = ${t2} s, in m/s?`, a: ans, head: "Average speed",
      steps: [`s(${t2}) = ${s(t2)} and s(${t1}) = ${s(t1)}.`, `Average speed = (${s(t2)} − ${s(t1)}) ÷ (${t2} − ${t1})`, `= <b>${ans} m/s</b>`],
      traps: t1 > 0 ? [{ v: frac(s(t2), t2), msg: `Use both times: (s(${t2}) − s(${t1})) ÷ (${t2} − ${t1}).` }] : [] };
  },

  // ------------------------------------------------------------ 9. Combining functions
  mhf4u9(tier) {
    const t = T(tier, [0, 1, 2, 5], [0, 1, 2, 3, 4, 5], [1, 2, 3, 4]);
    const F = () => (tier === 1 ? [nz(-4, 4), R(-6, 6)] : [nz(-3, 3), R(-5, 5), R(-6, 6)]), Gf = () => [nz(-4, 4), R(-6, 6)];
    if (t === 0) {
      const f = F(), g = Gf(), op = pick(tier === 1 ? ["+", "−"] : ["+", "−", "×"]);
      const pad = (cs, n) => [...Array(n - cs.length).fill(0), ...cs];
      const n = Math.max(f.length, g.length), fp = pad(f, n), gp = pad(g, n);
      const res = op === "+" ? fp.map((c, i) => c + gp[i]) : op === "−" ? fp.map((c, i) => c - gp[i]) : mul(f, g);
      const name = op === "+" ? "(f + g)(x)" : op === "−" ? "(f − g)(x)" : "(fg)(x)";
      const traps = [];
      if (op === "−") { const w = fp.map((c, i) => (i === gp.findIndex((x) => x !== 0) ? c - gp[i] : c + gp[i])); traps.push({ v: `y = ${poly(w)}`, msg: "Subtract every term of g(x): put g(x) in brackets first." }); }
      if (op === "×") traps.push({ v: `y = ${poly(compose(f, g))}`, msg: "That's f(g(x)). (fg)(x) means f(x) × g(x)." });
      return { q: `f(x) = ${sup(poly(f))} and g(x) = ${sup(poly(g))}. Find ${name}, simplified.`, a: `y = ${poly(res)}`, kind: "eq", vars: XY, head: "Sums, differences and products", keys: ["∘"],
        steps: [op === "×" ? "Multiply f(x) by g(x): every term by every term." : `${op === "+" ? "Add" : "Subtract"} the like terms${op === "−" ? ", with g(x) in brackets" : ""}.`,
          `${br(sup(poly(f)))} ${op} ${op === "−" || /^−/.test(poly(g)) ? `(${sup(poly(g))})` : br(sup(poly(g)))}`, `<b>${name} = ${sup(poly(res))}</b>`], traps };
    }
    if (t === 1) {
      const f = F(), g = Gf(), order = pick(["fg", "gf"]);
      const res = order === "fg" ? compose(f, g) : compose(g, f), name = order === "fg" ? "f(g(x))" : "g(f(x))";
      const other = order === "fg" ? compose(g, f) : compose(f, g);
      const traps = [{ v: `y = ${poly(mul(f, g))}`, msg: "That's f(x) × g(x). Composition puts one function inside the other." }];
      if (poly(other) !== poly(res)) traps.push({ v: `y = ${poly(other)}`, msg: `That's ${order === "fg" ? "g(f(x))" : "f(g(x))"}. For ${name}, put ${order === "fg" ? "g(x)" : "f(x)"} into ${order === "fg" ? "f" : "g"}.` });
      return { q: `f(x) = ${sup(poly(f))} and g(x) = ${sup(poly(g))}. Find ${name}, simplified.`, a: `y = ${poly(res)}`, kind: "eq", vars: XY, head: "Composition", keys: ["∘"],
        fg: { f: poly(f), g: poly(g), order },
        steps: [`Put ${order === "fg" ? `g(x) = ${sup(poly(g))}` : `f(x) = ${sup(poly(f))}`} in place of every x in ${order === "fg" ? "f" : "g"}.`, `${order === "fg" ? "f" : "g"}(${sup(poly(order === "fg" ? g : f))}) = ${sup(polyOf(order === "fg" ? f : g, poly(order === "fg" ? g : f) === "x" ? "x" : `(${poly(order === "fg" ? g : f)})`))}`, `<b>${name} = ${sup(poly(res))}</b>`], traps };
    }
    if (t === 2) {
      const f = F(), g = Gf(), a = R(-3, 3), order = pick(["fg", "gf"]);
      const inner = order === "fg" ? valAt(g, a) : valAt(f, a), v = order === "fg" ? valAt(f, inner) : valAt(g, inner);
      const swap = order === "fg" ? valAt(g, valAt(f, a)) : valAt(f, valAt(g, a)), prod = valAt(f, a) * valAt(g, a);
      const name = order === "fg" ? `(f∘g)(${int(a)})` : `(g∘f)(${int(a)})`;
      const traps = [{ v: prod, msg: "That's f × g. (f∘g)(a) means f(g(a)): work out the inside first." }];
      if (swap !== v) traps.push({ v: swap, msg: "Work from the inside out: the function written second goes first." });
      return { q: `f(x) = ${sup(poly(f))} and g(x) = ${sup(poly(g))}. Find ${name}.`, a: int(v), head: "Composition: a value",
        steps: [`${name} = ${order === "fg" ? "f(g" : "g(f"}(${int(a)})). Inside first: ${order === "fg" ? "g" : "f"}(${int(a)}) = ${int(inner)}.`, `Then ${order === "fg" ? "f" : "g"}(${int(inner)}) = ${int(v)}.`, `<b>${int(v)}</b>`], traps };
    }
    if (t === 3) {
      let p, q; do { p = R(-6, 4); q = R(-3, 8); } while (q - p < 2);
      const k = R(0, 2);
      if (k === 0) return { q: `f(x) = √(${lin(1, -p)}) and g(x) = √(${lin(-1, q)}). What is the domain of (f + g)(x)?`, a: `[${int(p)}, ${int(q)}]`, kind: "interval", head: "Domain of combined functions", keys: ["≤", "≥", "∞", "∪"],
        steps: [`f needs ${lin(1, -p)} ≥ 0: x ≥ ${int(p)}. g needs ${lin(-1, q)} ≥ 0: x ≤ ${int(q)}.`, "f + g is defined only where both are.", `<b>[${int(p)}, ${int(q)}]</b>`],
        traps: [{ v: `[${int(p)}, ∞)`, msg: `That's only f's domain. g also needs x ≤ ${int(q)}.` }] };
      if (k === 1) return { q: `f(x) = √(${lin(1, -p)}) and g(x) = ${lin(1, -q)}. What is the domain of (f/g)(x)?`, a: `[${int(p)}, ${int(q)}) ∪ (${int(q)}, ∞)`, kind: "interval", head: "Domain of combined functions", keys: ["≤", "≥", "∞", "∪"],
        steps: [`f needs x ≥ ${int(p)}.`, `Dividing by g: leave out where g(x) = 0, x = ${int(q)}.`, `<b>[${int(p)}, ${int(q)}) ∪ (${int(q)}, ∞)</b>`],
        traps: [{ v: `[${int(p)}, ∞)`, msg: `You can't divide by 0: leave out x = ${int(q)}, where g(x) = 0.` }] };
      return { q: `f(x) = log(${lin(1, -p)}) and g(x) = √(${lin(-1, q)}). What is the domain of (fg)(x)?`, a: `(${int(p)}, ${int(q)}]`, kind: "interval", head: "Domain of combined functions", keys: ["≤", "≥", "∞", "∪"],
        steps: [`log needs ${lin(1, -p)} > 0: x > ${int(p)}. √ needs ${lin(-1, q)} ≥ 0: x ≤ ${int(q)}.`, "The product is defined only where both are.", `<b>(${int(p)}, ${int(q)}]</b>`],
        traps: [{ v: `[${int(p)}, ${int(q)}]`, msg: `log(0) is undefined, so x = ${int(p)} is left out: that end is open.` }] };
    }
    if (t === 4) {
      let r, s; do { r = R(-5, 5); s = R(-5, 5); } while (r === s);
      const m = R(-4, 4), n = R(-6, 6), diff = fromRoots([r, s]), f = [1, diff[1] + m, diff[2] + n];
      return { q: `f(x) = ${sup(poly(f))} and g(x) = ${lin(m, n)}. Solve f(x) = g(x).`, a: setOf([r, s]), kind: "set", head: "Where two functions meet",
        steps: [`Set them equal and move everything to one side: ${sup(poly(diff))} = 0.`, `Factor: ${factors([r, s])} = 0.`, `<b>${setOf([r, s])}</b>`],
        traps: [{ v: setOf([-r, -s]), msg: "Watch the signs: x − 3 = 0 gives x = 3." }] };
    }
    // Even or odd: a sum or product of an even and an odd function.
    const ev = [nz(-4, 4), 0, R(-5, 5)], od = [nz(-3, 3), 0, nz(-5, 5), 0];
    const pairs = [["f + g", "neither"], ["fg", "odd"], ["f × f", "even"], ["g × g", "even"], ["g + g", "odd"]];
    const [op, kind] = pick(pairs), opts = ["Even", "Odd", "Neither"], right = kind === "even" ? 0 : kind === "odd" ? 1 : 2;
    return { ...choose(opts, right), q: `f(x) = ${sup(poly(ev))} is even and g(x) = ${sup(poly(od))} is odd. Is ${op === "f × f" ? "f(x) × f(x)" : op === "g × g" ? "g(x) × g(x)" : op === "g + g" ? "g(x) + g(x)" : op === "fg" ? "f(x) × g(x)" : "f(x) + g(x)"} even, odd, or neither?`, head: "Even and odd combinations",
      steps: ["Even: f(−x) = f(x). Odd: g(−x) = −g(x).", op === "fg" ? "even × odd: f(−x)g(−x) = f(x)(−g(x)), the opposite, so it's odd." : op === "f + g" ? "even + odd: f(−x) + g(−x) = f(x) − g(x), which is neither the same nor the opposite." : op === "g + g" ? "odd + odd: −g(x) − g(x) = −(2g(x)), the opposite, so it's odd." : "Two of the same kind multiplied: the signs cancel, so it's even.", `<b>${opts[right]}</b>`], traps: [] };
  },
};

/** The value of an equation's left side at x (radians), read by the expression parser. */
function evalTrig(src, x) { const r = parse(src); return r.ok ? evaluate(r.node, { x }, { angle: "rad" }) : NaN; }

export const GENMHF4U = wrapMakers(G);
