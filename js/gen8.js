// Grade 8 question makers: new numbers every time, at three tiers (1 = warm-up, 2 = core, 3 = challenge).
// Each maker returns {q, a, head?, strict?, steps, traps}. Answers use the same display style as the
// Grade 8 workbook (content.js), so the shared checker marks both the same way.
import { check } from "./checker.js";

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[R(0, arr.length - 1)];
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = R(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const MINUS = "−";
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a * b) / gcd(a, b);
const clampTier = (t) => Math.min(Math.max(t || 2, 1), 3);
/** Pick a question type for this tier: T(tier, [warm-up types], [core types], [challenge types]). */
const T = (tier, ...lists) => pick(lists[clampTier(tier) - 1]);

function grp(n) {
  const neg = n < 0;
  const [i, d] = String(Math.abs(n)).split(".");
  return (neg ? MINUS : "") + i.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d !== undefined ? "." + d : "");
}
function dec(x, places = 4) {
  let s = (Math.round(x * 10 ** places) / 10 ** places).toFixed(places);
  if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, "");
  const neg = s.startsWith("-") && s !== "-0";
  s = s.replace(/^-/, "");
  const [i, d] = s.split(".");
  return (neg ? MINUS : "") + i.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d !== undefined ? "." + d : "");
}
const int = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
const par = (n) => (n < 0 ? `(${int(n)})` : String(n));
const cmp = (a, b) => (a > b ? "&gt;" : a < b ? "&lt;" : "=");
/** Money from cents: $1 210.00 */
const money = (c) => `${c < 0 ? MINUS : ""}$${grp(Math.floor(Math.abs(c) / 100))}.${String(Math.abs(c) % 100).padStart(2, "0")}`;

/** A fraction in simplest form, as the workbook writes it: 3/4, 2 1/2, 5, −1/3. */
function frac(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  n /= g; d /= g;
  const sign = n < 0 ? MINUS : "";
  n = Math.abs(n);
  if (d === 1) return sign + n;
  if (n > d) return `${sign}${Math.floor(n / d)} ${n % d}/${d}`;
  return `${sign}${n}/${d}`;
}
const mixed = (w, n, d) => (w ? `${w} ${n}/${d}` : `${n}/${d}`);

// ------------------------------------------------------------------ the 17 units
const G = {
  // 1. Rational & irrational numbers
  g8u1(tier) {
    const t = T(tier, [0], [0, 1], [1, 2]);
    if (t === 0) {
      const k = R(0, 4);
      if (k === 0) { const n = R(1, 9), d = pick([2, 3, 4, 5, 7, 8, 9]); return { q: `${n}/${d}`, a: "R", head: "Rational (R) or irrational (I)?",
        steps: ["A <b>rational</b> number can be written as a fraction of two integers.", `${n}/${d} already is a fraction, so it is <b>R</b>.`],
        traps: [{ v: "I", msg: "A fraction of two integers is always <b>rational</b>." }] }; }
      if (k === 1) { const r = R(2, 12); return { q: `√${r * r}`, a: `R (= ${r})`, head: "Rational (R) or irrational (I)?",
        steps: ["Is the number under the root a <b>perfect square</b>?", `${r} × ${r} = ${r * r}, so √${r * r} = ${r}. A whole number is rational: <b>R</b>.`],
        traps: [{ v: "I", msg: `Check: ${r} × ${r} = ${r * r}. So √${r * r} is exactly ${r}, which is rational.` }] }; }
      if (k === 2) { const n = pick([2, 3, 5, 6, 7, 8, 10, 11, 13, 15, 17, 19]); return { q: `√${n}`, a: "I", head: "Rational (R) or irrational (I)?",
        steps: [`${n} is not a perfect square (no whole number times itself makes ${n}).`, "The square root of a non-perfect square never stops and never repeats: <b>I</b>."],
        traps: [{ v: "R", msg: `${n} is not a perfect square, so √${n} is a decimal that never stops or repeats: irrational.` }] }; }
      if (k === 3) { const d = pick(["0.", "1.", "2."]) + R(1, 9) + R(1, 9) + "..."; const rep = d.slice(0, -3); const tail = rep.slice(-2);
        const v = rep + tail + tail + "..."; return { q: v, a: "R", head: "Rational (R) or irrational (I)?",
        steps: [`Look for a pattern: the digits ${tail} keep <b>repeating</b>.`, "A repeating decimal can be written as a fraction, so it is <b>R</b>."],
        traps: [{ v: "I", msg: "This decimal repeats. Repeating decimals are rational." }] }; }
      return { q: "π", a: "I", head: "Rational (R) or irrational (I)?", steps: ["π = 3.14159... never stops and never repeats.", "So π is <b>I</b> (irrational). 3.14 is only an estimate."],
        traps: [{ v: "R", msg: "3.14 is just an estimate. The real π never stops or repeats, so it is irrational." }] };
    }
    if (t === 1) {
      const d = pick([4, 5, 8, 20, 3, 9, 11, 6]), n = R(1, d - 1);
      if (gcd(n, d) !== 1) return G.g8u1(tier);
      const v = n / d;
      const term = [4, 5, 8, 20].includes(d);
      const a = dec(v, 4);
      const shown = (Math.floor(v * 10000 + 1e-9) / 10000).toFixed(4) + "...";
      return { q: `${n}/${d} =`, a: term ? a : `${shown} (repeating)`, head: "Write the fraction as a decimal.",
        steps: [`A fraction is a division: ${n} ÷ ${d}.`, term ? `${n} ÷ ${d} = <b>${a}</b>. It stops, so it's a terminating decimal.`
          : `${n} ÷ ${d} = ${shown} The digits repeat forever, so write it with "..." (a repeating decimal).`],
        traps: [{ v: d / n, msg: `You divided ${d} ÷ ${n}. A fraction means top ÷ bottom: ${n} ÷ ${d}.` }] };
    }
    // order from least to greatest
    const base = R(1, 3), pool = [];
    const add = (txt, val) => { if (pool.every((p) => Math.abs(p.val - val) > 0.02)) pool.push({ txt, val }); };
    for (let g = 0; pool.length < 4 && g < 50; g++) {
      const k = R(0, 2);
      if (k === 0) { const x = base + R(0, 9) / 10; add(dec(x, 1), x); }
      if (k === 1) { const d = pick([4, 5, 8]), n = R(base * d, (base + 1) * d - 1); if (gcd(n, d) === 1) add(`${n}/${d}`, n / d); }
      if (k === 2) { const s = R(base * base + 1, (base + 1) * (base + 1) - 1); add(`√${s}`, Math.sqrt(s)); }
    }
    const sorted = [...pool].sort((x, y) => x.val - y.val);
    const ans = sorted.map((p) => p.txt).join(", ");
    return { q: shuffle(pool).map((p) => p.txt).join(", &nbsp; "), a: ans, head: "Order from least to greatest.",
      steps: ["Change every number to a decimal.", pool.map((p) => `${p.txt} = ${dec(p.val, 3)}`).join(" &nbsp; "), `Now order them: <b>${ans}</b>`],
      traps: [{ v: [...sorted].reverse().map((p) => p.txt).join(", "), msg: "That's greatest to least. Start with the <b>smallest</b>." }] };
  },

  // 2. Squares & square roots
  g8u2(tier) {
    const t = T(tier, [0, 1], [0, 1, 2], [2, 3]);
    const n = tier >= 2 ? R(11, 20) : R(2, 12);
    if (t === 0) return { q: `${n}^2 =`, a: String(n * n), steps: [`${n}^2 means ${n} × ${n}.`, `${n} × ${n} = <b>${n * n}</b>`],
      traps: [{ v: 2 * n, msg: `${n}^2 is ${n} × ${n}, not ${n} × 2.` }] };
    if (t === 1) return { q: `√${n * n} =`, a: String(n), steps: [`Which number times itself makes ${n * n}?`, `${n} × ${n} = ${n * n}, so √${n * n} = <b>${n}</b>`],
      traps: [{ v: (n * n) / 2, msg: "Square root is not ÷ 2. Find the number that times <b>itself</b> makes it." }] };
    if (t === 2) {
      let s; do s = R(3, 99); while (Number.isInteger(Math.sqrt(s)));
      const lo = Math.floor(Math.sqrt(s)), r1 = Math.round(Math.sqrt(s) * 10) / 10, r2 = Math.round(Math.sqrt(s) * 100) / 100;
      return { q: `√${s} ≈`, a: `${dec(r1, 1)} (${dec(r2, 2)})`, head: "Estimate to one decimal place (no calculator).",
        steps: [`Find the perfect squares on each side: ${lo * lo} < ${s} < ${(lo + 1) * (lo + 1)}.`, `So √${s} is between ${lo} and ${lo + 1}, closer to ${s - lo * lo < (lo + 1) * (lo + 1) - s ? lo : lo + 1}.`,
          `Test a decimal: ${dec(r1, 1)} × ${dec(r1, 1)} = ${dec(r1 * r1, 2)}. So √${s} ≈ <b>${dec(r1, 1)}</b>`],
        traps: [{ v: s / 2, msg: "Square root is not ÷ 2. Look for the perfect squares just below and above." }] };
    }
    const side = R(4, 25), unit = pick(["m", "cm"]);
    if (R(0, 1)) return { q: `A square garden has an area of ${side * side} ${unit}^2. How long is each side?`, a: `${side} ${unit}`,
      steps: ["Area of a square = side × side.", `Which number times itself is ${side * side}? √${side * side} = <b>${side} ${unit}</b>`],
      traps: [{ v: (side * side) / 4, msg: "Dividing by 4 works for perimeter, not area. Area = side × side, so take the square root." }] };
    return { q: `A square has an area of ${side * side} ${unit}^2. What is its perimeter?`, a: `${4 * side} ${unit}`,
      steps: [`First find the side: √${side * side} = ${side} ${unit}.`, `Perimeter = 4 × side = 4 × ${side} = <b>${4 * side} ${unit}</b>`],
      traps: [{ v: side, msg: "That's one side. The perimeter goes all the way around: 4 sides." }] };
  },

  // 3. Powers of ten & scientific notation
  g8u3(tier) {
    const t = T(tier, [0], [0, 1, 2], [2, 3, 4]);
    const mant = () => (R(0, 1) ? R(1, 9) : R(11, 99) / 10);
    if (t === 0 || t === 1) {
      const m = mant(), k = t === 0 ? R(3, 8) : -R(2, 5), v = m * 10 ** k;
      const std = k > 0 ? grp(Math.round(v)) : dec(v, 8);
      return { q: `${std} → sci. notation`, a: `${dec(m, 1)} × 10^${k}`,
        steps: ["Move the decimal point until the front number is <b>from 1 to under 10</b>.", `${std} → ${dec(m, 1)}. The point moved ${Math.abs(k)} places ${k > 0 ? "left, so the power is positive" : "right, so the power is negative"}.`,
          `Answer: <b>${dec(m, 1)} × 10^${k}</b>`],
        traps: [{ v: m * 10 ** -k, msg: `Check the sign of the power: ${k > 0 ? "a big number has a <b>positive</b> power" : "a small number (less than 1) has a <b>negative</b> power"}.` }] };
    }
    if (t === 2) {
      const m = mant(), k = R(0, 1) ? R(2, 6) : -R(1, 4), v = m * 10 ** k;
      const std = k > 0 ? grp(Math.round(v)) : dec(v, 8);
      return { q: `${dec(m, 1)} × 10^${k} → standard`, a: std,
        steps: [`The power is ${k}: move the decimal point ${Math.abs(k)} places to the ${k > 0 ? "<b>right</b> (bigger)" : "<b>left</b> (smaller)"}.`, `Fill empty places with zeros: <b>${std}</b>`],
        traps: [{ v: m * 10 ** -k, msg: "You moved the decimal point the wrong way. Positive power = bigger number; negative power = smaller." }] };
    }
    if (t === 3) {
      const m1 = mant(), m2 = mant(), k1 = R(-5, 8), k2 = R(0, 2) ? k1 + pick([-1, 1, 2, -2]) : k1;
      const v1 = m1 * 10 ** k1, v2 = m2 * 10 ** k2;
      return { q: `${dec(m1, 1)} × 10^${k1} &nbsp;___&nbsp; ${dec(m2, 1)} × 10^${k2}`, a: cmp(v1, v2), head: "Write &lt;, &gt; or =.",
        steps: ["Compare the <b>powers of 10</b> first: the bigger power is the bigger number.", k1 === k2 ? `Same power (${k1}), so compare the front numbers: ${dec(m1, 1)} and ${dec(m2, 1)}.` : `${k1} ${k1 > k2 ? ">" : "<"} ${k2}, so the ${k1 > k2 ? "first" : "second"} number is bigger.`] };
    }
    let a1, a2; do { a1 = R(1, 4); a2 = R(1, 4); } while (a1 * a2 >= 10);
    const e1 = R(2, 6), e2 = R(-3, 5);
    return { q: `(${a1} × 10^${e1}) × (${a2} × 10^${e2}) = <span class="muted">(answer in scientific notation)</span>`, a: `${a1 * a2} × 10^${e1 + e2}`,
      steps: [`Multiply the front numbers: ${a1} × ${a2} = ${a1 * a2}.`, `Multiply powers of 10 by <b>adding</b> the exponents: ${e1} + ${par(e2)} = ${e1 + e2}.`, `Answer: <b>${a1 * a2} × 10^${e1 + e2}</b>`],
      traps: [{ v: a1 * a2 * 10 ** (e1 * e2), msg: "When you multiply powers of 10, <b>add</b> the exponents (don't multiply them)." }] };
  },

  // 4. Fractions: all four operations
  g8u4(tier) {
    const t = T(tier, [0, 1], [2, 3, 4], [5, 6, 7]);
    const head = "Simplify your answer.";
    const pf = () => { const d = pick([2, 3, 4, 5, 6, 8, 10, 12]); let n; do n = R(1, d - 1); while (gcd(n, d) !== 1); return [n, d]; };
    if (t === 0 || t === 2) {
      // add or subtract: warm-up has one denominator a multiple of the other
      let [n1, d1] = pf(), [n2, d2] = pf();
      if (t === 0) { d2 = d1 * pick([1, 2]); if (d2 > 12) d2 = d1; do n2 = R(1, d2 - 1); while (gcd(n2, d2) !== 1 && d2 > 2); }
      const plus = R(0, 1) === 1 || n1 * d2 <= n2 * d1;
      const L = lcm(d1, d2), N = plus ? n1 * (L / d1) + n2 * (L / d2) : n1 * (L / d1) - n2 * (L / d2);
      const op = plus ? "+" : MINUS;
      return { q: `${n1}/${d1} ${op} ${n2}/${d2} =`, a: frac(N, L), head,
        steps: [`Find a common denominator: ${L}.`, `${n1}/${d1} = ${n1 * (L / d1)}/${L} &nbsp; and &nbsp; ${n2}/${d2} = ${n2 * (L / d2)}/${L}`,
          `${plus ? "Add" : "Subtract"} the tops: ${n1 * (L / d1)} ${op} ${n2 * (L / d2)} = ${N}, so ${N}/${L} = <b>${frac(N, L)}</b>`],
        traps: [{ v: plus ? (n1 + n2) / (d1 + d2) : (n1 - n2) / (d1 - d2 || 1), msg: `Don't ${plus ? "add" : "subtract"} the bottoms! Find a common denominator first.` }] };
    }
    if (t === 1 || t === 3) {
      const [n1, d1] = pf(), [n2, d2] = pf();
      return { q: `${n1}/${d1} × ${n2}/${d2} =`, a: frac(n1 * n2, d1 * d2), head,
        steps: ["Multiply the tops, then multiply the bottoms.", `${n1} × ${n2} = ${n1 * n2} &nbsp; and &nbsp; ${d1} × ${d2} = ${d1 * d2}`, `${n1 * n2}/${d1 * d2} = <b>${frac(n1 * n2, d1 * d2)}</b>`],
        traps: [{ v: (n1 * d2) / (d1 * n2), msg: "That's dividing. For × just multiply straight across: top × top, bottom × bottom." }] };
    }
    if (t === 4) {
      const [n1, d1] = pf(), [n2, d2] = pf();
      return { q: `${n1}/${d1} ÷ ${n2}/${d2} =`, a: frac(n1 * d2, d1 * n2), head,
        steps: ["Dividing by a fraction = multiplying by its <b>reciprocal</b> (flip the second fraction).", `${n1}/${d1} × ${d2}/${n2} = ${n1 * d2}/${d1 * n2}`, `Simplify: <b>${frac(n1 * d2, d1 * n2)}</b>`],
        traps: [{ v: (n1 * n2) / (d1 * d2), msg: "You multiplied without flipping. To divide, flip the <b>second</b> fraction, then multiply." }] };
    }
    if (t === 5) {
      // mixed numbers, add or subtract
      const w1 = R(1, 4), w2 = R(1, 3), [n1, d1] = pf(), [n2, d2] = pf();
      const i1 = w1 * d1 + n1, i2 = w2 * d2 + n2, L = lcm(d1, d2);
      const plus = R(0, 1) === 1 || i1 * d2 <= i2 * d1;
      const N = plus ? i1 * (L / d1) + i2 * (L / d2) : i1 * (L / d1) - i2 * (L / d2);
      const op = plus ? "+" : MINUS;
      return { q: `${mixed(w1, n1, d1)} ${op} ${mixed(w2, n2, d2)} =`, a: frac(N, L), head,
        steps: [`Change to improper fractions: ${i1}/${d1} ${op} ${i2}/${d2}.`, `Common denominator ${L}: ${i1 * (L / d1)}/${L} ${op} ${i2 * (L / d2)}/${L} = ${N}/${L}`, `As a mixed number: <b>${frac(N, L)}</b>`],
        traps: [{ v: plus ? w1 + w2 + (n1 + n2) / (d1 + d2) : w1 - w2 + (n1 - n2) / (d1 - d2 || 1), msg: "Don't add or subtract the bottoms. Use a common denominator." }] };
    }
    if (t === 6) {
      const w = R(1, 3), [n1, d1] = pf(), [n2, d2] = pf(), i1 = w * d1 + n1;
      const div = R(0, 1) === 1;
      const N = div ? i1 * d2 : i1 * n2, D = div ? d1 * n2 : d1 * d2;
      return { q: `${mixed(w, n1, d1)} ${div ? "÷" : "×"} ${n2}/${d2} =`, a: frac(N, D), head,
        steps: [`Change the mixed number to an improper fraction: ${mixed(w, n1, d1)} = ${i1}/${d1}.`, div ? `Flip the second fraction and multiply: ${i1}/${d1} × ${d2}/${n2} = ${N}/${D}` : `Multiply across: ${i1}/${d1} × ${n2}/${d2} = ${N}/${D}`,
          `Simplify: <b>${frac(N, D)}</b>`],
        traps: div ? [{ v: (i1 * n2) / (d1 * d2), msg: "To divide, flip the <b>second</b> fraction, then multiply." }] : [{ v: w + (n1 * n2) / (d1 * d2), msg: "Change the mixed number to an improper fraction first, then multiply." }] };
    }
    const [n, d] = pf(), food = pick(["cup of sugar", "cup of flour", "litre of milk"]);
    const bw = R(1, 3), bn = 1, bd = 2;
    const N = n * (bw * bd + bn), D = d * bd;
    return { q: `A recipe needs ${n}/${d} ${food} per batch. How much for ${mixed(bw, bn, bd)} batches?`, a: frac(N, D), head,
      steps: [`"Per batch" × number of batches: ${n}/${d} × ${mixed(bw, bn, bd)}.`, `${mixed(bw, bn, bd)} = ${bw * bd + bn}/${bd}, so ${n}/${d} × ${bw * bd + bn}/${bd} = ${N}/${D}`, `Simplify: <b>${frac(N, D)}</b>`],
      traps: [{ v: n / d + bw + bn / bd, msg: "You added. The amount for several batches is a <b>multiplication</b>." }] };
  },

  // 5. Integers & order of operations
  g8u5(tier) {
    const t = T(tier, [0, 1], [2, 3], [4, 5, 6]);
    const nz = (a, b) => { let x; do x = R(a, b); while (x === 0); return x; };
    if (t === 0) { const a = nz(-15, 15), b = nz(-15, 15); return { q: `${int(a)} + ${par(b)} =`, a: int(a + b),
      steps: [`Start at ${int(a)} on a number line.`, b < 0 ? `Adding a negative moves <b>left</b> ${-b}.` : `Adding moves <b>right</b> ${b}.`, `You land on <b>${int(a + b)}</b>.`],
      traps: a + b ? [{ v: -(a + b), msg: "Check the sign: did you land left or right of zero?" }] : [] }; }
    if (t === 1) { const a = nz(-15, 15), b = nz(-15, 15); return { q: `${int(a)} ${MINUS} ${par(b)} =`, a: int(a - b),
      steps: [`Start at ${int(a)}.`, b < 0 ? `Subtracting a negative = <b>adding</b>: ${int(a)} + ${-b}.` : `Subtracting moves <b>left</b> ${b}.`, `Answer: <b>${int(a - b)}</b>`],
      traps: [{ v: a + b, msg: b < 0 ? "Subtracting a negative is the same as <b>adding</b>." : "Subtracting moves left on the number line." }] }; }
    if (t === 2) {
      const a = nz(-9, 9), b = nz(-9, 9), div = R(0, 1) === 1;
      if (div) return { q: `${int(a * b)} ÷ ${par(b)} =`, a: int(a),
        steps: ["Divide the numbers without signs first.", "Signs: same signs → <b>positive</b>; different signs → <b>negative</b>.", `Answer: <b>${int(a)}</b>`],
        traps: [{ v: -a, msg: "Check the sign rule: same signs give a positive, different signs give a negative." }] };
      return { q: `${int(a)} × ${par(b)} =`, a: int(a * b),
        steps: [`${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}.`, "Signs: same signs → <b>positive</b>; different signs → <b>negative</b>.", `Answer: <b>${int(a * b)}</b>`],
        traps: [{ v: -(a * b), msg: "Check the sign rule: same signs give a positive, different signs give a negative." }] };
    }
    if (t === 3) {
      const a = nz(-10, 10), b = nz(-6, 6), c = R(2, 6);
      return { q: `${int(a)} + ${par(b)} × ${c} =`, a: int(a + b * c),
        steps: ["BEDMAS: <b>multiply before you add</b>.", `${par(b)} × ${c} = ${int(b * c)}`, `${int(a)} + ${par(b * c)} = <b>${int(a + b * c)}</b>`],
        traps: [{ v: (a + b) * c, msg: "You worked left to right. BEDMAS says <b>multiply first</b>, then add." }] };
    }
    if (t === 4) {
      const a = nz(-8, 8), b = nz(-8, 8), s = a + b, d = pick([1, 2, 4]);
      if (s === 0 || (s * s) % d) return G.g8u5(tier);
      return { q: `(${int(a)} + ${par(b)})^2 ÷ ${d} =`, a: int((s * s) / d),
        steps: [`<b>B</b>rackets first: ${int(a)} + ${par(b)} = ${int(s)}.`, `<b>E</b>xponent next: ${par(s)}^2 = ${s * s} (a negative squared is positive).`, `Then divide: ${s * s} ÷ ${d} = <b>${int((s * s) / d)}</b>`],
        traps: [{ v: -(s * s) / d, msg: "A negative number squared is <b>positive</b>: (−3)^2 = 9." }] };
    }
    if (t === 5) {
      const a = R(1, 9), b = R(2, 5), c = R(2, 4);
      return { q: `${a} ${MINUS} ${b}^2 × ${c} =`, a: int(a - b * b * c),
        steps: ["BEDMAS: exponents first, then multiply, then subtract.", `${b}^2 = ${b * b}, then ${b * b} × ${c} = ${b * b * c}`, `${a} ${MINUS} ${b * b * c} = <b>${int(a - b * b * c)}</b>`],
        traps: [{ v: (a - b) ** 2 * c, msg: "Only the " + b + " is squared, and subtraction comes <b>last</b>." }, { v: (a - b * b) * c, msg: "Multiply before you subtract." }] };
    }
    const s = -R(3, 12), r = R(2, 4), h = R(3, 6), start = R(5, 8);
    return { q: `At ${start} a.m. it is ${int(s)}°C. The temperature rises ${r}°C every hour. What is it at ${start + h} a.m.?`, a: `${int(s + r * h)}°C`,
      steps: [`From ${start} a.m. to ${start + h} a.m. is ${h} hours.`, `It rises ${r} × ${h} = ${r * h}°C.`, `${int(s)} + ${r * h} = <b>${int(s + r * h)}°C</b>`],
      traps: [{ v: s - r * h, msg: "The temperature <b>rises</b>, so add." }, { v: s + r, msg: `It rises ${r}°C <b>every hour</b> for ${h} hours.` }] };
  },

  // 6. Ratios, rates & percent
  g8u6(tier) {
    const t = T(tier, [0, 1], [2, 3, 4], [5, 6, 7]);
    if (t === 0) {
      let a, b; do { a = R(1, 9); b = R(1, 9); } while (a === b || gcd(a, b) !== 1);
      const k = R(2, 8);
      return { q: `Simplify ${a * k} : ${b * k}`, a: `${a} : ${b}`, steps: [`Find the biggest number that divides both: ${k}.`, `${a * k} ÷ ${k} = ${a} &nbsp; and &nbsp; ${b * k} ÷ ${k} = ${b}`, `Answer: <b>${a} : ${b}</b>`] };
    }
    if (t === 1) {
      const p = pick([10, 20, 25, 50]), n = p === 25 ? 4 * R(3, 30) : 10 * R(2, 30);
      return { q: `${p}% of ${n} =`, a: String((p * n) / 100),
        steps: [p === 50 ? "50% is half." : p === 25 ? "25% is a quarter: divide by 4." : p === 10 ? "10% is one tenth: divide by 10." : "Find 10% first, then double it.", `Answer: <b>${(p * n) / 100}</b>`],
        traps: [{ v: n - (p * n) / 100, msg: `That's what is <b>left</b> after taking ${p}%. The question asks for ${p}% itself.` }] };
    }
    if (t === 2) {
      const [u, per] = pick([["km", "h"], ["words", "min"], ["L", "min"]]), h = R(2, 6), r = R(6, 90);
      return { q: `${r * h} ${u} in ${h} ${per} = ___ ${u}/${per}`, a: `${r} ${u}/${per}`,
        steps: [`A unit rate means "per <b>1</b> ${per}".`, `${r * h} ÷ ${h} = <b>${r}</b> ${u}/${per}`], traps: [{ v: r * h * h, msg: "Divide (not multiply) to get the amount for 1." }] };
    }
    if (t === 3) {
      const p = pick([5, 15, 30, 35, 40, 60, 75]), n = 20 * R(2, 20);
      return { q: `${p}% of ${n} =`, a: dec((p * n) / 100, 2),
        steps: [`${p}% = ${p}/100 = ${dec(p / 100, 2)}`, `${dec(p / 100, 2)} × ${n} = <b>${dec((p * n) / 100, 2)}</b>`, `Check with 10%: 10% of ${n} is ${n / 10}.`],
        traps: [{ v: n - (p * n) / 100, msg: `That's what is left after taking ${p}%. The question asks for ${p}% itself.` }] };
    }
    if (t === 4) {
      const price = 10 * R(3, 20), off = pick([10, 20, 25, 30, 40, 50]), sale = price * (100 - off);
      return { q: `A $${price} jacket is ${off}% off. What is the sale price?`, a: money(sale),
        steps: [`Discount: ${off}% of $${price} = $${dec((price * off) / 100, 2)}.`, `Sale price: $${price} ${MINUS} $${dec((price * off) / 100, 2)} = <b>${money(sale)}</b>`, `Shortcut: pay ${100 - off}% → ${dec((100 - off) / 100, 2)} × ${price}.`],
        traps: [{ v: (price * off) / 100, msg: "That's the discount. The sale price is the price <b>minus</b> the discount." }] };
    }
    if (t === 5) {
      const price = 10 * R(3, 20), off = pick([10, 20, 25, 50]), sale = price * (100 - off), tot = Math.round((sale * 113) / 100);
      return { q: `A $${price} item is ${off}% off. Then 13% HST is added. What is the total?`, a: money(tot),
        steps: [`Sale price: ${dec((100 - off) / 100, 2)} × $${price} = ${money(sale)}.`, `Add 13% HST: ${money(sale)} × 1.13 = ${money(tot)}.`, "Take the discount <b>first</b>, then add tax."],
        traps: [{ v: sale / 100, msg: "That's the sale price. Now add the 13% HST." }] };
    }
    if (t === 6) {
      const from = 10 * R(2, 10), p = pick([10, 20, 25, 50, 75]), up = R(0, 1) === 1, to = up ? from + (from * p) / 100 : from - (from * p) / 100;
      return { q: `A price goes from $${from} to $${dec(to, 2)}. What is the percent ${up ? "increase" : "decrease"}?`, a: `${p}%`,
        steps: [`Change: $${dec(Math.abs(to - from), 2)}.`, `Percent change = change ÷ <b>original</b> × 100 = ${dec(Math.abs(to - from), 2)} ÷ ${from} × 100 = <b>${p}%</b>`],
        traps: [{ v: (Math.abs(to - from) / to) * 100, msg: "Divide by the <b>original</b> (starting) price, not the new one." }] };
    }
    const n = R(2, 6), each = R(15, 99), m = R(7, 15);
    return { q: `${n} pencils cost ${money(n * each)}. How much do ${m} pencils cost?`, a: money(m * each),
      steps: [`Unit price: ${money(n * each)} ÷ ${n} = ${money(each)} each.`, `${m} × ${money(each)} = <b>${money(m * each)}</b>`],
      traps: [{ v: (n * each * m) / 100, msg: `First find the price of <b>one</b> pencil (÷ ${n}), then multiply by ${m}.` }] };
  },

  // 7. Patterns & linear relations
  g8u7(tier) {
    const t = T(tier, [0], [1, 2, 3], [4, 5]);
    const a = pick([2, 3, 4, 5, 6, 7, -2, -3]);
    let b; do b = R(-6, 12); while (b === 0);
    const term = (n) => a * n + b;
    const rule = a > 0 ? `${a}n ${b < 0 ? MINUS : "+"} ${Math.abs(b)}` : `${b} ${MINUS} ${-a}n`;
    if (a < 0 && b <= 0) return G.g8u7(tier);
    if (t === 0) {
      const seq = [1, 2, 3, 4].map(term);
      return { q: `${seq.map(int).join(", ")}, ___ &nbsp; Next term:`, a: int(term(5)), head: "Find the next term.",
        steps: [`Find the jump between terms: ${int(seq[1])} ${MINUS} ${par(seq[0])} = ${int(a)}.`, `${a > 0 ? "Add" : "Subtract"} ${Math.abs(a)} each time: ${int(seq[3])} ${a > 0 ? "+" : MINUS} ${Math.abs(a)} = <b>${int(term(5))}</b>`],
        traps: [{ v: term(4) - a, msg: "Check the direction: is the pattern going up or down?" }] };
    }
    if (t === 1 || t === 2) {
      const n = t === 1 ? R(2, 12) : R(15, 40);
      return { q: `Use the rule t = ${rule}. &nbsp;Term ${n} =`, a: int(term(n)),
        steps: [`Replace n with ${n}: t = ${a > 0 ? `${a} × ${n} ${b < 0 ? MINUS : "+"} ${Math.abs(b)}` : `${b} ${MINUS} ${-a} × ${n}`}.`, `Multiply first, then ${a > 0 && b > 0 ? "add" : "subtract"}: <b>${int(term(n))}</b>`],
        traps: [{ v: a * (n + b), msg: "Multiply first (BEDMAS), then add or subtract." }] };
    }
    if (t === 3) {
      const n = R(5, 20);
      return { q: `Use the rule t = ${rule}. &nbsp;Which term equals ${int(term(n))}?`, a: `Term ${n}`,
        steps: [`Set up: ${rule} = ${int(term(n))}.`, a > 0 ? `${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)}: ${a}n = ${term(n) - b}.` : `Subtract ${b}: ${MINUS}${-a}n = ${int(term(n) - b)}.`, `Divide by ${int(a)}: n = <b>${n}</b>, so it's Term ${n}.`],
        traps: [{ v: a * term(n) + b, msg: "Work backwards: undo the + or − first, then divide." }] };
    }
    if (t === 4) {
      const seq = [1, 2, 3, 4].map(term);
      return { q: `${seq.map(int).join(", ")}, ... &nbsp; Write the rule for term n.`, a: `t = ${rule}`, head: "Write the rule (like t = 5n − 1).",
        steps: [`The jump is ${int(a)} each time, so the rule starts with ${int(a)}n.`, `Term 1: ${int(a)} × 1 = ${int(a)}. To get ${int(seq[0])}, ${b > 0 ? "add" : "subtract"} ${Math.abs(b)}.`, `Rule: <b>t = ${rule}</b>`] };
    }
    const fee = 5 * R(2, 8), per = R(2, 9), g = R(2, 12);
    if (R(0, 1)) return { q: `A phone plan costs $${fee} per month plus $${per} for each GB of data. What is the bill for ${g} GB?`, a: money((fee + per * g) * 100),
      steps: [`Equation: C = ${per}g + ${fee}.`, `C = ${per} × ${g} + ${fee} = ${per * g} + ${fee} = <b>$${fee + per * g}</b>`],
      traps: [{ v: (fee + per) * g, msg: `The $${fee} is charged only <b>once</b> a month, not for each GB.` }] };
    return { q: `A phone plan costs $${fee} per month plus $${per} for each GB of data. How many GB for a $${fee + per * g} bill?`, a: `${g} GB`,
      steps: [`Equation: ${per}g + ${fee} = ${fee + per * g}.`, `Subtract ${fee}: ${per}g = ${per * g}.`, `Divide by ${per}: g = <b>${g} GB</b>`],
      traps: [{ v: (fee + per * g) / per, msg: `Take away the $${fee} monthly fee first, then divide by ${per}.` }] };
  },

  // 8. Equations & inequalities
  g8u8(tier) {
    const t = T(tier, [0, 1], [2, 3, 4], [5, 6, 7]);
    const x = R(-9, 12) || 4;
    if (t === 0) { const a = R(2, 15), s = R(0, 1); const rhs = s ? x + a : x - a;
      return { q: `x ${s ? "+" : MINUS} ${a} = ${int(rhs)}`, a: `x = ${int(x)}`, head: "Solve.",
        steps: [`Undo the ${s ? "+" : MINUS} ${a}: ${s ? "subtract" : "add"} ${a} on both sides.`, `x = ${int(rhs)} ${s ? MINUS : "+"} ${a} = <b>${int(x)}</b>`, `Check: ${int(x)} ${s ? "+" : MINUS} ${a} = ${int(rhs)} ✓`],
        traps: [{ v: s ? rhs + a : rhs - a, msg: `Do the <b>opposite</b>: to undo ${s ? "+" : MINUS} ${a}, ${s ? "subtract" : "add"} ${a}.` }] }; }
    if (t === 1) { const a = pick([2, 3, 4, 5, 6, 7, 8, -2, -3, -5]);
      return { q: `${int(a)}x = ${int(a * x)}`, a: `x = ${int(x)}`, head: "Solve.",
        steps: [`Undo × ${par(a)}: divide both sides by ${int(a)}.`, `x = ${int(a * x)} ÷ ${par(a)} = <b>${int(x)}</b>`],
        traps: [{ v: -x, msg: "Check the sign rule when you divide." }, { v: a * x - a, msg: "Divide (don't subtract) to undo multiplying." }] }; }
    if (t === 2) { const a = R(2, 9), b = R(1, 15) * pick([1, -1]), c = a * x + b;
      return { q: `${a}x ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${int(c)}`, a: `x = ${int(x)}`, head: "Solve.",
        steps: [`Undo the ${b < 0 ? MINUS : "+"} ${Math.abs(b)} first: ${a}x = ${int(c - b)}.`, `Then divide by ${a}: x = <b>${int(x)}</b>`, `Check: ${a} × ${par(x)} ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${int(c)} ✓`],
        traps: [{ v: (c + b) / a, msg: `To undo ${b < 0 ? MINUS : "+"} ${Math.abs(b)}, do the opposite.` }, { v: c / a - b, msg: "Undo the adding or subtracting <b>before</b> you divide." }] }; }
    if (t === 3) { const d = R(2, 6), b = R(1, 9), y = d * R(-3, 6), c = y / d + b;
      return { q: `x/${d} + ${b} = ${int(c)}`, a: `x = ${int(y)}`, head: "Solve.",
        steps: [`Subtract ${b}: x/${d} = ${int(c - b)}.`, `Multiply by ${d}: x = <b>${int(y)}</b>`],
        traps: [{ v: (c - b) / d, msg: `x/${d} means x ÷ ${d}. To undo it, <b>multiply</b> by ${d}.` }] }; }
    if (t === 4) { const a = R(2, 12), v = R(-4, 12), op = pick([">", "<", "≥", "≤"]);
      const opH = { ">": "&gt;", "<": "&lt;", "≥": "≥", "≤": "≤" }[op];
      return { q: `x + ${a} ${opH} ${v + a}`, a: `x ${opH} ${int(v)}`, head: "Solve the inequality.",
        steps: [`Solve it like an equation: subtract ${a} from both sides.`, `x ${opH} ${v + a} ${MINUS} ${a}, so <b>x ${opH} ${int(v)}</b>`] }; }
    if (t === 5) {
      const a = -R(2, 6), v = R(-5, 6), op = pick([">", "<", "≥", "≤"]), flip = { ">": "<", "<": ">", "≥": "≤", "≤": "≥" }[op];
      const H = (o) => ({ ">": "&gt;", "<": "&lt;", "≥": "≥", "≤": "≤" }[o]);
      return { q: `${int(a)}x ${H(op)} ${int(a * v)}`, a: `x ${H(flip)} ${int(v)}`, head: "Solve the inequality.",
        steps: [`Divide both sides by ${int(a)}.`, "Dividing (or multiplying) by a <b>negative</b> number <b>flips</b> the inequality sign!", `So x ${H(flip)} ${int(v)}`],
        traps: [{ v: `x ${op} ${int(v)}`, msg: "Almost! When you divide by a <b>negative</b>, flip the sign." }] };
    }
    if (t === 6) {
      const a = R(3, 9), c = R(1, a - 1), b = R(-10, 10), d = (a - c) * x + b;
      if (!b || !d) return G.g8u8(tier);
      return { q: `${a}x ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${c}x ${d < 0 ? MINUS : "+"} ${Math.abs(d)}`, a: `x = ${int(x)}`, head: "Solve.",
        steps: [`Get the x's on one side: subtract ${c}x from both sides → ${a - c}x ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${int(d)}.`, `${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)}: ${a - c}x = ${int(d - b)}.`, `Divide by ${a - c}: x = <b>${int(x)}</b>`],
        traps: [{ v: (d - b) / (a + c), msg: `Subtract the ${c}x from both sides (don't add it).` }] };
    }
    const price = R(6, 15), extra = R(3, 10), n = R(2, 7), tot = price * n + extra;
    return { q: `Tickets cost $${price} each, plus one $${extra} snack. The total is $${tot}. How many tickets, t?`, a: `t = ${n}`, head: "Write and solve an equation.",
      steps: [`Equation: ${price}t + ${extra} = ${tot}.`, `Subtract ${extra}: ${price}t = ${tot - extra}.`, `Divide by ${price}: <b>t = ${n}</b>`],
      traps: [{ v: tot / price, msg: `Take away the $${extra} snack first, then divide by ${price}.` }] };
  },

  // 9. Coding (Python-style)
  g8u9(tier) {
    const t = T(tier, [0], [1, 2], [2, 3, 4]);
    const head = "Predict the output.";
    if (t === 0) {
      const a = R(2, 9), b = R(2, 5), c = R(1, 9);
      return { q: { code: `x = ${a}\nx = x * ${b}\nx = x - ${c}\nprint(x)` }, a: int(a * b - c), head,
        steps: ["Go line by line and keep track of x.", `x starts at ${a}. Then x = ${a} × ${b} = ${a * b}.`, `Then x = ${a * b} − ${c} = <b>${int(a * b - c)}</b>`],
        traps: [{ v: a, msg: "x <b>changes</b> on each line. Track its new value every time." }] };
    }
    if (t === 1) {
      const k = R(2, 6), n = R(4, 6), add = R(0, 3);
      const out = Array.from({ length: n - 1 }, (_, i) => k * (i + 1) + add);
      return { q: { code: `for i in range(1, ${n}):\n    print(i * ${k}${add ? ` + ${add}` : ""})` }, a: out.join(", "), head: head + " (Separate values with commas.)",
        steps: [`range(1, ${n}) gives i = 1, 2, ... up to ${n - 1}. It <b>stops before</b> ${n}.`, `i = 1 → ${out[0]}, i = 2 → ${out[1]}, ...`, `Output: <b>${out.join(", ")}</b>`],
        traps: [{ v: [...out, k * n + add].join(", "), msg: `range(1, ${n}) stops <b>before</b> ${n}.` }] };
    }
    if (t === 2) {
      const start = R(18, 40), step = R(3, 7), stop = R(3, 8);
      let n = start; while (n > stop) n -= step;
      return { q: { code: `n = ${start}\nwhile n > ${stop}:\n    n = n - ${step}\nprint(n)` }, a: int(n), head,
        steps: [`Keep subtracting ${step} while n is more than ${stop}.`, `${start} → ${start - step} → ... until n is ${stop} or less.`, `It stops at <b>${int(n)}</b>`],
        traps: [{ v: n + step, msg: `The loop keeps going while n > ${stop}. Do one more subtraction.` }] };
    }
    if (t === 3) {
      const n = R(4, 8);
      return { q: { code: `total = 0\nfor i in range(1, ${n + 1}):\n    total = total + i\nprint(total)` }, a: String((n * (n + 1)) / 2), head,
        steps: [`i goes 1, 2, ..., ${n}.`, `total adds each one: 1 + 2 + ... + ${n}.`, `= <b>${(n * (n + 1)) / 2}</b>`],
        traps: [{ v: ((n - 1) * n) / 2, msg: `range(1, ${n + 1}) goes all the way to ${n}.` }] };
    }
    const temp = R(-10, 10), lim = R(-2, 3);
    return { q: { code: `temp = ${temp}\nif temp < ${lim}:\n    print("Cold")\nelse:\n    print("Warm")` }, a: temp < lim ? "Cold" : "Warm", head,
      steps: [`Is ${temp} < ${lim}?`, `${temp < lim ? "Yes" : "No"}, so it prints <b>${temp < lim ? "Cold" : "Warm"}</b>.`],
      traps: [{ v: temp < lim ? "Warm" : "Cold", msg: "Compare carefully on a number line: is the temperature to the <b>left</b> of the limit?" }] };
  },

  // 10. Data
  g8u10(tier) {
    const t = T(tier, [0, 1, 2], [3, 4, 2], [5, 6, 7]);
    const make = (n) => {
      const vals = new Set(); while (vals.size < n - 1) vals.add(R(5, 30));
      const arr = [...vals]; arr.push(pick(arr)); return shuffle(arr);
    };
    if (t < 5) {
      let data = make(t === 2 ? 7 : t === 4 ? 6 : pick([5, 6]));
      if (t === 3) { const s = data.reduce((x, y) => x + y, 0), r = s % data.length; data[0] += data.length - r === data.length ? 0 : data.length - r; }
      const s = [...data].sort((x, y) => x - y), sum = data.reduce((x, y) => x + y, 0), n = data.length;
      const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
      const counts = {}; data.forEach((v) => (counts[v] = (counts[v] || 0) + 1));
      const top = Object.entries(counts).sort((x, y) => y[1] - x[1]);
      if (t === 1 && top[1] && top[1][1] === top[0][1]) return G.g8u10(tier);
      const ds = `Data: ${data.join(", ")}`;
      if (t === 0) return { q: `${ds}. &nbsp;Range =`, a: String(s[n - 1] - s[0]), steps: ["Range = biggest − smallest.", `${s[n - 1]} − ${s[0]} = <b>${s[n - 1] - s[0]}</b>`],
        traps: [{ v: s[n - 1], msg: "Range is the <b>spread</b>: biggest minus smallest." }] };
      if (t === 1) return { q: `${ds}. &nbsp;Mode =`, a: top[0][0], steps: ["Mode = the value that appears <b>most often</b>.", `${top[0][0]} appears ${top[0][1]} times.`] };
      if (t === 3) return { q: `${ds}. &nbsp;Mean =`, a: dec(sum / n, 2), steps: ["Mean = add them all up, then divide by how many.", `Sum = ${sum}, and there are ${n} values.`, `${sum} ÷ ${n} = <b>${dec(sum / n, 2)}</b>`],
        traps: [{ v: med, msg: "That's the median (middle). The mean is the total ÷ how many." }] };
      return { q: `${ds}. &nbsp;Median =`, a: dec(med, 1), steps: ["Put the data in order first:", s.join(", "), n % 2 ? `The middle value is <b>${med}</b>.` : `Two middle values: ${s[n / 2 - 1]} and ${s[n / 2]}. Halfway between = <b>${dec(med, 1)}</b>`],
        traps: [{ v: n % 2 ? data[(n - 1) / 2] : (data[n / 2 - 1] + data[n / 2]) / 2, msg: "Put the numbers <b>in order</b> before finding the middle." }] };
    }
    if (t === 5) {
      const data = make(5), out = R(50, 90), sum = data.reduce((x, y) => x + y, 0) + out;
      return { q: `Data: ${data.join(", ")}. Add an outlier of ${out}. &nbsp;New mean (1 decimal) =`, a: dec(Math.round((sum / 6) * 10) / 10, 1),
        steps: [`New total: ${sum - out} + ${out} = ${sum}.`, `Now there are 6 values: ${sum} ÷ 6 = ${dec(sum / 6, 3)}.`, `Rounded to 1 decimal: <b>${dec(Math.round((sum / 6) * 10) / 10, 1)}</b>`],
        traps: [{ v: Math.round((sum / 5) * 10) / 10, msg: "Adding the outlier makes <b>6</b> values, so divide by 6." }] };
    }
    if (t === 6) {
      const [q, a] = pick([["Heights of 30 students in intervals", "Histogram"], ["Hours studied vs test mark", "Scatter plot"], ["Favourite sport of each student", "Bar graph"],
        ["Temperature each day for a month", "Line graph"], ["Number of pets in each class", "Bar graph"], ["Arm span vs height", "Scatter plot"], ["A plant's height each week", "Line graph"], ["Ages of people at a concert, in groups of 10 years", "Histogram"]]);
      return { q, a, head: "Which graph is best? (bar, histogram, line, scatter plot)",
        steps: ["Categories (like sports) → <b>bar graph</b>. Number ranges / intervals → <b>histogram</b>.", "Change over time → <b>line graph</b>. Two measurements per person/thing → <b>scatter plot</b>."] };
    }
    const [q, a] = pick([["Hours of practice vs free throws made", "Positive"], ["Age of a car vs its value", "Negative"], ["Shoe size vs math mark", "No relationship"],
      ["Height vs arm span", "Positive"], ["Time spent gaming vs time left for homework", "Negative"], ["Birthday month vs height", "No relationship"], ["Temperature outside vs ice cream sales", "Positive"]]);
    return { q, a, head: "Positive, negative, or no relationship?",
      steps: ["Ask: when the first one goes <b>up</b>, what happens to the second?", "Both go up → positive. One up, other down → negative. No pattern → no relationship."] };
  },

  // 11. Probability
  g8u11(tier) {
    const t = T(tier, [0, 1], [2, 3, 4], [5, 6, 7]);
    const head = "Give fractions in simplest form. Simplify your answer.";
    const r = R(1, 6), b = R(1, 6), g = R(1, 5), n = r + b + g;
    const bag = `A bag has ${r} red, ${b} blue and ${g} green marbles. Pick one.`;
    if (t === 0) { const [c, k] = pick([["red", r], ["blue", b], ["green", g]]);
      return { q: `${bag} &nbsp;P(${c}) =`, a: frac(k, n), head, steps: ["P = favourable outcomes ÷ total outcomes.", `${k} ${c} out of ${n} marbles: ${k}/${n} = <b>${frac(k, n)}</b>`],
        traps: [{ v: k / (n - k), msg: "Divide by the <b>total</b> number of marbles, not just the others." }] }; }
    if (t === 1) return { q: `${bag} &nbsp;P(yellow) =`, a: "0", head, steps: ["Are there any yellow marbles?", "None, so it's impossible: P = <b>0</b>."] };
    if (t === 2) { const [c, k] = pick([["red", r], ["blue", b], ["green", g]]);
      return { q: `${bag} &nbsp;P(not ${c}) =`, a: frac(n - k, n), head, steps: [`"Not ${c}" = all the others: ${n} − ${k} = ${n - k}.`, `P = ${n - k}/${n} = <b>${frac(n - k, n)}</b>`],
        traps: [{ v: k / n, msg: `That's P(${c}). "Not ${c}" is everything else.` }] }; }
    if (t === 3) { return { q: `${bag} &nbsp;P(red or green) =`, a: frac(r + g, n), head, steps: [`Red or green: ${r} + ${g} = ${r + g} marbles.`, `P = ${r + g}/${n} = <b>${frac(r + g, n)}</b>`],
      traps: [{ v: (r * g) / (n * n), msg: '"Or" means either one counts: <b>add</b> the red and green marbles.' }] }; }
    const s = pick([3, 4, 5, 6, 8]);
    if (t === 4) return { q: `Spin a spinner numbered 1-${s} and flip a coin. How many outcomes in total?`, a: String(2 * s),
      steps: ["Multiply the choices: spinner outcomes × coin outcomes.", `${s} × 2 = <b>${2 * s}</b>`], traps: [{ v: s + 2, msg: "Multiply (don't add): each spinner number can go with heads <b>or</b> tails." }] };
    if (t === 5) { const k = R(1, s), ev = Math.floor(s / 2), even = R(0, 1);
      if (even) return { q: `Spin a spinner numbered 1-${s} and flip a coin. &nbsp;P(even and tails) =`, a: frac(ev, 2 * s), head,
        steps: [`Even numbers on the spinner: ${ev} of ${s}.`, `P(even) × P(tails) = ${ev}/${s} × 1/2 = <b>${frac(ev, 2 * s)}</b>`], traps: [{ v: ev / s, msg: "Remember the coin too: multiply by 1/2 for tails." }] };
      return { q: `Spin a spinner numbered 1-${s} and flip a coin. &nbsp;P(${k} and heads) =`, a: frac(1, 2 * s), head,
        steps: [`There are ${s} × 2 = ${2 * s} outcomes, all equally likely.`, `Only one is (${k}, heads): <b>1/${2 * s}</b>`], traps: [{ v: 1 / s + 1 / 2, msg: '"And" means <b>multiply</b> the probabilities.' }] }; }
    const rolls = 6 * R(5, 20), got = R(Math.max(1, rolls / 6 - 6), rolls / 6 + 6);
    if (t === 6) return { q: `A die is rolled ${rolls} times. How many 4s do you expect?`, a: String(rolls / 6),
      steps: ["Theoretical P(4) = 1/6.", `Expected = 1/6 × ${rolls} = <b>${rolls / 6}</b>`], traps: [{ v: rolls / 4, msg: "A die has <b>6</b> sides, so P(4) = 1/6." }] };
    return { q: `A die is rolled ${rolls} times. A 4 comes up ${got} times. &nbsp;Experimental P(4) =`, a: frac(got, rolls), head,
      steps: ["Experimental P = times it happened ÷ total tries.", `${got}/${rolls} = <b>${frac(got, rolls)}</b>`], traps: [{ v: 1 / 6, msg: "That's the theoretical P. Experimental uses what actually happened." }] };
  },

  // 12. Angles & parallel lines
  g8u12(tier) {
    const t = T(tier, [0, 1], [2, 3], [4, 5, 6]);
    if (t === 0) { const a = R(5, 85); return { q: `Complement of ${a}°`, a: `${90 - a}°`, head: "Find the missing angle.",
      steps: ["Complementary angles add up to <b>90°</b>.", `90° − ${a}° = <b>${90 - a}°</b>`], traps: [{ v: 180 - a, msg: "Complement = 90°. (Supplement is the one with 180°.)" }] }; }
    if (t === 1) { const a = R(5, 175); if (a === 90) return G.g8u12(tier); return { q: `Supplement of ${a}°`, a: `${180 - a}°`, head: "Find the missing angle.",
      steps: ["Supplementary angles add up to <b>180°</b> (a straight line).", `180° − ${a}° = <b>${180 - a}°</b>`], traps: [{ v: 90 - a, msg: "Supplement = 180°. (Complement is the one with 90°.)" }] }; }
    if (t === 2) { const a = R(20, 90), b = R(20, 160 - a); return { q: `Triangle: ${a}°, ${b}°, ?`, a: `${180 - a - b}°`, head: "Find the missing angle.",
      steps: ["The angles in a triangle add up to <b>180°</b>.", `180° − ${a}° − ${b}° = <b>${180 - a - b}°</b>`], traps: [{ v: 360 - a - b, msg: "A triangle's angles add to <b>180°</b> (360° is for four-sided shapes)." }] }; }
    if (t === 3) { const top = 2 * R(10, 80); return { q: `Isosceles triangle, top angle ${top}°. Each base angle?`, a: `${(180 - top) / 2}°`, head: "Find the missing angle.",
      steps: ["The two base angles are <b>equal</b>.", `They share 180° − ${top}° = ${180 - top}°.`, `${180 - top}° ÷ 2 = <b>${(180 - top) / 2}°</b>`], traps: [{ v: 180 - top, msg: "There are <b>two</b> equal base angles. Share it between them." }] }; }
    if (t === 4) {
      const x = R(35, 145); if (x === 90) return G.g8u12(tier);
      const [rel, ans, why] = pick([["corresponding", x, "Corresponding angles (same position at each line) are <b>equal</b>."], ["alternate", x, "Alternate angles (a Z shape) are <b>equal</b>."],
        ["co-interior (same side, between the lines)", 180 - x, "Co-interior angles (a C shape) add up to <b>180°</b>."], ["vertically opposite", x, "Vertically opposite angles (an X shape) are <b>equal</b>."]]);
      return { q: `Two parallel lines are cut by a transversal. One angle is ${x}°. What is its ${rel} angle?`, a: `${ans}°`, head: "Parallel lines",
        steps: [why, `So the angle is <b>${ans}°</b>`], traps: [{ v: ans === x ? 180 - x : x, msg: "Picture the shape: Z and F are equal; C adds to 180°." }] };
    }
    if (t === 5) { const a = R(25, 80), b = R(25, 80); return { q: `A triangle has interior angles ${a}° and ${b}°. What is the exterior angle at the third corner?`, a: `${a + b}°`, head: "Find the missing angle.",
      steps: [`Third angle: 180° − ${a}° − ${b}° = ${180 - a - b}°.`, `The exterior angle is on a straight line with it: 180° − ${180 - a - b}° = <b>${a + b}°</b>`, "Shortcut: exterior angle = the two opposite interior angles added."],
      traps: [{ v: 180 - a - b, msg: "That's the interior angle. The exterior angle is on the straight line outside it." }] }; }
    const a = R(60, 120), b = R(60, 120), c = R(60, 120); if (a + b + c >= 340 || a + b + c <= 190) return G.g8u12(tier);
    return { q: `A quadrilateral has angles ${a}°, ${b}°, ${c}° and ?`, a: `${360 - a - b - c}°`, head: "Find the missing angle.",
      steps: ["The angles in a quadrilateral add up to <b>360°</b>.", `360° − ${a}° − ${b}° − ${c}° = <b>${360 - a - b - c}°</b>`], traps: [{ v: 180 - a - b - c, msg: "Four-sided shapes add up to <b>360°</b>, not 180°." }] };
  },

  // 13. Pythagorean theorem
  g8u13(tier) {
    const t = T(tier, [0], [1, 2], [3, 4, 5]);
    const [a0, b0, c0] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
    const k = a0 === 3 ? pick([1, 2, 3, 4, 5]) : pick([1, 1, 2]);
    const [a, b, c] = [a0 * k, b0 * k, c0 * k];
    const head = "Find the missing side (round to 1 decimal if needed).";
    if (t === 0) return { q: `Legs ${a} and ${b}, hypotenuse =`, a: String(c), head,
      steps: ["a^2 + b^2 = c^2", `${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}`, `c = √${c * c} = <b>${c}</b>`], traps: [{ v: a + b, msg: "You can't just add the sides. Square them, add, then take the square root." }] };
    if (t === 1) return { q: `Hypotenuse ${c}, leg ${a}, other leg =`, a: String(b), head,
      steps: ["The hypotenuse is the longest side: b^2 = c^2 − a^2.", `${c * c} − ${a * a} = ${b * b}`, `b = √${b * b} = <b>${b}</b>`],
      traps: [{ v: Math.round(Math.sqrt(c * c + a * a) * 10) / 10, msg: "For a missing <b>leg</b>, subtract: c^2 − a^2." }] };
    if (t === 2) { const right = R(0, 1) === 1, [x, y, z] = right ? [a, b, c] : [a, b, c + pick([1, -1])];
      return { q: `Sides ${x}, ${y}, ${z}. Is it a right triangle? (yes or no)`, a: right ? "Yes" : "No", head: "Is it a right triangle?",
        steps: ["Check: do the two short sides squared add up to the longest side squared?", `${x * x} + ${y * y} = ${x * x + y * y}, and ${z}^2 = ${z * z}.`, `${x * x + y * y === z * z ? "Equal" : "Not equal"}, so <b>${right ? "Yes" : "No"}</b>.`] }; }
    if (t === 3) { const p = R(2, 12), q = R(2, 12), h = Math.sqrt(p * p + q * q); if (Number.isInteger(h)) return G.g8u13(tier);
      return { q: `Legs ${p} and ${q}, hypotenuse =`, a: dec(Math.round(h * 10) / 10, 1), head,
        steps: [`${p}^2 + ${q}^2 = ${p * p} + ${q * q} = ${p * p + q * q}`, `c = √${p * p + q * q} ≈ ${dec(h, 3)}`, `Rounded: <b>${dec(Math.round(h * 10) / 10, 1)}</b>`], traps: [{ v: p + q, msg: "Square, add, then square root." }] }; }
    if (t === 4) return { q: `A ${c} m ladder leans on a wall with its base ${a} m from the wall. How high does it reach?`, a: `${b} m`,
      steps: ["The ladder is the <b>hypotenuse</b> (longest side).", `height^2 = ${c}^2 − ${a}^2 = ${c * c} − ${a * a} = ${b * b}`, `height = <b>${b} m</b>`],
      traps: [{ v: Math.round(Math.sqrt(c * c + a * a) * 10) / 10, msg: "The ladder is the longest side, so <b>subtract</b>: c^2 − a^2." }] };
    return { q: `A field is ${a * 10} m by ${b * 10} m. How long is the diagonal path across it?`, a: `${c * 10} m`,
      steps: ["The diagonal is the hypotenuse of a right triangle.", `${a * 10}^2 + ${b * 10}^2 = ${a * a * 100 + b * b * 100}`, `√${a * a * 100 + b * b * 100} = <b>${c * 10} m</b>`],
      traps: [{ v: (a + b) * 10, msg: "Walking along two sides is longer. Use a^2 + b^2 = c^2 for the diagonal." }] };
  },

  // 14. Circles (π ≈ 3.14)
  g8u14(tier) {
    const t = T(tier, [0, 1], [2, 3], [4, 5, 6]);
    const head = "Calculate (use π ≈ 3.14).", u = pick(["cm", "m"]), r = R(1, 12), d = 2 * r;
    const P = (x) => Math.round(x * 100) / 100;
    if (t === 0) return { q: `r = ${r} ${u}, &nbsp;C =`, a: `${dec(P(2 * 3.14 * r), 2)} ${u}`, head,
      steps: ["C = 2 × π × r (or π × d).", `2 × 3.14 × ${r} = <b>${dec(P(2 * 3.14 * r), 2)} ${u}</b>`], traps: [{ v: P(3.14 * r * r), msg: "That's the area. Circumference = 2πr (the distance around)." }, { v: P(3.14 * r), msg: "Use the diameter (2r), or C = 2πr." }] };
    if (t === 1) return { q: `d = ${d} ${u}, &nbsp;C =`, a: `${dec(P(3.14 * d), 2)} ${u}`, head,
      steps: ["C = π × d.", `3.14 × ${d} = <b>${dec(P(3.14 * d), 2)} ${u}</b>`], traps: [{ v: P(2 * 3.14 * d), msg: "With the diameter, C = π × d (no ×2 needed)." }] };
    if (t === 2) return { q: `r = ${r} ${u}, &nbsp;A =`, a: `${dec(P(3.14 * r * r), 2)} ${u}^2`, head,
      steps: ["A = π × r^2.", `${r}^2 = ${r * r}, then 3.14 × ${r * r} = <b>${dec(P(3.14 * r * r), 2)} ${u}^2</b>`], traps: [{ v: P(2 * 3.14 * r), msg: "That's the circumference. Area = π × r × r." }, { v: P(3.14 * 2 * r), msg: "Square the radius: r × r." }] };
    if (t === 3) return { q: `d = ${d} ${u}, &nbsp;A =`, a: `${dec(P(3.14 * r * r), 2)} ${u}^2`, head,
      steps: [`First halve the diameter: r = ${r} ${u}.`, `A = 3.14 × ${r}^2 = 3.14 × ${r * r} = <b>${dec(P(3.14 * r * r), 2)} ${u}^2</b>`], traps: [{ v: P(3.14 * d * d), msg: "Use the <b>radius</b> (half the diameter) in A = πr^2." }] };
    if (t === 4) return { q: `A half-circle garden has a radius of ${r} m. What is its area?`, a: `${dec(P((3.14 * r * r) / 2), 2)} m^2`, head,
      steps: [`Full circle: 3.14 × ${r}^2 = ${dec(P(3.14 * r * r), 2)} m^2.`, `Half of it: <b>${dec(P((3.14 * r * r) / 2), 2)} m^2</b>`], traps: [{ v: P(3.14 * r * r), msg: "That's a whole circle. A half-circle is half of that." }] };
    if (t === 5) { const dw = pick([50, 60, 66, 70]), n = pick([10, 50, 100]);
      return { q: `A bike wheel has a diameter of ${dw} cm. How far does it roll in ${n} turns, in metres?`, a: `${dec(P((3.14 * dw * n) / 100), 2)} m`, head,
        steps: [`One turn = circumference = 3.14 × ${dw} = ${dec(P(3.14 * dw), 2)} cm.`, `${n} turns: ${dec(P(3.14 * dw), 2)} × ${n} = ${dec(P(3.14 * dw * n), 2)} cm.`, `÷ 100 to get metres: <b>${dec(P((3.14 * dw * n) / 100), 2)} m</b>`],
        traps: [{ v: P(3.14 * dw * n), msg: "That's in cm. Divide by 100 for metres." }] }; }
    return { q: `A circle has a circumference of ${dec(P(2 * 3.14 * r), 2)} ${u}. What is its radius?`, a: `${r} ${u}`, head,
      steps: ["C = 2 × 3.14 × r, so r = C ÷ 6.28.", `${dec(P(2 * 3.14 * r), 2)} ÷ 6.28 = <b>${r} ${u}</b>`], traps: [{ v: 2 * r, msg: "That's the diameter (C ÷ 3.14). The radius is half of it." }] };
  },

  // 15. Surface area & volume
  g8u15(tier) {
    const t = T(tier, [0], [1, 2, 3], [4, 5, 6]);
    const head = "Calculate (use π ≈ 3.14).", P = (x) => Math.round(x * 100) / 100;
    const l = R(2, 12), w = R(2, 10), h = R(2, 10);
    if (t === 0) return { q: `Rectangular prism ${l} × ${w} × ${h} cm. &nbsp;V =`, a: `${l * w * h} cm^3`, head,
      steps: ["V = length × width × height.", `${l} × ${w} × ${h} = <b>${l * w * h} cm^3</b>`], traps: [{ v: l + w + h, msg: "Volume <b>multiplies</b> the three lengths." }] };
    if (t === 1) return { q: `Rectangular prism ${l} × ${w} × ${h} cm. &nbsp;SA =`, a: `${2 * (l * w + l * h + w * h)} cm^2`, head,
      steps: ["A prism has 6 faces in 3 matching pairs.", `${l}×${w} = ${l * w}, &nbsp;${l}×${h} = ${l * h}, &nbsp;${w}×${h} = ${w * h}`, `SA = 2 × (${l * w} + ${l * h} + ${w * h}) = <b>${2 * (l * w + l * h + w * h)} cm^2</b>`],
      traps: [{ v: l * w * h, msg: "That's the volume. Surface area adds up the areas of all 6 faces." }, { v: l * w + l * h + w * h, msg: "Each face has a matching partner: multiply by 2." }] };
    if (t === 2) { const b = 2 * R(1, 6), th = R(2, 9), L = R(3, 12);
      return { q: `Triangular prism: triangle base ${b}, height ${th}, length ${L} cm. &nbsp;V =`, a: `${(b * th * L) / 2} cm^3`, head,
        steps: [`Triangle area: ${b} × ${th} ÷ 2 = ${(b * th) / 2} cm^2.`, `V = triangle area × length = ${(b * th) / 2} × ${L} = <b>${(b * th * L) / 2} cm^3</b>`], traps: [{ v: b * th * L, msg: "Don't forget the ÷ 2 for the triangle." }] }; }
    const r = R(1, 6), H = R(2, 12);
    if (t === 3) return { q: `Cylinder r = ${r}, h = ${H} cm. &nbsp;V =`, a: `${dec(P(3.14 * r * r * H), 2)} cm^3`, head,
      steps: [`Base area: 3.14 × ${r}^2 = ${dec(P(3.14 * r * r), 2)} cm^2.`, `V = base × height = ${dec(P(3.14 * r * r), 2)} × ${H} = <b>${dec(P(3.14 * r * r * H), 2)} cm^3</b>`],
      traps: [{ v: P(2 * 3.14 * r * H), msg: "Volume uses the base <b>area</b> πr^2, then × height." }] };
    if (t === 4) return { q: `A can has r = ${r} cm and h = ${H} cm. Area of the paper label (curved surface only) =`, a: `${dec(P(2 * 3.14 * r * H), 2)} cm^2`, head,
      steps: ["Unroll the label: it's a rectangle.", `Width = circumference = 2 × 3.14 × ${r} = ${dec(P(2 * 3.14 * r), 2)} cm; height = ${H} cm.`, `Area = ${dec(P(2 * 3.14 * r), 2)} × ${H} = <b>${dec(P(2 * 3.14 * r * H), 2)} cm^2</b>`],
      traps: [{ v: P(3.14 * r * r * H), msg: "That's the volume. The label is the curved side only." }] };
    if (t === 5) return { q: `Cylinder r = ${r}, h = ${H} cm. &nbsp;Total SA =`, a: `${dec(P(2 * 3.14 * r * r + 2 * 3.14 * r * H), 2)} cm^2`, head,
      steps: [`Two circles: 2 × 3.14 × ${r}^2 = ${dec(P(2 * 3.14 * r * r), 2)}.`, `Curved side: 2 × 3.14 × ${r} × ${H} = ${dec(P(2 * 3.14 * r * H), 2)}.`, `Total: <b>${dec(P(2 * 3.14 * r * r + 2 * 3.14 * r * H), 2)} cm^2</b>`],
      traps: [{ v: P(2 * 3.14 * r * H), msg: "Add the top and bottom circles too." }] };
    const L = R(1, 40) / 4;
    if (R(0, 1)) return { q: `${dec(L, 2)} L = ___ cm^3`, a: `${grp(L * 1000)} cm^3`, head: "Convert.", steps: ["1 L = 1000 cm^3 (= 1000 mL).", `${dec(L, 2)} × 1000 = <b>${grp(L * 1000)} cm^3</b>`], traps: [{ v: L / 1000, msg: "Litres are bigger, so there are <b>more</b> cm^3: multiply by 1000." }] };
    return { q: `${grp(L * 1000)} cm^3 = ___ L`, a: `${dec(L, 3)} L`, head: "Convert.", steps: ["1000 cm^3 = 1 L.", `${grp(L * 1000)} ÷ 1000 = <b>${dec(L, 3)} L</b>`], traps: [{ v: L * 1e6, msg: "cm^3 are small, so there are <b>fewer</b> litres: divide by 1000." }] };
  },

  // 16. Transformations & dilations
  g8u16(tier) {
    const t = T(tier, [0, 1], [2, 3], [4, 5, 6, 7]);
    const nz = () => { let v; do v = R(-8, 8); while (v === 0); return v; };
    const x = nz(), y = nz(), pt = (a, b) => `(${int(a)}, ${int(b)})`;
    const P0 = `Start with point P${pt(x, y)}. Give the image.`;
    if (t === 0) return { q: `${P0} &nbsp;Reflect in the x-axis`, a: pt(x, -y), steps: ["Reflect in the <b>x-axis</b>: flip up/down. x stays, y changes sign.", `(${int(x)}, ${int(y)}) → <b>${pt(x, -y)}</b>`],
      traps: [{ v: pt(-x, y), msg: "That's the y-axis reflection. The x-axis is the horizontal line: y changes sign." }] };
    if (t === 1) return { q: `${P0} &nbsp;Reflect in the y-axis`, a: pt(-x, y), steps: ["Reflect in the <b>y-axis</b>: flip left/right. y stays, x changes sign.", `→ <b>${pt(-x, y)}</b>`],
      traps: [{ v: pt(x, -y), msg: "That's the x-axis reflection. The y-axis is the vertical line: x changes sign." }] };
    if (t === 2) { const dx = nz(), dy = nz(); const fx = `x ${dx < 0 ? MINUS : "+"} ${Math.abs(dx)}`, fy = `y ${dy < 0 ? MINUS : "+"} ${Math.abs(dy)}`;
      return { q: `${P0} &nbsp;Translate (${fx}, ${fy})`, a: pt(x + dx, y + dy), steps: [`New x: ${int(x)} ${dx < 0 ? MINUS : "+"} ${Math.abs(dx)} = ${int(x + dx)}`, `New y: ${int(y)} ${dy < 0 ? MINUS : "+"} ${Math.abs(dy)} = ${int(y + dy)}`, `Image: <b>${pt(x + dx, y + dy)}</b>`] }; }
    if (t === 3) return { q: `${P0} &nbsp;Rotate 180° about the origin`, a: pt(-x, -y), steps: ["A 180° turn about the origin changes the sign of <b>both</b> coordinates.", `→ <b>${pt(-x, -y)}</b>`],
      traps: [{ v: pt(y, -x), msg: "That's a 90° turn. 180° flips both signs: (x, y) → (−x, −y)." }] };
    if (t === 4) { const cw = R(0, 1) === 1;
      return { q: `${P0} &nbsp;Rotate 90° ${cw ? "clockwise" : "counterclockwise"} about the origin`, a: cw ? pt(y, -x) : pt(-y, x),
        steps: [cw ? "90° clockwise: (x, y) → (y, −x). Swap, then change the sign of the new y." : "90° counterclockwise: (x, y) → (−y, x). Swap, then change the sign of the new x.", `→ <b>${cw ? pt(y, -x) : pt(-y, x)}</b>`, "Tip: sketch it on grid paper to check."],
        traps: [{ v: cw ? pt(-y, x) : pt(y, -x), msg: "That's the turn in the other direction. Sketch it to check." }] }; }
    if (t === 5) { const [a, b, c] = pick([[3, 4, 5], [2, 3, 4], [5, 12, 13], [4, 6, 8]]), k = pick([1.5, 2, 2.5, 3, 0.5]);
      return { q: `A triangle with sides ${a}, ${b}, ${c} is dilated by k = ${k}. New sides?`, a: [a, b, c].map((s) => dec(s * k, 2)).join(", "), head: "Similar shapes (separate with commas)",
        steps: ["A dilation multiplies <b>every</b> length by k.", `${a} × ${k}, &nbsp;${b} × ${k}, &nbsp;${c} × ${k}`, `= <b>${[a, b, c].map((s) => dec(s * k, 2)).join(", ")}</b>`],
        traps: [{ v: [a, b, c].map((s) => dec(s + k, 2)).join(", "), msg: "Multiply each side by k (don't add)." }] }; }
    const a = R(2, 6), b = a + R(1, 4), k = pick([1.5, 2, 2.5, 3]), sim = R(0, 1) === 1;
    const c = a * k, d = sim ? b * k : b * k + pick([1, -1]);
    return { q: `Are a ${a} × ${b} rectangle and a ${dec(c, 1)} × ${dec(d, 1)} rectangle similar? (yes or no)`, a: sim ? "Yes" : "No", head: "Similar shapes",
      steps: ["Similar = every side is multiplied by the <b>same</b> scale factor.", `${dec(c, 1)} ÷ ${a} = ${dec(c / a, 3)} &nbsp; and &nbsp; ${dec(d, 1)} ÷ ${b} = ${dec(d / b, 3)}`, sim ? "Same scale factor: <b>Yes</b>." : "Different scale factors: <b>No</b>."] };
  },

  // 17. Financial literacy
  g8u17(tier) {
    const t = T(tier, [0], [1, 2, 3], [4, 5, 6]);
    const P = 100 * R(2, 30), r = R(2, 8), y = R(2, 6);
    if (t === 0) return { q: `Simple interest on $${grp(P)} at ${r}% for ${y} years =`, a: money(P * r * y), head: "Simple interest",
      steps: ["I = P × r × t (r as a decimal).", `$${grp(P)} × ${dec(r / 100, 2)} × ${y} = <b>${money(P * r * y)}</b>`], traps: [{ v: P + (P * r * y) / 100, msg: "That's the total. The question asks for the interest only." }] };
    if (t === 1) return { q: `Total after $${grp(P)} at ${r}% simple interest for ${y} years =`, a: money(P * 100 + P * r * y), head: "Simple interest",
      steps: [`Interest: $${grp(P)} × ${dec(r / 100, 2)} × ${y} = ${money(P * r * y)}.`, `Total = start + interest = <b>${money(P * 100 + P * r * y)}</b>`], traps: [{ v: (P * r * y) / 100, msg: "That's the interest. Add it to the starting amount." }] };
    if (t === 2) { const price = 5 * R(4, 40), off = pick([10, 15, 20, 25, 30]), sale = price * (100 - off), tot = Math.round((sale * 113) / 100);
      return { q: `$${price} shoes, ${off}% off, then add 13% HST. Total =`, a: money(tot), head: "Shopping",
        steps: [`Sale: $${price} × ${dec((100 - off) / 100, 2)} = ${money(sale)}.`, `With HST: ${money(sale)} × 1.13 = <b>${money(tot)}</b>`], traps: [{ v: sale / 100, msg: "Don't forget to add the 13% HST." }] }; }
    if (t === 3) { const earn = 10 * R(15, 40), items = [["phone", 5 * R(5, 12)], ["transit", 5 * R(3, 8)], ["snacks", 5 * R(4, 10)]], spent = items.reduce((s, [, v]) => s + v, 0);
      if (spent >= earn) return G.g8u17(tier);
      return { q: `She earns $${earn}/month and spends: ${items.map(([n, v]) => `${n} $${v}`).join(", ")}. Money left over =`, a: money((earn - spent) * 100), head: "Budget",
        steps: [`Total expenses: ${items.map(([, v]) => v).join(" + ")} = $${spent}.`, `Left over: $${earn} − $${spent} = <b>$${earn - spent}</b>`], traps: [{ v: spent, msg: "That's what she spends. Left over = earnings − expenses." }] }; }
    if (t === 4 || t === 5) { const n = t === 4 ? 2 : 3, rr = pick([5, 10, 4, 3, 8]), PP = 100 * R(2, 20);
      let c = PP * 100; for (let i = 0; i < n; i++) c = Math.round((c * (100 + rr)) / 100);
      return { q: `$${grp(PP)} at ${rr}% compounded yearly for ${n} years =`, a: money(c), head: "Compound interest (calculator allowed)",
        steps: [`Each year multiply by 1 + ${dec(rr / 100, 2)} = ${dec(1 + rr / 100, 2)}.`, `$${grp(PP)} × ${dec(1 + rr / 100, 2)}^${n} = <b>${money(c)}</b>`, "Compound interest earns interest on the interest."],
        traps: [{ v: PP + (PP * rr * n) / 100, msg: "That's simple interest. Compound means each year's interest is added before the next year." }] }; }
    const earn = 10 * R(20, 40), spend = 10 * R(8, 18), m = R(3, 12), left = earn - spend;
    if (left % 2) return G.g8u17(tier);
    return { q: `She earns $${earn}/month and spends $${spend}. If she saves half of what's left each month, how much after ${m} months?`, a: money((left / 2) * m * 100), head: "Budget",
      steps: [`Left each month: $${earn} − $${spend} = $${left}.`, `Half is saved: $${left / 2} a month.`, `${m} months: $${left / 2} × ${m} = <b>$${(left / 2) * m}</b>`],
      traps: [{ v: left * m, msg: "She saves only <b>half</b> of what's left." }] };
  },
};

/** Drop any "common mistake" that happens to equal the right answer. */
function withoutClashes(g) {
  if (g.traps) g.traps = g.traps.filter((t) => !check(String(t.v), g.a, typeof g.q === "string" ? g.q : "", { strict: g.strict }));
  return g;
}

/** GEN8[unitId](tier) → one fresh question. */
export const GEN8 = Object.fromEntries(Object.entries(G).map(([id, f]) => [id, (tier = 2) => withoutClashes(f(clampTier(tier)))]));
