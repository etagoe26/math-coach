// Marking for high-school answers. Every answer "kind" (expression, equation, solution set, point,
// exact number, interval, restricted expression, vector, 3-D line, plane) is compared by its maths,
// not its text, so any correct way of writing it is accepted. Form rules ("factored", "expanded"...)
// run only after the value is right, and when a rule can't decide, it accepts: never mark a correct
// answer wrong. Pure: no DOM.

import { parse, evaluate, equivalent, flatten, varsOf } from "./expr.js";

export const KINDS = ["expr", "eq", "set", "point", "num-exact", "interval", "restricted", "vector", "line3d", "plane"];

export const FORM_MSG = {
  factored: "That's equal, but the question asks for it factored.",
  expanded: "That's equal, but the question asks for it expanded (no brackets).",
  simplified: "That's equal, but it can be simplified more.",
  vertex: "That's equal, but write it in vertex form: a(x − h)² + k.",
  "slope-intercept": "That's equal, but write it as y = mx + b.",
  exact: "That's the right value, but give it exactly (as a fraction, root or π), not as a decimal.",
  radical: "That's equal, but simplify the root: take out any square factor (√12 = 2√3).",
  "positive-exp": "That's equal, but write it with positive exponents only.",
  "one-log": "That's equal, but write it as a single logarithm.",
  "expand-log": "That's equal, but expand it with the log laws: one log for each letter.",
  "one-ratio": "That's equal, but simplify it to a single trig ratio (or a number).",
};
const RESTRICT_MISSING = "Don't forget the restriction: which x-values make the original denominator zero?";
const RESTRICT_WRONG = "The expression is right, but check the restrictions: which x-values make the original denominator zero?";

const TOL = 1e-9;
const same = (a, b) => Math.abs(a - b) <= TOL * Math.max(1, Math.abs(a), Math.abs(b));
const res = (ok, form = "ok", msg = null, extra = {}) => ({ ok, form, msg, ...extra });
const clean = (s) => String(s ?? "").replace(/[−–—]/g, "-").replace(/≠|!=|=\/=/g, "≠").replace(/<=|=</g, "≤").replace(/>=|=>/g, "≥").trim();

/** A number from text like "−3", "√2", "2/3", "π/4". NaN if it isn't a plain number. */
function num(s) {
  const r = parse(s);
  if (!r.ok || varsOf(r.node).size) return NaN;
  return evaluate(r.node, {});
}

// ------------------------------------------------------------------ form rules (on the typed tree)
const isConst = (n) => varsOf(n).size === 0;
const isSum = (n) => n.t === "op" && (n.op === "+" || n.op === "-");
const strip = (n) => (n.t === "neg" ? strip(n.a) : n);

/** How many non-constant factors a product has, counting powers: (x+3)²(x−1) → 3. */
function factorCount(n) {
  n = strip(n);
  if (isConst(n)) return 0;
  if (n.t === "op" && n.op === "*") return factorCount(n.a) + factorCount(n.b);
  if (n.t === "op" && n.op === "^" && n.b.t === "num" && Number.isInteger(n.b.v) && n.b.v > 0) return n.b.v * factorCount(n.a);
  return 1;
}
/** Does any multiplication or power still have a sum inside it (so it isn't expanded)? */
function hasBracketProduct(n) {
  if (!n || typeof n !== "object") return false;
  if (n.t === "op" && n.op === "*" && ((isSum(strip(n.a)) && !isConst(n.a)) || (isSum(strip(n.b)) && !isConst(n.b)))) return true;
  if (n.t === "op" && n.op === "^" && isSum(strip(n.a)) && !isConst(n.a)) return true;
  if (n.t === "neg" && isSum(n.a) && !isConst(n.a)) return true;
  return hasBracketProduct(n.a) || hasBracketProduct(n.b);
}
/** The variable part of a monomial as "x^2·y", or null when the term isn't a simple monomial. */
function signature(term) {
  const powers = {};
  let ok = true, repeats = false;
  const walk = (n, k = 1) => {
    if (!ok) return;
    if (n.t === "neg") return walk(n.a, k);
    if (isConst(n)) return;
    if (n.t === "var") { if (n.n in powers) repeats = true; powers[n.n] = (powers[n.n] || 0) + k; return; }
    if (n.t === "op" && n.op === "*") { walk(n.a, k); walk(n.b, k); return; }
    if (n.t === "op" && n.op === "/" && isConst(n.b)) { walk(n.a, k); return; }
    if (n.t === "op" && n.op === "^" && n.a.t === "var" && n.b.t === "num") { if (n.a.n in powers) repeats = true; powers[n.a.n] = (powers[n.a.n] || 0) + k * n.b.v; return; }
    ok = false;
  };
  walk(term);
  if (!ok) return null;
  return { key: Object.keys(powers).sort().map((v) => `${v}^${powers[v]}`).join("·"), repeats };
}
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
function badBits(n) {
  // x^0, x^1, a fraction of whole numbers not in lowest terms, a power of a power.
  if (!n || typeof n !== "object") return false;
  if (n.t === "op" && n.op === "^" && n.b.t === "num" && (n.b.v === 0 || n.b.v === 1)) return true;
  if (n.t === "op" && n.op === "^" && n.a.t === "op" && n.a.op === "^") return true;
  if (n.t === "op" && n.op === "/" && n.a.t === "num" && n.b.t === "num" && Number.isInteger(n.a.v) && Number.isInteger(n.b.v) && gcd(n.a.v, n.b.v) > 1) return true;
  return badBits(n.a) || badBits(n.b);
}
function likeTermsCollected(n) {
  const terms = flatten(n, "+");
  const seen = new Set();
  let consts = 0;
  for (const t of terms) {
    if (isConst(t)) { consts++; continue; }
    const s = signature(t);
    if (!s) continue; // not a monomial: can't judge, so don't object
    if (s.repeats) return false; // x·x or x²·x³ in one term
    if (seen.has(s.key)) return false;
    seen.add(s.key);
  }
  return consts <= 1;
}
function isVertex(n) {
  const terms = flatten(n, "+");
  const sq = terms.filter((t) => !isConst(t));
  if (sq.length !== 1 || terms.length - sq.length > 1) return false;
  let t = strip(sq[0]);
  if (t.t === "op" && t.op === "*" && isConst(t.a)) t = strip(t.b);
  else if (t.t === "op" && t.op === "*" && isConst(t.b)) t = strip(t.a);
  if (!(t.t === "op" && t.op === "^" && t.b.t === "num" && t.b.v === 2)) return false;
  const inner = flatten(t.a, "+");
  return inner.length <= 2 && inner.filter((x) => !isConst(x)).length === 1 && strip(inner.find((x) => !isConst(x))).t === "var";
}
const hasDecimal = (s) => /\d\.\d/.test(String(s));

/** A sum whose terms still share a whole-number factor > 1, or a variable: 6x + 9, 4x² − 10x. */
function reducibleSum(n) {
  if (!isSum(n)) return false;
  const terms = flatten(n, "+");
  const sigs = terms.map((t) => signature(t));
  if (sigs.some((x) => !x)) return false;
  const coefs = terms.map((t) => evaluate(t, Object.fromEntries([...varsOf(t)].map((v) => [v, 1]))));
  if (coefs.some((c) => !Number.isInteger(c) || c === 0)) return false;
  if (coefs.reduce((g, c) => gcd(g, Math.abs(c)), 0) > 1) return true;
  // every term contains the same variable (to a positive power)
  const parts = sigs.map((x) => new Set(x.key ? x.key.split("·").map((p) => p.split("^")[0]) : []));
  return [...parts[0]].some((v) => parts.every((s) => s.has(v)));
}

/** Simplest radical form: no √n with a square factor (√12, √(8)) left inside. */
function radicalOk(n) {
  if (!n || typeof n !== "object") return true;
  if (n.t === "fn" && n.f === "sqrt" && isConst(n.a)) {
    const v = evaluate(n.a, {});
    if (Number.isInteger(v) && v > 1) for (let k = 2; k * k <= v; k++) if (v % (k * k) === 0) return false;
  }
  return radicalOk(n.a) && radicalOk(n.b);
}
/** How many sin, cos and tan calls an expression has. */
const trigCount = (n) => (!n || typeof n !== "object" ? 0 : (n.t === "fn" && ["sin", "cos", "tan", "sec", "csc", "cot"].includes(n.f) ? 1 : 0) + trigCount(n.a) + trigCount(n.b));
/** How many log, ln and log_b calls an expression has. */
const logCount = (n) => (!n || typeof n !== "object" ? 0 : (n.t === "fn" && ["log", "ln", "logb"].includes(n.f) ? 1 : 0) + logCount(n.a) + logCount(n.b));
/** How many square roots, and how many variable letters, an expression has (6√2 + 6√2 has 2 roots; x^5/(x^3y^3) has 3 letters). */
const sqrtCount = (n) => (!n || typeof n !== "object" ? 0 : (n.t === "fn" && n.f === "sqrt" ? 1 : 0) + sqrtCount(n.a) + sqrtCount(n.b));
const varCount = (n) => (!n || typeof n !== "object" ? 0 : (n.t === "var" ? 1 : 0) + varCount(n.a) + varCount(n.b));
/** Any negative exponent (x^(−2), 2^−1) in what she typed? */
function negExp(n) {
  if (!n || typeof n !== "object") return false;
  if (n.t === "op" && n.op === "^" && isConst(n.b) && evaluate(n.b, {}) < 0) return true;
  return negExp(n.a) || negExp(n.b);
}
/** true = right form; false = wrong form. Unknown forms and undecidable cases return true. */
function formOk(form, given, model) {
  try {
    switch (form) {
      case "factored": {
        const g = strip(given.node), m = strip(model.node);
        if (isSum(g) && !isSum(m)) return false; // still written as a sum: not factored at all
        if (factorCount(given.node) < factorCount(model.node)) return false;
        // A factor with a common factor left inside (2x + 4, or 4x² − 10x) when the model has none.
        const red = (n) => flatten(strip(n), "*").some((f) => reducibleSum(strip(f)));
        return !(red(given.node) && !red(model.node));
      }
      case "expanded": return !hasBracketProduct(given.node) && likeTermsCollected(given.node);
      case "simplified": {
        // A term that isn't a plain monomial ((2x^5)^3, 12x^7 / 3x^2) when every model term is one: not simplified.
        const odd = (n) => flatten(n, "+").some((t) => !isConst(t) && !signature(t));
        if (odd(given.node) && !odd(model.node)) return false;
        return likeTermsCollected(given.node) && !badBits(given.node);
      }
      case "vertex": return isVertex(given.node);
      case "exact": return !hasDecimal(given.src);
      case "radical": return radicalOk(given.node) && sqrtCount(given.node) <= sqrtCount(model.node);
      case "positive-exp": return !negExp(given.node) && varCount(given.node) <= varCount(model.node);
      case "one-ratio": return trigCount(given.node) <= trigCount(model.node);
      case "one-log": return logCount(given.node) <= logCount(model.node);
      case "expand-log": return logCount(given.node) >= logCount(model.node);
    }
  } catch { /* fall through: accept */ }
  return true;
}

// ------------------------------------------------------------------ traps
function trapMsg(given, item, opts) {
  for (const t of item.traps || []) {
    if (typeof t.v === "number") { const v = num(String(given).replace(/^\s*[a-zθ]\s*=\s*/i, "")); if (Number.isFinite(v) && same(v, t.v)) return t.msg; continue; }
    if (equivalent(given, String(t.v), opts) === true) return t.msg;
  }
  return null;
}
const unreadable = (r) => res(false, "ok", null, { unreadable: { err: r.err, at: r.at } });

// ------------------------------------------------------------------ kinds
function markExpr(given, item, opts) {
  // "f(g(x)) = 2x^2 + 1" for an expression: the left side only names it.
  const eqAt = String(given).indexOf("=");
  if (eqAt > 0 && (derivLhs(given.slice(0, eqAt)) || (opts.vars || ["x"]).some((v) => comboLhs(given.slice(0, eqAt), v) || fnName(given.slice(0, eqAt), "y", ["x", "y", ...(opts.vars || [])])))) given = given.slice(eqAt + 1);
  const g = parse(given);
  if (!g.ok) return unreadable(g);
  const m = parse(item.a);
  if (!m.ok) return res(clean(given) === clean(item.a));
  const eq = equivalent(g.node, m.node, opts);
  if (eq !== true) return res(false, "ok", trapMsg(given, item, opts));
  if (item.form && !formOk(item.form, { node: g.node, src: given }, { node: m.node })) return res(false, "wrong-form", FORM_MSG[item.form] || null);
  return res(true);
}

function sides(s) {
  const parts = clean(s).split("=");
  return parts.length === 2 ? parts : null;
}
/** Is f a non-zero constant multiple of g (as functions)? */
function multiple(f, g, vars) {
  const pf = parse(f), pg = parse(g);
  if (!pf.ok || !pg.ok) return null;
  const names = [...new Set([...vars, ...varsOf(pf.node), ...varsOf(pg.node)])];
  let ratio = null, good = 0;
  for (let k = 0; k < 60 && good < 8; k++) {
    const env = {};
    names.forEach((n, i) => { env[n] = Math.sin(k * 12.9898 + i * 78.233) * 6 + (k % 3); });
    const a = evaluate(pf.node, env), b = evaluate(pg.node, env);
    if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(b) < 1e-6) continue;
    const r = a / b;
    if (ratio === null) ratio = r;
    else if (!same(r, ratio)) return false;
    good++;
  }
  return good >= 3 && ratio !== 0 ? true : null;
}
/** "f(x)", "g(x)", "f⁻¹(x)", "t_n", "t(n)", "tn": function notation standing for the model's left variable L. */
/** A left side naming a combination of functions: (f∘g)(x), f(g(x)), (f + g)(x), (fg)(x), (f/g)(x). */
const comboLhs = (lhs, v) => {
  const l = String(lhs).replace(/\s+/g, "").toLowerCase().replace(/[−–]/g, "-").replace(/[×·*]/g, "");
  // Nested calls: f(g(x)), g(f(h(x))) reduce to x.
  let r = l; while (r.includes(`(${v})`) && /[fgh]\(/.test(r) && r !== (r = r.replace(new RegExp(`[fgh]\\(${v}\\)`), v)));
  if (r === v && l !== v && /^[fgh]\(/.test(l)) return true;
  // Written out: f(x) + g(x), f(x) − g(x), f(x)g(x), f(x)/g(x).
  if (new RegExp(`^[fgh]\\(${v}\\)[+\\-/]?[fgh]\\(${v}\\)$`).test(l)) return true;
  return l.endsWith(`(${v})`) && /[fgh]/.test(l) && /^[fgh∘+\-/()]+$/.test(l.slice(0, -(v.length + 2))) && l !== `(${v})`
    && (/^\(.*\)$/.test(l.slice(0, -(v.length + 2))) || /^[fgh]\(/.test(l));
};
/** A left side that names a derivative: f'(x), y', y'', f′(x), dy/dx, df/dx, d²y/dx², d/dx(…). */
function derivLhs(lhs) {
  const l = String(lhs).replace(/\s+/g, "").replace(/[′’]/g, "'").replace(/″/g, "''");
  return /^[a-z]'{1,2}(\([a-z]\))?$/i.test(l) || /^d[a-z]\/d[a-z]$/i.test(l) || /^d(²|\^2)[a-z]\/d[a-z](²|\^2)$/i.test(l) || /^d\/d[a-z]/i.test(l);
}
function fnName(lhs, L, vars) {
  const l = String(lhs).replace(/\s+/g, "").toLowerCase();
  if ((vars && vars.length ? vars : ["x", "y"]).filter((v) => v !== L).some((v) => comboLhs(lhs, v))) return true;
  const others = (vars && vars.length ? vars : ["x", "y"]).filter((v) => v !== L);
  return others.some((v) => [`${L}(${v})`, `f(${v})`, `g(${v})`, `h(${v})`, `f⁻¹(${v})`, `f^-1(${v})`, `f^(-1)(${v})`,
    `${L}_${v}`, `${L}_{${v}}`, ...(v === "n" ? [`${L}${v}`] : [])].includes(l));
}
function markEq(given, item, opts) {
  const m = sides(item.a);
  if (!m) return markExpr(given, item, opts);
  let g = sides(given);
  const lhsVar = /^\s*[a-z]\s*$/i.test(m[0]) ? m[0].trim().toLowerCase() : null;
  if (g && lhsVar && fnName(g[0], lhsVar, opts.vars)) g = [lhsVar, g[1]];
  if (!g) {
    // She wrote just the right-hand side ("2x + 3" for y = 2x + 3): compare it with the model's.
    // Not for "x^2 + y^2 = 25": a bare number there isn't an equation of the circle.
    if (!lhsVar) {
      if (!parse(given).ok) return unreadable(parse(given));
      const t = (item.traps || []).find((tr) => typeof tr.v === "string" && sides(tr.v)
        && multiple(`(${m[0]})-(${given})`, `(${sides(tr.v)[0]})-(${sides(tr.v)[1]})`, opts.vars) === true);
      return res(false, "ok", t ? t.msg : `Write the whole equation, starting ${m[0].trim()} = …`);
    }
    g = [lhsVar, given];
  }
  const pl = parse(g[0]), pr = parse(g[1]);
  if (!pl.ok) return unreadable(pl);
  if (!pr.ok) return unreadable({ ...pr, at: pr.at + given.indexOf("=") + 1 });
  let ok;
  const gl = g[0].trim().toLowerCase();
  if (lhsVar && gl === lhsVar) ok = equivalent(g[1], m[1], opts) === true;
  else ok = multiple(`(${g[0]})-(${g[1]})`, `(${m[0]})-(${m[1]})`, opts.vars) === true;
  if (!ok) {
    const t = (item.traps || []).find((tr) => typeof tr.v === "string" && sides(tr.v)
      && multiple(`(${g[0]})-(${g[1]})`, `(${sides(tr.v)[0]})-(${sides(tr.v)[1]})`, opts.vars) === true);
    return res(false, "ok", t ? t.msg : trapMsg(given, item, opts));
  }
  if (item.form === "vertex" && !isVertex(pr.node)) return res(false, "wrong-form", FORM_MSG.vertex);
  if (item.form === "factored" && lhsVar && gl === lhsVar && !formOk("factored", { node: pr.node, src: g[1] }, { node: parse(m[1]).node })) return res(false, "wrong-form", FORM_MSG.factored);
  if (item.form === "slope-intercept") {
    const yOnRight = varsOf(pr.node).has(lhsVar || "y");
    if (!lhsVar || gl !== lhsVar || yOnRight) return res(false, "wrong-form", FORM_MSG["slope-intercept"]);
  }
  return res(true);
}

const splitList = (s) => clean(s).replace(/^\{|\}$/g, "").split(/,|;|\bor\b|\band\b/i).map((x) => x.trim()).filter(Boolean);
const dropName = (s) => s.replace(/^[a-zθ]\s*=\s*/i, "");
// "(3 ± √5)/2" stands for two answers: (3 + √5)/2 and (3 − √5)/2.
const expandPm = (list) => list.flatMap((x) => (x.includes("±") ? [x.replace("±", "+"), x.replace("±", "−")] : [x]));
const uniq = (vs) => vs.filter((v, i) => vs.findIndex((w) => same(v, w)) === i);
function markSet(given, item) {
  const mv0 = splitList(item.a).map((x) => num(dropName(x)));
  // "between 6 and 7", "6 to 7", "6-7" for a pair like "6, 7".
  given = String(given).replace(/^\s*between\s+/i, "").replace(/\s+to\s+/i, ", ");
  const dash = /^\s*(\d+(?:\.\d+)?)\s*[-−–—]\s*(\d+(?:\.\d+)?)\s*$/.exec(given);
  if (dash && mv0.length === 2 && mv0.every((v) => v >= 0)) given = `${dash[1]}, ${dash[2]}`;
  const gv = uniq(expandPm(splitList(given).map(dropName)).map(num));
  const mv = uniq(expandPm(splitList(item.a).map(dropName)).map(num));
  if (gv.some((v) => Number.isNaN(v))) {
    const bad = splitList(given).find((x) => Number.isNaN(num(dropName(x))));
    const r = parse(dropName(bad || given));
    return r.ok ? res(false) : unreadable({ err: r.err, at: Math.max(0, given.indexOf(bad || "")) + r.at });
  }
  // A trap written as a list ("x = −4, x = −2", "x = (−7 ± √85)/6") matches the same values in any order.
  const key = (vs) => [...vs].sort((x, y) => x - y);
  const setTrap = () => {
    const g = key(gv);
    const t = (item.traps || []).find((tr) => { const v = key(uniq(expandPm(splitList(String(tr.v)).map(dropName)).map(num))); return v.length === g.length && v.every((x, i) => same(x, g[i])); });
    return t ? t.msg : trapMsg(given, item, {});
  };
  if (gv.length !== mv.length) return res(false, "ok", setTrap());
  const a = [...gv].sort((x, y) => x - y), b = [...mv].sort((x, y) => x - y);
  // "Round to 1 decimal place": each value may be off by the rounding (52.28 for 52.3).
  const q = String(item.q || ""), tol = /round to 1 decimal/i.test(q) ? 0.051 : /round to 2 decimal/i.test(q) ? 0.0051 : 0;
  if (a.every((v, i) => same(v, b[i]) || (tol && Math.abs(v - b[i]) <= tol))) return res(true);
  // Rounded decimals for an "exact" question: right values, wrong form.
  if (item.form === "exact" && hasDecimal(given) && a.every((v, i) => Math.abs(v - b[i]) <= 0.051)) return res(false, "wrong-form", FORM_MSG.exact);
  return res(false, "ok", setTrap());
}

function tuple(s) {
  const t = clean(s).replace(/^[a-z]\s*=\s*/i, "").replace(/^[[(⟨<]\s*|\s*[\])⟩>]$/g, "");
  return t.split(",").map((x) => num(x.trim()));
}
// "x = 2, y = −1" (any order) → [2, −1], using the question's variable names.
function named(s, vars) {
  const parts = clean(s).split(/,|;|\band\b/i).map((x) => x.trim()).filter(Boolean);
  if (parts.length !== vars.length || !parts.every((x) => /^[a-z]\s*=/i.test(x))) return null;
  const by = Object.fromEntries(parts.map((x) => [x[0].toLowerCase(), num(x.replace(/^[a-z]\s*=\s*/i, ""))]));
  return vars.every((v) => v in by) ? vars.map((v) => by[v]) : null;
}
function markPoint(given, item) {
  const vars = item.vars && item.vars.length > 1 ? item.vars : ["x", "y", "z"].slice(0, tuple(item.a).length);
  const g = named(given, vars) || tuple(given), m = tuple(item.a);
  if (g.some(Number.isNaN)) return res(false);
  const eq = (u, w) => u.length === w.length && u.every((v, i) => same(v, w[i]));
  if (eq(g, m)) return res(true);
  const t = (item.traps || []).find((tr) => typeof tr.v === "string" && eq(g, named(tr.v, vars) || tuple(tr.v)));
  return res(false, "ok", t ? t.msg : null);
}
function vectorOf(s) {
  const t = clean(s);
  if (/[ijk]/i.test(t) && !/[[(⟨]/.test(t.replace(/\(([^,]*)\)/g, "$1"))) {
    const r = parse(t);
    if (!r.ok) return null;
    const f = (i, j, k) => evaluate(r.node, { i, j, k });
    const z = f(0, 0, 0);
    const v = [f(1, 0, 0) - z, f(0, 1, 0) - z, f(0, 0, 1) - z];
    return v.every(Number.isFinite) ? v : null;
  }
  const v = tuple(t);
  return v.some(Number.isNaN) ? null : v;
}
function markVector(given, item) {
  const g = vectorOf(given), m = vectorOf(item.a);
  if (!g || !m) return res(false);
  const eq = (a, b) => !!a && a.length === b.length && a.every((v, i) => same(v, b[i]));
  if (eq(g, m)) return res(true);
  // A normal (or direction) is right as any non-zero multiple when the item says so.
  if (item.anyMultiple && g.length === m.length && !g.every((x) => Math.abs(x) < 1e-12)) {
    const i = m.findIndex((x) => Math.abs(x) > 1e-12), k = g[i] / m[i];
    if (k !== 0 && Number.isFinite(k) && g.every((v, j) => same(v, k * m[j]))) return res(true);
  }
  return res(false, "ok", trapHit(item, (v) => eq(vectorOf(v), g)));
}
/** The message of the first trap that `hit` matches, or null. */
const trapHit = (item, hit) => { const t = (item.traps || []).find((tr) => { try { return hit(String(tr.v)); } catch (e) { return false; } }); return t ? t.msg : null; };

function markExact(given, item) {
  const r = parse(given);
  if (!r.ok) return unreadable(r);
  const v = num(given), m = num(item.a);
  if (!Number.isFinite(v)) return res(false);
  if (same(v, m)) {
    if (hasDecimal(given) && !hasDecimal(item.a)) return res(false, "wrong-form", FORM_MSG.exact);
    if (item.form !== "radical") return res(true);
    const mp = parse(item.a);
    return !radicalOk(r.node) || (mp.ok && sqrtCount(r.node) > sqrtCount(mp.node)) ? res(false, "wrong-form", FORM_MSG.radical) : res(true);
  }
  // A rounded decimal of the right value: right idea, wrong form.
  const d = (String(given).split(".")[1] || "").length;
  if (hasDecimal(given) && d && Math.abs(v - m) <= 0.5 * 10 ** -d + 1e-12) return res(false, "wrong-form", FORM_MSG.exact);
  return res(false, "ok", trapMsg(given, item, {}));
}

// ---- one number in any exact form: 3/8, 0.375, 37.5%, 8!/5!, C(8, 3), 40 320.
const PLACE_WORDS = { one: 1, two: 2, three: 3, four: 4 };
/** Decimal places the question asks for ("Round to 4 decimal places" → 4, "nearest whole number" → 0), or null. */
function placesAsked(q) {
  const m = /round(?:ed)? to (\d|one|two|three|four) decimal place/i.exec(String(q || ""));
  if (m) return PLACE_WORDS[m[1].toLowerCase()] ?? +m[1];
  return /nearest whole number/i.test(String(q || "")) ? 0 : null;
}
function numText(given, item) {
  let s = String(given).trim().replace(/^[a-zθ]\s*=\s*/i, "");
  if (item.unit === "%") s = s.replace(/\s*%\s*$/, "");
  if (/^[−-]?\d{1,3}([ ,]\d{3})+$/.test(s)) s = s.replace(/[ ,]/g, ""); // thousands: 40 320, 40,320, −22 680
  // Counting notation typed in lowercase: 8c3, c(8, 3), 8p3, p(8, 3).
  s = s.replace(/(\d)\s*([cp])\s*(?=\d)/g, (m, d, l) => d + l.toUpperCase()).replace(/(^|[^a-z])([cp])\s*\(/g, (m, b, l) => b + l.toUpperCase() + "(");
  return s;
}
function markNum(given, item) {
  const s = numText(given, item);
  const r = parse(s);
  if (!r.ok) return unreadable(r);
  const v = num(s), m = num(numText(item.a, item));
  if (!Number.isFinite(v)) return res(false);
  const n = placesAsked(item.q), tol = item.tol ?? (n == null ? null : 0.51 * 10 ** -n);
  const near = (x, y) => (tol == null ? same(x, y) : Math.abs(x - y) <= tol + 1e-12);
  if (near(v, m)) return res(true);
  const trap = (item.traps || []).find((t) => { const tv = typeof t.v === "number" ? t.v : num(numText(t.v, item)); return Number.isFinite(tv) && near(v, tv); });
  if (trap) return res(false, "ok", trap.msg);
  // The right value, rounded: exact questions want it exactly; rounding questions want the places asked.
  const d = ((s.split(".")[1] || "").match(/^\d*/) || [""])[0].length;
  if (hasDecimal(s) && d && Math.abs(v - m) <= 0.5 * 10 ** -d + 1e-12) {
    if (tol == null) return res(false, "wrong-form", FORM_MSG.exact);
    if (n != null && d < n) return res(false, "ok", `Round to ${n} decimal place${n === 1 ? "" : "s"}, as the question asks.`);
  }
  return res(false);
}

// ---- intervals: (−∞, 3], x ≤ 3, {x ∈ R | x ≤ 3}, pieces joined with ∪ or "or"
const INF = /^(\+)?(∞|inf|infinity)$/i, NINF = /^-(∞|inf|infinity)$/i;
function endpoint(s) {
  s = s.trim();
  if (INF.test(s)) return Infinity;
  if (NINF.test(s)) return -Infinity;
  return num(s);
}
function pieces(s) {
  let t = clean(s);
  const sb = t.match(/^\{\s*[a-z]\s*(∈|in)\s*r\s*(\||:)\s*(.*)\}$/i);
  if (sb) t = sb[3];
  if (/^\{?\s*[a-z]\s*(∈|in)\s*r\s*\}?$/i.test(t) || /^(r|all real numbers)$/i.test(t)) return [{ lo: -Infinity, hi: Infinity, lc: false, hc: false }];
  const out = [];
  // "x ≠ 3" (a domain with one value left out): everything except 3.
  // "x ≠ 1, x ≠ 3", "x ≠ 1 and x ≠ 3", "x ≠ 1, 3": every value left out.
  const ne = t.match(/^[a-z]\s*≠\s*(.+)$/i);
  if (ne) {
    const vs = ne[1].split(/,|\band\b/i).map((x) => endpoint(x.trim().replace(/^[a-z]\s*≠\s*/i, ""))).sort((a, b) => a - b);
    if (!vs.length || !vs.every(Number.isFinite)) return null;
    const ends = [-Infinity, ...vs, Infinity];
    return ends.slice(0, -1).map((lo, i) => ({ lo, hi: ends[i + 1], lc: false, hc: false }));
  }
  if (/^[[(]/.test(t)) {
    for (const p of t.split(/∪|\s[uU]\s/)) {
      const m = p.trim().match(/^([[(])\s*(.+?)\s*,\s*(.+?)\s*([\])])$/);
      if (!m) return null;
      out.push({ lo: endpoint(m[2]), hi: endpoint(m[3]), lc: m[1] === "[", hc: m[4] === "]" });
    }
  } else {
    for (const p of t.split(/\bor\b|∪/i)) {
      const parts = p.trim().split(/(≤|≥|<|>)/).map((x) => x.trim());
      const piece = { lo: -Infinity, hi: Infinity, lc: false, hc: false };
      const isVar = (x) => /^[a-z]$/i.test(x);
      const apply = (val, op, varOnRight) => {
        // "a op x" or "x op a"
        const less = op === "<" || op === "≤", incl = op === "≤" || op === "≥";
        const upper = varOnRight ? !less : less; // x < a or a > x → upper bound a
        if (upper) { piece.hi = val; piece.hc = incl; } else { piece.lo = val; piece.lc = incl; }
      };
      if (parts.length === 3) {
        if (isVar(parts[0])) apply(endpoint(parts[2]), parts[1], false);
        else if (isVar(parts[2])) apply(endpoint(parts[0]), parts[1], true);
        else return null;
      } else if (parts.length === 5 && isVar(parts[2])) {
        apply(endpoint(parts[0]), parts[1], true);
        apply(endpoint(parts[4]), parts[3], false);
      } else return null;
      out.push(piece);
    }
  }
  if (out.some((p) => Number.isNaN(p.lo) || Number.isNaN(p.hi))) return null;
  return out.sort((a, b) => a.lo - b.lo);
}
const sameEnd = (a, b) => (a === b) || (Number.isFinite(a) && Number.isFinite(b) && same(a, b));
const dropIn = (s) => String(s).replace(/^\s*[a-z]\s*(∈|in)\s*(?=[[(])/i, ""); // "x ∈ [3, ∞)"
const sameSet = (g, m) => g.length === m.length && g.every((p, i) => {
  const q = m[i];
  return sameEnd(p.lo, q.lo) && sameEnd(p.hi, q.hi)
    && (p.lc === q.lc || !Number.isFinite(p.lo)) && (p.hc === q.hc || !Number.isFinite(p.hi));
});
// The letter matters for traps ("y ≥ 2" typed for a domain is the range), not for the right answer.
const letter = (s) => (/^\s*\{?\s*([a-z])\s*(∈|in|≤|≥|<|>|≠|=)/i.exec(clean(s)) || [])[1]?.toLowerCase() || null;
function markInterval(given, item) {
  const g = pieces(dropIn(given)), m = pieces(dropIn(item.a));
  if (!g || !m) return res(false);
  const lg = letter(given), lm = letter(item.a);
  if (lg && lm && lg !== lm) {
    // The wrong letter (the range typed for a domain) is wrong even when the numbers match.
    const t = (item.traps || []).find((tr) => letter(tr.v) === lg && (() => { const p = pieces(dropIn(String(tr.v))); return p && sameSet(g, p); })());
    return res(false, "ok", t ? t.msg : `Check the letter: this answer is about ${lm}, not ${lg}.`);
  }
  if (sameSet(g, m)) return res(true);
  const t = (item.traps || []).find((tr) => { const p = pieces(dropIn(String(tr.v))); return p && sameSet(g, p) && (!letter(tr.v) || !letter(given) || letter(tr.v) === letter(given)); });
  return res(false, "ok", t ? t.msg : null);
}

const REDUCE_MSG = "That's equal, but cancel the common factors so it is fully simplified.";
function markRestricted(given, item, opts, extra) {
  const e = markExpr(given, item, opts);
  if (!e.ok) return e;
  // Fully cancelled: where the simplified model is defined at a restricted value, hers must be too.
  const gp = parse(given), mp = parse(item.a), v0 = (opts.vars || ["x"])[0];
  for (const r of (item.restrict || []).map((x) => num(clean(x).replace(/^[a-z]\s*≠\s*/i, "")))) {
    const at = (n) => evaluate(n, { [v0]: r });
    if (gp.ok && mp.ok && Number.isFinite(at(mp.node)) && !Number.isFinite(at(gp.node))) return res(false, "wrong-form", REDUCE_MSG);
  }
  const typed = splitList(extra.restrict || "").map((x) => num(x.replace(/^[a-z]\s*≠\s*/i, "").replace(/^≠\s*/, "")));
  const model = (item.restrict || []).map((x) => num(clean(x).replace(/^[a-z]\s*≠\s*/i, "")));
  if (!typed.length) return model.length ? res(false, "ok", RESTRICT_MISSING) : res(true);
  if (typed.some(Number.isNaN)) return res(false, "ok", RESTRICT_WRONG);
  const a = [...new Set(typed)].sort((x, y) => x - y), b = [...new Set(model)].sort((x, y) => x - y);
  return a.length === b.length && a.every((v, i) => same(v, b[i])) ? res(true) : res(false, "ok", RESTRICT_WRONG);
}

// ---- 3-D lines and planes
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const zero = (v) => v.every((x) => Math.abs(x) < 1e-7);
function lineOf(s) {
  const t = clean(s).replace(/^\s*(r|\[\s*x\s*,\s*y\s*,\s*z\s*\]|\(\s*x\s*,\s*y\s*,\s*z\s*\))\s*=\s*/i, "");
  const triples = [...t.matchAll(/[[(⟨]([^()[\]⟨⟩]*,[^()[\]⟨⟩]*,[^()[\]⟨⟩]*)[\])⟩]/g)].map((m) => m[1].split(",").map((x) => num(x.trim())));
  if (triples.length >= 2 && !/[xyz]\s*=/.test(t)) return { p: triples[0], d: triples[1] };
  const eqs = t.split(",").map((x) => x.trim()).filter(Boolean);
  // Symmetric form with one fixed coordinate: (x − 1)/2 = (y + 3)/(−1), z = 4 (either order).
  if (eqs.length === 2) {
    const fixed = eqs.find((e) => /^[xyz]\s*=\s*[^xyz=]+$/i.test(e)), chain = eqs.find((e) => e !== fixed && e.split("=").length === 2);
    if (fixed && chain) {
      const fv = fixed[0].toLowerCase(), c = num(fixed.split("=")[1].trim()), out = { p: [0, 0, 0], d: [0, 0, 0] };
      const parts = chain.split("=");
      const used = [];
      for (const part of parts) {
        const r = parse(part);
        if (!r.ok) return null;
        const vs = [...varsOf(r.node)];
        if (vs.length !== 1 || !"xyz".includes(vs[0]) || vs[0] === fv || used.includes(vs[0])) return null;
        const v = vs[0], f = (x) => evaluate(r.node, { [v]: x }), slope = f(1) - f(0);
        if (!Number.isFinite(slope) || slope === 0) return null;
        const i = "xyz".indexOf(v);
        out.d[i] = 1 / slope; out.p[i] = -f(0) / slope; used.push(v);
      }
      if (!Number.isFinite(c)) return null;
      out.p["xyz".indexOf(fv)] = c;
      return out;
    }
  }
  if (eqs.length === 3 && eqs.every((x) => /^[xyz]\s*=/i.test(x))) {
    // parametric: x = 1 + 2t, y = 2, z = 3 − t
    const by = {};
    for (const e of eqs) {
      const [name, rhs] = e.split("=");
      const r = parse(rhs);
      if (!r.ok) return null;
      const par = [...varsOf(r.node)][0] || "t";
      const f = (v) => evaluate(r.node, { [par]: v });
      by[name.trim().toLowerCase()] = [f(0), f(1) - f(0)];
    }
    if (!by.x || !by.y || !by.z) return null;
    return { p: [by.x[0], by.y[0], by.z[0]], d: [by.x[1], by.y[1], by.z[1]] };
  }
  const sym = t.split("=");
  if (sym.length === 3) {
    // symmetric: (x − 1)/2 = (y − 2)/3 = (z − 3)/(−1)
    const out = { p: [], d: [] };
    for (const [i, part] of sym.entries()) {
      const r = parse(part);
      if (!r.ok) return null;
      const v = "xyz"[i];
      const f = (x) => evaluate(r.node, { [v]: x });
      const slope = f(1) - f(0);
      if (!Number.isFinite(slope) || slope === 0) return null;
      out.d.push(1 / slope);
      out.p.push(-f(0) / slope);
    }
    return out;
  }
  return null;
}
function markLine(given, item) {
  const g = lineOf(given), m = lineOf(item.a);
  if (!g || !m || [...g.p, ...g.d].some((x) => !Number.isFinite(x)) || zero(g.d)) return res(false);
  const sameLine = (a, b) => zero(cross(a.d, b.d)) && zero(cross(sub(a.p, b.p), b.d));
  if (sameLine(g, m)) return res(true);
  return res(false, "ok", trapHit(item, (v) => { const t = lineOf(v); return !!t && !zero(t.d) && sameLine(g, t); }));
}
function planeOf(s) {
  const sd = sides(s);
  if (!sd) return null;
  const r = parse(`(${sd[0]})-(${sd[1]})`);
  if (!r.ok) return null;
  const f = (x, y, z) => evaluate(r.node, { x, y, z });
  const D = f(0, 0, 0), n = [f(1, 0, 0) - D, f(0, 1, 0) - D, f(0, 0, 1) - D];
  if (![D, ...n].every(Number.isFinite) || !same(f(2, 3, 5), D + 2 * n[0] + 3 * n[1] + 5 * n[2])) return null;
  return [...n, D];
}
function markPlane(given, item) {
  const g = planeOf(given), m = planeOf(item.a);
  if (!g || !m || zero(g.slice(0, 3))) return res(false);
  const prop = (a, b) => { const i = b.findIndex((x) => Math.abs(x) > 1e-9), k = a[i] / b[i]; return k !== 0 && Number.isFinite(k) && a.every((v, j) => same(v, k * b[j])); };
  if (prop(g, m)) return res(true);
  return res(false, "ok", trapHit(item, (v) => { const t = planeOf(v); return !!t && !zero(t.slice(0, 3)) && prop(g, t); }));
}

// ------------------------------------------------------------------ entry point
/**
 * Mark a typed answer for an item that has a `kind`. Returns {ok, form, msg, unreadable?}:
 * ok = right value and right form; form "wrong-form" = right value, asked-for form missing (msg says
 * which); msg otherwise = the matching common-mistake message, or null.
 */
export function markAnswer(given, item, extra = {}) {
  try {
    if (!String(given ?? "").trim()) return res(false);
    const opts = { vars: item.vars || ["x"], angle: item.angle || "deg" };
    switch (item.kind) {
      case "eq": return markEq(given, item, opts);
      case "set": return markSet(given, item);
      case "point": return markPoint(given, item);
      case "num-exact": return markExact(given, item);
      case "num": return markNum(given, item);
      case "interval": return markInterval(given, item);
      case "restricted": return markRestricted(given, item, opts, extra);
      case "vector": return markVector(given, item);
      case "line3d": return markLine(given, item);
      case "plane": return markPlane(given, item);
      default: return markExpr(given, item, opts);
    }
  } catch {
    return res(false, "ok", null, { unreadable: { err: "I can't read that", at: 0 } });
  }
}
