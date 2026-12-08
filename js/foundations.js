// Foundations path: the core skills that Grade 8 builds on. Each unit has a lesson and a question
// generator, so practice never runs out. Generators return {q, a, strict?}; answers use the same
// display style as the Grade 8 workbook so the shared checker handles both.

import { check } from "./checker.js";

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[R(0, arr.length - 1)];
const MINUS = "−";
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a * b) / gcd(a, b);

/** Group thousands with spaces (Canadian style) and use a real minus sign. */
export function grp(n) {
  const neg = n < 0;
  const [i, d] = String(Math.abs(n)).split(".");
  const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (neg ? MINUS : "") + g + (d !== undefined ? "." + d : "");
}
/** Fixed decimals, trailing zeros trimmed. */
function dec(x, places = 4) {
  let s = x.toFixed(places);
  if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, "");
  return s.startsWith("-") ? MINUS + s.slice(1) : s;
}
const int = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
const par = (n) => (n < 0 ? `(${int(n)})` : String(n));
const cmp = (a, b) => (a > b ? "&gt;" : a < b ? "&lt;" : "=");

// ------------------------------------------------------------------ generators
// Each generator returns {q, a, strict?, steps?, traps?}.
//   steps: hints for THIS question, revealed one at a time (the last one may show the answer).
//   traps: common wrong answers [{v, msg}] so the coach can say what probably went wrong.
// Every generator takes a tier: 1 = warm-up, 2 = core, 3 = challenge. T() picks a question type for it.
const T = (tier, easy, core, challenge) => pick([easy, core, challenge][Math.min(Math.max(tier || 2, 1), 3) - 1]);
const PLACES = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions"];
const gen = {
  f1(tier) {
    const t = T(tier, [0, 1], [1, 2, 4], [2, 3, 4]);
    if (t === 0) {
      const len = R(5, 7);
      const ds = [R(1, 9), ...Array.from({ length: len - 1 }, () => R(0, 9))];
      let idx;
      do idx = R(0, len - 1); while (ds[idx] === 0);
      let s = "";
      ds.forEach((d, i) => {
        if (i > 0 && (len - i) % 3 === 0) s += " ";
        s += i === idx ? `<b><u>${d}</u></b>` : d;
      });
      const pv = 10 ** (len - 1 - idx), place = PLACES[len - 1 - idx];
      return { q: `What is the <b>value</b> of the underlined digit in ${s}?`, a: grp(ds[idx] * pv),
        steps: ["Start at the <b>right</b> and name each place: ones, tens, hundreds, thousands...",
          `The underlined ${ds[idx]} is in the <b>${place}</b> place.`,
          `Value = digit × place = ${ds[idx]} × ${grp(pv)} = <b>${grp(ds[idx] * pv)}</b>`],
        traps: pv > 1 ? [{ v: ds[idx], msg: "That's the <b>digit</b>. The question wants its <b>value</b>: the digit × its place." }] : [] };
    }
    if (t === 1) {
      const whole = R(1, 99), ds = [R(0, 9), R(0, 9), R(0, 9)];
      if (ds.every((d) => d === 0)) ds[R(0, 2)] = R(1, 9); // at least one digit to underline
      let k;
      do k = R(0, 2); while (ds[k] === 0);
      const s = `${whole}.` + ds.map((d, i) => (i === k ? `<b><u>${d}</u></b>` : d)).join("");
      const name = ["tenths", "hundredths", "thousandths"][k], a = "0." + "0".repeat(k) + ds[k];
      return { q: `What is the <b>value</b> of the underlined digit in ${s}?`, a,
        steps: ["After the decimal point the places are: tenths, hundredths, thousandths.",
          `The underlined ${ds[k]} is in the <b>${name}</b> place.`,
          `So it's worth ${ds[k]} ${name} = <b>${a}</b>`],
        traps: [{ v: ds[k], msg: "That's the <b>digit</b>. What is it worth? Look at its place after the decimal point." }] };
    }
    if (t === 2) {
      const n = R(1000, 99999), place = pick([10, 100, 1000]);
      const name = { 10: "ten", 100: "hundred", 1000: "thousand" }[place];
      const down = Math.floor(n / place) * place, look = Math.floor(n / (place / 10)) % 10, a = Math.round(n / place) * place;
      return { q: `Round ${grp(n)} to the nearest ${name}.`, a: grp(a),
        steps: [`Find the ${name}s digit in ${grp(n)}.`,
          `Look at the digit just to its <b>right</b>: it's ${look}. ${look >= 5 ? "5 or more, so round <b>up</b>." : "4 or less, so round <b>down</b>."}`,
          `${grp(n)} is between ${grp(down)} and ${grp(down + place)}. It rounds to <b>${grp(a)}</b>.`],
        traps: [{ v: a === down ? down + place : down, msg: `Look again at the digit to the right of the ${name}s place. 5 or more rounds up; 4 or less rounds down.` }] };
    }
    if (t === 3) {
      const th = R(1000, 99999);
      const [p, name] = pick([[100, "tenth"], [10, "hundredth"]]);
      const r = Math.round(th / p) * p;
      const look = Math.floor(th / (p / 10)) % 10;
      return { q: `Round ${dec(th / 1000, 3)} to the nearest ${name}.`, a: dec(r / 1000, 3),
        steps: [`Find the ${name}s digit (${name === "tenth" ? "1st" : "2nd"} digit after the decimal point).`,
          `The digit to its right is ${look}: ${look >= 5 ? "round up" : "round down"}.`,
          `Answer: <b>${dec(r / 1000, 3)}</b>`] };
    }
    const u = R(1, 999);
    const same = R(0, 3) === 0;
    const v = same ? u : R(1, 999);
    const A = dec(u / 1000, 3), B = same ? (u / 1000).toFixed(3) : dec(v / 1000, 3);
    return { q: `Write &lt;, &gt; or = : &nbsp; ${A} &nbsp;___&nbsp; ${B}`, a: cmp(u, v),
      steps: ["Write both numbers with the same number of decimal places (add zeros at the end).",
        `${(u / 1000).toFixed(3)} and ${(v / 1000).toFixed(3)}. Now compare digit by digit from the left.`,
        "The open side of &lt; or &gt; faces the bigger number."] };
  },
  f2(tier) {
    const t = T(tier, [0, 1], [1, 2], [2, 3]);
    if (t === 0) {
      const a = R(100, 9999), b = R(100, 9999);
      return { q: `${grp(a)} + ${grp(b)} =`, a: grp(a + b),
        steps: ["Line up the ones, tens, hundreds and thousands in columns.",
          "Add from the <b>right</b>. If a column adds to 10 or more, carry 1 to the next column.",
          `Estimate to check: about ${grp(Math.round(a / 100) * 100)} + ${grp(Math.round(b / 100) * 100)} = ${grp(Math.round(a / 100) * 100 + Math.round(b / 100) * 100)}.`] };
    }
    if (t === 1) {
      const a = R(1000, 9999), b = R(100, a - 1);
      return { q: `${grp(a)} ${MINUS} ${grp(b)} =`, a: grp(a - b),
        steps: ["Line up the place values, bigger number on top.",
          "Subtract from the <b>right</b>. If the top digit is smaller, borrow 1 from the next column.",
          `Check: your answer + ${grp(b)} should equal ${grp(a)}.`] };
    }
    if (t === 2) {
      const a = R(10, 999), b = R(100, 9999); // tenths, hundredths
      const plus = R(0, 1) === 1 || b > a * 10;
      const tot = plus ? a * 10 + b : a * 10 - b;
      return { q: `${dec(a / 10, 1)} ${plus ? "+" : MINUS} ${dec(b / 100, 2)} =`, a: dec(tot / 100, 2),
        steps: ["Line up the <b>decimal points</b>.",
          `Add a zero so both have hundredths: ${(a / 10).toFixed(2)} ${plus ? "+" : MINUS} ${(b / 100).toFixed(2)}.`,
          `Now ${plus ? "add" : "subtract"} like whole numbers and keep the decimal point in line.`] };
    }
    const name = pick(["Ava", "Sam", "Jordan", "Mia", "Leo"]);
    const have = R(2000, 9000), spend = R(500, have - 100);
    return { q: `${name} has $${(have / 100).toFixed(2)} and spends $${(spend / 100).toFixed(2)}. How much money is left?`,
      a: `$${((have - spend) / 100).toFixed(2)}`,
      steps: ["\"How much is left\" means <b>subtract</b>.",
        `$${(have / 100).toFixed(2)} ${MINUS} $${(spend / 100).toFixed(2)}: line up the decimal points.`],
      traps: [{ v: (have + spend) / 100, msg: "You added. \"How much is <b>left</b>\" means take away: subtract what was spent." }] };
  },
  f3(tier) {
    const [lo, hi] = [[2, 6], [2, 10], [6, 12]][Math.min(Math.max(tier || 2, 1), 3) - 1];
    const a = R(lo, hi), b = R(lo, hi), t = T(tier, [0], [0, 1, 2], [1, 2]);
    const trick = (x, y) => x === 9 || y === 9 ? `× 9 trick: ${x === 9 ? y : x} × 10 = ${(x === 9 ? y : x) * 10}, minus one ${x === 9 ? y : x} = ${x * y}.`
      : x === 5 || y === 5 ? `× 5 trick: half of × 10. ${x === 5 ? y : x} × 10 = ${(x === 5 ? y : x) * 10}, half is ${x * y}.`
      : `Split it: ${x} × ${y} = ${x} × ${y - 1} + ${x} = ${x * (y - 1)} + ${x} = ${x * y}.`;
    if (t === 0) return { q: `${a} × ${b} =`, a: String(a * b), steps: [`Think of ${a} groups of ${b}.`, trick(a, b)],
      traps: [{ v: a + b, msg: "You added. The × sign means <b>multiply</b>: groups of." }] };
    if (t === 1) return { q: `${a} × ___ = ${a * b}`, a: String(b),
      steps: [`Ask yourself: ${a} times what makes ${a * b}?`, `That's the same as ${a * b} ÷ ${a}. Count up in ${a}s: ${a}, ${a * 2}, ${a * 3}...`] };
    return { q: `${a * b} ÷ ${a} =`, a: String(b),
      steps: [`Division is multiplication backwards: ${a} × ? = ${a * b}.`, `Count up in ${a}s until you reach ${a * b}. How many jumps?`] };
  },
  f4(tier) {
    const t = T(tier, [1], [0, 2], [2, 3]);
    if (t === 0) {
      const a = R(12, 99), b = R(12, 99), bt = Math.floor(b / 10) * 10, bo = b % 10;
      return { q: `${a} × ${b} =`, a: grp(a * b),
        steps: [`Split ${b} into ${bt} + ${bo}.`, `${a} × ${bt} = ${grp(a * bt)} &nbsp; and &nbsp; ${a} × ${bo} = ${grp(a * bo)}`,
          `Add them: ${grp(a * bt)} + ${grp(a * bo)} = <b>${grp(a * b)}</b>`] };
    }
    if (t === 1) {
      const a = R(102, 999), b = R(3, 9), h = Math.floor(a / 100) * 100, rest = a - h;
      return { q: `${a} × ${b} =`, a: grp(a * b),
        steps: [`Split ${a} into ${h} + ${rest}.`, `${h} × ${b} = ${grp(h * b)} &nbsp; and &nbsp; ${rest} × ${b} = ${grp(rest * b)}`,
          `Add them: <b>${grp(a * b)}</b>`] };
    }
    if (t === 2) {
      const b = R(3, 9), qv = R(12, 150), r = R(0, 1) ? R(1, b - 1) : 0, n = b * qv + r;
      return { q: `${grp(n)} ÷ ${b} = &nbsp;<span class="muted">(write a remainder like 47 R 3)</span>`,
        a: r ? `${qv} R ${r}` : String(qv),
        steps: ["Long division: <b>D</b>ivide, <b>M</b>ultiply, <b>S</b>ubtract, <b>B</b>ring down. Repeat.",
          `Check with multiplication: ${b} × ${qv} = ${grp(b * qv)}.`,
          r ? `${grp(n)} ${MINUS} ${grp(b * qv)} = ${r} left over, so the remainder is ${r}.` : `${grp(b * qv)} is exactly ${grp(n)}: no remainder.`] };
    }
    const cap = pick([24, 30, 36, 48]), kids = R(cap * 3 + 1, cap * 9), full = Math.floor(kids / cap), left = kids - full * cap;
    return { q: `A bus holds ${cap} students. How many buses are needed for ${kids} students?`, a: String(Math.ceil(kids / cap)),
      steps: [`Divide: ${kids} ÷ ${cap}.`, `${full} buses carry ${full * cap} students${left ? `, which leaves ${left} students` : ""}.`,
        left ? "Nobody gets left behind! Those students need one more bus." : "Every bus is exactly full."],
      traps: left ? [{ v: full, msg: `${full} buses would leave ${left} students behind! Think about what the remainder means.` }] : [] };
  },
  f5(tier) {
    const t = T(tier, [3, 0], [0, 1, 2], [1, 2]);
    if (t === 0) {
      const n = pick([12, 16, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48]);
      const fs = []; for (let i = 1; i <= n; i++) if (n % i === 0) fs.push(i);
      return { q: `List <b>all</b> the factors of ${n}, from least to greatest (use commas).`, a: fs.join(", "),
        steps: [`Find factor <b>pairs</b> that multiply to ${n}: 1 × ${n}, 2 × ?, 3 × ?...`,
          `Stop when the pairs start repeating. Don't forget 1 and ${n}!`] };
    }
    if (t === 1) {
      const g = R(2, 9); let m, n; do { m = R(2, 7); n = R(2, 7); } while (m === n || gcd(m, n) !== 1);
      return { q: `What is the greatest common factor (GCF) of ${g * m} and ${g * n}?`, a: String(g),
        steps: [`List the factors of ${g * m} and of ${g * n}.`, "Circle the factors that appear in <b>both</b> lists.", "The GCF is the <b>biggest</b> one you circled."],
        traps: [{ v: g * m * n, msg: "That's a common <b>multiple</b>. The GCF is a common <b>factor</b>: a number that divides into both." }] };
    }
    if (t === 2) {
      let a, b; do { a = R(2, 12); b = R(2, 12); } while (a === b);
      return { q: `What is the least common multiple (LCM) of ${a} and ${b}?`, a: String(lcm(a, b)),
        steps: [`List multiples of ${Math.max(a, b)}: ${Math.max(a, b)}, ${Math.max(a, b) * 2}, ${Math.max(a, b) * 3}...`,
          `Find the first one that ${Math.min(a, b)} also divides into.`],
        traps: gcd(a, b) > 1 ? [{ v: a * b, msg: `${a * b} is a common multiple, but not the <b>least</b> one. Is there a smaller number both divide into?` }]
          : [{ v: 1, msg: "1 is a common factor. The LCM is a common <b>multiple</b>: a number both go into." }] };
    }
    const n = R(2, 60);
    let prime = n > 1; for (let i = 2; i * i <= n; i++) if (n % i === 0) prime = false;
    let f = 0; for (let i = 2; i < n; i++) if (n % i === 0) { f = i; break; }
    return { q: `Is ${n} <b>prime</b> or <b>composite</b>?`, a: prime ? "prime" : "composite",
      steps: ["Prime = exactly two factors (1 and itself). Composite = more than two.",
        `Try dividing ${n} by 2, 3, 5, 7...`, prime ? `Nothing divides ${n} evenly except 1 and ${n}.` : `${n} ÷ ${f} = ${n / f}, so ${f} is a factor.`] };
  },
  f6(tier) {
    const t = T(tier, [0, 1], [1, 2, 3], [3, 4]);
    const frac = () => { let n, d; do { d = R(2, 10); n = R(1, d - 1); } while (gcd(n, d) !== 1); return [n, d]; };
    if (t === 0) {
      const [n, d] = frac(), k = R(2, 6);
      return { q: `Fill in the missing number: &nbsp; ${n}/${d} = ___/${d * k}`, a: String(n * k),
        steps: [`What did ${d} get multiplied by to make ${d * k}? (${d} × ? = ${d * k})`, `It was × ${k}. Do the <b>same</b> to the top: ${n} × ${k}.`],
        traps: [{ v: n + (d * k - d), msg: `Fractions use multiplying, not adding. ${d} × ${k} = ${d * k}, so multiply the top by ${k} too.` }] };
    }
    if (t === 1) {
      const [n, d] = frac(), k = R(2, 6);
      return { q: `Simplify ${n * k}/${d * k} fully.`, a: `${n}/${d}`, strict: true,
        steps: [`Find the GCF of ${n * k} and ${d * k}.`, `The GCF is ${gcd(n * k, d * k)}. Divide the top and bottom by it.`] };
    }
    if (t === 2) {
      const [n, d] = frac(), w = R(1, 5);
      return { q: `Write ${w} ${n}/${d} as an improper fraction.`, a: `${w * d + n}/${d}`, strict: true,
        steps: [`Multiply the whole number by the bottom: ${w} × ${d} = ${w * d}.`, `Add the top: ${w * d} + ${n} = ${w * d + n}. Keep the bottom: ___/${d}.`],
        traps: [{ v: `${w * n}/${d}`, msg: "Multiply the whole number by the <b>bottom</b> (denominator), then add the top." }] };
    }
    if (t === 3) {
      const [n, d] = frac(), w = R(1, 5);
      return { q: `Write ${w * d + n}/${d} as a mixed number.`, a: `${w} ${n}/${d}`, strict: true,
        steps: [`How many whole ${d}s fit in ${w * d + n}? ${w * d + n} ÷ ${d} = ${w} R ${n}.`, `The ${w} is the whole number; the remainder ${n} goes on top of ${d}.`] };
    }
    const [a, b] = frac(), [c, d] = frac();
    return { q: `Write &lt;, &gt; or = : &nbsp; ${a}/${b} &nbsp;___&nbsp; ${c}/${d}`, a: cmp(a * d, c * b),
      steps: [`Give them a common denominator: ${b} × ${d} = ${b * d}.`, `${a}/${b} = ${a * d}/${b * d} &nbsp; and &nbsp; ${c}/${d} = ${c * b}/${b * d}.`, "Now compare the tops."] };
  },
  f7(tier) {
    const t = T(tier, [1, 2], [0, 3, 4], [0, 3]);
    if (t === 0) {
      const d = pick([2, 4, 5, 10, 20, 25]), n = R(1, d - 1), k = 100 / d;
      return { q: `Write ${n}/${d} as a decimal.`, a: dec(n / d, 4),
        steps: [`Make the bottom 100: × ${k} top and bottom.`, `${n}/${d} = ${n * k}/100.`, `${n * k} hundredths = <b>${dec(n / d, 4)}</b>`] };
    }
    if (t === 1) { const h = R(1, 99); return { q: `Write ${dec(h / 100, 2)} as a percent.`, a: `${h}%`, steps: ["Decimal → percent: <b>× 100</b> (move the decimal point 2 places right).", `${dec(h / 100, 2)} × 100 = ${h}. Add the % sign.`] }; }
    if (t === 2) { const p = R(1, 99); return { q: `Write ${p}% as a decimal.`, a: dec(p / 100, 2), steps: ["Percent → decimal: <b>÷ 100</b> (move the decimal point 2 places left).", `${p} ÷ 100 = ?`] }; }
    if (t === 3) {
      const p = pick([10, 20, 25, 50, 75]), n = R(2, 20) * 20;
      const how = { 10: `10% = ÷ 10: ${n} ÷ 10.`, 20: `10% of ${n} is ${n / 10}. 20% is double that.`, 25: `25% = a quarter: ${n} ÷ 4.`, 50: `50% = half: ${n} ÷ 2.`, 75: `25% of ${n} is ${n / 4}. 75% is 3 of those.` }[p];
      return { q: `${p}% of ${n} =`, a: String((p * n) / 100), steps: [how] };
    }
    const x = R(1, 99), places = x < 10 ? 1 : 2, m = R(2, 9);
    return { q: `${dec(x / 10 ** places, places)} × ${m} =`, a: dec((x * m) / 10 ** places, places),
      steps: [`Ignore the decimal point first: ${x} × ${m} = ${x * m}.`, `${dec(x / 10 ** places, places)} has ${places} decimal place${places > 1 ? "s" : ""}, so the answer has ${places} too.`] };
  },
  f8(tier) {
    const t = T(tier, [0, 1], [1, 2], [2, 3]);
    if (t === 0) { const a = R(-20, 20), b = R(-20, 20); return { q: `Write &lt;, &gt; or = : &nbsp; ${int(a)} &nbsp;___&nbsp; ${int(b)}`, a: cmp(a, b), steps: ["Picture a number line (or a thermometer).", "The number further to the <b>right</b> is bigger. −2 is bigger than −9!"] }; }
    if (t === 1) {
      const a = R(-12, 12), b = R(-12, 12);
      return { q: `${int(a)} + ${par(b)} =`, a: int(a + b),
        steps: [`Start at ${int(a)} on a number line.`, b < 0 ? `Adding a negative moves <b>left</b>: move ${-b} to the left.` : `Adding moves <b>right</b>: move ${b} to the right.`],
        traps: a + b !== 0 ? [{ v: -(a + b), msg: "Check the sign of your answer: did you land left or right of zero?" }] : [] };
    }
    if (t === 2) {
      const a = R(-12, 12), b = R(-12, 12);
      return { q: `${int(a)} ${MINUS} ${par(b)} =`, a: int(a - b),
        steps: [`Start at ${int(a)}.`, b < 0 ? `Subtracting a negative is the same as <b>adding</b>: ${int(a)} + ${-b}.` : `Subtracting moves <b>left</b>: move ${b} to the left.`],
        traps: b !== 0 ? [{ v: a + b, msg: b < 0 ? "Careful: subtracting a negative is the same as <b>adding</b>. Two negatives side by side make a plus." : "Subtracting moves <b>left</b> on the number line." }] : [] };
    }
    const s = R(-15, 5), d = R(3, 15), up = R(0, 1) === 1;
    return { q: `It is ${int(s)}°C. The temperature ${up ? "rises" : "drops"} ${d}°C. What is the new temperature?`, a: `${int(up ? s + d : s - d)}°C`,
      steps: [`Picture a thermometer at ${int(s)}°C.`, `${up ? "Rises" : "Drops"} means move ${up ? "<b>up</b>" : "<b>down</b>"} ${d} degrees.`],
      traps: [{ v: up ? s - d : s + d, msg: `You moved the wrong way. "${up ? "Rises" : "Drops"}" means the temperature goes ${up ? "up" : "down"}.` }] };
  },
  f9(tier) {
    const t = T(tier, [0, 1], [1, 2, 3], [2, 3, 4]), a = R(2, 9), b = R(2, 9), c = R(2, 9);
    if (t === 0) return { q: `${a} + ${b} × ${c} =`, a: String(a + b * c),
      steps: ["BEDMAS: multiply <b>before</b> you add.", `${b} × ${c} = ${b * c}.`, `Then ${a} + ${b * c}.`],
      traps: [{ v: (a + b) * c, msg: "You worked left to right. BEDMAS says <b>multiply first</b>, then add." }] };
    if (t === 1) return { q: `(${a} + ${b}) × ${c} =`, a: String((a + b) * c),
      steps: ["Brackets come first!", `${a} + ${b} = ${a + b}.`, `Then ${a + b} × ${c}.`],
      traps: [{ v: a + b * c, msg: "Brackets come <b>first</b>: work out the inside of the brackets, then multiply." }] };
    if (t === 2) {
      const d = R(2, 5), e = d * R(1, 6);
      return { q: `${a} × ${b} ${MINUS} ${e} ÷ ${d} =`, a: int(a * b - e / d),
        steps: ["Do × and ÷ before −.", `${a} × ${b} = ${a * b} &nbsp; and &nbsp; ${e} ÷ ${d} = ${e / d}.`, `Then ${a * b} ${MINUS} ${e / d}.`],
        traps: [{ v: (a * b - e) / d, msg: "Division comes before subtraction. Work out each × and ÷ first, then subtract." }] };
    }
    if (t === 3) {
      const x = R(1, 9);
      return { q: `Find the value of ${a}x + ${b} when x = ${x}.`, a: String(a * x + b),
        steps: [`Replace x with ${x}: ${a} × ${x} + ${b}.`, `${a}x means ${a} <b>times</b> x: ${a} × ${x} = ${a * x}.`, `Then add ${b}.`],
        traps: [{ v: Number(`${a}${x}`) + b, msg: `${a}x means ${a} <b>×</b> x, not the digits ${a}${x} side by side.` }] };
    }
    const x = R(1, 8);
    return { q: `Find the value of x^2 + ${b} when x = ${x}.`, a: String(x * x + b),
      steps: [`x^2 means x × x = ${x} × ${x} = ${x * x}.`, `Then add ${b}.`],
      traps: x !== 2 ? [{ v: 2 * x + b, msg: `x^2 means x × x (${x} × ${x}), not x × 2.` }] : [] };
  },
  f10(tier) {
    const t = T(tier, [0, 1, 4], [2, 3, 5], [2, 3, 5]);
    if (t === 0) {
      const l = R(3, 20), w = R(2, 15);
      return { q: `A rectangle is ${l} cm long and ${w} cm wide. What is its <b>perimeter</b>?`, a: `${2 * (l + w)} cm`,
        steps: ["Perimeter = the distance <b>around</b>: add all 4 sides.", `${l} + ${w} + ${l} + ${w}`],
        traps: [{ v: l * w, msg: "That's the <b>area</b> (space inside). Perimeter is the distance around: add all four sides." }, { v: l + w, msg: "A rectangle has <b>4</b> sides. Add both lengths and both widths." }] };
    }
    if (t === 1) {
      const l = R(3, 20), w = R(2, 15);
      return { q: `A rectangle is ${l} cm long and ${w} cm wide. What is its <b>area</b>?`, a: `${l * w} cm^2`,
        steps: ["Area of a rectangle = length × width.", `${l} × ${w} = ? &nbsp; Units are square cm (cm^2).`],
        traps: [{ v: 2 * (l + w), msg: "That's the <b>perimeter</b> (distance around). Area is the space inside: length × width." }] };
    }
    if (t === 2) {
      const b = 2 * R(2, 10), h = R(3, 12);
      return { q: `A triangle has a base of ${b} m and a height of ${h} m. What is its area?`, a: `${(b * h) / 2} m^2`,
        steps: ["Area of a triangle = base × height ÷ 2.", `${b} × ${h} = ${b * h}, then ÷ 2.`],
        traps: [{ v: b * h, msg: "Nearly! A triangle is <b>half</b> a rectangle, so divide by 2." }] };
    }
    if (t === 3) {
      const c = pick([
        () => { const x = R(50, 950); return [`${x} cm = ___ m`, `${dec(x / 100, 2)} m`, "100 cm = 1 m. Going to a <b>bigger</b> unit, so ÷ 100."]; },
        () => { const x = R(2, 25) / 2; return [`${dec(x, 1)} m = ___ cm`, `${x * 100} cm`, "1 m = 100 cm. Going to a <b>smaller</b> unit, so × 100."]; },
        () => { const x = R(20, 400); return [`${x} mm = ___ cm`, `${dec(x / 10, 1)} cm`, "10 mm = 1 cm. Going to a <b>bigger</b> unit, so ÷ 10."]; },
        () => { const x = R(5, 95) * 100; return [`${grp(x)} g = ___ kg`, `${dec(x / 1000, 2)} kg`, "1 000 g = 1 kg. Going to a <b>bigger</b> unit, so ÷ 1 000."]; },
        () => { const x = R(2, 9) / 4; return [`${dec(x, 2)} L = ___ mL`, `${x * 1000} mL`, "1 L = 1 000 mL. Going to a <b>smaller</b> unit, so × 1 000."]; },
      ])();
      return { q: `Convert: &nbsp; ${c[0]}`, a: c[1], steps: [c[2], "Smaller units → more of them. Bigger units → fewer of them."] };
    }
    if (t === 4) {
      const ang = pick([90, 180, R(10, 85), R(95, 175)]);
      const kind = ang < 90 ? "acute" : ang === 90 ? "right" : ang < 180 ? "obtuse" : "straight";
      return { q: `What type of angle is ${ang}°? (acute, right, obtuse or straight)`, a: kind,
        steps: ["Acute: less than 90°. Right: exactly 90°. Obtuse: between 90° and 180°. Straight: 180°.", `Compare ${ang}° with 90° and 180°.`] };
    }
    const a = R(20, 160);
    return { q: `Two angles make a straight line. One is ${a}°. What is the other?`, a: `${180 - a}°`,
      steps: ["Angles on a straight line add up to <b>180°</b>.", `180 ${MINUS} ${a} = ?`],
      traps: [{ v: 90 - a, msg: "A straight line is <b>180°</b>, not 90°." }, { v: 360 - a, msg: "A straight line is <b>180°</b>. 360° is a full turn." }] };
  },
};

// ------------------------------------------------------------------ lessons
export const FOUNDATIONS = [
  { num: 1, title: "Place Value & Rounding", strand: "Number",
    key: ["Each place is worth <b>10 times</b> the place to its right: ones, tens, hundreds, thousands... and after the decimal point: tenths, hundredths, thousandths.",
      "The <b>value</b> of a digit = the digit × its place. In 4<b>7</b>2, the 7 is worth 70.",
      "<b>Rounding:</b> look at the digit to the RIGHT of the place you're rounding to. 5 or more → round up. 4 or less → round down."],
    example: ["Round 46 382 to the nearest hundred.", "The hundreds digit is 3. The digit to its right is 8 (5 or more), so round up.", "<b>46 400</b>"],
    explain: { q: "Why is 0.5 greater than 0.45, even though 45 is bigger than 5?", a: "Compare place by place. 0.5 has 5 tenths, but 0.45 has only 4 tenths. 0.5 is the same as 0.50, which is more than 0.45." } },
  { num: 2, title: "Adding & Subtracting", strand: "Number",
    key: ["Line up the place values (and the <b>decimal points</b>) before you add or subtract.",
      "Add or subtract from right to left. Regroup (carry or borrow) when a column goes past 9 or below 0.",
      "<b>Estimate first</b> (round each number) so you can tell if your answer makes sense."],
    example: ["12.5 + 3.75", "Line up the decimals: 12.50 + 3.75 (add a 0 so both have hundredths).", "12.50 + 3.75 = <b>16.25</b>. &nbsp;Estimate: 13 + 4 = 17. Close!"],
    explain: { q: "Why do you line up the decimal points when you add 12.5 + 3.75?", a: "So that tenths are added to tenths and hundredths to hundredths. Each column is one place value." } },
  { num: 3, title: "Multiplication Facts", strand: "Number",
    key: ["Knowing the facts up to 12 × 12 <b>by heart</b> makes fractions, division, algebra and Grade 8 math much faster.",
      "<b>Tricks:</b> × 2 = double. × 4 = double, double. × 5 = half of × 10. × 9 = × 10 minus one group.",
      "Division facts are multiplication facts backwards: 7 × 8 = 56, so 56 ÷ 7 = 8."],
    example: ["Stuck on 6 × 8?", "6 × 8 = 5 × 8 + 1 × 8 = 40 + 8 = <b>48</b>"],
    explain: { q: "If you forget 7 × 8, how could you work it out from facts you know?", a: "Split it up: 5 × 8 = 40 and 2 × 8 = 16, so 7 × 8 = 40 + 16 = 56. Or double 7 × 4: 28 + 28 = 56." } },
  { num: 4, title: "Multi-Digit Multiplying & Dividing", strand: "Number",
    key: ["<b>Multiply</b> big numbers by splitting them into place values: 34 × 12 = 34 × 10 + 34 × 2.",
      "<b>Long division:</b> Divide, Multiply, Subtract, Bring down. Repeat.",
      "A <b>remainder</b> is what's left over. In word problems, think about what the remainder means."],
    example: ["34 × 12 = 34 × 10 + 34 × 2 = 340 + 68 = <b>408</b>", "100 ÷ 7: &nbsp;7 × 14 = 98, with 2 left over, so <b>14 R 2</b>"],
    explain: { q: "A bus holds 48 students. 300 students are going on a trip. Why is the answer 7 buses, not 6?", a: "300 ÷ 48 = 6 R 12. Six buses would leave 12 students behind, so you need a 7th bus." } },
  { num: 5, title: "Factors, Multiples & Primes", strand: "Number",
    key: ["<b>Factors</b> divide evenly into a number: factors of 12 are 1, 2, 3, 4, 6, 12.",
      "<b>Multiples</b> are the times-table answers: multiples of 4 are 4, 8, 12, 16...",
      "A <b>prime</b> has exactly two factors (1 and itself): 2, 3, 5, 7, 11, 13... A <b>composite</b> has more than two.",
      "<b>GCF</b> = greatest common factor. <b>LCM</b> = least common multiple. You need these for fractions!"],
    example: ["GCF of 18 and 24: factors of 18 are 1, 2, 3, <b>6</b>, 9, 18; factors of 24 are 1, 2, 3, 4, <b>6</b>, 8, 12, 24. GCF = <b>6</b>.",
      "LCM of 4 and 6: multiples of 4 are 4, 8, <b>12</b>...; multiples of 6 are 6, <b>12</b>... LCM = <b>12</b>."],
    explain: { q: "Is 1 a prime number? Explain.", a: "No. A prime number has exactly two factors (1 and itself). The number 1 has only one factor, so it is neither prime nor composite." } },
  { num: 6, title: "Fraction Basics", strand: "Number",
    key: ["A fraction is part of a whole: the <b>denominator</b> (bottom) is how many equal parts; the <b>numerator</b> (top) is how many you have.",
      "<b>Equivalent fractions:</b> multiply or divide the top AND bottom by the same number: 1/2 = 2/4 = 3/6.",
      "<b>Simplify</b> by dividing top and bottom by their GCF. A <b>mixed number</b> like 2 1/3 = 7/3 (2 × 3 + 1 = 7)."],
    example: ["Simplify 18/24: the GCF of 18 and 24 is 6. &nbsp;18 ÷ 6 = 3, &nbsp;24 ÷ 6 = 4, so <b>3/4</b>.",
      "Write 2 3/5 as an improper fraction: 2 × 5 + 3 = 13, so <b>13/5</b>."],
    explain: { q: "Explain why 2/4 and 3/6 are equal. You can draw a picture on the scratchpad.", a: "Both are one half. 2/4 is 1/2 with top and bottom multiplied by 2, and 3/6 is 1/2 multiplied by 3. In a picture, the same amount is shaded." } },
  { num: 7, title: "Decimals & Percents", strand: "Number",
    key: ["Fractions, decimals and percents are three ways to write the same amount: 1/4 = 0.25 = 25%.",
      "<b>Fraction → decimal:</b> divide the top by the bottom. <b>Decimal → percent:</b> multiply by 100 (move the decimal 2 places right).",
      "<b>Percent of a number:</b> 10% = divide by 10. 50% = half. 25% = a quarter."],
    example: ["3/5 = 3 ÷ 5 = 0.6 = <b>60%</b>", "25% of 80 = 80 ÷ 4 = <b>20</b>"],
    explain: { q: "Which is bigger: 3/5 or 65%? Explain how you know.", a: "3/5 = 0.6 = 60%, and 60% is less than 65%. So 65% is bigger." } },
  { num: 8, title: "Negative Numbers", strand: "Number",
    key: ["Negative numbers are less than zero, like temperatures below 0°C. On a number line, numbers get <b>smaller to the left</b>.",
      "<b>Adding a negative</b> moves left: 5 + (−8) = −3. &nbsp;<b>Subtracting a negative</b> moves right: 5 − (−2) = 7.",
      "Use a <b>thermometer</b> or <b>number line</b> in your head (or on the scratchpad)."],
    example: ["It is −4°C and the temperature rises 9°C.", "Start at −4 and move 9 to the right: −4 + 9 = <b>5°C</b>"],
    explain: { q: "Explain why −8 is less than −3.", a: "On a number line, −8 is further to the left than −3. Think of temperature: −8°C is colder than −3°C." } },
  { num: 9, title: "Order of Operations & Expressions", strand: "Algebra",
    key: ["<b>BEDMAS:</b> Brackets, Exponents, Division and Multiplication (left to right), Addition and Subtraction (left to right).",
      "A <b>variable</b> (like x) is a letter that stands for a number. To evaluate an expression, replace the letter with its value.",
      "3x means 3 × x. &nbsp;x^2 means x × x."],
    example: ["4 + 3 × 5 = 4 + 15 = <b>19</b> (multiply first!)", "3x + 2 when x = 4: &nbsp;3 × 4 + 2 = 12 + 2 = <b>14</b>"],
    explain: { q: "Lily says 2 + 3 × 4 = 20. Is she right? Explain.", a: "No. Multiplication comes before addition: 3 × 4 = 12, then 2 + 12 = 14. Lily added first." } },
  { num: 10, title: "Measurement & Shapes", strand: "Spatial Sense",
    key: ["<b>Perimeter</b> = distance around a shape (add all sides). <b>Area</b> = space inside (rectangle: length × width; triangle: base × height ÷ 2).",
      "<b>Metric:</b> 10 mm = 1 cm, 100 cm = 1 m, 1 000 m = 1 km, 1 000 g = 1 kg, 1 000 mL = 1 L.",
      "<b>Angles:</b> acute (less than 90°), right (90°), obtuse (between 90° and 180°), straight (180°)."],
    example: ["Rectangle 8 cm by 5 cm: &nbsp;Perimeter = 8 + 5 + 8 + 5 = <b>26 cm</b>. &nbsp;Area = 8 × 5 = <b>40 cm^2</b>.",
      "350 cm = 350 ÷ 100 = <b>3.5 m</b>"],
    explain: { q: "What is the difference between perimeter and area? Give an example of when you'd use each.", a: "Perimeter is the distance around (in cm), like fencing for a garden. Area is the space inside (in cm²), like carpet for a floor." } },
].map((u) => ({ ...u, id: `fu${u.num}`, grade: "F", gen: (tier = 2) => withoutClashes(gen[`f${u.num}`](tier)) }));

/** Drop any "common mistake" that happens to equal the right answer (like a 3 × 6 rectangle: area = perimeter). */
function withoutClashes(g) {
  if (g.traps) g.traps = g.traps.filter((t) => !check(String(t.v), g.a, g.q, { strict: g.strict }));
  return g;
}
