// Expression reader for high-school answers: turns what she types ("2x^2 − 3(x+1)", "√(x+1)", "sin 30")
// into a tree, evaluates it, and decides whether two expressions are equal by trying them at many
// values. Pure: no DOM, no network. Used by answers.js (marking) and the live preview under the box.

const FUNCS = ["sqrt", "sin", "cos", "tan", "sec", "csc", "cot", "log", "ln", "abs"];
const TRIG = ["sin", "cos", "tan", "sec", "csc", "cot"];
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
const isLetter = (c) => /[a-zα-ωθ]/i.test(c);
const isDigit = (c) => c >= "0" && c <= "9";

// Counting notation: C(8, 3), P(8, 3), 8C3, 8 nCr 3, ₈C₃. A count node keeps n in `a` and r in `b`.
const cntNode = (f, a, b) => ({ t: "cnt", f, a, b });
const numNode = (v) => ({ t: "num", v });
/** The index of the ")" that closes the bracket opening at s[i], and of a top-level comma inside it (or -1). */
function bracketComma(s, i) {
  let d = 0, comma = -1;
  for (let j = i; j < s.length; j++) {
    if ("([{".includes(s[j])) d++;
    else if (")]}".includes(s[j])) { d--; if (d === 0) return { close: j, comma }; }
    else if (s[j] === "," && d === 1 && comma < 0) comma = j;
  }
  return null;
}

// ------------------------------------------------------------------ tokens
// Every token keeps `at`, its position in what she typed, so errors can point at the right spot.
function tokenize(src) {
  const toks = [];
  let s = String(src ?? "");
  // One trailing "=" (she typed the answer as "… =") is ignored.
  s = s.replace(/=\s*$/, "");
  let i = 0;
  let sp = false;
  const push = (t, v, at) => { toks.push({ t, v, at, sp }); sp = false; }; // was there a space just before this token?
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; sp = true; continue; }
    if (isDigit(c) || (c === "." && isDigit(s[i + 1] || ""))) {
      let j = i;
      while (j < s.length && (isDigit(s[j]) || s[j] === ".")) j++;
      const txt = s.slice(i, j);
      if ((txt.match(/\./g) || []).length > 1) return { err: "Too many decimal points", at: i };
      // A mixed number, "1 2/3" or "−1 2/3": read as (1 + 2/3), when it stands on its own.
      const prev = toks[toks.length - 1];
      const mix = /^\s+(\d+)\s*[/÷]\s*(\d+)(?![\d.a-zα-ωθ(^²³])/i.exec(s.slice(j));
      if (mix && /^\d+$/.test(txt) && (!prev || prev.t === "lp" || (prev.t === "op" && "+-*".includes(prev.v)))) {
        push("lp", "(", i); push("num", parseFloat(txt), i); push("op", "+", i);
        push("num", +mix[1], i); push("op", "/", i); push("num", +mix[2], i); push("rp", ")", i);
        i = j + mix[0].length; sp = false;
        continue;
      }
      const cn = /^\s*(nCr|nPr|C|P)\s*(\d+)/.exec(s.slice(j));
      if (cn && /^\d+$/.test(txt)) {
        toks.push({ t: "node", node: cntNode(cn[1].includes("P") ? "P" : "C", numNode(+txt), numNode(+cn[2])), at: i, sp }); sp = false;
        i = j + cn[0].length; continue;
      }
      push("num", parseFloat(txt), i);
      i = j; sp = false;
      continue;
    }
    if (SUBS.includes(c)) {
      // ₈C₃, ₈P₃
      const m = new RegExp(`^([${SUBS}]+)([CP])([${SUBS}]+)`).exec(s.slice(i));
      if (!m) return { err: `I don't know the symbol “${c}”`, at: i };
      const d = (t) => +[...t].map((ch) => SUBS.indexOf(ch)).join("");
      toks.push({ t: "node", node: cntNode(m[2], numNode(d(m[1])), numNode(d(m[3]))), at: i, sp }); sp = false;
      i += m[0].length; continue;
    }
    if (c === "!" || c === "%") { push("post", c, i); i++; continue; }
    if (c === "²" || c === "³") { push("op", "^", i); push("num", c === "²" ? 2 : 3, i); i++; continue; }
    if (c === "°") { i++; continue; } // "30°" is just 30: angles are already in degrees
    if (c === "±") { push("op", "±", i); i++; continue; } // only shown in the preview: it never evaluates
    if ("+-−–—".includes(c)) { push("op", c === "+" ? "+" : "-", i); i++; continue; }
    if (c === "*" && s[i + 1] === "*") { push("op", "^", i); i += 2; continue; }
    if ("*×·⋅".includes(c)) { push("op", "*", i); i++; continue; }
    if ("/÷".includes(c)) { push("op", "/", i); i++; continue; }
    if (c === "^") { push("op", "^", i); i++; continue; }
    if (c === "(" || c === "[" || c === "{") { push("lp", c, i); i++; continue; }
    if (c === ")" || c === "]" || c === "}") { push("rp", c, i); i++; continue; }
    if (c === "|") { push("bar", c, i); i++; continue; }
    if (c === "√") { push("fn", "sqrt", i); i++; continue; }
    if (c === "π") { push("const", "pi", i); i++; continue; }
    if ((c === "C" || c === "P") && s[i + 1] === "(") {
      const bc = bracketComma(s, i + 1);
      if (bc && bc.comma > 0) {
        const n = parse(s.slice(i + 2, bc.comma)), r = parse(s.slice(bc.comma + 1, bc.close));
        if (!n.ok) return { err: n.err, at: i + 2 + n.at };
        if (!r.ok) return { err: r.err, at: bc.comma + 1 + r.at };
        toks.push({ t: "node", node: cntNode(c, n.node, r.node), at: i, sp }); sp = false;
        i = bc.close + 1; continue;
      }
    }
    if (isLetter(c)) {
      const rest = s.slice(i).toLowerCase();
      const f = FUNCS.find((n) => rest.startsWith(n));
      if (f === "log") {
        // A base: "log_2 8", "log_2(8)", "log₂8". Without one, log is base 10.
        let j = i + 3, base = "";
        if (s[j] === "_") { j++; while (j < s.length && (isDigit(s[j]) || s[j] === ".")) base += s[j++]; if (!base) return { err: "Put the base after log_ (log_2 8)", at: j }; }
        else while (j < s.length && SUBS.includes(s[j])) base += SUBS.indexOf(s[j++]);
        if (base) { if (!(+base > 0 && +base !== 1)) return { err: "A log base must be positive and not 1", at: i }; toks.push({ t: "fn", v: "logb", base: +base, at: i, sp }); sp = false; i = j; continue; }
      }
      if (f) { push("fn", f, i); i += f.length; continue; }
      if (rest.startsWith("pi")) { push("const", "pi", i); i += 2; continue; }
      const v = c.toLowerCase();
      if (v === "e") push("const", "e", i);
      else push("var", v, i);
      i++;
      // "x2" on a tablet means x²: a single letter followed straight away by a digit.
      if (v !== "e" && isDigit(s[i] || "")) push("op", "^", i);
      continue;
    }
    return { err: `I don't know the symbol “${c}”`, at: i };
  }
  return { toks, end: s.length };
}

// ------------------------------------------------------------------ parser
// expr := term (± term)* · term := unary ((× | ÷ | implicit) unary)* · unary := −unary | power
// power := atom (^ unary)? (right-assoc) · atom := num | var | const | (expr) | |expr| | fn atom
export function parse(src) {
  const lx = tokenize(src);
  if (lx.err) return { ok: false, err: lx.err, at: lx.at };
  const toks = lx.toks;
  if (!toks.length) return { ok: false, err: "Nothing typed yet", at: 0 };
  let p = 0, absDepth = 0;
  const peek = () => toks[p];
  const fail = (err, at) => { throw { err, at: at ?? (toks[p] ? toks[p].at : lx.end) }; };
  const startsAtom = (t) => t && (t.t === "num" || t.t === "node" || t.t === "var" || t.t === "const" || t.t === "lp" || t.t === "fn" || (t.t === "bar" && absDepth === 0));

  function expr() {
    let n = term();
    while (peek() && peek().t === "op" && (peek().v === "+" || peek().v === "-" || peek().v === "±")) {
      const op = toks[p++].v;
      n = { t: "op", op, a: n, b: term() };
    }
    return n;
  }
  function term() {
    let n = unary();
    for (;;) {
      const t = peek();
      if (t && t.t === "op" && (t.v === "*" || t.v === "/")) { p++; n = { t: "op", op: t.v, a: n, b: unary() }; }
      else if (startsAtom(t)) {
        // "2x 3" or "6 7": two numbers side by side with only a space between is almost always a typo.
        if (t.t === "num" && t.sp) fail("Put an operation (+ − × ÷) or a comma between these", t.at);
        n = { t: "op", op: "*", a: n, b: power(), implicit: true };
      }
      else return n;
    }
  }
  function unary() {
    const t = peek();
    if (t && t.t === "op" && t.v === "-") { p++; return { t: "neg", a: unary() }; }
    if (t && t.t === "op" && t.v === "+") { p++; return unary(); }
    return power();
  }
  function power() {
    let base = atom();
    // Postfix ! and %: 8!, 37.5%.
    while (peek() && peek().t === "post") base = { t: "post", op: toks[p++].v, a: base };
    if (peek() && peek().t === "op" && peek().v === "^") { p++; return { t: "op", op: "^", a: base, b: unary() }; }
    return base;
  }
  function atom() {
    const t = peek();
    if (!t) fail("Something is missing at the end", lx.end);
    if (t.t === "num") { p++; return { t: "num", v: t.v }; }
    if (t.t === "node") { p++; return t.node; }
    if (t.t === "var") { p++; return { t: "var", n: t.v }; }
    if (t.t === "const") { p++; return { t: "const", n: t.v }; }
    if (t.t === "lp") {
      p++;
      const n = expr();
      if (!peek() || peek().t !== "rp") fail("A bracket is not closed", peek() ? peek().at : lx.end);
      p++;
      return n;
    }
    if (t.t === "bar" && absDepth === 0) {
      p++; absDepth++;
      const n = expr();
      absDepth--;
      if (!peek() || peek().t !== "bar") fail("The | | bars don't match");
      p++;
      return { t: "fn", f: "abs", a: n };
    }
    if (t.t === "fn") {
      p++;
      const trig = TRIG.includes(t.v);
      // "sin²x", "sin^2 x": the power belongs to the function, (sin x)².
      let pw = null;
      if (trig && peek() && peek().t === "op" && peek().v === "^") { p++; pw = atom(); }
      // A function takes a bracket, or (with no bracket) the next number, letter or power: "sin 30", "√x".
      // sin, cos and tan without a bracket take the whole product after them, as in textbooks:
      // "sin 2x" is sin(2x) and "sin 2(x − 30)" is sin(2(x − 30)); another function ends it ("sin x cos x").
      const br = peek() && peek().t === "lp";
      let a = br ? atom() : power();
      if (trig && !br) {
        while (startsAtom(peek()) && peek().t !== "fn" && peek().t !== "num" && peek().t !== "bar") a = { t: "op", op: "*", a, b: power(), implicit: true };
      }
      const f = t.v === "logb" ? { t: "fn", f: "logb", base: t.base, a } : { t: "fn", f: t.v, a };
      return pw ? { t: "op", op: "^", a: f, b: pw } : f;
    }
    fail(t.t === "rp" ? "There's an extra closing bracket" : "Something is missing here", t.at);
  }

  try {
    const node = expr();
    if (p < toks.length) fail(toks[p].t === "rp" ? "There's an extra closing bracket" : "I can't read this part", toks[p].at);
    return { ok: true, node };
  } catch (e) {
    if (e && typeof e.at === "number") return { ok: false, err: e.err, at: e.at };
    return { ok: false, err: "I can't read that", at: 0 };
  }
}

// ------------------------------------------------------------------ evaluation
const RAD = Math.PI / 180;
/** n! for whole numbers 0–170, NaN otherwise. */
function fact(n) {
  if (!Number.isInteger(n) || n < 0 || n > 170) return NaN;
  let f = 1;
  for (let k = 2; k <= n; k++) f *= k;
  return f;
}
/** The value of a parsed expression, or NaN when it is undefined there. Never throws. */
export function evaluate(node, env = {}, { angle = "deg" } = {}) {
  const k = angle === "rad" ? 1 : RAD;
  const go = (n) => {
    switch (n.t) {
      case "num": return n.v;
      case "var": return n.n in env ? env[n.n] : NaN;
      case "const": return n.n === "pi" ? Math.PI : Math.E;
      case "neg": return -go(n.a);
      case "post": { const a = go(n.a); return n.op === "%" ? a / 100 : fact(a); }
      case "cnt": {
        const N = go(n.a), r = go(n.b);
        if (!Number.isInteger(N) || !Number.isInteger(r) || N < 0 || r < 0 || N > 170) return NaN;
        if (r > N) return 0;
        const perm = fact(N) / fact(N - r);
        return Math.round(n.f === "P" ? perm : perm / fact(r));
      }
      case "fn": {
        const a = go(n.a);
        switch (n.f) {
          case "sqrt": return a < 0 ? NaN : Math.sqrt(a);
          case "sin": return Math.sin(a * k);
          case "cos": return Math.cos(a * k);
          case "tan": return Math.tan(a * k);
          case "sec": return 1 / Math.cos(a * k);
          case "csc": return 1 / Math.sin(a * k);
          case "cot": return 1 / Math.tan(a * k);
          case "logb": return a <= 0 ? NaN : Math.log(a) / Math.log(n.base);
          case "log": return a <= 0 ? NaN : Math.log10(a);
          case "ln": return a <= 0 ? NaN : Math.log(a);
          case "abs": return Math.abs(a);
        }
        return NaN;
      }
      case "op": {
        const a = go(n.a), b = go(n.b);
        switch (n.op) {
          case "+": return a + b;
          case "-": return a - b;
          case "±": return NaN;
          case "*": return a * b;
          case "/": return b === 0 ? NaN : a / b;
          case "^": {
            // Odd roots of negatives (x^(1/3)) are real; Math.pow says NaN, so handle them.
            if (a < 0 && !Number.isInteger(b)) {
              const inv = 1 / b;
              if (Number.isInteger(Math.round(inv)) && Math.abs(inv - Math.round(inv)) < 1e-9 && Math.round(inv) % 2) return -Math.pow(-a, b);
              return NaN;
            }
            return Math.pow(a, b);
          }
        }
      }
    }
    return NaN;
  };
  try {
    const v = go(node);
    return Number.isFinite(v) ? v : NaN;
  } catch {
    return NaN;
  }
}

/** Every variable name in a tree. */
export function varsOf(node, set = new Set()) {
  if (!node) return set;
  if (node.t === "var") set.add(node.n);
  for (const c of [node.a, node.b]) if (c) varsOf(c, set);
  return set;
}

/** Operands of a chain of "+" (subtractions become {t:"neg"}) or of "*". */
export function flatten(node, op) {
  if (op === "+") {
    if (node.t === "op" && node.op === "+") return [...flatten(node.a, "+"), ...flatten(node.b, "+")];
    if (node.t === "op" && node.op === "-") return [...flatten(node.a, "+"), ...flatten(node.b, "+").map((x) => ({ t: "neg", a: x }))];
    return [node];
  }
  if (node.t === "op" && node.op === op) return [...flatten(node.a, op), ...flatten(node.b, op)];
  return [node];
}

// Seeded random numbers, so the same two answers always get the same verdict.
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Are two expressions equal for every value of their variables? Tries them at random points (half
 * of them spread around 0, half positive so roots and logs are defined), skipping points where either
 * side is undefined. Returns null when either side can't be read or too few points are defined.
 */
export function equivalent(a, b, { vars = ["x"], angle = "deg", samples = 8 } = {}) {
  const pa = typeof a === "string" ? parse(a) : { ok: !!a, node: a };
  const pb = typeof b === "string" ? parse(b) : { ok: !!b, node: b };
  if (!pa.ok || !pb.ok) return null;
  const names = [...new Set([...vars, ...varsOf(pa.node), ...varsOf(pb.node)])];
  const rnd = mulberry32(7);
  let good = 0;
  for (let tries = 0; tries < samples * 8 && good < samples; tries++) {
    const env = {};
    for (const n of names) env[n] = tries % 2 ? 0.3 + rnd() * 8.7 : -6 + rnd() * 12;
    const x = evaluate(pa.node, env, { angle }), y = evaluate(pb.node, env, { angle });
    if (Number.isNaN(x) || Number.isNaN(y)) continue;
    if (Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(x), Math.abs(y))) return false;
    good++;
  }
  return good >= 3 ? true : null;
}

// ------------------------------------------------------------------ pretty preview
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const numTxt = (v) => String(Math.round(v * 1e10) / 1e10);
const isSum = (n) => n.t === "op" && (n.op === "+" || n.op === "-" || n.op === "±");
const simple = (n) => n.t === "num" || n.t === "var" || n.t === "const" || (n.t === "op" && n.op === "^" && simple(n.a));

function html(n) {
  switch (n.t) {
    case "num": return numTxt(n.v);
    case "var": return `<i>${esc(n.n)}</i>`;
    case "const": return n.n === "pi" ? "π" : "<i>e</i>";
    case "neg": return `−${isSum(n.a) ? `(${html(n.a)})` : html(n.a)}`;
    case "post": return `${n.a.t === "op" || n.a.t === "neg" ? `(${html(n.a)})` : html(n.a)}${n.op}`;
    case "cnt": return `<sub>${html(n.a)}</sub>${n.f}<sub>${html(n.b)}</sub>`;
    case "fn":
      if (n.f === "sqrt") return `<span class="rad">√<span class="radicand">${html(n.a)}</span></span>`;
      if (n.f === "abs") return `|${html(n.a)}|`;
      if (n.f === "logb") return `log<sub>${numTxt(n.base)}</sub>(${html(n.a)})`;
      return `${n.f}(${html(n.a)})`;
    case "op": {
      if (n.op === "+") return n.b.t === "neg" ? `${html(n.a)} − ${html(n.b.a)}` : `${html(n.a)} + ${html(n.b)}`;
      if (n.op === "±") return `${html(n.a)} ± ${isSum(n.b) ? `(${html(n.b)})` : html(n.b)}`;
      if (n.op === "-") return `${html(n.a)} − ${isSum(n.b) || n.b.t === "neg" ? `(${html(n.b)})` : html(n.b)}`;
      if (n.op === "*") {
        const L = isSum(n.a) ? `(${html(n.a)})` : html(n.a);
        const R = isSum(n.b) || n.b.t === "neg" ? `(${html(n.b)})` : html(n.b);
        const joined = n.b.t === "num" || (n.b.t === "op" && n.b.op === "^" && n.b.a.t === "num") ? " × " : "";
        return `${L}${joined}${R}`;
      }
      if (n.op === "/") {
        if (simple(n.a) && simple(n.b)) return `<span class="frac"><span>${html(n.a)}</span><span>${html(n.b)}</span></span>`;
        const wrap = (x) => (x.t === "op" || x.t === "neg" ? `(${html(x)})` : html(x));
        return `${wrap(n.a)} / ${wrap(n.b)}`;
      }
      if (n.op === "^") {
        const B = n.a.t === "op" || n.a.t === "neg" ? `(${html(n.a)})` : html(n.a);
        return `${B}<sup>${html(n.b)}</sup>`;
      }
    }
  }
  return "";
}
/** Typed text shown as maths (superscripts, a √ bar, stacked fractions). Unreadable text comes back as is. */
export function toHtml(src) {
  const r = parse(src);
  if (r.ok) return html(r.node);
  // Equations, inequalities and lists: show each readable piece as maths, the rest as typed.
  const parts = String(src).split(/(=|≤|≥|<|>|≠|,|;)/);
  if (parts.length < 2) return esc(src);
  return parts.map((x, i) => {
    if (i % 2) return ` ${esc(x)} `;
    const p = parse(x);
    return p.ok ? html(p.node) : esc(x.trim());
  }).join("").trim();
}
