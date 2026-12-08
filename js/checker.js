// Answer checking: decides whether a typed answer matches a model answer from the workbook.
// Model answers are display strings ("5.6 × 10^6", "1 7/8 cups", "(3, 2)", "x &gt; 6"), so the
// checker builds a few acceptable "candidates" from each and compares as text, as a number, or as a list.

const ENTITIES = { "&nbsp;": " ", "&lt;": "<", "&gt;": ">", "&amp;": "&", "&quot;": '"', "&#39;": "'" };

export function plain(markup) {
  return String(markup)
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e] ?? e)
    .replace(/ /g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function unify(s) {
  return s
    .toLowerCase()
    .replace(/[−–—]/g, "-")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/≤/g, "<=")
    .replace(/≥/g, ">=")
    .replace(/≠/g, "!=")
    .replace(/ /g, " ")
    .trim();
}

function stripThousands(t) {
  let prev;
  do {
    prev = t;
    t = t.replace(/(\d)[ ,](?=\d{3}(?!\d))/g, "$1");
  } while (t !== prev);
  return t;
}

const UNIT_REST = /^[a-z%°\s/^23.]*$/; // e.g. "cm^2", "km/h", "%", "°c", "cups"

/** Parse a single number in many school formats. Returns {value, repeating} or null. */
export function parseNumber(input) {
  let t = unify(input);
  t = t.replace(/^(-?)\s*\$/, "$1").replace(/^about\s+/, "");
  t = stripThousands(t);
  const pats = [
    [/^(-?)√\(?\s*(\d*\.?\d+)\s*\)?/, (m) => (m[1] ? -1 : 1) * Math.sqrt(+m[2])],
    [/^(-?\d*\.?\d+)\s*[*x]\s*10\s*\^\s*\(?\s*(-?\d+)\s*\)?/, (m) => +m[1] * 10 ** +m[2]],
    [/^10\s*\^\s*\(?\s*(-?\d+)\s*\)?/, (m) => 10 ** +m[1]],
    [/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)/, (m) => (m[1] ? -1 : 1) * (+m[2] + +m[3] / +m[4])],
    [/^(-?\d*\.?\d+)\s*\/\s*(\d*\.?\d+)/, (m) => +m[1] / +m[2]],
    [/^(-?\d*\.?\d+)(\.\.\.)?/, (m) => +m[1]],
  ];
  for (const [re, fn] of pats) {
    const m = t.match(re);
    if (!m) continue;
    const rest = t.slice(m[0].length).trim();
    if (!UNIT_REST.test(rest)) return null;
    const value = fn(m);
    if (!Number.isFinite(value)) return null;
    return { value, repeating: /\.\.\./.test(m[0]) };
  }
  return null;
}

function parseList(input) {
  let t = unify(input).replace(/^\((.*)\)$/, "$1");
  t = t.replace(/(\d),(\d{3})(?!\d)/g, "$1$2");
  const parts = t.split(/\s*[,;]\s*/).filter(Boolean);
  if (parts.length < 2) return null;
  const nums = parts.map(parseNumber);
  return nums.every(Boolean) ? nums : null;
}

const SYNONYMS = {
  rational: "r", irrational: "i",
  // Short forms of graph names and other word answers (keys have no spaces).
  bar: "bargraph", barchart: "bargraph", scatter: "scatterplot", scattergraph: "scatterplot",
  line: "linegraph", linechart: "linegraph",
  none: "norelationship", norelation: "norelationship", nolink: "norelationship", neither: "norelationship",
  same: "sameprice", bothsame: "sameprice", thesame: "sameprice", theyarethesame: "sameprice",
};
const FLIP = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" };

export function normText(s) {
  let t = unify(plain(s))
    .replace(/^(the|a|an)\s+/, "")
    .replace(/[.!]+$/, "")
    .replace(/\s+/g, "")
    .replace(/^(-?[\d.\/]+)(<=|>=|<|>)([a-z])$/, (m, n, op, v) => v + FLIP[op] + n);
  return SYNONYMS[t] ?? t;
}

function candidates(answer) {
  const a = plain(answer);
  const out = [a];
  if (!/^\(.*\)$/.test(a)) {
    const m = a.match(/^(.*?)\s*\((.*)\)\s*$/);
    if (m) {
      out.push(m[1], m[2].replace(/^=\s*/, ""));
    }
  }
  for (const c of [...out]) {
    if (c.includes("≈")) out.push(...c.split("≈").map((x) => x.trim()));
  }
  for (const c of [...out]) {
    if (c.includes(" = ")) out.push(c.split(" = ").pop().trim());
  }
  for (const c of [...out]) {
    const wm = unify(c).match(/^[a-z\s]+?\s(-?\$?[\d.]+(?:\s\d{3})*)\s*[a-z%°^23\s]*$/);
    if (wm) out.push(wm[1]);
  }
  return [...new Set(out.map((x) => x.trim()).filter(Boolean))];
}

function close(u, c, { estimate, about, approx, cent }) {
  if (cent) return Math.abs(u.value - c.value) <= 0.005 + 1e-9; // money: the exact cent
  if (c.repeating || u.repeating) return Math.abs(u.value - c.value) < 0.01 * Math.max(1, Math.abs(c.value));
  if (estimate) return Math.abs(u.value - c.value) <= 0.051;
  // "About 207 m": any answer that rounds to it (207.24) is right.
  if (about && Math.abs(u.value - c.value) <= 0.5 + 1e-9) return true;
  // π answers made with 3.14: also accept the real π (within 0.1%) or the answer rounded to 1 decimal.
  if (approx && (Math.abs(u.value - c.value) <= 0.001 * Math.abs(c.value) || Math.abs(u.value - Math.round(c.value * 10) / 10) < 1e-9)) return true;
  return Math.abs(u.value - c.value) <= 1e-9 * Math.max(1, Math.abs(c.value));
}

/** True when the answer is a sentence/explanation that the student should compare herself. */
export function isSelfCheck(answer) {
  if (typeof answer !== "string") return true;
  const a = plain(answer);
  const core = a.replace(/\(.*?\)/g, "").trim();
  const words = core.split(/\s+/).filter((w) => /[a-z]{2,}/i.test(w));
  return /[a-z]:\s/i.test(a) || a.includes(";") || words.length >= 3 || core.length > 44;
}

/** Does the typed answer match the model answer? `question` is used to allow rounding on estimates. */
export function check(user, answer, question = "", { strict = false, approx = false } = {}) {
  if (!String(user).trim()) return false;
  if (strict) return candidates(answer).some((c) => normText(user) === normText(c));
  const q = typeof question === "string" ? plain(question) : "";
  const estimate = /≈|round|estimate|decimal/i.test(q) || plain(answer).includes("≈");
  const about = /^about\s/i.test(plain(answer));
  const cent = /nearest cent/i.test(q);
  const uText = normText(user);
  const uNum = parseNumber(user);
  const uList = parseList(user);
  for (const cand of candidates(answer)) {
    if (uText === normText(cand)) return true;
    const cNum = parseNumber(cand);
    if (uNum && cNum && close(uNum, cNum, { estimate, about, approx, cent })) return true;
    const cList = parseList(cand);
    if (uList && cList && uList.length === cList.length && uList.every((u, i) => close(u, cList[i], { estimate, about, approx, cent })))
      return true;
  }
  return false;
}

// ------------------------------------------------------------------ mistake diagnosis
const isPow10 = (r) => {
  if (!(r > 0)) return false;
  const e = Math.log10(r);
  return Math.abs(e - Math.round(e)) < 1e-9 && Math.round(e) !== 0;
};
const near = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y));

/**
 * Explain what probably went wrong, in kid-friendly words. Returns a sentence, or null when
 * there is no confident guess. `traps` are known wrong answers from the question generator:
 * [{ v: number|string, msg }].
 */
export function diagnose(user, answer, question = "", { strict = false, traps = [] } = {}) {
  const u = String(user ?? "").trim();
  if (!u) return null;
  const q = typeof question === "string" ? plain(question) : "";
  // Also read "x = 13" as 13, so equation answers can match a known mistake.
  const uNum = parseNumber(u) || parseNumber(u.replace(/^[a-z]\s*=\s*/i, ""));
  for (const t of traps) {
    if (typeof t.v === "number" ? uNum && near(uNum.value, t.v) : normText(u) === normText(t.v)) return t.msg;
  }
  const cands = candidates(answer);
  const ut = normText(u);
  // Comparison symbols the wrong way round.
  if ((ut === "<" || ut === ">") && cands.some((c) => [">", "<"].includes(normText(c)) && normText(c) !== ut))
    return "Flip it! The open side of the sign faces the <b>bigger</b> number.";
  if (!uNum) return null;
  for (const c of cands) {
    const cNum = parseNumber(c);
    if (!cNum) continue;
    const cv = cNum.value, uv = uNum.value;
    if (near(uv, cv)) {
      if (strict && /simplif|lowest/i.test(q)) return "That's the right amount, but it isn't in <b>simplest form</b>. Divide the top and bottom by their greatest common factor.";
      if (strict && /mixed/i.test(q)) return "Right amount! Now write it as a <b>mixed number</b>: a whole number and a fraction, like 2 1/3.";
      if (strict && /improper/i.test(q)) return "Right amount! Now write it as an <b>improper fraction</b> (top bigger than bottom), like 7/3.";
      if (/[a-z]/i.test(plain(c).replace(/[\d\s.,$−-]/g, ""))) return "Your number is right. Check the <b>units</b> you wrote (like cm, m^2 or °C).";
      return null;
    }
    if (cv !== 0 && near(uv, -cv)) return "So close: the size is right, but check the <b>sign</b>. Should the answer be positive or negative?";
    if (cv !== 0 && uv !== 0 && isPow10(Math.abs(uv / cv)) && Math.sign(uv) === Math.sign(cv)) {
      if (/%/.test(c) || /percent/i.test(q)) return "The digits are right, but the decimal point moved the wrong way. Percent → decimal: ÷ 100. Decimal → percent: × 100.";
      if (/cm|mm|km|kg|ml|\bm\b|\bg\b|\bl\b/i.test(c)) return "The digits are right, but the decimal point is off. Check how many of the small unit fit in the big one (like 100 cm in 1 m).";
      return "The digits are right, but the <b>decimal point</b> (or number of zeros) is in the wrong place. Count the places again.";
    }
    if (cv !== 0 && uv !== 0 && near(uv * cv, 1) && !near(uv, 1)) return "Looks like the fraction is <b>upside down</b>. Check which number goes on top.";
    if (/round/i.test(q) && Math.abs(uv - cv) > 0 && Math.abs(uv - cv) <= Math.abs(cv) * 0.2)
      return "Check which digit you're rounding to, then look at the digit just to its <b>right</b>: 5 or more rounds up.";
    if (Number.isInteger(cv) && Number.isInteger(uv) && Math.abs(uv - cv) <= Math.max(2, Math.abs(cv) * 0.03))
      return "So close! Re-check your arithmetic: maybe a small slip when carrying or borrowing.";
  }
  return null;
}

// ------------------------------------------------------------------ "right amount, now tidy it"
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

/**
 * The answer has the right value but not the form the question asks for. Returns a nudge, or null.
 * `context` is the question plus its heading ("4A. Add and subtract. Simplify your answer.").
 */
export function formNudge(user, answer, context = "") {
  const t = unify(String(user ?? "")).replace(/\s+/g, " ").trim();
  const ctx = plain(context);
  if (/simplif|lowest/i.test(ctx)) {
    const m = t.match(/^-?(?:(\d+) )?(\d+)\s*\/\s*(\d+)$/);
    if (m) {
      const [, whole, top, bottom] = m.map((x) => (x === undefined ? x : +x));
      const g = gcd(top, bottom);
      if (bottom === 1 || top % bottom === 0) return `Right amount! ${top}/${bottom} is a whole number. Write it as <b>${top / bottom}</b>.`;
      if (g > 1) return `Right amount! Now <b>simplify</b> it: divide the top and bottom by ${g}.`;
      const model = plain(answer);
      if (whole === undefined && top > bottom && /^\d+ \d+\/\d+/.test(model))
        return "Right amount! Now write it as a <b>mixed number</b> (a whole number and a fraction, like 2 1/2).";
    }
  }
  if (/sci\.? notation|scientific notation/i.test(ctx) && !/standard/i.test(ctx)) {
    const sn = t.match(/^-?(\d*\.?\d+)\s*\*\s*10\s*\^/);
    if (sn && (+sn[1] < 1 || +sn[1] >= 10)) return "Right amount! In scientific notation the front number must be <b>from 1 to under 10</b>. Move the decimal point and change the power.";
    if (!sn) return "That's the right number! Now write it in <b>scientific notation</b>: (a number from 1 to under 10) × 10^power.";
  }
  return null;
}
