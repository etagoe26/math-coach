// Grade 12 Data Management (MDM4U) question makers: new numbers every time, at three tiers (1 warm-up,
// 2 core, 3 challenge). Same item shape as genmhf4u.js. Every numeric answer is kind "num": she may type a
// probability as 3/8, 0.375 or 37.5%, and a count as 336, 8!/5!, P(8, 3) or 8P3. Questions that need a
// calculator say so and say how to round; the unrounded calculator value is accepted too.

import { R, pick, shuffle, MINUS, gcd, choose, wrapMakers, fact, nPr, nCr, round, normCdf, normInv, stats, linReg, par } from "./gen-util.js";

const KEYS = ["!", "C(", "P(", ","];
const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** An exponent as superscript: 7 → "⁷". */
const sp = (n) => String(n).split("").map((c) => SUPD[+c]).join("");
/** 17576000 → "17 576 000": long counts grouped for reading (she may type them either way). */
const big = (n) => (Math.abs(n) >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : String(n));
/** A reduced fraction as typed: fr(6, 36) → "1/6", fr(-2, 6) → "-1/3", fr(4, 2) → "2". */
const fr = (n, d) => { const g = gcd(n, d) || 1, s = n * d < 0 ? "-" : ""; n = Math.abs(n / g); d = Math.abs(d / g); return d === 1 ? `${s}${n}` : `${s}${n}/${d}`; };
/** A typed answer shown with a real minus sign. */
/** "4/52 = <b>1/13</b>", or just "<b>7/12</b>" when it's already in lowest terms. */
const eqfr = (n, d) => (`${n}/${d}` === fr(n, d) ? `<b>${fr(n, d)}</b>` : `${n}/${d} = <b>${fr(n, d)}</b>`);
/** A power for a hint, with ¹ left off: 0.8¹ → "0.8". */
const pw = (b, k) => (k === 1 ? String(b) : `${b}${sp(k)}`);
const show = (s) => String(s).replace(/^-/, MINUS);
/** The probability of 4 places as typed: 0.2013. */
const p4 = (v) => round(v, 4).toFixed(4);
/** n × (n − 1) × … for r factors: "8 × 7 × 6". */
const falling = (n, r) => Array.from({ length: r }, (_, i) => n - i).join(" × ");
const num = (o) => { const it = { kind: "num", traps: [], ...o }; if (/Round to 4 decimal places/.test(it.q)) it.traps = it.traps.filter((t) => Number(t.v) > 0 && Number(t.v) < 1); return it; };
const cnt = (o) => num({ keys: KEYS, ...o });
const pc = (p) => `${round(p * 100, 2)}%`;
const q2 = (p) => String(round(1 - p, 2));

// ------------------------------------------------------------------ Unit 1: Counting & Permutations
const WORDS = {
  1: ["BOOK", "TOOTH", "LEVEL", "ALPHA", "PEPPER", "BANANA", "PUPPY", "CANADA", "BUBBLE", "EERIE"],
  2: ["COFFEE", "LETTER", "OTTAWA", "TORONTO", "SUCCESS", "ADDRESS", "BALLOON", "CHEETAH", "ELEMENT", "GOSSIPS"],
  3: ["MISSISSIPPI", "STATISTICS", "PROBABILITY", "MATHEMATICS", "COMMITTEE", "ASSESSMENT", "TENNESSEE"],
};
const VOWEL_WORDS = ["PIANO", "TIGER", "HOUSE", "RANGE", "PLANET", "ORANGE", "FRIEND", "GARDEN", "FIGURE", "DOMAIN", "CASTLE", "NUMBER"];
const letterCounts = (w) => { const m = new Map(); for (const c of w) m.set(c, (m.get(c) || 0) + 1); return [...m.entries()].filter(([, k]) => k > 1); };

function u1(tier) {
  const t = pick(tier === 3 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3]);
  if (t === 0) {
    const v = tier === 1 ? pick([0, 1]) : tier === 2 ? pick([0, 1, 2]) : pick([1, 2, 3, 4]);
    if (v === 0) {
      const sets = shuffle([["shirts", R(3, 8)], ["pairs of pants", R(2, 6)], ["pairs of shoes", R(2, 5)], ["hats", R(2, 4)], ["jackets", R(2, 4)]]).slice(0, tier === 1 ? 2 : 3);
      const a = sets.reduce((p, [, k]) => p * k, 1), list = sets.map(([w, k]) => `${k} ${w}`);
      return cnt({ q: `She has ${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}. How many different outfits of one of each can she make?`, a: String(a), head: "The counting principle",
        steps: ["One choice from each group: multiply the number of choices.", `${sets.map(([, k]) => k).join(" × ")} = <b>${a}</b>`],
        traps: [{ v: sets.reduce((p, [, k]) => p + k, 0), msg: "Add only when you pick one thing OR another. An outfit has one of each, so multiply." }] });
    }
    const r = tier === 1 ? R(3, 4) : R(3, 5);
    const [pool, what] = pick([[10, "digits 0 to 9"], [26, "26 letters of the alphabet"]]), thing = pool === 10 ? `${r}-digit codes` : `${r}-letter codes`;
    if (v === 1) {
      const a = pool ** r;
      return cnt({ q: `How many ${thing} can be made from the ${what} if ${pool === 10 ? "digits" : "letters"} may repeat?`, a: String(a), head: "The counting principle",
        steps: [`Each of the ${r} places has ${pool} choices.`, `${pool}${sp(r)} = <b>${big(a)}</b>`],
        traps: [{ v: nPr(pool, r), msg: "Repeats are allowed here, so every place has all " + pool + " choices." }, { v: pool * r, msg: `Multiply the choices for each place: ${pool} × ${pool} × … (${r} times), not ${pool} × ${r}.` }] });
    }
    if (v === 2) {
      const a = nPr(pool, r);
      return cnt({ q: `How many ${thing} can be made from the ${what} if no ${pool === 10 ? "digit" : "letter"} is used twice?`, a: String(a), head: "The counting principle",
        steps: ["No repeats: each place has one fewer choice than the one before.", `${falling(pool, r)} = <b>${big(a)}</b>`],
        traps: [{ v: pool ** r, msg: `That lets a ${pool === 10 ? "digit" : "letter"} repeat. With no repeats each place has one fewer choice: ${falling(pool, r)}.` }] });
    }
    if (v === 3) {
      const L = R(2, 3), D = R(3, 4), a = nPr(26, L) * 10 ** D;
      return cnt({ q: `A licence plate has ${L} letters followed by ${D} digits. Letters can't repeat, but digits can. How many plates are possible?`, a: String(a), head: "The counting principle",
        steps: [`Letters: ${falling(26, L)}. Digits: 10${sp(D)}.`, `${falling(26, L)} × 10${sp(D)} = <b>${big(a)}</b>`],
        traps: [{ v: 26 ** L * 10 ** D, msg: `The letters can't repeat: ${falling(26, L)}, not 26${sp(L)}.` }, { v: nPr(26, L) + 10 ** D, msg: "Letters AND digits: multiply the two counts." }] });
    }
    const rep = Math.random() < 0.5, a = rep ? 9 * 10 ** (r - 1) : 9 * nPr(9, r - 1);
    return cnt({ q: `How many ${r}-digit whole numbers are there${rep ? "" : " with no digit used twice"}? (The first digit can't be 0.)`, a: String(a), head: "The counting principle",
      steps: ["The first digit has 9 choices (1 to 9).", rep ? `The other ${r - 1} digits have 10 choices each: 9 × 10${sp(r - 1)}.` : `Then 9 choices (0 is back, the first digit is used), then 8, …: 9 × ${falling(9, r - 1)}.`, `<b>${big(a)}</b>`],
      traps: [{ v: rep ? 10 ** r : nPr(10, r), msg: "The first digit can't be 0, so it has only 9 choices." }] });
  }
  if (t === 1) {
    if (tier === 1 && Math.random() < 0.5) {
      const n = R(4, 7), [what, verb] = pick([["books", "be arranged in a row on a shelf"], ["students", "line up"], ["runners", "finish a race (no ties)"], ["photos", "be hung in a row"]]);
      return cnt({ q: `In how many ways can ${n} ${what} ${verb}?`, a: String(fact(n)), head: "Arranging all of them: n!",
        steps: [`${n} choices for the first place, ${n - 1} for the next, … down to 1.`, `${n}! = ${falling(n, n)} = <b>${fact(n)}</b>`],
        traps: [{ v: n ** n, msg: `Each one is used once: ${falling(n, n)}, not ${n}${sp(n)}.` }] });
    }
    const n = tier === 1 ? R(5, 8) : tier === 2 ? R(6, 12) : R(10, 20);
    const [r, text] = pick([[3, `a gold, a silver and a bronze medal be awarded among ${n} runners`], [3, `a president, a vice-president and a treasurer be chosen from ${n} club members`],
      [2, `first and second place be filled from ${n} teams`], [tier === 1 ? 2 : R(2, 4), null]]);
    const q = text ? `In how many ways can ${text}?` : `In how many ways can ${r} of ${n} different photos be hung in a row on a wall?`;
    const a = nPr(n, r);
    return cnt({ q, a: String(a), head: "Permutations: P(n, r)",
      steps: [`Order matters and no one is used twice: P(${n}, ${r}) = ${n}!/${n - r}!.`, `${falling(n, r)} = <b>${big(a)}</b>`],
      traps: [{ v: n ** r, msg: `That lets the same one be picked twice. Without repeats: ${falling(n, r)}.` },
        { v: nCr(n, r), msg: `Order matters here (each place is different), so it's P(${n}, ${r}), not C(${n}, ${r}).` },
        ...(n <= 12 ? [{ v: fact(n), msg: `That arranges all ${n}. Only ${r} places are filled: stop after ${r} factors.` }] : [])] });
  }
  if (t === 2) {
    const w = pick(WORDS[tier]), n = w.length, reps = letterCounts(w), d = reps.reduce((p, [, k]) => p * fact(k), 1), a = fact(n) / d;
    const div = reps.map(([, k]) => `${k}!`).join(" × ");
    return cnt({ q: `How many different arrangements are there of all the letters in ${w}?`, a: String(a), word: w, head: "Arrangements with repeated letters",
      steps: [`${n} letters, with ${reps.map(([c, k]) => `${k} ${c}'s`).join(", ")}.`, `Swapping identical letters gives the same word: divide by ${reps.length > 1 ? "each" : "the"} factorial.`, `${n}! ÷ ${reps.length > 1 ? `(${div})` : div} = <b>${big(a)}</b>`],
      traps: [{ v: fact(n), msg: "Identical letters swapped make the same word: divide by k! for each letter that repeats." },
        ...(reps.length > 1 ? [{ v: fact(n) / fact(reps[0][1]), msg: `Divide by the factorial of every repeated letter: ${div}.` }] : [])] });
  }
  if (t === 3) {
    const v = tier === 1 ? pick([0, 2]) : tier === 2 ? pick([0, 1, 2]) : pick([0, 1, 2, 3]);
    if (v <= 1) {
      const n = tier === 1 ? R(4, 6) : tier === 2 ? R(5, 7) : R(6, 8), tog = v === 0, together = 2 * fact(n - 1), a = tog ? together : fact(n) - together;
      return cnt({ q: `${n} students line up for a photo. In how many ways can they line up if two friends ${tog ? "must stand together" : "must not stand together"}?`, a: String(a), word: "ABCDEFGH".slice(0, n), rule: tog ? "together" : "apart", head: "Arrangements with a condition",
        steps: [`Together: glue the two friends into one block, so ${n - 1} things to arrange, and the two can swap inside it: 2 × ${n - 1}! = ${together}.`,
          ...(tog ? [] : [`Not together = all arrangements − together: ${n}! − ${together} = ${fact(n)} − ${together}.`]), `<b>${big(a)}</b>`],
        traps: tog ? [{ v: fact(n - 1), msg: "The two friends can swap places inside their block: multiply by 2." }, { v: fact(n), msg: "That's every line-up. Glue the friends into one block first." }]
          : [{ v: together, msg: "That counts them together. Not together = all line-ups − together." }, { v: fact(n) - fact(n - 1), msg: `The two friends can swap inside the block: together is 2 × ${n - 1}!, so take away ${together}.` }] });
    }
    const w = pick(VOWEL_WORDS), n = w.length, vs = w.split("").filter((c) => /[AEIOU]/.test(c)).length, cons = n - vs;
    if (v === 2) {
      const a = vs * fact(n - 1);
      return cnt({ q: `How many arrangements of all the letters in ${w} begin with a vowel?`, a: String(a), word: w, rule: "vowel", head: "Arrangements with a condition",
        steps: [`Fill the first place first: ${vs} vowels to choose from.`, `The other ${n - 1} letters go anywhere: ${n - 1}!.`, `${vs} × ${n - 1}! = <b>${a}</b>`],
        traps: [{ v: fact(n), msg: `That's every arrangement. Fill the first place with a vowel first: ${vs} choices, then ${n - 1}!.` }, { v: fact(n - 1), msg: `There are ${vs} vowels that can go first: multiply by ${vs}.` }] });
    }
    const a = vs * cons * fact(n - 2);
    return cnt({ q: `How many arrangements of all the letters in ${w} begin with a vowel and end with a consonant?`, a: String(a), word: w, rule: "vowel-cons", head: "Arrangements with a condition",
      steps: [`First place: ${vs} vowels. Last place: ${cons} consonants.`, `The other ${n - 2} letters fill the middle: ${n - 2}!.`, `${vs} × ${cons} × ${n - 2}! = <b>${a}</b>`],
      traps: [{ v: vs * fact(n - 1), msg: "Also fix the last letter: a consonant, then arrange the middle." }] });
  }
  const r = pick([2, 2, 3]), n = r === 2 ? R(5, 15) : R(5, 10), V = nPr(n, r);
  return cnt({ q: `P(n, ${r}) = ${V}. Find n.`, a: String(n), head: "Solving for n",
    steps: [`P(n, ${r}) = ${r === 2 ? "n(n − 1)" : "n(n − 1)(n − 2)"}: ${r} whole numbers in a row multiplied.`, `${falling(n, r)} = ${V}, so <b>n = ${n}</b>`],
    traps: [{ v: n - 1, msg: `Check: P(${n - 1}, ${r}) = ${falling(n - 1, r)} = ${nPr(n - 1, r)}. n is the biggest factor.` }] });
}

// ------------------------------------------------------------------ Unit 2: Combinations & Pascal's Triangle
function u2(tier) {
  const t = pick(tier === 1 ? [0, 2, 3, 4] : tier === 2 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5]);
  if (t === 0) {
    const [n, r, what] = tier === 1 ? pick([[R(5, 9), 2, "committee"], [R(5, 8), 3, "committee"], [R(5, 8), R(2, 3), "toppings"]])
      : tier === 2 ? pick([[R(8, 15), R(3, 5), "committee"], [R(8, 12), R(2, 4), "toppings"], [R(10, 20), R(2, 3), "team"]])
        : pick([[52, 5, "cards"], [R(15, 30), R(4, 6), "committee"], [52, pick([2, 3]), "cards"]]);
    const q = what === "committee" ? `How many ways can a committee of ${r} be chosen from ${n} students?`
      : what === "toppings" ? `A pizza place has ${n} toppings. How many different pizzas have exactly ${r} different toppings?`
        : what === "team" ? `A coach picks ${r} of ${n} players to go to a tournament. How many different groups can she pick?`
          : `How many different hands of ${r} cards can be dealt from a standard deck of 52 cards?`;
    const a = nCr(n, r);
    return cnt({ q, a: String(a), head: "Combinations: C(n, r)",
      steps: ["Order doesn't matter in a group: C(n, r) = n! ÷ (r!(n − r)!).", `C(${n}, ${r}) = (${falling(n, r)}) ÷ ${r}! = <b>${big(a)}</b>`],
      traps: [{ v: nPr(n, r), msg: `That counts orders too. A group is the same in any order: divide P(${n}, ${r}) by ${r}!.` }] });
  }
  if (t === 1) {
    const A = R(4, 8), B = R(4, 8), r = R(3, Math.min(5, A + B - 2)), labels = pick([["seniors", "juniors"], ["Grade 11s", "Grade 12s"], ["teachers", "students"]]);
    if (Math.random() < 0.5) {
      const k = R(1, Math.min(r - 1, A)), a = nCr(A, k) * nCr(B, r - k);
      if (r - k > B || a === 0) return u2(tier);
      return cnt({ q: `A committee of ${r} is chosen from ${A} ${labels[0]} and ${B} ${labels[1]}. How many committees have exactly ${k} ${labels[0]}?`, a: String(a), head: "Choosing from two groups",
        steps: [`Choose ${k} of the ${A} ${labels[0]} AND ${r - k} of the ${B} ${labels[1]}: multiply.`, `C(${A}, ${k}) × C(${B}, ${r - k}) = ${nCr(A, k)} × ${nCr(B, r - k)} = <b>${a}</b>`],
        traps: [{ v: nCr(A, k) + nCr(B, r - k), msg: "Both choices happen together (AND): multiply the counts, don't add." }, { v: nCr(A + B, r), msg: `That's every committee of ${r}. Pick exactly ${k} ${labels[0]} and the rest from the ${labels[1]}.` }] });
    }
    if (r > A) return u2(tier);
    const all = nCr(A + B, r), none = nCr(A, r), a = all - none;
    return cnt({ q: `A committee of ${r} is chosen from ${A} ${labels[0]} and ${B} ${labels[1]}. How many committees have at least one of the ${labels[1]}?`, a: String(a), head: "At least one",
      steps: [`At least one = all committees − committees with none of the ${labels[1]}.`, `C(${A + B}, ${r}) − C(${A}, ${r}) = ${all} − ${none} = <b>${a}</b>`],
      traps: [{ v: all, msg: `That's every committee. Take away the ones with no ${labels[1]}: C(${A}, ${r}).` },
        { v: B * nCr(A + B - 1, r - 1), msg: `Picking "one of the ${labels[1]}" first counts some committees more than once. Use all − none.` }] });
  }
  if (t === 2) {
    if (tier === 3 && Math.random() < 0.5) {
      const n = R(8, 14), k = R(2, Math.floor(n / 2));
      return cnt({ q: `Row 0 of Pascal's triangle is the single 1 at the top. Without writing out the triangle, what number is in row ${n}, position ${k}? (The first 1 in a row is position 0.)`, a: String(nCr(n, k)), pascal: [n, k], head: "Pascal's triangle",
        steps: [`Row n, position r of Pascal's triangle is C(n, r).`, `C(${n}, ${k}) = <b>${nCr(n, k)}</b>`],
        traps: [{ v: nCr(n, k + 1), msg: "Count positions from 0: the first 1 is position 0." }, { v: nCr(n + 1, k), msg: "Row 0 is the single 1 at the top, so row n starts 1, n, …." }] });
    }
    const n = tier === 1 ? R(4, 6) : R(6, 9), k = R(1, n), row = Array.from({ length: n + 1 }, (_, i) => nCr(n, i)), a = nCr(n + 1, k);
    return cnt({ q: `Row ${n} of Pascal's triangle is ${row.join(", ")}. What number is in row ${n + 1}, position ${k}? (The first 1 in a row is position 0.)`, a: String(a), pascal: [n + 1, k], head: "Pascal's triangle",
      steps: ["Each number is the sum of the two numbers above it.", `Row ${n}, positions ${k - 1} and ${k}: ${row[k - 1]} + ${row[k]} = <b>${a}</b>`],
      traps: [{ v: row[k] ?? -1, msg: `That's from row ${n}. Add the two numbers above it: positions ${k - 1} and ${k} of row ${n}.` }, { v: (row[k] ?? 0) + (row[k + 1] ?? 0), msg: "Count positions from 0: the first 1 is position 0." }] });
  }
  if (t === 3) {
    const m = tier === 1 ? R(2, 4) : tier === 2 ? R(3, 6) : R(4, 7), n = tier === 1 ? R(2, 3) : tier === 2 ? R(2, 5) : R(3, 6), a = nCr(m + n, m);
    if (tier === 3 && Math.random() < 0.5) {
      const p = R(1, m - 1), q = R(1, n - 1), b = nCr(p + q, p) * nCr(m - p + n - q, m - p);
      return cnt({ q: `On a street grid you walk ${m} blocks east and ${n} blocks north, moving only east or north. How many shortest routes pass through the corner ${p} east and ${q} north of the start?`, a: String(b), grid: [m, n, [p, q]], head: "Routes on a grid",
        steps: [`To the corner: C(${p + q}, ${p}) = ${nCr(p + q, p)}. From there: C(${m - p + n - q}, ${m - p}) = ${nCr(m - p + n - q, m - p)}.`, `Both parts: ${nCr(p + q, p)} × ${nCr(m - p + n - q, m - p)} = <b>${b}</b>`],
        traps: [{ v: a, msg: "That's every route. Count the routes to the corner, then from the corner, and multiply." }, { v: nCr(p + q, p) + nCr(m - p + n - q, m - p), msg: "Each route does the first part AND the second part: multiply." }] });
    }
    return cnt({ q: `On a street grid you walk ${m} blocks east and ${n} blocks north, moving only east or north. How many different shortest routes are there?`, a: String(a), grid: [m, n], head: "Routes on a grid",
      steps: [`Every route is ${m + n} moves: ${m} E's and ${n} N's in some order.`, `Choose where the E's go: C(${m + n}, ${m}) = <b>${a}</b>`],
      traps: [{ v: m * n, msg: `List a route as moves, like ${"E".repeat(Math.min(m, 3))}${"N".repeat(Math.min(n, 2))}…: choose where the ${m} E's go among ${m + n} moves.` }, { v: fact(m + n), msg: `The E's are all alike (and so are the N's): C(${m + n}, ${m}), not ${m + n}!.` }] });
  }
  if (t === 4) {
    const n = tier === 1 ? R(3, 6) : R(5, 10), one = tier > 1 && Math.random() < 0.6, a = one ? 2 ** n - 1 : 2 ** n;
    const what = pick([["toppings", "pizzas", "pizza"], ["books", "selections of books", "selection"], ["songs", "playlists", "playlist"]]);
    return cnt({ q: one ? `From ${n} different ${what[0]}, how many ${what[1]} with at least one of them can be made?` : `From ${n} different ${what[0]}, how many ${what[1]} can be made, if a ${what[2]} can have any number of them, including none?`, a: String(a), head: "Counting subsets",
      steps: [`Each of the ${n} is either in or out: 2 choices each, 2${sp(n)} = ${2 ** n}.`, ...(one ? ["Take away the one choice with none of them."] : []), `<b>${a}</b>`],
      traps: one ? [{ v: 2 ** n, msg: `2${sp(n)} includes picking none of them. At least one: subtract 1.` }, { v: n, msg: `"At least one" isn't C(${n}, 1): it's every non-empty group, 2${sp(n)} − 1.` }] : [{ v: 2 ** n - 1, msg: "This one includes choosing none: don't subtract 1." }, { v: 2 * n, msg: `Each one is in or out, for all ${n}: multiply 2 × 2 × … (${n} times).` }] });
  }
  const n = R(4, 7), k = R(1, n - 1), A = pick([1, 2, 3]), B = pick([1, 2, 3, -1, -2, -3]), c = nCr(n, k) * A ** k * B ** (n - k);
  if (A === 1 && Math.abs(B) === 1) return u2(tier);
  const ax = A === 1 ? "x" : `(${A}x)`, bb = `(${B < 0 ? MINUS : ""}${Math.abs(B)})`, xk = k === 1 ? "x" : `x${sp(k)}`;
  return cnt({ q: `What is the coefficient of ${xk} in the expansion of (${A === 1 ? "x" : `${A}x`} ${B < 0 ? MINUS : "+"} ${Math.abs(B)})${sp(n)}?`, a: String(c), head: "The binomial theorem",
    steps: [`The term with ${xk}: C(${n}, ${k}) × ${pw(ax, k)} × ${pw(bb, n - k)}.`, `C(${n}, ${k}) × ${pw(A, k)} × ${pw(bb, n - k)} = ${nCr(n, k)} × ${A ** k} × ${B ** (n - k) < 0 ? `(${MINUS}${-(B ** (n - k))})` : B ** (n - k)} = <b>${show(big(c))}</b>`],
    traps: [{ v: nCr(n, k), msg: `Don't forget the powers: C(${n}, ${k}) × ${pw(A, k)} × ${pw(bb, n - k)}.` }, { v: nCr(n, k) * A ** k, msg: `Also multiply by ${pw(bb, n - k)}.` },
      ...(B < 0 ? [{ v: -c, msg: `Check the sign: ${pw(bb, n - k)} is ${(n - k) % 2 ? "negative (odd power)" : "positive (even power)"}.` }] : [])] });
}

// ------------------------------------------------------------------ Unit 3: Probability
const CARDS = [["a heart", 13], ["a red card", 26], ["a face card (jack, queen or king)", 12], ["an ace", 4], ["a red face card", 6], ["a black ace", 2], ["a club", 13], ["a king", 4]];
function u3(tier) {
  const t = pick(tier === 1 ? [0, 1, 2, 3, 4] : tier === 2 ? [0, 1, 2, 4, 5, 6] : [0, 3, 4, 5, 6, 7]);
  if (t === 0) {
    const v = tier === 1 ? pick([0, 1, 2]) : tier === 2 ? pick([0, 1]) : pick([0, 3]);
    if (v === 0) {
      const target = R(2, 12), fav = 6 - Math.abs(7 - target);
      return num({ q: `Two dice are rolled. What is the probability that the sum is ${target}?`, a: fr(fav, 36), dice: { count: 2, target }, head: "Theoretical probability",
        steps: ["There are 6 × 6 = 36 equally likely outcomes.", `Pairs that make ${target}: ${fav}.`, eqfr(fav, 36)],
        traps: [{ v: `${fav}/11`, msg: "There are 36 equally likely outcomes, not 11 sums: list them as pairs (1, 1), (1, 2), …." }] });
    }
    if (v === 3) {
      const target = R(4, 8);
      let fav = 0;
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) if (a + b + c === target) fav++;
      return num({ q: `Three dice are rolled. What is the probability that the sum is ${target}?`, a: fr(fav, 216), dice: { count: 3, target }, head: "Theoretical probability",
        steps: ["There are 6 × 6 × 6 = 216 equally likely outcomes.", `List the triples that make ${target}: there are ${fav}.`, eqfr(fav, 216)],
        traps: [{ v: `${fav}/16`, msg: "There are 216 equally likely outcomes, not 16 sums: count ordered triples." }] });
    }
    if (v === 1) {
      const [what, k] = pick(CARDS);
      return num({ q: `A card is drawn from a standard deck of 52 cards. What is the probability that it is ${what}?`, a: fr(k, 52), head: "Theoretical probability",
        steps: [`There are ${k} such cards out of 52.`, eqfr(k, 52)], traps: [] });
    }
    const r = R(2, 8), b = R(2, 8), g = R(1, 6), tot = r + b + g;
    return num({ q: `A bag has ${r} red, ${b} blue and ${g} green marbles. One is picked at random. What is the probability that it is blue?`, a: fr(b, tot), head: "Theoretical probability",
      steps: [`${b} blue out of ${r} + ${b} + ${g} = ${tot} marbles.`, eqfr(b, tot)],
      traps: [{ v: fr(b, r + g), msg: "The bottom is every marble, the blue ones included." }] });
  }
  if (t === 1) {
    if (Math.random() < 0.5) {
      const target = R(2, 12), fav = 6 - Math.abs(7 - target);
      return num({ q: `Two dice are rolled. What is the probability that the sum is NOT ${target}?`, a: fr(36 - fav, 36), dice: { count: 2, target, not: true }, head: "The complement",
        steps: [`P(sum is ${target}) = ${fav}/36.`, `P(not) = 1 − ${fr(fav, 36)} = <b>${fr(36 - fav, 36)}</b>`],
        traps: [{ v: fr(fav, 36), msg: "That's P(sum is " + target + "). The complement is 1 − that." }] });
    }
    const p = R(5, 95) / 100, [ev, nev] = pick([["it rains tomorrow", "it does not rain tomorrow"], ["the bus is late", "the bus is not late"], ["a light bulb lasts a year", "the bulb does not last a year"], ["the team wins", "the team does not win"]]);
    return num({ q: `The probability that ${ev} is ${p}. What is the probability that ${nev}?`, a: String(round(1 - p, 2)), head: "The complement",
      steps: ["P(not A) = 1 − P(A).", `1 − ${p} = <b>${round(1 - p, 2)}</b>`], traps: [{ v: p, msg: "That's P(A). The complement is 1 − P(A)." }] });
  }
  if (t === 2) {
    let a = R(1, 9), b = R(1, 9);
    while (a === b || gcd(a, b) !== 1) { a = R(1, 9); b = R(1, 9); }
    const against = tier > 1 && Math.random() < 0.4, win = against ? b : a;
    return num({ q: `The odds ${against ? "against" : "in favour of"} a team winning are ${a}:${b}. What is the probability that the team wins?`, a: fr(win, a + b), head: "Odds and probability",
      steps: [against ? `Odds against ${a}:${b}: ${a} ways to lose for every ${b} ways to win.` : `Odds in favour ${a}:${b}: ${a} ways to win for every ${b} ways to lose.`, `P(win) = ${win} ÷ (${a} + ${b}) = <b>${fr(win, a + b)}</b>`],
      traps: [{ v: fr(win, a + b - win), msg: `${win}/${a + b - win} is the odds as a fraction. Probability = ${win} ÷ (${a} + ${b}).` }, ...(against ? [{ v: fr(a, a + b), msg: `That's P(lose): odds against ${a}:${b} means ${a} ways to lose.` }] : [])] });
  }
  if (t === 3) {
    let a = R(1, 7), d = R(a + 1, 12);
    while (gcd(a, d) !== 1 || 2 * a === d) { a = R(1, 7); d = R(a + 1, 12); }
    const b = d - a, opts = [`${a}:${b}`, `${a}:${d}`, `${b}:${a}`, `${d}:${a}`];
    return { ...choose(opts, 0), q: `P(A) = ${a}/${d}. What are the odds in favour of A?`, head: "Odds and probability",
      steps: [`${a} of every ${d} outcomes are A, so ${d} − ${a} = ${b} are not.`, `Odds in favour = favourable : unfavourable = <b>${a}:${b}</b>`], traps: [] };
  }
  if (t === 4) {
    if (tier === 1) {
      const [e1, p1n, p1d] = pick([["heads on a coin", 1, 2], ["a 6 on a die", 1, 6], ["an even number on a die", 1, 2], ["a heart from a deck of 52 cards", 1, 4]]);
      const [e2, p2n, p2d] = pick([["a 6 on a die", 1, 6], ["a number less than 3 on a die", 1, 3], ["red on a spinner with 4 equal parts, one red", 1, 4], ["tails on a coin", 1, 2]]);
      return num({ q: `Two separate things happen: getting ${e1}, and getting ${e2}. What is the probability of both?`, a: fr(p1n * p2n, p1d * p2d), head: "Independent events",
        steps: ["Independent events: P(A and B) = P(A) × P(B).", `${p1n}/${p1d} × ${p2n}/${p2d} = <b>${fr(p1n * p2n, p1d * p2d)}</b>`],
        traps: [{ v: fr(p1n * p2d + p2n * p1d, p1d * p2d), msg: "Both happen (AND): multiply the probabilities, don't add." }] });
    }
    const r = R(3, 8), b = R(2, 7), n = r + b, mixed = tier === 3 && Math.random() < 0.5;
    if (mixed) {
      return num({ q: `A bag has ${r} red and ${b} blue marbles. Two are drawn without replacement. What is the probability of getting one of each colour?`, a: fr(2 * r * b, n * (n - 1)), head: "Dependent events",
        steps: [`Red then blue: ${r}/${n} × ${b}/${n - 1}. Blue then red: ${b}/${n} × ${r}/${n - 1}.`, `Add the two orders: 2 × ${r * b}/${n * (n - 1)} = <b>${fr(2 * r * b, n * (n - 1))}</b>`],
        traps: [{ v: fr(r * b, n * (n - 1)), msg: "Red then blue, or blue then red: two orders, so × 2." }, { v: fr(2 * r * b, n * n), msg: `Without replacement there are ${n - 1} marbles for the second draw.` }] });
    }
    return num({ q: `A bag has ${r} red and ${b} blue marbles. Two are drawn without replacement. What is the probability that both are red?`, a: fr(r * (r - 1), n * (n - 1)), head: "Dependent events",
      steps: [`First red: ${r}/${n}. Then ${r - 1} red are left out of ${n - 1}: ${r - 1}/${n - 1}.`, `${r}/${n} × ${r - 1}/${n - 1} = <b>${fr(r * (r - 1), n * (n - 1))}</b>`],
      traps: [{ v: fr(r * r, n * n), msg: `Without replacement there's one fewer marble the second time: ${r}/${n} × ${r - 1}/${n - 1}.` }] });
  }
  if (t === 5) {
    if (Math.random() < 0.4) {
      const [e1, k1, e2, k2, both] = pick([["a heart", 13, "a face card", 12, 3], ["a king", 4, "a red card", 26, 2], ["an ace", 4, "a club", 13, 1], ["a queen", 4, "a black card", 26, 2], ["a king", 4, "a queen", 4, 0]]);
      return num({ q: `A card is drawn from a standard deck of 52 cards. What is the probability that it is ${e1} or ${e2}?`, a: fr(k1 + k2 - both, 52), head: "P(A or B)",
        steps: [both ? `P(A or B) = P(A) + P(B) − P(A and B). ${both} card${both > 1 ? "s are" : " is"} both.` : "No card is both, so just add.", `(${k1} + ${k2}${both ? ` − ${both}` : ""})/52 = <b>${fr(k1 + k2 - both, 52)}</b>`],
        traps: both ? [{ v: fr(k1 + k2, 52), msg: `${both === 1 ? "One card is" : `${both} cards are`} both and got counted twice: subtract once.` }] : [] });
    }
    const N = R(25, 40), both = R(2, 6), A = R(both + 3, N - 8), B = R(both + 3, N - A + both), u = A + B - both;
    const [g1, g2, either] = pick([["play a sport", "play an instrument", "plays a sport or an instrument"], ["have a dog", "have a cat", "has a dog or a cat"], ["take French", "take art", "takes French or art"]]);
    return num({ q: `In a group of ${N} students, ${A} ${g1}, ${B} ${g2} and ${both} do both. One student is picked at random. What is the probability that the student ${either} (or both)?`, a: fr(u, N), head: "P(A or B)",
      steps: ["P(A or B) = P(A) + P(B) − P(A and B).", `(${A} + ${B} − ${both})/${N} = <b>${fr(u, N)}</b>`],
      traps: [{ v: fr(A + B, N), msg: `The ${both} who do both were counted twice: subtract them once.` }] });
  }
  if (t === 6) {
    const c = [R(8, 30), R(8, 30), R(8, 30), R(8, 30)], [rA, rB, rB3] = pick([["Grade 11", "Grade 12", "in Grade 12"], ["Juniors", "Seniors", "seniors"]]), [cA, cB, cB3] = pick([["walk", "take the bus", "takes the bus"], ["like math best", "like science best", "likes science best"], ["have a phone plan", "have no phone plan", "has no phone plan"]]);
    const tot = c[0] + c[1] + c[2] + c[3], col = c[1] + c[3], ans = fr(c[3], col);
    return num({ q: `A survey of ${tot} students: ${rA}: ${c[0]} ${cA}, ${c[1]} ${cB}. ${rB}: ${c[2]} ${cA}, ${c[3]} ${cB}. A student is picked at random. Given that the student ${cB3}, what is the probability that the student is ${rB3 === "seniors" ? "a senior" : rB3}?`, a: ans, head: "Conditional probability",
      steps: [`"Given" shrinks the group to the ${col} students who ${cB}.`, `Of those, ${c[3]} are ${rB3}: ${eqfr(c[3], col)}`],
      traps: [{ v: fr(c[3], c[2] + c[3]), msg: `That's P(${cB3} | ${rB3 === "seniors" ? "senior" : rB}). The condition here is "${cB}": divide by the ${col} who ${cB}.` }, { v: fr(c[3], tot), msg: `"Given" means the ${col} who ${cB} are the whole group: divide by ${col}, not ${tot}.` }] });
  }
  const g = R(4, 8), bo = R(3, 7), n = g + bo, r = R(2, Math.min(4, g));
  const labels = pick([["girls", "boys"], ["seniors", "juniors"]]);
  return num({ q: `A committee of ${r} is chosen at random from ${g} ${labels[0]} and ${bo} ${labels[1]}. What is the probability that every member is one of the ${labels[0]}?`, a: fr(nCr(g, r), nCr(n, r)), keys: KEYS, head: "Probability by counting",
    steps: [`Favourable: C(${g}, ${r}) = ${nCr(g, r)}. All committees: C(${n}, ${r}) = ${nCr(n, r)}.`, eqfr(nCr(g, r), nCr(n, r))],
    traps: [{ v: fr(g ** r, n ** r), msg: `No one can be picked twice: use C(${g}, ${r}) ÷ C(${n}, ${r}), not (${g}/${n})${sp(r)}.` }] });
}

// ------------------------------------------------------------------ Unit 4: Discrete Probability Distributions
const PS = [0.1, 0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8, 0.9];
const BIN = [
  (n, p) => [`A seed sprouts with probability ${p}. ${n} seeds are planted.`, "seed sprouts", "seeds sprout"],
  (n, p) => [`${pc(p)} of the bulbs a factory makes are defective. ${n} bulbs are picked at random.`, "bulb is defective", "bulbs are defective"],
  (n, p) => [`A spinner lands on red with probability ${p}. It is spun ${n} times.`, "spin lands on red", "spins land on red"],
  (n, p) => [`A basketball player makes ${pc(p)} of her free throws. She takes ${n} shots.`, "shot goes in", "shots go in"],
];
const FITS = [
  ["A coin is flipped 10 times; count the heads.", 0], ["A die is rolled 20 times; count the 6s.", 0], ["Each of 15 seeds sprouts with probability 0.8; count the sprouts.", 0], ["She guesses on 12 true-or-false questions; count the right answers.", 0],
  ["5 cards are dealt from a deck without replacement; count the hearts.", 1], ["4 people are chosen from 6 girls and 5 boys; count the girls.", 1], ["3 bulbs are picked, without replacement, from a box of 10 with 2 defective; count the defective ones.", 1],
  ["A die is rolled once; record the number.", 2], ["A ticket numbered 1 to 50 is drawn at random; record the number.", 2], ["A spinner with 8 equal parts is spun once; record the part.", 2],
  ["A die is rolled until a 6 comes up; count the rolls.", 3], ["Students' heights are measured to the nearest millimetre.", 3],
];
function u4(tier) {
  const t = pick(tier === 1 ? [0, 1, 3, 5] : tier === 2 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 4, 5, 6]);
  if (t === 0) {
    const k = tier === 1 ? 3 : 4, start = pick([0, 1]), xs = Array.from({ length: k }, (_, i) => start + i);
    let cs;
    do { cs = Array.from({ length: k }, () => R(1, 5)); } while (cs.reduce((s, c) => s + c, 0) !== 10);
    const ps = cs.map((c) => c / 10), sum = xs.reduce((s, x, i) => s + x * cs[i], 0), a = String(sum / 10), top = Math.max(...cs);
    return num({ q: `X has this distribution. x: ${xs.join(", ")}. P(X = x): ${ps.join(", ")}. What is the expected value E(X)?`, a, head: "Expected value",
      steps: ["E(X) = Σ x × P(X = x).", `${xs.map((x, i) => `${x} × ${ps[i]}`).join(" + ")} = <b>${a}</b>`],
      traps: [{ v: fr(xs.reduce((s, x) => s + x, 0), k), msg: "Weight each value by its probability: Σ x × P(x), not a plain average of the x's." },
        ...(cs.filter((c) => c === top).length === 1 ? [{ v: xs[cs.indexOf(top)], msg: "That's the most likely value. E(X) is the long-run average: Σ x × P(x)." }] : [])] });
  }
  if (t === 6) {
    const cost = R(1, 5), w1 = R(4, 15), w2 = R(1, w1 - 1), gain = w1 + w2 - 6 * cost;
    return num({ q: `A game costs $${cost} to play. Roll a die: a 6 wins $${w1}, a 5 wins $${w2}, and anything else wins nothing. What is the expected gain per game, in dollars (winnings minus the cost)?`, a: fr(gain, 6), head: "Expected value of a game",
      steps: [`Expected winnings: ${w1} × 1/6 + ${w2} × 1/6 = ${fr(w1 + w2, 6)}.`, `Take off the $${cost}: ${fr(w1 + w2, 6)} − ${cost} = <b>${show(fr(gain, 6))}</b>`],
      traps: [{ v: fr(w1 + w2, 6), msg: `Take off the $${cost} it costs to play.` }, { v: w1 + w2 - cost, msg: "Each prize happens only 1/6 of the time: multiply each by 1/6." }] });
  }
  if (t === 1 || t === 2) {
    let n, p, k, op, v;
    for (let i = 0; i < 50; i++) {
      n = tier === 1 ? R(4, 8) : R(6, 15); p = pick(PS); op = t === 1 ? "=" : pick(["≥", "≤"]); k = t === 1 ? R(1, n - 1) : op === "≥" ? 1 : 2;
      v = 0;
      for (let j = 0; j <= n; j++) if (op === "=" ? j === k : op === "≥" ? j >= k : j <= k) v += nCr(n, j) * p ** j * (1 - p) ** (n - j);
      if (v >= 0.002 && v <= 0.998) break;
    }
    const [ctx, one, many] = pick(BIN)(n, p), q = q2(p), noun = (j) => (j === 1 ? `1 ${one}` : `${j} ${many}`);
    const ask = op === "=" ? `exactly ${noun(k)}` : op === "≥" ? `at least 1 ${one}` : `at most 2 ${many}`;
    const head = "Binomial probability", base = { q: `${ctx} Use a calculator. What is the probability that ${ask}? Round to 4 decimal places.`, a: p4(v), binom: { n, k, p, op }, head };
    if (op === "=") {
      return num({ ...base, steps: [`X is binomial with n = ${n}, p = ${p}, q = ${q}: P(X = k) = C(n, k) × pᵏ × qⁿ⁻ᵏ.`, `C(${n}, ${k}) × ${pw(p, k)} × ${pw(q, n - k)} = ${nCr(n, k)} × ${pw(p, k)} × ${pw(q, n - k)}`, `<b>${p4(v)}</b>`],
        traps: [{ v: p4(p ** k * (1 - p) ** (n - k)), msg: `Multiply by C(${n}, ${k}): the ${k} successes can be in any of C(${n}, ${k}) positions.` },
          { v: p4(nCr(n, k) * (1 - p) ** k * p ** (n - k)), msg: `p and q are swapped: p = ${p} goes with the ${k} successes.` }] });
    }
    if (op === "≥") {
      return num({ ...base, steps: ["At least 1 = 1 − P(none).", `1 − ${q}${sp(n)}`, `<b>${p4(v)}</b>`],
        traps: [{ v: p4((1 - p) ** n), msg: "That's P(none). At least 1 = 1 − P(none)." }, { v: p4(1 - p ** n), msg: `P(none) uses q = ${q}, the chance each one fails: 1 − ${q}${sp(n)}.` }] });
    }
    const t0 = q + sp(n), t1 = `C(${n}, 1) × ${p} × ${q}${sp(n - 1)}`, t2 = `C(${n}, 2) × ${p}² × ${pw(q, n - 2)}`;
    return num({ ...base, tol: 0.0003, steps: ["At most 2 = P(0) + P(1) + P(2).", `${t0} + ${t1} + ${t2}`, `<b>${p4(v)}</b>`],
      traps: [{ v: p4(nCr(n, 2) * p ** 2 * (1 - p) ** (n - 2)), msg: "That's P(X = 2) only. At most 2 means 0, 1 or 2: add all three." }] });
  }
  if (t === 3) {
    const [ctx, p, n, what] = pick([["A die is rolled", 1 / 6, 6 * R(2, 20), "6s"], ["A coin is flipped", 0.5, 2 * R(5, 50), "heads"], ...PS.map((pp) => [`A spinner lands on red with probability ${pp}. It is spun`, pp, 20 * R(1, 10), "reds"])]);
    const ev = round(n * p, 4), pText = p === 1 / 6 ? "1/6" : String(p);
    return num({ q: `${ctx} ${n} times. What is the expected number of ${what}?`, a: String(ev), head: "Expected value of a binomial",
      steps: ["For a binomial distribution, E(X) = np.", `${n} × ${pText} = <b>${ev}</b>`],
      traps: [{ v: round(n * (1 - p), 4), msg: `That's the expected number of failures: use p = ${pText}.` }] });
  }
  if (t === 4) {
    let N, a, n, k, v, ctx, what;
    for (let i = 0; i < 50; i++) {
      const c = pick([0, 1, 2]);
      if (c === 0) { N = R(10, 20); a = R(2, 6); n = R(3, 5); ctx = `A box has ${N} light bulbs and ${a} are defective. ${n} are picked without replacement.`; what = (j) => `exactly ${j} ${j === 1 ? "is" : "are"} defective`; }
      else if (c === 1) { N = R(10, 16); a = R(4, N - 4); n = R(3, 5); ctx = `A committee of ${n} is chosen at random from ${a} seniors and ${N - a} juniors.`; what = (j) => `exactly ${j} ${j === 1 ? "is a senior" : "are seniors"}`; }
      else { N = 52; a = 13; n = R(3, 5); ctx = `${n} cards are dealt from a standard deck of 52 cards.`; what = (j) => `exactly ${j} ${j === 1 ? "is a heart" : "are hearts"}`; }
      k = R(0, Math.min(a, n));
      v = (nCr(a, k) * nCr(N - a, n - k)) / nCr(N, n);
      if (v >= 0.002) break;
    }
    return num({ q: `${ctx} Use a calculator. What is the probability that ${what(k)}? Round to 4 decimal places.`, a: p4(v), hyper: { N, a, n, k }, keys: KEYS, head: "Hypergeometric probability",
      steps: ["Without replacement: P(X = k) = C(a, k) × C(N − a, n − k) ÷ C(N, n).", `C(${a}, ${k}) × C(${N - a}, ${n - k}) ÷ C(${N}, ${n}) = ${nCr(a, k)} × ${nCr(N - a, n - k)} ÷ ${nCr(N, n)}`, `<b>${p4(v)}</b>`],
      traps: [{ v: p4(nCr(n, k) * (a / N) ** k * (1 - a / N) ** (n - k)), msg: `That treats it as with replacement. The chance changes after each pick: C(${a}, ${k}) × C(${N - a}, ${n - k}) ÷ C(${N}, ${n}).` }] });
  }
  const [desc, right] = pick(FITS);
  return { ...choose(["Binomial", "Hypergeometric", "Uniform", "None of these"], right), q: `Which distribution fits? ${desc}`, head: "Which distribution?",
    steps: ["Binomial: a fixed number of independent trials, the same p each time, count successes.", "Hypergeometric: picks without replacement, count successes. Uniform: every outcome equally likely.",
      `<b>${["Binomial", "Hypergeometric", "Uniform", "None of these"][right]}</b>`], traps: [] };
}

// ------------------------------------------------------------------ Unit 5: The Normal Distribution
// μ is a whole multiple of σ, and σ is 2, 4, 5, 10, 20 or 25, so every z = (x − μ) ÷ σ is exact to 2 decimals.
const SIG = [2, 4, 5, 10, 20, 25];
const NCTX = [["The heights of plants in a garden", "cm"], ["The masses of apples from an orchard", "g"], ["The lifetimes of a brand of light bulb", "hours"], ["Scores on a provincial test", "points"], ["Times to finish a puzzle", "seconds"]];
const zt = (z) => (z < 0 ? MINUS : "") + Math.abs(z).toFixed(2);
const T4 = (z) => round(normCdf(z), 4);
/** A table value as printed, always 4 places: 0.9750. */
const tv = (T) => T.toFixed(4);
/** Where kσ sits: "the mean", "2σ above the mean". */
const kAt = (k) => (k === 0 ? "the mean" : `${Math.abs(k)}σ ${k > 0 ? "above" : "below"} the mean`);
const f4 = (v) => round(v, 4).toFixed(4);
const curveF = (mu, sigma) => `e^(-((x-${mu})/${sigma})^2/2)`;
/** A normal curve over μ ± 3.5σ with ticks every σ, shaded from..to when asked. */
function normGraph(mu, sigma, shade) {
  const x = [mu - 3.5 * sigma, mu + 3.5 * sigma], f = curveF(mu, sigma);
  const sh = shade && { f, from: shade[0] ?? x[0], to: shade[1] ?? x[1] };
  return { x, y: [0, 1.2], step: sigma, ystep: 2, xLabel: "x", yLabel: " ", label: "Normal curve", curves: [{ f, color: "#1f2a44" }], ...(sh ? { shade: sh } : {}) };
}
function normSet(tier) {
  const sigma = pick(SIG), mu = sigma * R(8, 20), [ctx, u] = pick(NCTX), vari = tier === 3 && Math.random() < 0.4;
  const pre = vari ? `${ctx} are normally distributed with mean ${mu} ${u} and variance ${sigma ** 2}.` : `${ctx} are normally distributed with mean ${mu} ${u} and standard deviation ${sigma} ${u}.`;
  return { mu, sigma, u, pre, vari };
}
const zStep = (x, mu, sigma) => `z = (${x} − ${mu}) ÷ ${sigma} = ${zt((x - mu) / sigma)}`;
const TABLE = "Use a z-score table or a calculator.";
const RULE = [[1, 68, 16], [2, 95, 2.5], [3, 99.7, 0.15]];
const PCT = [0.01, 0.025, 0.05, 0.1, 0.2, 0.25, 0.75, 0.8, 0.9, 0.95, 0.975, 0.99];
const th = (k) => `${k}${k % 10 === 1 && k !== 11 ? "st" : k % 10 === 2 && k !== 12 ? "nd" : k % 10 === 3 && k !== 13 ? "rd" : "th"}`;

function u5(tier) {
  const t = pick(tier === 1 ? [0, 1, 2, 5] : tier === 2 ? [0, 1, 2, 3, 4, 5] : [0, 2, 3, 4, 5]);
  const { mu, sigma, u, pre, vari } = normSet(tier);
  const varTrap = (v, msg) => (vari ? [{ v, msg: msg || `σ is the square root of the variance: σ = √${sigma ** 2} = ${sigma}, not ${sigma ** 2}.` }] : []);
  if (t === 0) {
    const d = R(-3 * sigma, 3 * sigma) || sigma, x = mu + d, z = round(d / sigma, 2);
    return num({ q: `${pre} What is the z-score of ${x} ${u}?`, a: String(z), z: [z], norm: { mu, sigma }, head: "z-scores",
      steps: ["z = (x − μ) ÷ σ: how many standard deviations from the mean.", `${zStep(x, mu, sigma)}`, `<b>${zt(z)}</b>`],
      traps: [{ v: -z, msg: `Check the sign: ${x} is ${d > 0 ? "above" : "below"} the mean, so z is ${d > 0 ? "positive" : "negative"}.` }, ...varTrap(round(d / sigma ** 2, 4))] });
  }
  if (t === 1) {
    const [k, within, tail] = pick(RULE), v = pick(tier === 1 ? [0, 1] : [0, 1, 2, 3]);
    const lo = mu - k * sigma, hi = mu + k * sigma, ask = `${pre} Use the 68–95–99.7 rule. About what percent of them are`;
    if (v === 0) return num({ q: `${ask} between ${lo} and ${hi} ${u}?`, a: String(within), unit: "%", keys: ["%"], head: "The 68–95–99.7 rule",
      steps: [`${lo} and ${hi} are ${k} standard deviation${k > 1 ? "s" : ""} either side of the mean.`, `Within ${k}σ: <b>${within}%</b>`],
      traps: [{ v: round(within / 2, 2), msg: `That's one side only. Between ${lo} and ${hi} covers both sides of the mean.` }] });
    if (v === 1) {
      const up = Math.random() < 0.5;
      return num({ q: `${ask} ${up ? "more" : "less"} than ${up ? hi : lo} ${u}?`, a: String(tail), unit: "%", keys: ["%"], head: "The 68–95–99.7 rule",
        steps: [`${within}% are within ${k}σ, so ${round(100 - within, 2)}% are outside.`, `Half of that is on each side: ${round(100 - within, 2)} ÷ 2 = <b>${tail}%</b>`],
        traps: [{ v: within, msg: `That's the percent within ${k}σ. ${up ? "Above" : "Below"} is half of what's left: (100 − ${within}) ÷ 2.` }, { v: round(100 - within, 2), msg: "That's both tails. Only one side is asked: divide by 2." }] });
    }
    const pairs = [[-1, 2, 81.5], [-2, 1, 81.5], [0, 2, 47.5], [-2, 0, 47.5], [1, 2, 13.5], [-2, -1, 13.5], [0, 1, 34]];
    const [ka, kb, ans] = pick(pairs);
    return num({ q: `${ask} between ${mu + ka * sigma} and ${mu + kb * sigma} ${u}?`, a: String(ans), unit: "%", keys: ["%"], head: "The 68–95–99.7 rule",
      steps: ["Split the curve at the mean: 34% from 0 to 1σ, 13.5% from 1σ to 2σ, on each side.", `From ${kAt(ka)} to ${kAt(kb)}: <b>${ans}%</b>`],
      traps: ka * kb === 0 ? [{ v: RULE[Math.max(Math.abs(ka), Math.abs(kb)) - 1][1], msg: "That's both sides of the mean. From the mean out to one side is half of it." }] : [] });
  }
  if (t === 2) {
    const d = R(-3 * sigma, 3 * sigma) || -sigma, x = mu + d, z = round(d / sigma, 2), T = T4(z);
    return num({ q: `${pre} ${TABLE} What is the probability that a value is less than ${x} ${u}? Round to 4 decimal places.`, a: tv(T), z: [z], nop: "<", norm: { mu, sigma },
      fig: { graph: normGraph(mu, sigma, [null, x]) }, head: "Normal probability: one side",
      steps: [zStep(x, mu, sigma), `Table: P(Z < ${zt(z)}) = ${tv(T)}`, `<b>${T}</b>`],
      traps: [{ v: f4(1 - T), msg: "That's the area above. \"Less than\" is the area to the left: read the table directly." }, ...varTrap(f4(normCdf(d / sigma ** 2)))] });
  }
  if (t === 3) {
    if (Math.random() < 0.45) {
      const d = R(-3 * sigma, 3 * sigma) || sigma, x = mu + d, z = round(d / sigma, 2), T = T4(z), a = f4(1 - T);
      return num({ q: `${pre} ${TABLE} What is the probability that a value is more than ${x} ${u}? Round to 4 decimal places.`, a, tol: 0.00015, z: [z], nop: ">", norm: { mu, sigma },
        fig: { graph: normGraph(mu, sigma, [x, null]) }, head: "Normal probability: one side",
        steps: [zStep(x, mu, sigma), `Table: P(Z < ${zt(z)}) = ${tv(T)}`, `More than is the area to the right: 1 − ${tv(T)} = <b>${a}</b>`],
        traps: [{ v: tv(T), msg: "That's P(X < x). \"More than\" is the area to the right: 1 − the table value." }, ...varTrap(f4(1 - normCdf(d / sigma ** 2)))] });
    }
    let d1 = R(-3 * sigma, 2 * sigma), d2 = R(d1 + 1, 3 * sigma);
    if (d2 - d1 < sigma / 2) d2 = Math.min(3 * sigma, d1 + sigma);
    if (d2 <= d1) return u5(tier);
    const xa = mu + d1, xb = mu + d2, za = round(d1 / sigma, 2), zb = round(d2 / sigma, 2), Ta = T4(za), Tb = T4(zb), a = f4(Tb - Ta);
    return num({ q: `${pre} ${TABLE} What is the probability that a value is between ${xa} and ${xb} ${u}? Round to 4 decimal places.`, a, tol: 0.00015, z: [za, zb], nop: "between", norm: { mu, sigma },
      fig: { graph: normGraph(mu, sigma, [xa, xb]) }, head: "Normal probability: between two values",
      steps: [`${zStep(xa, mu, sigma)} and ${zStep(xb, mu, sigma)}.`, `Table: P(Z < ${zt(zb)}) = ${tv(Tb)}, P(Z < ${zt(za)}) = ${tv(Ta)}.`, `Area between = ${tv(Tb)} − ${tv(Ta)} = <b>${a}</b>`],
      traps: [{ v: tv(Tb), msg: `That's everything below ${xb}. Take away the area below ${xa}: ${tv(Tb)} − ${tv(Ta)}.` }, { v: f4(1 - (Tb - Ta)), msg: `That's the area outside ${xa} to ${xb}. "Between" is the area in the middle.` }] });
  }
  if (t === 4) {
    const p = pick(PCT), ze = normInv(p), z = round(ze, 2), x = mu + z * sigma, a = String(round(x, 1)), k = round(p * 100, 1);
    const word = p === 0.975 ? "the cut-off for the top 2.5%" : p === 0.025 ? "the cut-off for the bottom 2.5%" : p === 0.25 ? "the first quartile (the 25th percentile)" : p === 0.75 ? "the third quartile (the 75th percentile)"
      : p > 0.5 && tier > 1 && Math.random() < 0.5 ? `the cut-off for the top ${round(100 - k, 1)}%` : `the ${th(k)} percentile`;
    // 0.95 (and 0.05) sit exactly halfway between two table rows, z = ±1.64 and ±1.65: accept either.
    const tie = p === 0.95 || p === 0.05;
    return num({ q: `${pre} ${TABLE} What value is ${word}? Round to 1 decimal place.`, a, tol: (tie ? 0.01 : 0.005) * sigma + 0.101, z: [z], nop: "pct", norm: { mu, sigma, p }, head: "Normal percentiles",
      steps: [`The area to the left is ${p.toFixed(4)}. Table: the z with that area to its left is about ${zt(z)}${tie ? ` (${zt(round(z + Math.sign(z) * 0.01, 2))} is just as close, and is fine too)` : ""}.`, `x = μ + zσ = ${mu} + ${par(z)} × ${sigma} = ${round(mu + z * sigma, 4)}`, `<b>${a}</b>`],
      traps: [{ v: String(round(mu - z * sigma, 1)), msg: `Check the sign of z: ${p > 0.5 ? "above the mean z is positive, so add" : "below the mean z is negative"}: x = μ + zσ with z = ${zt(z)}.` }, ...varTrap(String(round(mu + z * sigma ** 2, 1)))] });
  }
  const v = tier === 1 ? ">" : tier === 2 ? "<" : "between", k = pick([1, 2]), side = pick([1, -1]);
  const a = mu + side * k * sigma, mir = 2 * mu - a, g = (sh) => normGraph(mu, sigma, sh);
  if (v === "between") {
    const lo = mu - sigma, hi = mu + 2 * sigma;
    const opts = [g([lo, hi]), g([null, hi]), g([lo, null]), g([2 * mu - hi, 2 * mu - lo])];
    return { ...choose(opts.map((x) => ({ graph: x })), 0), q: `X is normal with mean ${mu} and standard deviation ${sigma}. Which graph shows P(${lo} < X < ${hi})?`, head: "Reading a normal curve",
      steps: [`The shaded area runs from ${lo} to ${hi}, the part in between.`, `<b>The graph shaded from ${lo} to ${hi}</b>`], traps: [] };
  }
  const right = v === ">", opts = right ? [g([a, null]), g([null, a]), g([mir, null]), g([null, mir])] : [g([null, a]), g([a, null]), g([null, mir]), g([mir, null])];
  return { ...choose(opts.map((x) => ({ graph: x })), 0), q: `X is normal with mean ${mu} and standard deviation ${sigma}. Which graph shows P(X ${v} ${a})?`, head: "Reading a normal curve",
    steps: [`${a} is ${k} standard deviation${k > 1 ? "s" : ""} ${side > 0 ? "above" : "below"} the mean ${mu}.`, `X ${v} ${a} is the area to the ${right ? "right" : "left"} of ${a}.`, `<b>The graph shaded to the ${right ? "right" : "left"} of ${a}</b>`], traps: [] };
}

// ------------------------------------------------------------------ Unit 6: Organizing Data
const DATA_TYPES = ["Categorical (nominal)", "Categorical (ordinal)", "Numerical (discrete)", "Numerical (continuous)"];
const TYPE_ITEMS = [["favourite colour", 0], ["province of birth", 0], ["eye colour", 0], ["type of pet", 0], ["shirt size (S, M, L, XL)", 1], ["a rating from 1 star to 5 stars", 1],
  ["level of agreement (disagree, neutral, agree)", 1], ["letter grade (A, B, C, D)", 1], ["number of siblings", 2], ["number of goals in a game", 2], ["number of cars in a parking lot", 2],
  ["number of texts sent in a day", 2], ["time to run 100 m", 3], ["mass of a backpack", 3], ["temperature at noon", 3], ["height of a student", 3]];
const SAMPLING = ["Simple random", "Systematic", "Stratified", "Cluster", "Multi-stage", "Convenience", "Voluntary response"];
const SAMPLE_ITEMS = [["Every student's name goes in a hat and 50 names are drawn.", 0], ["A computer picks 100 phone numbers at random from the full list of customers.", 0],
  ["Every 10th customer through the door is surveyed.", 1], ["Starting at a random name, every 25th name on the class list is picked.", 1],
  ["The school picks 10% of the students in each grade at random.", 2], ["Random samples are taken from each province, in proportion to its population.", 2],
  ["Three homerooms are picked at random and every student in them is surveyed.", 3], ["Five city blocks are picked at random and every home on them is surveyed.", 3],
  ["Random schools are picked, then random classes in those schools, then random students in those classes.", 4], ["Random provinces are picked, then random towns in them, then random homes in the towns.", 4],
  ["The first 20 people she meets in the cafeteria are surveyed.", 5], ["A reporter asks people walking past the station.", 5],
  ["A website posts a poll and anyone who wants to can answer.", 6], ["A radio show asks listeners to call in with their opinion.", 6]];
const BIAS = ["Sampling bias", "Non-response bias", "Response bias", "Measurement bias"];
const BIAS_ITEMS = [["To learn how the whole town feels about a new arena, only fans at a hockey game are surveyed.", 0], ["A survey about phone plans calls landline numbers only.", 0],
  ["Surveys are mailed to 500 homes and only 60 are sent back.", 1], ["Many people who work evenings never answer the evening phone survey.", 1],
  ["Asked face to face how often they recycle, people say \"always\" to look good.", 2], ["Students asked by their teacher whether they have ever cheated give dishonest answers.", 2],
  ["Heights are measured with a tape that has its first 2 cm cut off, so every height reads 2 cm too much.", 3], ["The scale used to weigh everyone reads 1 kg too heavy.", 3]];
const PRIMARY = [["She measures the heights of her classmates herself.", 0], ["She runs her own survey of students' screen time.", 0], ["She counts the cars passing her school for an hour.", 0],
  ["She uses Statistics Canada census tables.", 1], ["She reads a sports website's player statistics.", 1], ["She uses a weather service's record of last year's rainfall.", 1]];
const POPN = [["All 28 students in a class are asked how they get to school; the question is about that class.", 0], ["Every employee of a small company fills in the survey; the question is about that company.", 0],
  ["1000 of a city's voters are polled to learn how the whole city will vote.", 1], ["200 light bulbs from a factory are tested to learn about all the bulbs it makes.", 1], ["50 trees in a forest are measured to learn about every tree in it.", 1]];
/** Pick-one from a long list: the right one and three others, shuffled. */
function pick4(options, right) {
  const others = shuffle(options.map((_, i) => i).filter((i) => i !== right)).slice(0, 3), list = [right, ...others].map((i) => options[i]);
  return choose(list, 0);
}
function u6(tier) {
  const t = pick(tier === 1 ? [0, 1, 4, 5] : tier === 2 ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]);
  if (t === 0) {
    const [desc, k] = pick(TYPE_ITEMS);
    return { ...choose(DATA_TYPES, k), q: `What type of data is ${desc}?`, head: "Types of data",
      steps: ["Categorical data are labels: nominal has no order, ordinal has an order.", "Numerical data are numbers: discrete are counts, continuous are measurements.", `<b>${DATA_TYPES[k]}</b>`], traps: [] };
  }
  if (t === 1) {
    const [desc, k] = pick(SAMPLE_ITEMS);
    return { ...pick4(SAMPLING, k), q: `Which sampling technique is this? ${desc}`, head: "Sampling techniques",
      steps: ["Simple random: everyone has the same chance. Systematic: every kth one. Stratified: a random share of each group. Cluster: whole groups at random.",
        "Multi-stage: random groups, then random smaller groups inside them. Convenience: whoever is easy to reach. Voluntary response: whoever chooses to answer.", `<b>${SAMPLING[k]}</b>`], traps: [] };
  }
  if (t === 2) {
    const [desc, k] = pick(BIAS_ITEMS);
    return { ...choose(BIAS, k), q: `Which type of bias is this? ${desc}`, head: "Bias",
      steps: ["Sampling bias: the sample leaves part of the population out. Non-response bias: many chosen people don't answer.",
        "Response bias: people don't answer truthfully, for example to look good. Measurement bias: the measuring tool or method is off, so every result is pushed the same way.", `<b>${BIAS[k]}</b>`], traps: [] };
  }
  if (t === 3) {
    const k = pick([5, 10, 20, 25]), groups = ["Grade 9", "Grade 10", "Grade 11", "Grade 12"].slice(tier === 3 ? 0 : R(0, 1)).slice(0, tier === 3 ? 4 : 3);
    const sizes = groups.map(() => k * R(8, 40)), N = sizes.reduce((s, x) => s + x, 0), n = N / k, i = R(0, groups.length - 1), a = sizes[i] / k;
    return num({ q: `A school has ${groups.map((g, j) => `${sizes[j]} students in ${g}`).join(", ")}: ${N} in all. A stratified sample of ${n} students is taken, in proportion to each grade. How many students from ${groups[i]} are in the sample?`, a: String(a), head: "Stratified samples",
      steps: [`${groups[i]} is ${sizes[i]} of the ${N} students.`, `(${sizes[i]} ÷ ${N}) × ${n} = <b>${a}</b>`],
      traps: [{ v: round(n / groups.length, 2), msg: `In proportion means bigger grades get more: (${sizes[i]} ÷ ${N}) × ${n}, not an equal share.` }] });
  }
  if (t === 4) {
    const k = pick([4, 5, 6, 8, 10, 12, 15, 20, 25]), n = R(2, 12) * 5, N = n * k;
    return num({ q: `A systematic sample of ${n} is taken from a list of ${N} names. What is the sampling interval (pick every ___th name)?`, a: String(k), head: "Systematic samples",
      steps: ["Interval = population size ÷ sample size.", `${N} ÷ ${n} = <b>${k}</b>`], traps: [{ v: round(n / N, 2), msg: `That's the fraction picked. The interval is ${N} ÷ ${n}.` }] });
  }
  if (Math.random() < 0.5) {
    const [desc, k] = pick(PRIMARY), opts = ["Primary data", "Secondary data"];
    return { ...choose(opts, k), q: `Is this primary or secondary data? ${desc}`, head: "Primary and secondary data",
      steps: ["Primary data: you collect it yourself. Secondary data: someone else collected it.", `<b>${opts[k]}</b>`], traps: [] };
  }
  const [desc, k] = pick(POPN), opts = ["A population", "A sample"];
  return { ...choose(opts, k), q: `Is this a population or a sample? ${desc}`, head: "Populations and samples",
    steps: ["Population: every member of the group the question is about. Sample: some of them, used to learn about all of them.", `<b>${opts[k]}</b>`], traps: [] };
}

// ------------------------------------------------------------------ Unit 7: One-Variable Statistics
// Lists have 8 or 12 values, and the two values around each quartile are equal, so Q1 and Q3 come out the
// same by every method she may have learned (halves with or without the median, or a calculator's).
const medOf = (a) => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);
function qdata(n, lo, hi) {
  const s = Array.from({ length: n }, () => R(lo, hi)).sort((a, b) => a - b), q = n === 8 ? [1, 5] : [2, 8];
  for (const i of q) s[i + 1] = s[i];
  return s;
}
const sorted = (d) => [...d].sort((a, b) => a - b);
const listOf = (d) => d.join(", ");
function u7(tier) {
  const t = pick(tier === 1 ? [0, 1, 3, 5] : tier === 2 ? [0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5]);
  const n = tier === 1 ? 8 : pick([8, 12]);
  if (t === 0) {
    const ask = pick(["mean", "median", "mode", "range"]);
    let s = qdata(n, 10, 60);
    if (ask === "mean" && n === 12) { const r = s.reduce((x, y) => x + y, 0) % 3; if (r) s[n - 1] += 3 - r; }
    if (ask === "mode") { s = [...new Set(s)]; while (s.length < n - 2) { const v = R(10, 60); if (!s.includes(v)) s.push(v); } s = s.slice(0, n - 2); const m = pick(s); s = sorted([...s, m, m]); }
    const d = shuffle(s), st = sorted(d), sum = st.reduce((x, y) => x + y, 0), mid = [n / 2, n / 2 + 1];
    const mode = ask === "mode" ? st.find((v) => st.filter((w) => w === v).length === 3) : null;
    const a = ask === "mean" ? round(sum / n, 4) : ask === "median" ? medOf(st) : ask === "mode" ? mode : st[n - 1] - st[0];
    const traps = ask === "median" && medOf(d) !== a ? [{ v: medOf(d), msg: "Sort the list first, then find the middle." }] : ask === "range" ? [{ v: st[n - 1], msg: "Range = largest − smallest." }] : ask === "mean" ? [{ v: medOf(st), msg: "That's the median. The mean is the total ÷ the number of values." }] : [];
    const steps = ask === "mean" ? [`Total: ${sum}. There are ${n} values.`, `${sum} ÷ ${n} = <b>${a}</b>`]
      : ask === "median" ? [`Sorted: ${listOf(st)}.`, `${n} values: the median is halfway between the ${th(mid[0])} and ${th(mid[1])} values: (${st[mid[0] - 1]} + ${st[mid[1] - 1]}) ÷ 2 = <b>${a}</b>`]
        : ask === "mode" ? [`Sorted: ${listOf(st)}.`, `The value that appears most often: <b>${a}</b>`] : [`Largest ${st[n - 1]}, smallest ${st[0]}.`, `${st[n - 1]} − ${st[0]} = <b>${a}</b>`];
    return num({ q: `Find the ${ask} of these values: ${listOf(d)}.`, a: String(a), data: d, ask, head: "Measures of centre and spread", steps, traps });
  }
  if (t === 1) {
    const ask = pick(["q1", "q3", "iqr"]), s = qdata(n, 10, 80), d = shuffle(s), st = stats(s), a = ask === "q1" ? st.q1 : ask === "q3" ? st.q3 : st.q3 - st.q1;
    const half = n / 2, lower = s.slice(0, half), upper = s.slice(half);
    const traps = ask === "iqr" ? [{ v: st.max - st.min, msg: "That's the range. The IQR is Q3 − Q1, the spread of the middle half." }] : [{ v: st.median, msg: `That's the median. ${ask === "q1" ? "Q1 is the median of the lower half" : "Q3 is the median of the upper half"}.` }];
    return num({ q: `Find ${ask === "iqr" ? "the interquartile range (IQR)" : ask === "q1" ? "the first quartile, Q1," : "the third quartile, Q3,"} of these values: ${listOf(d)}.`, a: String(a), data: d, ask, head: "Quartiles",
      steps: [`Sorted: ${listOf(s)}.`, `Lower half: ${listOf(lower)}, so Q1 = ${st.q1}. Upper half: ${listOf(upper)}, so Q3 = ${st.q3}.`, ask === "iqr" ? `IQR = Q3 − Q1 = ${st.q3} − ${st.q1} = <b>${a}</b>` : `<b>${a}</b>`], traps });
  }
  if (t === 2) {
    const pop = Math.random() < 0.5;
    let s, st;
    for (let i = 0; i < 100; i++) {
      s = Array.from({ length: 8 }, () => R(5, 40));
      const r = s.reduce((x, y) => x + y, 0) % 8;
      if (r) s[0] += 8 - r;
      st = stats(s);
      if (Math.abs(round(st.popSd, 1) - round(st.sampSd, 1)) >= 0.2) break;
    }
    const mean = st.mean, ss = s.reduce((x, y) => x + (y - mean) ** 2, 0), sd = pop ? st.popSd : st.sampSd, other = pop ? st.sampSd : st.popSd, a = String(round(sd, 1));
    const who = pop ? "These are the ages of all 8 members of a club (the whole population)" : "These are the ages of a random sample of 8 members of a large club";
    return num({ q: `${who}: ${listOf(s)}. Use a calculator. Find the ${pop ? "population" : "sample"} standard deviation. Round to 1 decimal place.`, a, data: s, ask: pop ? "popSd" : "sampSd", head: "Standard deviation",
      steps: [`Mean: ${s.reduce((x, y) => x + y, 0)} ÷ 8 = ${mean}.`, `Σ(x − mean)² = ${ss}.`, pop ? `σ = √(${ss} ÷ 8)` : `s = √(${ss} ÷ 7)`, `<b>${a}</b>`],
      traps: [{ v: String(round(other, 1)), msg: pop ? "This asks for the population standard deviation: divide by n, not n − 1." : "This asks for the sample standard deviation: divide by n − 1, not n." },
        { v: String(round(sd ** 2, 1)), msg: "That's the variance. Take the square root." }] });
  }
  if (t === 3) {
    const k = pick([4, 5]), start = pick([0, 1]), xs = Array.from({ length: k }, (_, i) => start + i), N = pick([10, 20, 25, 40, 50]);
    let fs;
    do { fs = Array.from({ length: k }, () => R(1, Math.ceil((2 * N) / k))); } while (fs.reduce((x, y) => x + y, 0) !== N);
    const tot = xs.reduce((x, v, i) => x + v * fs[i], 0), a = round(tot / N, 4), [what, of, w1, o1] = pick([["goals", "games", "goal", "game"], ["pets", "students", "pet", "student"], ["books read", "students", "book read", "student"], ["siblings", "students", "sibling", "student"]]);
    return num({ q: `A frequency table of the number of ${what} for ${N} ${of}: ${xs.map((x, i) => `${x} ${x === 1 ? w1 : what}: ${fs[i]} ${fs[i] === 1 ? o1 : of}`).join("; ")}. What is the mean number of ${what}?`, a: String(a), head: "Mean from a frequency table",
      steps: ["Mean = Σ(x × f) ÷ Σf.", `(${xs.map((x, i) => `${x} × ${fs[i]}`).join(" + ")}) ÷ ${N} = ${tot} ÷ ${N} = <b>${a}</b>`],
      traps: [{ v: round(N / k, 4), msg: "That averages the frequencies. Multiply each value by its frequency: Σ(x × f) ÷ Σf." }, { v: round(xs.reduce((x, y) => x + y, 0) / k, 4), msg: "Each value counts as many times as its frequency: Σ(x × f) ÷ Σf." }] });
  }
  if (t === 4) {
    let s, st, out, hi;
    for (let i = 0; i < 100; i++) {
      s = qdata(n, 20, 60); st = stats(s);
      const iqr = st.q3 - st.q1;
      if (iqr < 4) continue;
      hi = Math.random() < 0.6;
      out = hi ? Math.ceil(st.q3 + 1.5 * iqr) + R(2, 12) : Math.floor(st.q1 - 1.5 * iqr) - R(2, 8);
      if (out < 0) continue;
      s = sorted(hi ? [...s.slice(0, -1), out] : [out, ...s.slice(1)]); st = stats(s);
      const lo2 = st.q1 - 1.5 * (st.q3 - st.q1), hi2 = st.q3 + 1.5 * (st.q3 - st.q1);
      if (s.filter((v) => v < lo2 || v > hi2).length === 1 && new Set(s).size >= 6) break;
    }
    const iqr = st.q3 - st.q1, lo = st.q1 - 1.5 * iqr, up = st.q3 + 1.5 * iqr, inner = [...new Set(s.filter((v) => v !== out))];
    const others = [hi ? inner[inner.length - 1] : inner[0], hi ? inner[0] : inner[inner.length - 1], inner[Math.floor(inner.length / 2)]];
    if (new Set([out, ...others]).size < 4) return u7(tier);
    return { ...choose([out, ...others].map(String), 0), q: `Which value is an outlier by the 1.5 × IQR rule? ${listOf(shuffle(s))}`, data: s, head: "Outliers",
      steps: [`Q1 = ${st.q1}, Q3 = ${st.q3}, IQR = ${iqr}.`, `Fences: ${st.q1} − 1.5 × ${iqr} = ${show(String(lo))} and ${st.q3} + 1.5 × ${iqr} = ${up}.`, `Only ${out} is outside: <b>${out}</b>`], traps: [] };
  }
  if (tier === 1) {
    const lo = 10 * R(4, 6), cs = Array.from({ length: 5 }, () => R(1, 6)), data = [];
    cs.forEach((c, j) => { for (let i = 0; i < c; i++) data.push(lo + 10 * j + R(0, 9)); });
    const cut = lo + 10 * R(1, 4), j0 = (cut - lo) / 10, up = Math.random() < 0.5, a = up ? cs.slice(j0).reduce((x, y) => x + y, 0) : cs.slice(0, j0).reduce((x, y) => x + y, 0);
    return num({ q: `The histogram shows the test marks of a class. Each bar covers 10 marks (${lo} to ${lo + 9}, ${lo + 10} to ${lo + 19}, …). How many students scored ${up ? `${cut} or more` : `less than ${cut}`}?`, a: String(a), data: shuffle(data), head: "Reading a histogram",
      fig: { graph: { x: [lo, lo + 50], y: [0, Math.max(...cs) + 1], step: 10, ystep: 1, xLabel: " ", yLabel: "students", label: "Histogram", bars: cs.map((c, j) => [lo + 10 * j + 5, c]), barWidth: 10 } },
      steps: [`Add the heights of the bars ${up ? `from ${cut} up` : `below ${cut}`}.`, `${(up ? cs.slice(j0) : cs.slice(0, j0)).join(" + ")} = <b>${a}</b>`],
      traps: [{ v: cs.reduce((x, y) => x + y, 0), msg: "That's every student. Add only the bars " + (up ? `from ${cut} up` : `below ${cut}`) + "." }] });
  }
  const five = [5 * R(2, 6)];
  for (let i = 0; i < 4; i++) five.push(five[i] + 5 * R(1, 3));
  const [mn, q1, md, q3, mx] = five, e = R(1, 2), data = shuffle([mn, q1, q1, md - e, md + e, q3, q3, mx]);
  const ask = tier === 2 ? "median" : "iqr", a = ask === "median" ? md : q3 - q1;
  return num({ q: `The box plot shows the masses of 8 parcels, in kg. What is ${ask === "median" ? "the median" : "the interquartile range (IQR)"}?`, a: String(a), data, ask, head: "Reading a box plot",
    fig: { graph: { x: [mn - 5, mx + 5], y: [0, 2], step: 5, ystep: 5, xLabel: "kg", yLabel: " ", label: "Box plot", box: { min: mn, q1, med: md, q3, max: mx, y: 1 } } },
    steps: ["The box runs from Q1 to Q3; the line inside it is the median; the whiskers reach the least and greatest values.", ask === "median" ? `Median: <b>${md}</b>` : `IQR = Q3 − Q1 = ${q3} − ${q1} = <b>${a}</b>`],
    traps: ask === "median" ? [{ v: (mn + mx) / 2, msg: "That's halfway between the ends. The median is the line inside the box." }] : [{ v: mx - mn, msg: "That's the range. The IQR is the width of the box: Q3 − Q1." }] });
}

// ------------------------------------------------------------------ Unit 8: Two-Variable Statistics
const sums = (pts) => ({ n: pts.length, Sx: pts.reduce((t, p) => t + p[0], 0), Sy: pts.reduce((t, p) => t + p[1], 0), Sxy: pts.reduce((t, p) => t + p[0] * p[1], 0),
  Sxx: pts.reduce((t, p) => t + p[0] ** 2, 0), Syy: pts.reduce((t, p) => t + p[1] ** 2, 0) });
/** n different points with whole-number coordinates 1–10 (off the axes, none hidden under another) whose r passes the test. */
function scatterPts(n, ok) {
  for (let i = 0; i < 400; i++) {
    const slope = (Math.random() * 2 - 1) * 1.1, noise = Math.random() * 4, pts = [], seen = new Set();
    for (let k = 0; k < 3 * n && pts.length < n; k++) {
      const x = R(1, 10), y = Math.round(5.5 + slope * (x - 5.5) + (Math.random() * 2 - 1) * noise);
      if (y >= 1 && y <= 10 && !seen.has(`${x},${y}`)) { seen.add(`${x},${y}`); pts.push([x, y]); }
    }
    if (pts.length < n || new Set(pts.map((p) => p[0])).size < 3 || new Set(pts.map((p) => p[1])).size < 3) continue;
    const { r } = linReg(pts);
    if (Number.isFinite(r) && ok(r)) return pts;
  }
  return null;
}
const scatterGraph = (pts) => ({ x: [0, 11], y: [0, 11], step: 1, label: "Scatter plot", scatter: pts });
const CORR = ["Strong positive", "Weak positive", "Strong negative", "Weak negative", "No correlation"];
const CAUSE = ["Cause-and-effect", "Common cause", "Reverse cause-and-effect", "Accidental", "Presumed"];
const CAUSE_ITEMS = [["The longer a kettle is heated, the hotter the water gets.", 0], ["More hours of practice go with more free throws made.", 0],
  ["Ice cream sales and swimming accidents both go up together. (Both rise in hot weather.)", 1], ["Towns with more doctors have more hospital visits. (Bigger towns have more of both.)", 1],
  ["A study finds that people who own more running shoes run more, and says the shoes make them run. In fact, running more makes people buy more shoes.", 2],
  ["A study says that wearing glasses makes people read more. In fact, reading a lot is what led many of them to need glasses.", 2],
  ["The number of movies released each year and the number of pet rabbits sold went up together.", 3], ["A town's rainfall and the scores of its hockey team rose together for ten years.", 3]];
function u8(tier) {
  const t = pick(tier === 1 ? [0, 4, 5, 7] : tier === 2 ? [0, 1, 2, 4, 5, 6] : [1, 2, 3, 5, 6]);
  if (t === 0) {
    const want = R(0, 4), test = [(r) => r >= 0.88, (r) => r >= 0.35 && r <= 0.6, (r) => r <= -0.88, (r) => r <= -0.35 && r >= -0.6, (r) => Math.abs(r) <= 0.12][want];
    const pts = scatterPts(12, test);
    if (!pts) return u8(tier);
    return { ...pick4(CORR, want), q: "Describe the correlation shown in the scatter plot.", data: pts, fig: { graph: scatterGraph(pts) }, head: "Describing correlation",
      steps: ["Positive: the points rise to the right. Negative: they fall.", "Strong: the points hug a line. Weak: they are spread out but still lean one way. None: no lean at all.", `<b>${CORR[want]}</b>`], traps: [] };
  }
  if (t === 1) {
    const targets = [-0.95, -0.5, 0.1, 0.9], plots = targets.map((r0) => scatterPts(10, (r) => Math.abs(r - r0) < 0.06));
    if (plots.some((p) => !p)) return u8(tier);
    const k = R(0, 3), order = [k, ...[0, 1, 2, 3].filter((i) => i !== k)];
    return { ...choose(order.map((i) => ({ graph: scatterGraph(plots[i]) })), 0), q: `Which scatter plot has a correlation coefficient closest to r = ${String(targets[k]).replace("-", MINUS)}?`, head: "Matching r to a plot",
      steps: ["The sign of r says which way the points lean; the size of r says how closely they hug a line (1 or −1 is a perfect line, 0 is no lean).", `<b>The plot that matches r = ${String(targets[k]).replace("-", MINUS)}</b>`], traps: [] };
  }
  if (t === 2 || t === 3) {
    const n = R(5, 6);
    let pts, S, lr;
    for (let i = 0; i < 200; i++) {
      pts = scatterPts(n, (r) => Math.abs(r) >= 0.3 && Math.abs(r) <= 0.98);
      if (!pts) continue;
      pts = pts.sort((p, q) => p[0] - q[0]); S = sums(pts); lr = linReg(pts);
      if (new Set(pts.map((p) => p[0])).size === n && round(lr.r, 2) !== round(lr.r ** 2, 2)) break;
    }
    if (!pts) return u8(tier);
    const { n: N, Sx, Sy, Sxy, Sxx, Syy } = S, top = N * Sxy - Sx * Sy, dx = N * Sxx - Sx ** 2, dy = N * Syy - Sy ** 2;
    const sgn = (v) => (v < 0 ? MINUS + -v : String(v));
    const table = `x: ${pts.map((p) => p[0]).join(", ")}; y: ${pts.map((p) => p[1]).join(", ")}`, sumLine = `n = ${N}, Σx = ${Sx}, Σy = ${Sy}, Σxy = ${Sxy}, Σx² = ${Sxx}, Σy² = ${Syy}.`;
    if (t === 2) {
      const a = String(round(lr.r, 2));
      return num({ q: `Use a calculator. Find the correlation coefficient r for these points. ${table}. Round to 2 decimal places.`, a, data: pts, ask: "r", head: "The correlation coefficient",
        steps: [sumLine, `r = (nΣxy − ΣxΣy) ÷ √((nΣx² − (Σx)²)(nΣy² − (Σy)²)) = ${sgn(top)} ÷ √(${dx} × ${dy})`, `<b>${show(a)}</b>`],
        traps: [{ v: String(round(lr.r ** 2, 2)), msg: "That's r². r keeps the sign of the trend: take the square root." }, ...(lr.r < 0 ? [{ v: String(round(-lr.r, 2)), msg: "Check the sign: the points fall to the right, so r is negative." }] : [])] });
    }
    const askM = tier === 2 || Math.random() < 0.5, mx = Sx / N;
    if (askM) {
      const a = String(round(lr.m, 2));
      return num({ q: `Use a calculator. Find the slope m of the line of best fit y = mx + b for these points. ${table}. Round to 2 decimal places.`, a, data: pts, ask: "m", head: "The line of best fit",
        steps: [sumLine, `m = (nΣxy − ΣxΣy) ÷ (nΣx² − (Σx)²) = ${sgn(top)} ÷ ${dx}`, `<b>${show(a)}</b>`],
        traps: [{ v: String(round(top / dy, 2)), msg: `That has x and y swapped. Divide by nΣx² − (Σx)² = ${dx}.` }] });
    }
    const a = String(round(lr.b, 2));
    return num({ q: `Use a calculator. Find the y-intercept b of the line of best fit y = mx + b for these points. ${table}. Round to 2 decimal places.`, a, tol: 0.005 * Math.abs(mx) + 0.0051, data: pts, ask: "b", head: "The line of best fit",
      steps: [sumLine, `m = ${sgn(top)} ÷ ${dx}. Then b = (Σy − mΣx) ÷ n = (${Sy} − m × ${Sx}) ÷ ${N}, with m unrounded.`, `<b>${show(a)}</b>`],
      traps: [{ v: String(round(lr.m, 2)), msg: "That's the slope m. The y-intercept is b = (Σy − mΣx) ÷ n." }] });
  }
  const M = pick([0.5, 1.5, 2, 2.5, 3, 4.5, -1.5, -2, -0.5]), B = R(5, 40), line = `y = ${M}x + ${B}`.replace("-", MINUS);
  if (t === 4) {
    const x = R(2, 12), a = round(M * x + B, 4), sw = round((x - B) / M, 4);
    return num({ q: `The line of best fit for a data set is ${line}. Use it to predict y when x = ${x}.`, a: String(a), head: "Predicting from the line",
      steps: [`Put x = ${x} into the line.`, `y = ${M < 0 ? MINUS + -M : M} × ${x} + ${B} = <b>${show(a)}</b>`],
      traps: [{ v: sw, msg: `That puts ${x} in for y. Put x = ${x} into the equation.` }] });
  }
  if (t === 5) {
    const x = R(2, 12), pred = round(M * x + B, 4), e = (R(1, 6) * (Math.random() < 0.5 ? 1 : -1)), y = round(pred + e, 4);
    return num({ q: `The line of best fit is ${line}. The data point (${x}, ${show(String(y))}) is on the scatter plot. What is its residual?`, a: String(e), head: "Residuals",
      steps: [`Predicted: y = ${M < 0 ? MINUS + -M : M} × ${x} + ${B} = ${show(pred)}.`, `Residual = actual − predicted = ${show(String(y))} − ${par(pred)} = <b>${show(String(e))}</b>`],
      traps: [{ v: -e, msg: `Residual = actual − predicted: ${show(String(y))} − ${par(pred)}, not the other way round.` }] });
  }
  if (t === 6) {
    const [desc, k] = pick(CAUSE_ITEMS);
    return { ...pick4(CAUSE, k), q: `What kind of relationship is this? ${desc}`, head: "Correlation and cause",
      steps: ["Cause-and-effect: one really causes the other. Common cause: a third thing drives both. Reverse: the cause runs the other way.", "Accidental: a coincidence. Presumed: it seems logical, but no cause has been shown.", `<b>${CAUSE[k]}</b>`], traps: [] };
  }
  const lo = R(1, 5), hi = lo + R(5, 10), inside = Math.random() < 0.5, x = inside ? R(lo + 1, hi - 1) : Math.random() < 0.5 ? hi + R(2, 8) : Math.max(0, lo - R(1, lo)), opts = ["Interpolation", "Extrapolation"];
  if (!inside && x >= lo) return u8(tier);
  return { ...choose(opts, inside ? 0 : 1), q: `A line of best fit was made from data with x from ${lo} to ${hi}. Is using it to predict y at x = ${x} interpolation or extrapolation?`, head: "Interpolation and extrapolation",
    steps: [`Interpolation: inside the data's x-range (${lo} to ${hi}). Extrapolation: outside it, which is less reliable.`, `<b>${opts[inside ? 0 : 1]}</b>`], traps: [] };
}

export const GENMDM4U = wrapMakers({ mdm4u1: u1, mdm4u2: u2, mdm4u3: u3, mdm4u4: u4, mdm4u5: u5, mdm4u6: u6, mdm4u7: u7, mdm4u8: u8 });
