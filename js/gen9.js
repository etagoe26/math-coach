// Grade 9 (MTH1W) question makers: new numbers every time, at three tiers (1 warm-up, 2 core,
// 3 challenge). Each maker returns the shared item shape: {q, a, kind?, form?, vars?, keys?, fig?,
// choices?, strict?, head?, steps, traps}. Items with a `kind` are marked by answers.js; the rest by
// the Grade 8 checker. Every answer is computed from the same random numbers shown in the question.

import { markAnswer } from "./answers.js";
import { check, plain } from "./checker.js";

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[R(0, arr.length - 1)];
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = R(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const nz = (a, b) => { let v; do v = R(a, b); while (v === 0); return v; };
const MINUS = "−";
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const clampTier = (t) => Math.min(Math.max(t || 2, 1), 3);
const T = (tier, ...lists) => pick(lists[clampTier(tier) - 1]);
const int = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
const par = (n) => (n < 0 ? `(${int(n)})` : String(n));
const fix = (x, d) => { const s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); return s.startsWith("-") ? MINUS + s.slice(1) : s; };
const dec = (x, d = 4) => fix(x, d).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
/** "3x + 5", "−x − 2", "4x", "7": a linear expression in v. */
function lin(a, b, v = "x") {
  const first = a === 0 ? "" : a === 1 ? v : a === -1 ? `${MINUS}${v}` : `${int(a)}${v}`;
  if (!first) return int(b);
  if (b === 0) return first;
  return `${first} ${b < 0 ? MINUS : "+"} ${Math.abs(b)}`;
}
/** A signed term after the first: " + 3x", " − x". */
const sterm = (c, v = "x") => (c === 0 ? "" : ` ${c < 0 ? MINUS : "+"} ${Math.abs(c) === 1 && v ? "" : Math.abs(c)}${v}`);
/** A fraction in lowest terms: "2/3", "−5", "−1/4". */
function frac(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  n /= g; d /= g;
  return d === 1 ? int(n) : `${n < 0 ? MINUS : ""}${Math.abs(n)}/${d}`;
}
const line = (m, b) => `y = ${lin(m, b)}`;
const LETTERS = "ABCD";
/** Pick-one item: shuffles options, the right one marked by `right` index. */
function choose(options, right) {
  const order = shuffle(options.map((_, i) => i));
  return { choices: order.map((i) => options[i]), a: LETTERS[order.indexOf(right)], strict: true };
}

const G = {
  // ------------------------------------------------------------ 1. The real number system
  g9u1(tier) {
    const t = T(tier, [0, 1, 3], [0, 1, 2, 3], [2, 3, 4]);
    if (t === 0) {
      const sq = Math.random() < 0.4;
      const n = sq ? R(2, 15) ** 2 : (() => { let v; do v = R(2, 200); while (Number.isInteger(Math.sqrt(v))); return v; })();
      const r = Math.sqrt(n);
      return { q: `Is √${n} rational or irrational?`, a: sq ? "rational" : "irrational", head: "Rational or irrational?",
        steps: [`Is ${n} a perfect square?`, sq ? `${r} × ${r} = ${n}, so √${n} = ${r}: a whole number, so it's <b>rational</b>.` : `${n} is not a perfect square, so √${n} is a decimal that never ends or repeats: <b>irrational</b>.`],
        traps: [{ v: sq ? "irrational" : "rational", msg: sq ? `${r} × ${r} = ${n}, so √${n} is exactly ${r}.` : `No whole number times itself makes ${n}, so its root never ends or repeats.` }] };
    }
    if (t === 1) {
      const k = R(0, 3);
      const vals = [
        () => String(R(1, 99)),
        () => int(-R(1, 99)),
        () => { const a = R(1, 9), b = R(1, 9); return pick([`${a}/${pick([2, 3, 5, 7, 9, 11].filter((d) => a % d))}`, `${MINUS}${a}.${b}`, `0.${a}${b}`, `0.${a}${b}${a}${b}${a}${b}... (repeating)`]); },
        () => { let v; do v = R(2, 99); while (Number.isInteger(Math.sqrt(v))); return pick([`√${v}`, "π", `${R(2, 5)}π`, `√${v} + 1`]); },
      ];
      const v = vals[k]();
      const opts = ["Natural numbers", "Integers", "Rational numbers", "Irrational numbers"];
      return { ...choose(opts, k), q: `What is the <b>smallest</b> number set that contains ${v}?`, head: "Number sets",
        steps: ["Natural ⊂ integers ⊂ rationals. Irrationals sit beside the rationals.", `${v} belongs to: <b>${opts[k]}</b>.`], traps: [] };
    }
    if (t === 2) {
      let n; do n = R(5, 150); while (Number.isInteger(Math.sqrt(n)));
      const lo = Math.floor(Math.sqrt(n));
      return { q: `Estimate √${n} to 1 decimal place. (You can check with a calculator.)`, a: fix(Math.sqrt(n), 1), head: "Estimating roots",
        steps: [`${lo}² = ${lo * lo} and ${lo + 1}² = ${(lo + 1) ** 2}, so √${n} is between ${lo} and ${lo + 1}.`, `√${n} ≈ <b>${dec(Math.sqrt(n), 1)}</b>`],
        traps: [{ v: n / 2, msg: "A square root isn't half the number: which number times itself is close?" }] };
    }
    if (t === 3) {
      let n; do n = R(3, 400); while (Number.isInteger(Math.sqrt(n)));
      const lo = Math.floor(Math.sqrt(n));
      return { q: `√${n} is between which two consecutive whole numbers?`, a: `${lo}, ${lo + 1}`, kind: "set", head: "Estimating roots",
        steps: ["Find the perfect squares just below and just above.", `${lo}² = ${lo * lo} &lt; ${n} &lt; ${(lo + 1) ** 2} = ${lo + 1}²`, `So √${n} is between <b>${lo} and ${lo + 1}</b>.`], traps: [] };
    }
    // order a mixed set
    const items = shuffle([
      [`√${R(10, 30)}`], [`${R(3, 5)}.${R(1, 9)}`], ["π"], [`${R(7, 19)}/${R(3, 4)}`],
    ].map(([s]) => s)).slice(0, 4);
    const val = (s) => (s === "π" ? Math.PI : s.startsWith("√") ? Math.sqrt(+s.slice(1)) : s.includes("/") ? +s.split("/")[0] / +s.split("/")[1] : +s);
    const vs = items.map(val);
    if (new Set(vs.map((v) => v.toFixed(3))).size < 4) return G.g9u1(tier);
    const big = vs.indexOf(Math.max(...vs));
    return { ...choose(items, big), q: "Which number is the <b>greatest</b>?", head: "Comparing real numbers",
      steps: ["Change each one to a decimal.", items.map((s, i) => `${s} ≈ ${vs[i].toFixed(3)}`).join(", "), `The greatest is <b>${items[big]}</b>.`], traps: [] };
  },

  // ------------------------------------------------------------ 2. Powers and exponent laws
  g9u2(tier) {
    const t = T(tier, [0, 1, 2], [1, 2, 3, 4], [3, 4, 5]);
    const v = pick(["x", "a", "m", "y", "n"]);
    if (t === 0) {
      const b = R(2, 5), n = R(2, 4), neg = Math.random() < 0.5, br = Math.random() < 0.5;
      const val = neg ? (br ? (-b) ** n : -(b ** n)) : b ** n;
      const shown = neg ? (br ? `(${MINUS}${b})^${n}` : `${MINUS}${b}^${n}`) : `${b}^${n}`;
      return { q: `Evaluate ${shown}.`, a: int(val), head: "Evaluating powers",
        steps: [neg && !br ? `Only the ${b} is raised to the power; the minus sign comes after.` : `Multiply the base by itself ${n} times.`, `${shown} = <b>${int(val)}</b>`],
        traps: [{ v: b * n, msg: `${b}^${n} means ${b} multiplied by itself ${n} times, not ${b} × ${n}.` }, ...(neg ? [{ v: -val, msg: "Check the sign: brackets decide whether the minus sign is raised to the power too." }] : [])] };
    }
    if (t === 1) {
      const p = R(2, 9), r = R(2, 9);
      return { q: `Simplify ${v}^${p} · ${v}^${r}.`, a: `${v}^${p + r}`, kind: "expr", form: "simplified", vars: [v], keys: [v], head: "Product law",
        steps: ["Same base, multiplying: <b>add</b> the exponents.", `${p} + ${r} = ${p + r}`, `${v}^${p + r}`],
        traps: [{ v: `${v}^${p * r}`, msg: "When you multiply powers with the same base, add the exponents (don't multiply them)." }] };
    }
    if (t === 2) {
      const c = R(2, 6), k = R(2, 5), p = R(5, 12), r = R(2, p - 2);
      return { q: `Simplify (${c * k}${v}^${p}) ÷ (${k}${v}^${r}).`, a: `${c}${v}^${p - r}`, kind: "expr", form: "simplified", vars: [v], keys: [v], head: "Quotient law",
        steps: [`Divide the numbers: ${c * k} ÷ ${k} = ${c}.`, `Same base, dividing: <b>subtract</b> the exponents: ${p} − ${r} = ${p - r}.`, `${c}${v}^${p - r}`],
        traps: [{ v: `${c}${v}^${p + r}`, msg: "When you divide powers with the same base, subtract the exponents." }] };
    }
    if (t === 3) {
      const c = R(2, 4), p = R(2, 5), n = R(2, 3);
      return { q: `Simplify (${c}${v}^${p})^${n}.`, a: `${c ** n}${v}^${p * n}`, kind: "expr", form: "simplified", vars: [v], keys: [v], head: "Power of a power",
        steps: ["Raise <b>each</b> factor to the power.", `${c}^${n} = ${c ** n} and (${v}^${p})^${n} = ${v}^${p * n} (multiply the exponents).`, `${c ** n}${v}^${p * n}`],
        traps: [{ v: `${c}${v}^${p * n}`, msg: `Raise the ${c} to the power ${n} too.` }, { v: `${c ** n}${v}^${p + n}`, msg: "For a power of a power, multiply the exponents." }] };
    }
    if (t === 4) {
      const b = R(2, 6), n = R(1, 3);
      if (Math.random() < 0.3) {
        return { q: `Evaluate ${b}^0 + ${b}^1.`, a: String(1 + b), head: "Zero exponent",
          steps: [`Anything (except 0) to the power 0 is 1.`, `1 + ${b} = <b>${1 + b}</b>`], traps: [{ v: b, msg: `${b}^0 is 1, not 0.` }] };
      }
      return { q: `Evaluate ${b}^-${n}. Give the answer as a fraction.`, a: `1/${b ** n}`, kind: "num-exact", head: "Negative exponents",
        steps: [`A negative exponent means \"one over\": ${b}^-${n} = 1/${b}^${n}.`, `= <b>1/${b ** n}</b>`],
        traps: [{ v: -(b ** n), msg: "A negative exponent doesn't make the answer negative: it means one over the power." }, { v: -b * n, msg: "A negative exponent means one over the power." }] };
    }
    const p = R(2, 6), q2 = R(1, 5), r = R(1, 4), s2 = R(1, 4);
    return { q: `Simplify (x^${p}y^${q2})(x^${r}y^${s2}).`, a: `x^${p + r}y^${q2 + s2}`, kind: "expr", form: "simplified", vars: ["x", "y"], head: "Exponent laws with two variables",
      steps: ["Group the same bases together.", `x: ${p} + ${r} = ${p + r}. y: ${q2} + ${s2} = ${q2 + s2}.`, `x^${p + r}y^${q2 + s2}`],
      traps: [{ v: `x^${p * r}y^${q2 * s2}`, msg: "Multiplying powers with the same base: add the exponents." }] };
  },

  // ------------------------------------------------------------ 3. Ratios, rates, percents
  g9u3(tier) {
    const t = T(tier, [0, 1, 2], [1, 2, 3, 4], [3, 4, 5, 6]);
    if (t === 0) {
      const q = pick([2, 3, 4, 5, 6, 8]), unit = R(75, 600) / 100;
      const item = pick([["kg of apples", "kg"], ["L of juice", "L"], ["m of rope", "m"]]);
      const total = Math.round(unit * q * 100) / 100;
      return { q: `${q} ${item[0]} cost $${total.toFixed(2)}. What is the price per ${item[1]}, in dollars?`, a: (total / q).toFixed(2), head: "Unit rate",
        steps: ["Unit rate = total ÷ number of units.", `${total.toFixed(2)} ÷ ${q} = <b>${(total / q).toFixed(2)}</b>`], traps: [{ v: +(q / total).toFixed(2), msg: "Divide the price by the amount, not the other way round." }] };
    }
    if (t === 1) {
      const a = R(1, 9), b = R(a + 1, 12), k = R(2, 9);
      return { q: `Solve the proportion ${a}/${b} = x/${b * k}.`, a: `x = ${a * k}`, kind: "set", head: "Proportions",
        steps: [`What turns ${b} into ${b * k}? Multiply by ${k}.`, `Do the same to the top: ${a} × ${k} = ${a * k}.`, `x = ${a * k}`], traps: [{ v: a + b * k - b, msg: "Proportions multiply, they don't add: find the scale factor." }] };
    }
    if (t === 2) {
      const p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75]), n = R(2, 40) * 10;
      return { q: `What is ${p}% of ${n}?`, a: dec((p / 100) * n, 2), head: "Percent of a number",
        steps: [`${p}% = ${p / 100}.`, `${p / 100} × ${n} = <b>${dec((p / 100) * n, 2)}</b>`], traps: [{ v: p * n, msg: `Change ${p}% to a decimal (${p / 100}) before multiplying.` }] };
    }
    if (t === 3) {
      const price = R(20, 200), d = pick([10, 15, 20, 25, 30, 40]);
      const after = price * (1 - d / 100), total = after * 1.13;
      return { q: `A $${price} item is ${d}% off. Then 13% HST is added. What is the final price, in dollars? Round to the nearest cent.`, a: total.toFixed(2), head: "Discounts and tax",
        steps: [`${d}% off: ${price} × ${(1 - d / 100).toFixed(2)} = ${after.toFixed(2)}.`, `Add 13% HST: ${after.toFixed(2)} × 1.13 = <b>${total.toFixed(2)}</b>`],
        traps: [{ v: +(price * (1 - (d - 13) / 100)).toFixed(2), msg: "Apply the discount first, then the tax on the new price: the percents don't simply add." }] };
    }
    if (t === 4) {
      const a = R(4, 40) * 5, up = Math.random() < 0.5, p = pick([10, 20, 25, 40, 50]);
      const b = up ? a * (1 + p / 100) : a * (1 - p / 100);
      return { q: `A price changes from $${a} to $${dec(b, 2)}. What is the percent ${up ? "increase" : "decrease"}?`, a: String(p), head: "Percent change",
        steps: ["Percent change = change ÷ original × 100.", `${dec(Math.abs(b - a), 2)} ÷ ${a} × 100 = <b>${p}%</b>`],
        traps: [{ v: +((Math.abs(b - a) / b) * 100).toFixed(1), msg: "Divide by the <b>original</b> price, not the new one." }] };
    }
    if (t === 5) {
      const s1 = pick([500, 750, 1000]), p1 = R(250, 600) / 100, s2 = s1 * 2, p2 = +(p1 * 2 * (Math.random() < 0.5 ? 0.85 : 1.12)).toFixed(2);
      const better = p2 / s2 < p1 / s1 ? 1 : 0;
      const opts = [`${s1} g for $${p1.toFixed(2)}`, `${s2} g for $${p2.toFixed(2)}`];
      return { choices: opts, a: LETTERS[better], strict: true, q: "Which is the better buy?", head: "Comparing unit rates",
        steps: ["Find the price per 100 g for each.", `${opts[0]}: $${((p1 / s1) * 100).toFixed(3)} per 100 g. ${opts[1]}: $${((p2 / s2) * 100).toFixed(3)} per 100 g.`, `The lower unit price wins: <b>${LETTERS[better]}</b>.`], traps: [] };
    }
    const d = pick([10, 20, 25, 30, 40, 50]), orig = R(4, 30) * 10, sale = orig * (1 - d / 100);
    return { q: `After a ${d}% discount, a jacket costs $${dec(sale, 2)}. What was the original price, in dollars?`, a: String(orig), head: "Working backwards",
      steps: [`The sale price is ${100 - d}% of the original: ${(1 - d / 100).toFixed(2)} × original = ${dec(sale, 2)}.`, `Original = ${dec(sale, 2)} ÷ ${(1 - d / 100).toFixed(2)} = <b>${orig}</b>`],
      traps: [{ v: +(sale * (1 + d / 100)).toFixed(2), msg: `Adding ${d}% back to the sale price doesn't undo it: divide by ${(1 - d / 100).toFixed(2)} instead.` }] };
  },

  // ------------------------------------------------------------ 4. Algebraic expressions
  g9u4(tier) {
    const t = T(tier, [0, 1, 5], [0, 1, 2, 3], [2, 3, 4]);
    if (t === 0) {
      const a = nz(-9, 9), b = nz(-9, 9), c = nz(-9, 9), d = nz(-9, 9);
      if (a + c === 0) return G.g9u4(tier);
      return { q: `Simplify ${lin(a, b)}${sterm(c)}${d < 0 ? ` ${MINUS} ${-d}` : ` + ${d}`}.`, a: lin(a + c, b + d), kind: "expr", form: "simplified", head: "Collecting like terms",
        steps: ["Group the x terms and the number terms.", `x terms: ${int(a)} + ${par(c)} = ${int(a + c)}. Numbers: ${int(b)} + ${par(d)} = ${int(b + d)}.`, lin(a + c, b + d)],
        traps: a + b + c + d ? [{ v: `${a + b + c + d}x`, msg: "x terms and plain numbers aren't like terms: keep them separate." }] : [] };
    }
    if (t === 1) {
      const k = nz(-6, 6), a = nz(-5, 5), b = nz(-9, 9);
      if (k === 1) return G.g9u4(tier);
      return { q: `Expand ${k === -1 ? MINUS : int(k)}(${lin(a, b)}).`, a: lin(k * a, k * b), kind: "expr", form: "expanded", head: "Distributing",
        steps: [`Multiply <b>each</b> term in the bracket by ${int(k)}.`, `${int(k)} × ${lin(a, 0)} = ${lin(k * a, 0)} and ${int(k)} × ${par(b)} = ${int(k * b)}.`, lin(k * a, k * b)],
        traps: [{ v: lin(k * a, b), msg: "Multiply the second term by the number outside too." }, ...(k < 0 ? [{ v: lin(k * a, -k * b), msg: "Check the sign of the second term: a negative times a negative is positive." }] : [])] };
    }
    if (t === 2) {
      const k1 = R(2, 6), a = R(1, 5), b = nz(-8, 8), k2 = R(2, 5), c = R(1, 5), d = nz(-8, 8);
      const A = k1 * a - k2 * c, B = k1 * b - k2 * d;
      if (A === 0) return G.g9u4(tier);
      return { q: `Expand and simplify ${k1}(${lin(a, b)}) ${MINUS} ${k2}(${lin(c, d)}).`, a: lin(A, B), kind: "expr", form: "expanded", head: "Expand and simplify",
        steps: [`Distribute: ${lin(k1 * a, k1 * b)} and ${MINUS}${k2}(${lin(c, d)}) = ${lin(-k2 * c, -k2 * d)}.`, "Collect like terms.", lin(A, B)],
        traps: [{ v: lin(A, k1 * b + k2 * d), msg: `The minus in front of ${k2}(...) changes the sign of <b>both</b> terms inside.` }] };
    }
    if (t === 3) {
      const g = R(2, 9), a = R(1, 7), b = nz(-9, 9);
      if (gcd(a, b) !== 1) return G.g9u4(tier);
      return { q: `Factor fully: ${lin(g * a, g * b)}.`, a: `${g}(${lin(a, b)})`, kind: "expr", form: "factored", head: "Common factoring",
        steps: [`The greatest common factor of ${g * a} and ${Math.abs(g * b)} is ${g}.`, `Divide each term by ${g}.`, `${g}(${lin(a, b)})`], traps: [] };
    }
    if (t === 4) {
      const g = R(2, 5), a = R(1, 6), b = nz(-9, 9);
      if (gcd(a, b) !== 1) return G.g9u4(tier);
      return { q: `Factor fully: ${g * a}x^2 ${g * b < 0 ? MINUS : "+"} ${Math.abs(g * b)}x.`, a: `${g}x(${lin(a, b)})`, kind: "expr", form: "factored", head: "Common factoring with a variable",
        steps: [`Common number factor: ${g}. Both terms also have an x.`, `GCF = ${g}x. Divide each term by ${g}x.`, `${g}x(${lin(a, b)})`],
        traps: [] };
    }
    const a = nz(-5, 5), b = nz(-9, 9), x = nz(-4, 4);
    return { q: `Evaluate ${lin(a, b)} when x = ${int(x)}.`, a: int(a * x + b), head: "Substitution",
      steps: [`Replace x with ${par(x)}.`, `${int(a)} × ${par(x)} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = <b>${int(a * x + b)}</b>`], traps: Math.abs(a) > 1 ? [{ v: a + x + b, msg: `${int(a)}x means ${int(a)} <b>times</b> x.` }] : [] };
  },

  // ------------------------------------------------------------ 5. Solving equations, rearranging
  g9u5(tier) {
    const t = T(tier, [0, 1], [1, 2, 3], [2, 3, 4]);
    if (t === 0) {
      const a = R(2, 9), x = nz(-9, 12), b = nz(-15, 15), c = a * x + b;
      return { q: `Solve ${lin(a, b)} = ${int(c)}.`, a: `x = ${int(x)}`, kind: "set", head: "Two-step equations",
        steps: [`${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} on both sides: ${a}x = ${int(c - b)}.`, `Divide by ${a}: x = <b>${int(x)}</b>.`],
        traps: [{ v: (c + b) / a, msg: `To undo ${b > 0 ? "+" : MINUS} ${Math.abs(b)}, do the opposite: ${b > 0 ? "subtract" : "add"} it.` }] };
    }
    if (t === 1) {
      const a = R(3, 9), c = R(1, a - 1), x = nz(-8, 10), b = nz(-12, 12), d = (a - c) * x + b;
      return { q: `Solve ${lin(a, b)} = ${lin(c, d)}.`, a: `x = ${int(x)}`, kind: "set", head: "Variables on both sides",
        steps: [`Subtract ${c}x from both sides: ${lin(a - c, b)} = ${int(d)}.`, `${a - c}x = ${int(d - b)}`, `x = <b>${int(x)}</b>`],
        traps: [{ v: (d - b) / (a + c), msg: `Subtract ${c}x from both sides (don't add it).` }] };
    }
    if (t === 2) {
      const k = R(2, 7), p = nz(-9, 9), x = nz(-8, 10), m = k * (x + p);
      return { q: `Solve ${k}(${lin(1, p)}) = ${int(m)}.`, a: `x = ${int(x)}`, kind: "set", head: "Equations with brackets",
        steps: [`Expand: ${lin(k, k * p)} = ${int(m)}, or divide both sides by ${k}: ${lin(1, p)} = ${int(m / k)}.`, `x = <b>${int(x)}</b>`],
        traps: (m - p) / k !== x ? [{ v: (m - p) / k, msg: `Multiply the ${int(p)} by ${k} too when you expand.` }] : [] };
    }
    if (t === 3) {
      const x = nz(-10, 15), q = R(2, 5), s = R(2, 6);
      if (q === s) return G.g9u5(tier);
      const v = nz(-4, 4), p = x - q * v, r = s * v - x;
      return { q: `Solve (${lin(1, -p)})/${q} = (${lin(1, r)})/${s}.`, a: `x = ${int(x)}`, kind: "set", head: "Equations with fractions",
        steps: [`Multiply both sides by ${q * s}: ${s}(${lin(1, -p)}) = ${q}(${lin(1, r)}).`, `${lin(s, -s * p)} = ${lin(q, q * r)}`, `${s - q}x = ${int(q * r + s * p)}, so x = <b>${int(x)}</b>.`], traps: [] };
    }
    const F = pick([
      ["P = 2l + 2w", "w", "(P − 2l)/2", ["p", "l", "w"]],
      ["A = (1/2)bh", "h", "2A/b", ["a", "b", "h"]],
      ["v = u + at", "a", "(v − u)/t", ["v", "u", "a", "t"]],
      ["y = mx + b", "x", "(y − b)/m", ["y", "m", "x", "b"]],
      ["I = Prt", "r", "I/(Pt)", ["i", "p", "r", "t"]],
      ["C = 2πr", "r", "C/(2π)", ["c", "r"]],
      ["d = st", "t", "d/s", ["d", "s", "t"]],
      ["V = lwh", "h", "V/(lw)", ["v", "l", "w", "h"]],
      ["A = P + Prt", "t", "(A − P)/(Pr)", ["a", "p", "r", "t"]],
      ["F = (9/5)C + 32", "C", "(5/9)(F − 32)", ["f", "c"]],
    ]);
    const [f, v, ans, vars] = F;
    const letters = [...new Set(f.replace(/[^A-Za-z]/g, ""))];
    return { q: `Rearrange ${f} to make <b>${v}</b> the subject. Type only the expression for ${v}.`, a: ans, kind: "expr", vars, keys: letters, head: "Rearranging formulas",
      steps: [`Undo the operations around ${v}, in reverse order, doing the same to both sides.`, `${v} = ${ans}`], traps: [] };
  },

  // ------------------------------------------------------------ 6. Linear relations
  g9u6(tier) {
    const t = T(tier, [0, 1, 3], [1, 2, 3, 4, 5], [2, 5, 6]);
    if (t === 0) {
      const m = nz(-6, 6), b = nz(-10, 10), x = R(-5, 8);
      return { q: `For y = ${lin(m, b)}, find y when x = ${int(x)}.`, a: int(m * x + b), head: "Using an equation",
        steps: [`Substitute x = ${par(x)}.`, `y = ${int(m)} × ${par(x)} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = <b>${int(m * x + b)}</b>`], traps: [{ v: m + x + b, msg: `${int(m)}x means ${int(m)} times x.` }] };
    }
    const ctx = pick([
      ["A taxi charges", "flag fee", "per km", "km", "k"], ["A gym charges", "sign-up fee", "per month", "months", "n"],
      ["A plumber charges", "call-out fee", "per hour", "hours", "h"], ["A phone plan costs", "monthly base fee", "per GB of data", "GB", "g"],
      ["A bike rental costs", "deposit", "per hour", "hours", "h"],
    ]);
    if (t === 1) {
      const fee = R(2, 12) * 5, rate = R(2, 15), n = R(2, 12);
      return { q: `${ctx[0]} a $${fee} ${ctx[1]} plus $${rate} ${ctx[2]}. What is the cost for ${n} ${ctx[3]}, in dollars?`, a: String(fee + rate * n), head: "Partial variation",
        steps: [`Cost = ${rate} × ${n} + ${fee}.`, `= ${rate * n} + ${fee} = <b>${fee + rate * n}</b>`], traps: [{ v: rate * n, msg: `Don't forget the $${fee} ${ctx[1]}.` }, { v: (fee + rate) * n, msg: `The ${ctx[1]} is paid once, not every time.` }] };
    }
    if (t === 2) {
      const fee = R(2, 12) * 5, rate = R(2, 15), v = ctx[4];
      return { q: `${ctx[0]} a $${fee} ${ctx[1]} plus $${rate} ${ctx[2]}. Write an equation for the cost C in terms of ${v} (the number of ${ctx[3]}).`, a: `C = ${lin(rate, fee, v)}`, kind: "eq", vars: [v], keys: ["C", v, "="], head: "Writing the equation",
        steps: [`The rate (${ctx[2]}) multiplies ${v}; the ${ctx[1]} is the initial value.`, `C = ${lin(rate, fee, v)}`],
        traps: [{ v: `C = ${lin(fee, rate, v)}`, msg: `The rate ${ctx[2]} goes with ${v}; the ${ctx[1]} is added once.` }] };
    }
    if (t === 3) {
      const m = nz(-5, 6), b = nz(-8, 8), x0 = R(-2, 2);
      const rows = [0, 1, 2, 3].map((k) => [x0 + k, m * (x0 + k) + b]);
      return { q: `What is the rate of change (first difference) in this table?<table class="prog"><tr><th>x</th>${rows.map((r) => `<td>${int(r[0])}</td>`).join("")}</tr><tr><th>y</th>${rows.map((r) => `<td>${int(r[1])}</td>`).join("")}</tr></table>`,
        a: int(m), head: "Tables of values", steps: ["x goes up by 1 each time. How much does y change each time?", `${int(rows[1][1])} − ${par(rows[0][1])} = <b>${int(m)}</b>`], traps: [{ v: -m, msg: "Subtract in order: next y minus previous y." }] };
    }
    if (t === 4) {
      const direct = Math.random() < 0.5, rate = R(2, 25), b = direct ? 0 : R(1, 20) * 5;
      const d = pick([["earning", "per hour"], ["paying", "per ticket"], ["a fee of", "per km"]]);
      const desc = direct ? `Pay is $${rate} ${d[1]}, with no starting amount.` : `There is a starting amount of $${b} plus $${rate} ${d[1]}.`;
      return { choices: ["Direct variation", "Partial variation"], a: direct ? "A" : "B", strict: true, q: `${desc} Is this direct or partial variation?`, head: "Direct or partial?",
        steps: ["Direct variation starts at 0 (the line goes through the origin). Partial variation has a starting amount.", direct ? "No starting amount: <b>direct</b>." : `Starting amount $${b}: <b>partial</b>.`], traps: [] };
    }
    if (t === 5) {
      const m = nz(-3, 3), b = nz(-5, 5);
      return { q: "What is the initial value (y-intercept) of this line?", fig: { graph: { x: [-6, 6], y: [-8, 8], ystep: 2, curves: [{ f: lin(m, b).replace(/−/g, "-") }] } }, a: int(b), head: "Reading a graph",
        steps: ["The initial value is where the line crosses the y-axis (x = 0).", `It crosses at y = <b>${int(b)}</b>.`], traps: [{ v: m, msg: "That's how steep the line is (the rate). The initial value is where it crosses the y-axis." }] };
    }
    const m = nz(-3, 3), b = nz(-4, 4);
    if (Math.abs(m) === Math.abs(b)) return G.g9u6(tier);
    const L = (mm, bb) => ({ x: [-6, 6], y: [-8, 8], ystep: 2, curves: [{ f: lin(mm, bb).replace(/−/g, "-") }] });
    const opts = [L(m, b), L(-m, b), L(m, -b), L(b, m)];
    return { ...choose(opts.map((g) => ({ graph: g })), 0), q: `Which graph shows y = ${lin(m, b)}?`, head: "Matching equations and graphs",
      steps: [`The line crosses the y-axis at ${int(b)}.`, `Its slope is ${int(m)}: ${m > 0 ? "up" : "down"} ${Math.abs(m)} for every 1 to the right.`], traps: [] };
  },

  // ------------------------------------------------------------ 7. Slope and equations of lines
  g9u7(tier) {
    const t = T(tier, [0, 3], [0, 1, 2, 3, 5], [2, 4, 5]);
    if (t === 0) {
      const x1 = R(-6, 6), y1 = R(-6, 6), dx = nz(-6, 6), dy = R(-8, 8);
      const s = frac(dy, dx);
      return { q: `Find the slope of the line through (${int(x1)}, ${int(y1)}) and (${int(x1 + dx)}, ${int(y1 + dy)}).`, a: s, kind: "expr", vars: [], head: "Slope from two points",
        steps: ["m = (y₂ − y₁)/(x₂ − x₁)", `m = (${int(y1 + dy)} − ${par(y1)})/(${int(x1 + dx)} − ${par(x1)}) = ${int(dy)}/${int(dx)}`, `= <b>${s}</b>`],
        traps: dy ? [{ v: frac(dx, dy), msg: "Slope is rise over run: the change in y goes on top." }] : [] };
    }
    if (t === 1) {
      const m = nz(-5, 5), x1 = R(-5, 5), b = nz(-9, 9), y1 = m * x1 + b;
      return { q: `Find the equation of the line with slope ${int(m)} through (${int(x1)}, ${int(y1)}). Write it as y = mx + b.`, a: line(m, b), kind: "eq", form: "slope-intercept", vars: ["x", "y"], keys: ["="], head: "Equation from slope and a point",
        steps: [`Substitute into y = mx + b: ${int(y1)} = ${int(m)}(${int(x1)}) + b.`, `b = ${int(y1)} − ${par(m * x1)} = ${int(b)}`, line(m, b)],
        traps: [{ v: line(m, y1), msg: "b is the y-intercept, not the y-value of the point: solve for b." }] };
    }
    if (t === 2) {
      const m = nz(-4, 4), b = nz(-8, 8), x1 = R(-4, 1), x2 = x1 + R(1, 4);
      return { q: `Find the equation of the line through (${int(x1)}, ${int(m * x1 + b)}) and (${int(x2)}, ${int(m * x2 + b)}). Write it as y = mx + b.`, a: line(m, b), kind: "eq", form: "slope-intercept", vars: ["x", "y"], keys: ["="], head: "Equation from two points",
        steps: [`m = (${int(m * x2 + b)} − ${par(m * x1 + b)})/(${int(x2)} − ${par(x1)}) = ${int(m)}`, `Use a point to find b: b = ${int(b)}.`, line(m, b)],
        traps: [{ v: line(-m, b), msg: "Check the sign of the slope: does the line go up or down to the right?" }] };
    }
    if (t === 3) {
      if (Math.random() < 0.5) {
        const m = nz(-7, 7), b = nz(-9, 9), ask = Math.random() < 0.5;
        return { q: `For y = ${lin(m, b)}, what is the ${ask ? "slope" : "y-intercept"}?`, a: int(ask ? m : b), head: "Reading y = mx + b",
          steps: ["In y = mx + b, m is the slope and b is the y-intercept.", `${ask ? "m" : "b"} = <b>${int(ask ? m : b)}</b>`], traps: [{ v: ask ? b : m, msg: ask ? "The slope is the number multiplying x." : "The y-intercept is the number added on (b)." }] };
      }
      const A = R(1, 6), B = nz(-6, 6), C = nz(-12, 12);
      return { q: `What is the slope of the line ${A === 1 ? "" : A}x ${B < 0 ? MINUS : "+"} ${Math.abs(B) === 1 ? "" : Math.abs(B)}y = ${int(C)}?`, a: frac(-A, B), kind: "expr", vars: [], head: "Slope from standard form",
        steps: [`Solve for y: ${B === 1 ? "" : int(B)}y = ${lin(-A, C)}.`, `Divide by ${int(B)}: the slope is ${int(-A)}/${int(B)} = <b>${frac(-A, B)}</b>.`], traps: [{ v: frac(A, B), msg: `Move the ${A}x to the other side first: its sign changes.` }] };
    }
    if (t === 4) {
      const m = nz(-5, 5), c = nz(-9, 9), px = R(-5, 5), b = nz(-9, 9), py = m * px + b;
      if (b === c) return G.g9u7(tier);
      return { q: `Find the equation of the line parallel to y = ${lin(m, c)} that passes through (${int(px)}, ${int(py)}).`, a: line(m, b), kind: "eq", form: "slope-intercept", vars: ["x", "y"], keys: ["="], head: "Parallel lines",
        steps: [`Parallel lines have the same slope: m = ${int(m)}.`, `${int(py)} = ${int(m)}(${int(px)}) + b, so b = ${int(b)}.`, line(m, b)],
        traps: [{ v: line(m, c), msg: "That's the same line. A parallel line has the same slope but goes through the new point." }] };
    }
    const m = nz(-3, 3), b = nz(-4, 4);
    return { q: "Find the equation of this line. Write it as y = mx + b.", fig: { graph: { x: [-6, 6], y: [-8, 8], ystep: 2, curves: [{ f: lin(m, b).replace(/−/g, "-") }], points: [{ x: 0, y: b }, { x: 1, y: m + b }] } },
      a: line(m, b), kind: "eq", form: "slope-intercept", vars: ["x", "y"], keys: ["="], head: "Equation from a graph",
      steps: [`It crosses the y-axis at ${int(b)}, so b = ${int(b)}.`, `From (0, ${int(b)}) to (1, ${int(m + b)}): rise ${int(m)}, run 1, so m = ${int(m)}.`, line(m, b)],
      traps: [{ v: line(b, m), msg: "m is the slope (the rise for each 1 across); b is where it crosses the y-axis." }] };
  },

  // ------------------------------------------------------------ 8. Coding with math
  g9u8(tier) {
    const t = T(tier, [0, 1, 2], [1, 2, 3, 4], [3, 4, 5, 6]);
    if (t === 0) {
      const a = R(1, 9), b = R(2, 9), c = R(2, 5), d = R(1, 9);
      return { q: { prompt: "What does this program print?", code: `x = ${a}\nx = x + ${b}\nx = x * ${c}\nx = x - ${d}\nprint(x)` }, a: String((a + b) * c - d), head: "Tracing variables",
        steps: [`x starts at ${a}. Then ${a} + ${b} = ${a + b}.`, `${a + b} × ${c} = ${(a + b) * c}, then − ${d}.`, `Prints <b>${(a + b) * c - d}</b>`], traps: [{ v: a + b * c - d, msg: "Each line uses the value x has <b>now</b>: add first, then multiply the new x." }] };
    }
    if (t === 1) {
      const a = R(0, 4), b = a + R(3, 7);
      let sum = 0; for (let i = a; i < b; i++) sum += i;
      let sum2 = 0; for (let i = a; i <= b; i++) sum2 += i;
      return { q: { prompt: "What does this program print?", code: `total = 0\nfor i in range(${a}, ${b}):\n    total = total + i\nprint(total)` }, a: String(sum), head: "Loops",
        steps: [`range(${a}, ${b}) gives ${Array.from({ length: b - a }, (_, k) => a + k).join(", ")} (it stops before ${b}).`, `Their total is <b>${sum}</b>.`], traps: [{ v: sum2, msg: `range(${a}, ${b}) stops just <b>before</b> ${b}.` }] };
    }
    if (t === 2) {
      const n = R(3, 12), k = R(2, 9), s = R(0, 20);
      return { q: { prompt: "What does this program print?", code: `count = ${s}\nfor i in range(${n}):\n    count = count + ${k}\nprint(count)` }, a: String(s + n * k), head: "Loops",
        steps: [`range(${n}) runs ${n} times.`, `${s} + ${n} × ${k} = <b>${s + n * k}</b>`], traps: [{ v: s + (n - 1) * k, msg: `range(${n}) runs exactly ${n} times (i = 0 to ${n - 1}).` }] };
    }
    if (t === 3) {
      const x = R(1, 30), b = R(5, 25), k = R(2, 9);
      const out = x > b ? x - k : x + k;
      return { q: { prompt: "What does this program print?", code: `x = ${x}\nif x > ${b}:\n    print(x - ${k})\nelse:\n    print(x + ${k})` }, a: String(out), head: "If statements",
        steps: [`Is ${x} &gt; ${b}? ${x > b ? "Yes" : "No"}.`, `So it prints ${x} ${x > b ? "−" : "+"} ${k} = <b>${out}</b>.`], traps: [{ v: x > b ? x + k : x - k, msg: "Check the condition carefully: only one of the two lines runs." }] };
    }
    if (t === 4) {
      const n = R(2, 6), k = R(2, 4);
      return { q: { prompt: "What does this program print?", code: `p = 1\nfor i in range(${n}):\n    p = p * ${k}\nprint(p)` }, a: String(k ** n), head: "Loops that multiply",
        steps: [`p is multiplied by ${k}, ${n} times: ${k}^${n}.`, `= <b>${k ** n}</b>`], traps: [{ v: k * n, msg: `Multiplying by ${k} again and again makes a power: ${k}^${n}, not ${k} × ${n}.` }] };
    }
    if (t === 5) {
      const n = R(10, 200);
      let m = n, steps = 0; while (m > 1) { m = Math.floor(m / 2); steps++; }
      return { q: { prompt: "What does this program print? (// divides and drops the remainder.)", code: `n = ${n}\nsteps = 0\nwhile n > 1:\n    n = n // 2\n    steps = steps + 1\nprint(steps)` }, a: String(steps), head: "While loops",
        steps: ["Keep halving (dropping remainders) and count until n is 1.", `${n} → ... → 1 takes <b>${steps}</b> steps.`], traps: [] };
    }
    const n = R(5, 20);
    const opts = [`for i in range(1, ${n} + 1):`, `for i in range(${n}):`, `for i in range(1, ${n} - 1):`, `for i in range(0, ${n} - 1):`];
    return { ...choose(opts.map((o) => `<code>${o}</code>`), 0), q: { prompt: `This program should print the sum 1 + 2 + ... + ${n}, but it gives the wrong answer. Which line should replace line 2?`, code: `total = 0\nfor i in range(1, ${n}):\n    total = total + i\nprint(total)` }, head: "Fixing code",
      steps: [`range(1, ${n}) stops at ${n - 1}, so ${n} is never added.`, `To include ${n}, the stop value must be ${n} + 1.`], traps: [] };
  },

  // ------------------------------------------------------------ 9. Data, scatter plots, lines of best fit
  g9u9(tier) {
    const t = T(tier, [0, 1, 5], [0, 1, 2, 3, 5], [2, 3, 4]);
    if (t === 0) {
      const kind = R(0, 2), pts = [];
      const m = kind === 0 ? R(5, 12) / 10 : kind === 1 ? -R(5, 12) / 10 : 0;
      for (let k = 0; k < 12; k++) { const x = R(1, 10); pts.push([x, Math.max(0.5, Math.min(11.5, (kind === 1 ? 10 : 2) + m * x + (kind === 2 ? R(0, 90) / 10 : R(-15, 15) / 10)))]); }
      return { choices: ["Positive correlation", "Negative correlation", "No correlation"], a: LETTERS[kind], strict: true, q: "What kind of correlation does this scatter plot show?",
        fig: { graph: { x: [0, 11], y: [0, 12], scatter: pts } }, head: "Correlation", steps: ["Up to the right = positive. Down to the right = negative. No pattern = none."], traps: [] };
    }
    const ctx = pick([["study time (h)", "test score (%)", "h", "S"], ["temperature (°C)", "drinks sold", "t", "D"], ["age of a car (years)", "value ($1000s)", "a", "V"], ["hours of practice", "free throws made", "h", "F"]]);
    if (t === 1) {
      const m = R(2, 9), b = R(10, 50), x = R(2, 8);
      return { q: `A line of best fit for ${ctx[0]} and ${ctx[1]} is ${ctx[3]} = ${m}${ctx[2]} + ${b}. Predict ${ctx[3]} when ${ctx[2]} = ${x}.`, a: String(m * x + b), head: "Predicting with a line of best fit",
        steps: [`Substitute ${ctx[2]} = ${x}.`, `${m}(${x}) + ${b} = <b>${m * x + b}</b>`], traps: [{ v: m + x + b, msg: `${m}${ctx[2]} means ${m} times ${ctx[2]}.` }] };
    }
    if (t === 2) {
      const lo = R(1, 5), hi = lo + R(4, 8), inside = Math.random() < 0.5, x = inside ? R(lo + 1, hi - 1) : hi + R(3, 10);
      return { choices: ["Interpolation", "Extrapolation"], a: inside ? "A" : "B", strict: true, q: `The data were collected for ${ctx[0]} from ${lo} to ${hi}. Predicting the value at ${x} is...`, head: "Interpolating and extrapolating",
        steps: ["Inside the data's range is <b>interpolation</b>; outside it is <b>extrapolation</b> (less reliable).", `${x} is ${inside ? "inside" : "outside"} ${lo} to ${hi}.`], traps: [] };
    }
    if (t === 3) {
      const m = R(2, 9), b = R(10, 50);
      return { q: `A line of best fit is ${ctx[3]} = ${m}${ctx[2]} + ${b}, for ${ctx[0]} and ${ctx[1]}. By how much does ${ctx[3]} go up when ${ctx[2]} goes up by 1?`, a: String(m), head: "What the slope means",
        steps: ["The slope is the rate of change: the change in the output for each 1 more input.", `It goes up by <b>${m}</b>.`], traps: [{ v: b, msg: `${b} is the starting value (when ${ctx[2]} = 0). The slope tells the change for each 1 more.` }] };
    }
    if (t === 4) {
      const m = pick([1, -1]) * R(4, 9) / 10, b = m > 0 ? R(1, 3) : R(9, 11), pts = [];
      for (let k = 0; k < 10; k++) { const x = R(1, 10); pts.push([x, b + m * x + R(-8, 8) / 10]); }
      const L = (mm, bb) => ({ x: [0, 11], y: [0, 12], scatter: pts, curves: [{ f: `${mm}x+${bb}`.replace("+-", "-") }] });
      const opts = [L(m, b), L(-m, m > 0 ? 11 - b : 12 - b), L(m * 2.5, b - 3), L(m, b + 4)];
      return { ...choose(opts.map((g) => ({ graph: g })), 0), q: "Which line is the best line of best fit?", head: "Lines of best fit",
        steps: ["A line of best fit follows the trend, with about as many points above it as below."], traps: [] };
    }
    const data = Array.from({ length: R(5, 7) }, () => R(2, 30));
    const ask = Math.random() < 0.5;
    const s = [...data].sort((a, b) => a - b), n = s.length;
    const median = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    const mean = data.reduce((a, b) => a + b, 0) / n;
    return { q: `Find the ${ask ? "mean" : "median"} of: ${data.join(", ")}.${ask ? " Round to 1 decimal place if needed." : ""}`, a: ask ? fix(mean, 1) : dec(median, 1), head: "Mean and median",
      steps: ask ? [`Add them: ${data.reduce((a, b) => a + b, 0)}. Divide by ${n}.`, `Mean ≈ <b>${dec(mean, 1)}</b>`] : [`Put them in order: ${s.join(", ")}.`, `The middle value is <b>${dec(median, 1)}</b>.`],
      traps: [{ v: ask ? median : mean, msg: ask ? "That's the middle value (the median). The mean is the total divided by how many." : "That's the mean. The median is the middle value once they're in order." }] };
  },

  // ------------------------------------------------------------ 10. Geometric relationships
  g9u10(tier) {
    const t = T(tier, [0, 1, 4, 6], [1, 2, 3, 4, 6], [2, 3, 5]);
    if (t === 0) {
      if (Math.random() < 0.5) {
        const a = R(20, 160);
        return { q: `Two angles make a straight line. One is ${a}°. What is the other, in degrees?`, a: String(180 - a), head: "Angles on a line",
          steps: ["Angles on a straight line add to 180°.", `180 − ${a} = <b>${180 - a}</b>`], traps: [{ v: 360 - a, msg: "A straight line is 180°, not 360°." }] };
      }
      const a = R(20, 90), b = R(20, 160 - a);
      return { q: `A triangle has angles ${a}° and ${b}°. What is the third angle, in degrees?`, a: String(180 - a - b), head: "Angles in a triangle",
        steps: ["The angles of a triangle add to 180°.", `180 − ${a} − ${b} = <b>${180 - a - b}</b>`], traps: [{ v: 360 - a - b, msg: "A triangle's angles add to 180°." }] };
    }
    const names = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon" };
    if (t === 1) {
      const n = R(3, 20);
      return { q: `What is the sum of the interior angles of a polygon with ${n} sides, in degrees?`, a: String(180 * (n - 2)), head: "Interior angle sum",
        steps: ["Sum = 180°(n − 2)", `180 × (${n} − 2) = <b>${180 * (n - 2)}</b>`], traps: [{ v: 180 * n, msg: "Use n − 2: a polygon splits into n − 2 triangles." }] };
    }
    if (t === 2) {
      const n = pick([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]), ext = Math.random() < 0.4;
      return { q: `What is each ${ext ? "exterior" : "interior"} angle of a regular polygon with ${n} sides${names[n] ? ` (a regular ${names[n]})` : ""}, in degrees?`, a: String(ext ? 360 / n : (180 * (n - 2)) / n), head: "Regular polygons",
        steps: ext ? ["The exterior angles always add to 360°.", `360 ÷ ${n} = <b>${360 / n}</b>`] : [`Sum = 180 × (${n} − 2) = ${180 * (n - 2)}.`, `Each = ${180 * (n - 2)} ÷ ${n} = <b>${(180 * (n - 2)) / n}</b>`],
        traps: [{ v: ext ? (180 * (n - 2)) / n : 360 / n, msg: ext ? "That's the interior angle. The exterior angle is 180° minus it." : "That's the exterior angle. The interior angle is 180° minus it." }] };
    }
    if (t === 3) {
      const n = pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]);
      return { q: `Each interior angle of a regular polygon is ${(180 * (n - 2)) / n}°. How many sides does it have?`, a: String(n), head: "Working backwards",
        steps: [`Each exterior angle = 180 − ${(180 * (n - 2)) / n} = ${360 / n}°.`, `Sides = 360 ÷ ${360 / n} = <b>${n}</b>`], traps: [] };
    }
    const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
    if (t === 4) {
      const [a, b, c] = pick(triples), k = R(1, pick([1, 2, 3, 4])), leg = Math.random() < 0.4;
      return leg
        ? { q: `A right triangle has hypotenuse ${c * k} and one leg ${a * k}. Find the other leg.`, a: String(b * k), head: "Pythagorean theorem",
          steps: ["a² + b² = c², so b² = c² − a².", `b² = ${(c * k) ** 2} − ${(a * k) ** 2} = ${(b * k) ** 2}`, `b = √${(b * k) ** 2} = <b>${b * k}</b>`],
          traps: [{ v: +Math.sqrt((c * k) ** 2 + (a * k) ** 2).toFixed(1), msg: "The hypotenuse is the longest side: subtract the squares to find a leg." }] }
        : { q: `A right triangle has legs ${a * k} and ${b * k}. Find the hypotenuse.`, a: String(c * k), head: "Pythagorean theorem",
          steps: ["c² = a² + b²", `c² = ${(a * k) ** 2} + ${(b * k) ** 2} = ${(c * k) ** 2}`, `c = <b>${c * k}</b>`], traps: [{ v: a * k + b * k, msg: "Square the legs, add, then take the square root." }] };
    }
    if (t === 5) {
      const a = R(2, 15), b = R(2, 15);
      const c = Math.sqrt(a * a + b * b);
      if (Number.isInteger(c)) return G.g9u10(tier);
      return { q: `A ramp rises ${a} m over a horizontal distance of ${b} m. Use a calculator. How long is the ramp, in metres? Round to 1 decimal place.`, a: fix(c, 1), head: "Pythagorean theorem in context",
        steps: ["The ramp is the hypotenuse.", `c = √(${a}² + ${b}²) = √${a * a + b * b}`, `≈ <b>${dec(c, 1)}</b>`], traps: [{ v: a + b, msg: "Square, add, then take the square root." }] };
    }
    const a = R(40, 140);
    return { q: `Two parallel lines are crossed by a transversal. One co-interior angle is ${a}°. What is the other co-interior angle, in degrees?`, a: String(180 - a), head: "Parallel lines",
      steps: ["Co-interior angles (on the same side, between the parallel lines) add to 180°.", `180 − ${a} = <b>${180 - a}</b>`], traps: [{ v: a, msg: "Alternate angles are equal, but co-interior angles add to 180°." }] };
  },

  // ------------------------------------------------------------ 11. Surface area and volume
  g9u11(tier) {
    const t = T(tier, [0, 1, 2], [1, 2, 3, 4], [3, 4, 5, 6]);
    const rd = "Use a calculator. Round to 1 decimal place.";
    if (t === 0) {
      const l = R(2, 15), w = R(2, 12), h = R(2, 10);
      return { q: `A rectangular prism is ${l} cm by ${w} cm by ${h} cm. What is its volume, in cm³?`, a: String(l * w * h), head: "Volume of a prism",
        steps: ["V = l × w × h", `${l} × ${w} × ${h} = <b>${l * w * h}</b>`], traps: [{ v: 2 * (l * w + l * h + w * h), msg: "That's the surface area. Volume is l × w × h." }] };
    }
    if (t === 1) {
      const r = R(2, 12), h = R(3, 20), v = Math.PI * r * r * h;
      return { q: `A cylinder has radius ${r} cm and height ${h} cm. ${rd} What is its volume, in cm³?`, a: fix(v, 1), head: "Volume of a cylinder",
        steps: ["V = πr²h", `π × ${r}² × ${h} = ${r * r * h}π`, `≈ <b>${dec(v, 1)}</b>`], traps: [{ v: +(Math.PI * 2 * r * h).toFixed(1), msg: "Square the radius: V = πr²h." }, { v: +(Math.PI * (2 * r) ** 2 * h).toFixed(1), msg: "Use the radius, not the diameter." }] };
    }
    if (t === 2) {
      const cone = Math.random() < 0.5, r = R(2, 10), h = R(3, 18), s = R(2, 12);
      if (cone) {
        const v = (Math.PI * r * r * h) / 3;
        return { q: `A cone has radius ${r} cm and height ${h} cm. ${rd} What is its volume, in cm³?`, a: fix(v, 1), head: "Volume of a cone",
          steps: ["V = (1/3)πr²h", `(1/3) × π × ${r}² × ${h}`, `≈ <b>${dec(v, 1)}</b>`], traps: [{ v: +(v * 3).toFixed(1), msg: "A cone is one third of the cylinder: multiply by 1/3." }] };
      }
      return { q: `A square-based pyramid has a base ${s} m by ${s} m and a height of ${h} m. What is its volume, in m³? Round to 1 decimal place if needed.`, a: dec((s * s * h) / 3, 1), head: "Volume of a pyramid",
        steps: ["V = (1/3)(area of base)h", `(1/3) × ${s * s} × ${h}`, `≈ <b>${dec((s * s * h) / 3, 1)}</b>`], traps: [{ v: s * s * h, msg: "A pyramid is one third of the prism with the same base and height." }] };
    }
    if (t === 3) {
      const r = R(2, 15), sa = Math.random() < 0.4;
      return sa
        ? { q: `A sphere has radius ${r} cm. ${rd} What is its surface area, in cm²?`, a: fix(4 * Math.PI * r * r, 1), head: "Surface area of a sphere",
          steps: ["SA = 4πr²", `4 × π × ${r}²`, `≈ <b>${dec(4 * Math.PI * r * r, 1)}</b>`], traps: [{ v: +(Math.PI * r * r).toFixed(1), msg: "A sphere's surface is 4 times πr²." }] }
        : { q: `A sphere has radius ${r} cm. ${rd} What is its volume, in cm³?`, a: fix((4 / 3) * Math.PI * r ** 3, 1), head: "Volume of a sphere",
          steps: ["V = (4/3)πr³", `(4/3) × π × ${r}³`, `≈ <b>${dec((4 / 3) * Math.PI * r ** 3, 1)}</b>`], traps: [{ v: +(4 * Math.PI * r * r).toFixed(1), msg: "That's the surface area. Volume uses r³: (4/3)πr³." }] };
    }
    if (t === 4) {
      const r = R(2, 10), h = R(3, 20), sa = 2 * Math.PI * r * r + 2 * Math.PI * r * h;
      return { q: `A closed cylinder has radius ${r} cm and height ${h} cm. ${rd} What is its total surface area, in cm²?`, a: fix(sa, 1), head: "Surface area of a cylinder",
        steps: ["SA = 2πr² (top and bottom) + 2πrh (the side)", `2π(${r})² + 2π(${r})(${h})`, `≈ <b>${dec(sa, 1)}</b>`], traps: [{ v: +(2 * Math.PI * r * h).toFixed(1), msg: "Add the two circles (top and bottom) too." }] };
    }
    if (t === 5) {
      if (Math.random() < 0.5) {
        const P = R(3, 30) * 4;
        return { q: `A rectangular garden has a perimeter of ${P} m. What is the <b>largest</b> area it can have, in m²?`, a: String((P / 4) ** 2), head: "Optimization",
          steps: ["For a fixed perimeter, a square gives the largest area.", `Each side = ${P} ÷ 4 = ${P / 4}.`, `Area = ${P / 4}² = <b>${(P / 4) ** 2}</b>`], traps: [{ v: P / 4, msg: "That's the side length. Area = side × side." }] };
      }
      const r = R(2, 8), h = R(3, 15), V = Math.PI * r * r * h;
      return { q: `A cylinder has volume ${dec(V, 1)} cm³ and radius ${r} cm. ${rd} What is its height, in cm?`, a: fix(V / (Math.PI * r * r), 1), head: "Missing dimension",
        steps: ["V = πr²h, so h = V ÷ (πr²).", `${dec(V, 1)} ÷ (π × ${r}²)`, `≈ <b>${dec(V / (Math.PI * r * r), 1)}</b>`], traps: [] };
    }
    const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]);
    const sa = Math.PI * a * a + Math.PI * a * c;
    return { q: `A cone has radius ${a} cm and height ${b} cm. ${rd} What is its total surface area, in cm²? (First find the slant height.)`, a: fix(sa, 1), head: "Surface area of a cone",
      steps: [`Slant height s = √(${a}² + ${b}²) = ${c}.`, "SA = πr² + πrs", `π(${a})² + π(${a})(${c}) ≈ <b>${dec(sa, 1)}</b>`], traps: [{ v: +(Math.PI * a * a + Math.PI * a * b).toFixed(1), msg: "Use the slant height (s), not the height, for the curved surface." }] };
  },

  // ------------------------------------------------------------ 12. Financial literacy
  g9u12(tier) {
    const t = T(tier, [0, 3, 4], [0, 1, 2, 3, 4], [1, 2, 5]);
    if (t === 0) {
      const P = R(2, 40) * 50, r = pick([2, 2.5, 3, 3.5, 4, 5, 6]), y = R(1, 6);
      const I = (P * r * y) / 100;
      return { q: `$${P} is invested at ${r}% simple interest per year for ${y} year${y > 1 ? "s" : ""}. How much interest is earned, in dollars?`, a: I.toFixed(2), head: "Simple interest",
        steps: ["I = Prt", `${P} × ${r / 100} × ${y} = <b>${I.toFixed(2)}</b>`], traps: [{ v: P * r * y, msg: `Change ${r}% to a decimal: ${r / 100}.` }, { v: P + I, msg: "That's the total amount. The question asks for the interest only." }] };
    }
    if (t === 1) {
      const P = R(2, 40) * 100, r = pick([2, 3, 4, 5, 6, 8]), n = R(2, 10);
      const A = P * (1 + r / 100) ** n;
      return { q: `$${P} is invested at ${r}% per year, compounded annually. Use a calculator. How much is it worth after ${n} years? Round to the nearest cent.`, a: A.toFixed(2), head: "Compound interest",
        steps: ["A = P(1 + i)^n", `${P} × ${(1 + r / 100).toFixed(2)}^${n}`, `≈ <b>${A.toFixed(2)}</b>`], traps: [{ v: +(P * (1 + (r * n) / 100)).toFixed(2), msg: "That's simple interest. Compound interest raises (1 + i) to the power n." }] };
    }
    if (t === 2) {
      const V = R(15, 60) * 1000, d = pick([10, 12, 15, 18, 20, 25]), n = R(2, 8);
      const A = V * (1 - d / 100) ** n;
      return { q: `A car worth $${V} depreciates ${d}% per year. Use a calculator. What is it worth after ${n} years? Round to the nearest cent.`, a: A.toFixed(2), head: "Depreciation",
        steps: ["Depreciation: A = P(1 − i)^n", `${V} × ${(1 - d / 100).toFixed(2)}^${n}`, `≈ <b>${A.toFixed(2)}</b>`], traps: [{ v: +(V * (1 - (d * n) / 100)).toFixed(2), msg: "Each year it loses a percent of its <b>current</b> value: use (1 − i)^n." }] };
    }
    if (t === 3) {
      const [cur, rate] = pick([["USD", 1.36], ["EUR", 1.48], ["GBP", 1.72], ["MXN", 0.075]]);
      const toCad = Math.random() < 0.5, amt = cur === "MXN" ? R(10, 200) * 10 : R(10, 500);
      return toCad
        ? { q: `1 ${cur} = ${rate} CAD. How many Canadian dollars is ${amt} ${cur}? Round to the nearest cent.`, a: (amt * rate).toFixed(2), head: "Exchange rates",
          steps: [`Multiply by the rate: ${amt} × ${rate}.`, `= <b>${(amt * rate).toFixed(2)}</b> CAD`], traps: [{ v: +(amt / rate).toFixed(2), msg: `Each ${cur} is worth ${rate} CAD, so multiply.` }] }
        : { q: `1 ${cur} = ${rate} CAD. How many ${cur} do you get for ${amt} CAD? Round to the nearest cent.`, a: (amt / rate).toFixed(2), head: "Exchange rates",
          steps: [`Divide by the rate: ${amt} ÷ ${rate}.`, `≈ <b>${(amt / rate).toFixed(2)}</b> ${cur}`], traps: [{ v: +(amt * rate).toFixed(2), msg: "Going from CAD to the other currency: divide by the rate." }] };
    }
    if (t === 4) {
      const inc = R(20, 50) * 100, rent = R(8, 18) * 100, food = R(3, 8) * 100, phone = R(5, 9) * 10, transit = pick([128, 156, 143, 0]);
      const save = inc - rent - food - phone - transit;
      return { q: `A monthly budget: income $${inc}. Rent $${rent}, food $${food}, phone $${phone}${transit ? `, transit $${transit}` : ""}. How much is left to save, in dollars?`, a: String(save), head: "Budgets",
        steps: ["Savings = income − all expenses.", `${inc} − ${rent + food + phone + transit} = <b>${save}</b>`], traps: [{ v: rent + food + phone + transit, msg: "That's the total spent. Subtract it from the income." }] };
    }
    const P = R(5, 50) * 100, r = pick([3, 4, 5, 6]), y = R(2, 5);
    const A = P * (1 + r / 1200) ** (12 * y);
    return { q: `$${P} is invested at ${r}% per year, compounded <b>monthly</b>, for ${y} years. Use a calculator. What is the final amount? Round to the nearest cent.`, a: A.toFixed(2), head: "Compounding monthly",
      steps: [`Rate per month i = ${r}% ÷ 12; number of months n = 12 × ${y} = ${12 * y}.`, `A = ${P}(1 + ${r / 100}/12)^${12 * y}`, `≈ <b>${A.toFixed(2)}</b>`],
      traps: [{ v: +(P * (1 + r / 100) ** y).toFixed(2), msg: "That's compounding yearly. Monthly: divide the rate by 12 and use 12 × years periods." }] };
  },
};

// A common-mistake message must never fire on the right answer (with some numbers, 2 × 2 = 2²).
// Mistake checks with long decimals (−2.666...) would never match what she types, and duplicates add nothing.
function withoutClashes(it) {
  const q = typeof it.q === "string" ? it.q : "";
  const hits = (v) => (it.kind ? markAnswer(String(v), it).ok : check(plain(String(v)), it.a, q, { strict: it.strict, approx: true }));
  const nice = (v) => typeof v !== "number" || (Number.isFinite(v) && Math.abs(v * 100 - Math.round(v * 100)) < 1e-9);
  const seen = new Set();
  return { ...it, traps: (it.traps || []).filter((t) => nice(t.v) && !seen.has(String(t.v)) && seen.add(String(t.v)) && !hits(t.v)) };
}
export const GEN9 = Object.fromEntries(Object.entries(G).map(([id, f]) => [id, (tier = 2) => withoutClashes(f(clampTier(tier)))]));
