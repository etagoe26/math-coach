// Diagrams used by questions, drawn as SVG so they stay sharp on any tablet: fixed Grade 8 figures,
// plus graph(spec) for high-school coordinate graphs (lines, curves, points, scatter plots, vectors).

import { parse, evaluate } from "./expr.js";

export function transversal() {
  const lab = (x, y, t, red) =>
    `<text x="${x}" y="${y}" font-size="13" font-weight="700" fill="${red ? "#c0392b" : "#1f2a44"}">${t}</text>`;
  return `<svg class="fig" viewBox="0 0 420 160" role="img" aria-label="Two parallel lines crossed by a transversal, angles 1 to 8">
    <line x1="40" y1="45" x2="400" y2="45" stroke="#1f2a44" stroke-width="2"/>
    <line x1="40" y1="115" x2="400" y2="115" stroke="#1f2a44" stroke-width="2"/>
    <text x="365" y="40" font-size="12" fill="#1f2a44">&gt;&gt;</text><text x="365" y="110" font-size="12" fill="#1f2a44">&gt;&gt;</text>
    <line x1="120" y1="158" x2="268" y2="2" stroke="#1f2a44" stroke-width="2"/>
    ${lab(210, 34, "1")}${lab(244, 40, "2 = 65°", true)}${lab(204, 60, "3")}${lab(234, 64, "4")}
    ${lab(144, 104, "5")}${lab(178, 110, "6")}${lab(138, 130, "7")}${lab(168, 134, "8")}
    <text x="250" y="152" font-size="11" fill="#5b6b82">Lines marked &gt;&gt; are parallel.</text>
  </svg>`;
}

export function grid() {
  const n = 6, s = 20, o = n * s + 14;
  let g = "";
  for (let i = -n; i <= n; i++) {
    const axis = i === 0;
    g += `<line x1="${o + i * s}" y1="${o - n * s}" x2="${o + i * s}" y2="${o + n * s}" stroke="${axis ? "#1f2a44" : "#c8d1de"}" stroke-width="${axis ? 1.6 : 0.8}"/>`;
    g += `<line x1="${o - n * s}" y1="${o + i * s}" x2="${o + n * s}" y2="${o + i * s}" stroke="${axis ? "#1f2a44" : "#c8d1de"}" stroke-width="${axis ? 1.6 : 0.8}"/>`;
    if (i && i % 2 === 0) {
      g += `<text x="${o + i * s - 4}" y="${o + 14}" font-size="10" fill="#1f2a44">${i}</text>`;
      g += `<text x="${o - 16}" y="${o - i * s + 4}" font-size="10" fill="#1f2a44">${i}</text>`;
    }
  }
  g += `<text x="${o + n * s + 4}" y="${o + 4}" font-size="12" font-style="italic">x</text>`;
  g += `<text x="${o - 4}" y="${o - n * s - 4}" font-size="12" font-style="italic">y</text>`;
  return `<svg class="fig fig-grid" viewBox="0 0 ${2 * o} ${2 * o}" role="img" aria-label="Coordinate grid from -6 to 6">${g}</svg>`;
}

export const FIGURES = { transversal, grid };

// ------------------------------------------------------------------ coordinate graphs
const COLORS = ["#1a4fd1", "#c0392b", "#2e8b57", "#8e44ad"];
const minus = (n) => String(Math.round(n * 1000) / 1000).replace("-", "−");
const escT = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/**
 * A coordinate graph as an SVG string (320 × 320). spec = { x: [min, max], y: [min, max], step?,
 * curves?: [{ f: "2x+1", color?, dash?, domain?: [a, b] }], points?: [{ x, y, label? }],
 * segments?: [{ from: [x, y], to: [x, y] }], vectors?: [{ from, to, label? }],
 * asymptotes?: [{ x } | { y }], scatter?: [[x, y], ...], angle?: "deg" | "rad" }
 */
const gcdI = (a, b) => (b ? gcdI(b, a % b) : a);
export function graph(spec) {
  const W = 320, P = 26;
  const [x0, x1] = spec.x, [y0, y1] = spec.y;
  const sx = (x) => P + ((x - x0) / (x1 - x0)) * (W - 2 * P);
  const sy = (y) => W - P - ((y - y0) / (y1 - y0)) * (W - 2 * P);
  const step = spec.step || Math.max(1, Math.round((x1 - x0) / 10));
  const ystep = spec.ystep || spec.step || Math.max(1, Math.round((y1 - y0) / 10));
  let g = "";
  // grid and tick labels
  // spec.xpi = n: x ticks every π/n, labelled π/2, π, 3π/2, ...
  const xs = spec.xpi ? Math.PI / spec.xpi : step;
  const piLab = (k) => { const n = spec.xpi, g0 = gcdI(Math.abs(k), n), a = Math.abs(k) / g0, d = n / g0; return `${k < 0 ? "−" : ""}${a === 1 ? "" : a}π${d === 1 ? "" : `/${d}`}`; };
  for (let x = Math.ceil(x0 / xs - 1e-9) * xs, k = Math.ceil(x0 / xs - 1e-9); x <= x1 + 1e-9; x += xs, k++) {
    g += `<line x1="${sx(x)}" y1="${sy(y0)}" x2="${sx(x)}" y2="${sy(y1)}" stroke="#dde3ec" stroke-width="0.8"/>`;
    if (Math.abs(x) > 1e-9) g += `<text x="${sx(x)}" y="${Math.min(W - 6, Math.max(12, sy(0) + 13))}" font-size="10" text-anchor="middle" fill="#1f2a44">${spec.xpi ? piLab(k) : minus(x)}</text>`;
  }
  for (let y = Math.ceil(y0 / ystep) * ystep; y <= y1 + 1e-9; y += ystep) {
    g += `<line x1="${sx(x0)}" y1="${sy(y)}" x2="${sx(x1)}" y2="${sy(y)}" stroke="#dde3ec" stroke-width="0.8"/>`;
    if (Math.abs(y) > 1e-9) g += `<text x="${Math.min(W - 4, Math.max(14, sx(0) - 4))}" y="${sy(y) + 3.5}" font-size="10" text-anchor="end" fill="#1f2a44">${minus(y)}</text>`;
  }
  // axes (at 0 when 0 is on the graph, else along the edge)
  const ax = x0 <= 0 && x1 >= 0 ? sx(0) : sx(x0), ay = y0 <= 0 && y1 >= 0 ? sy(0) : sy(y0);
  g += `<line x1="${sx(x0)}" y1="${ay}" x2="${sx(x1)}" y2="${ay}" stroke="#1f2a44" stroke-width="1.6"/>`;
  g += `<line x1="${ax}" y1="${sy(y0)}" x2="${ax}" y2="${sy(y1)}" stroke="#1f2a44" stroke-width="1.6"/>`;
  g += `<text x="${W - 12}" y="${ay - 5}" font-size="12" font-style="italic">${escT(spec.xLabel || "x")}</text>`;
  g += `<text x="${ax + 5}" y="14" font-size="12" font-style="italic">${escT(spec.yLabel || "y")}</text>`;
  for (const a of spec.asymptotes || []) {
    if ("x" in a) g += `<line x1="${sx(a.x)}" y1="${sy(y0)}" x2="${sx(a.x)}" y2="${sy(y1)}" stroke="#8a96a8" stroke-width="1.2" stroke-dasharray="5 4"/>`;
    else g += `<line x1="${sx(x0)}" y1="${sy(a.y)}" x2="${sx(x1)}" y2="${sy(a.y)}" stroke="#8a96a8" stroke-width="1.2" stroke-dasharray="5 4"/>`;
  }
  // spec.shade = {f, from, to}: the area under f between from and to (drawn first, behind the curve).
  if (spec.shade) {
    const r = parse(spec.shade.f), base = Math.max(y0, Math.min(y1, 0));
    const a = Math.max(x0, spec.shade.from), b = Math.min(x1, spec.shade.to);
    if (r.ok && b > a) {
      let d = `M${sx(a).toFixed(1)} ${sy(base).toFixed(1)}`;
      for (let k = 0; k <= 80; k++) {
        const x = a + ((b - a) * k) / 80, y = evaluate(r.node, { x }, { angle: spec.angle || "deg" });
        d += `L${sx(x).toFixed(1)} ${sy(Number.isFinite(y) ? Math.max(y0, Math.min(y1, y)) : base).toFixed(1)}`;
      }
      g += `<path class="shade" fill="#2f6db5" fill-opacity="0.28" stroke="none" d="${d}L${sx(b).toFixed(1)} ${sy(base).toFixed(1)}Z"/>`;
    }
  }
  // spec.bars = [[x, h], …]: bars of width spec.barWidth (default 1) centred on x, for histograms.
  const bw = spec.barWidth || 1;
  for (const [x, h] of spec.bars || []) {
    const top = sy(Math.max(0, h)), bot = sy(Math.min(0, h) || Math.max(y0, 0));
    g += `<rect class="bar" x="${sx(x - bw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${(sx(x + bw / 2) - sx(x - bw / 2)).toFixed(1)}" height="${Math.max(0, bot - top).toFixed(1)}" fill="#8fb3e0" stroke="#1f2a44" stroke-width="1"/>`;
  }
  // curves: sampled at 200 points, broken where undefined or where they jump across the window
  (spec.curves || []).forEach((c, ci) => {
    const r = parse(c.f);
    if (!r.ok) return;
    const [a, b] = c.domain || [x0, x1];
    let d = "", pen = false, prev = null;
    const span = y1 - y0;
    for (let k = 0; k <= 200; k++) {
      const x = a + ((b - a) * k) / 200;
      const y = evaluate(r.node, { x }, { angle: spec.angle || "deg" });
      const off = !Number.isFinite(y) || y < y0 - span || y > y1 + span;
      if (off || (prev !== null && Math.abs(y - prev) > span)) { pen = false; prev = off ? null : y; if (off) continue; }
      const cy = Math.max(-W, Math.min(2 * W, sy(y)));
      d += `${pen ? "L" : "M"}${sx(x).toFixed(1)} ${cy.toFixed(1)}`;
      pen = true; prev = y;
    }
    if (d) g += `<path fill="none" stroke="${c.color || COLORS[ci % COLORS.length]}" stroke-width="2.4"${c.dash ? ' stroke-dasharray="6 4"' : ""} d="${d}"/>`;
  });
  // spec.box = {min, q1, med, q3, max, y}: a box plot at height y.
  if (spec.box) {
    const { min, q1, med, q3, max } = spec.box, cy = sy(spec.box.y ?? (y0 + y1) / 2), h = 14;
    g += `<g class="box" stroke="#1f2a44" stroke-width="1.8" fill="none">`
      + `<line x1="${sx(min)}" y1="${cy}" x2="${sx(q1)}" y2="${cy}"/><line x1="${sx(q3)}" y1="${cy}" x2="${sx(max)}" y2="${cy}"/>`
      + `<line x1="${sx(min)}" y1="${cy - h / 2}" x2="${sx(min)}" y2="${cy + h / 2}"/><line x1="${sx(max)}" y1="${cy - h / 2}" x2="${sx(max)}" y2="${cy + h / 2}"/>`
      + `<rect x="${sx(q1)}" y="${cy - h}" width="${sx(q3) - sx(q1)}" height="${2 * h}" fill="#dfe9f7"/>`
      + `<line x1="${sx(med)}" y1="${cy - h}" x2="${sx(med)}" y2="${cy + h}"/></g>`;
  }
  for (const s of spec.segments || []) g += `<line x1="${sx(s.from[0])}" y1="${sy(s.from[1])}" x2="${sx(s.to[0])}" y2="${sy(s.to[1])}" stroke="${s.color || COLORS[0]}" stroke-width="2.4"/>`;
  for (const v of spec.vectors || []) {
    const [ax1, ay1, bx, by] = [sx(v.from[0]), sy(v.from[1]), sx(v.to[0]), sy(v.to[1])];
    const ang = Math.atan2(by - ay1, bx - ax1), h = 9;
    const p1 = [bx - h * Math.cos(ang - 0.4), by - h * Math.sin(ang - 0.4)], p2 = [bx - h * Math.cos(ang + 0.4), by - h * Math.sin(ang + 0.4)];
    g += `<line x1="${ax1}" y1="${ay1}" x2="${bx}" y2="${by}" stroke="${v.color || COLORS[1]}" stroke-width="2.4"/>`;
    g += `<polygon points="${bx},${by} ${p1.join(",")} ${p2.join(",")}" fill="${v.color || COLORS[1]}"/>`;
    if (v.label) g += `<text x="${(ax1 + bx) / 2 + 6}" y="${(ay1 + by) / 2 - 6}" font-size="12" font-weight="700">${escT(v.label)}</text>`;
  }
  for (const [x, y] of spec.scatter || []) g += `<circle cx="${sx(x)}" cy="${sy(y)}" r="3.6" fill="#1f2a44"/>`;
  for (const pt of spec.points || []) {
    g += `<circle cx="${sx(pt.x)}" cy="${sy(pt.y)}" r="4.2" fill="${pt.open ? "#fff" : "#c0392b"}" stroke="#c0392b" stroke-width="1.6"/>`;
    if (pt.label) g += `<text x="${sx(pt.x) + 7}" y="${sy(pt.y) - 7}" font-size="12" font-weight="700" fill="#c0392b">${escT(pt.label)}</text>`;
  }
  return `<svg class="graph" viewBox="0 0 ${W} ${W}" role="img" aria-label="${escT(spec.label || "Coordinate graph")}">${g}</svg>`;
}

/**
 * A labelled triangle as an SVG string. spec = { pts?: [[x, y] ×3] (any units, y up), names?: ["A", "B", "C"],
 * sides?: { AB?, BC?, CA? }, angles?: { A?, B?, C? }, right?: "A" | "B" | "C", label? }. Labels are text.
 */
export function triangle(spec = {}) {
  const names = spec.names || ["A", "B", "C"];
  const raw = spec.pts || (spec.right ? [[0, 0], [6, 0], [0, 4]] : [[0, 0], [7, 0], [2.6, 4.4]]);
  // Put the right angle (if any) at the vertex it names: rotate the default so that vertex is at the corner.
  let pts = raw;
  if (!spec.pts && spec.right) { const k = names.indexOf(spec.right); pts = [0, 1, 2].map((i) => raw[(i - k + 3) % 3]); }
  const W = 320, H = 240, P = 34;
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((W - 2 * P) / (maxX - minX || 1), (H - 2 * P) / (maxY - minY || 1));
  const at = pts.map(([x, y]) => [P + (x - minX) * k + ((W - 2 * P) - (maxX - minX) * k) / 2, H - P - (y - minY) * k]);
  const cx = (at[0][0] + at[1][0] + at[2][0]) / 3, cy = (at[0][1] + at[1][1] + at[2][1]) / 3;
  const away = ([x, y], d) => { const dx = x - cx, dy = y - cy, L = Math.hypot(dx, dy) || 1; return [x + (dx / L) * d, y + (dy / L) * d]; };
  const text = (x, y, t, extra = "", size = 13) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" text-anchor="middle" dominant-baseline="middle" ${extra}>${escT(t)}</text>`;
  let g = `<polygon points="${at.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="#eef3fb" stroke="${COLORS[0]}" stroke-width="2.4"/>`;
  at.forEach((q, i) => { const [x, y] = away(q, 16); g += text(x, y, names[i], 'font-weight="700"'); });
  const sideKey = [[0, 1], [1, 2], [2, 0]];
  for (const [i, j] of sideKey) {
    const lab = (spec.sides || {})[names[i] + names[j]] ?? (spec.sides || {})[names[j] + names[i]];
    if (lab == null) continue;
    const m = [(at[i][0] + at[j][0]) / 2, (at[i][1] + at[j][1]) / 2];
    const [x, y] = away(m, 18);
    g += text(x, y, lab, 'fill="#1f2a44"');
  }
  at.forEach((q, i) => {
    const lab = (spec.angles || {})[names[i]];
    if (lab == null) return;
    const [x, y] = [q[0] + (cx - q[0]) * 0.3, q[1] + (cy - q[1]) * 0.3];
    g += text(x, y, lab, 'fill="#c0392b"', 12);
  });
  if (spec.right) {
    const i = names.indexOf(spec.right);
    if (i >= 0) {
      const q = at[i], u = at[(i + 1) % 3], v = at[(i + 2) % 3];
      const unit = (a) => { const dx = a[0] - q[0], dy = a[1] - q[1], L = Math.hypot(dx, dy) || 1; return [dx / L * 12, dy / L * 12]; };
      const [a, b] = [unit(u), unit(v)];
      g += `<path d="M${(q[0] + a[0]).toFixed(1)},${(q[1] + a[1]).toFixed(1)} L${(q[0] + a[0] + b[0]).toFixed(1)},${(q[1] + a[1] + b[1]).toFixed(1)} L${(q[0] + b[0]).toFixed(1)},${(q[1] + b[1]).toFixed(1)}" fill="none" stroke="#1f2a44" stroke-width="1.5"/>`;
    }
  }
  return `<svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(spec.label || "Triangle " + names.join(""))}">${g}</svg>`;
}

/** Any question figure: { graph: spec }, { tri: spec }, or a named figure ("transversal", "grid"). */
export function figureHtml(fig) {
  if (!fig) return "";
  if (typeof fig === "object") return fig.graph ? graph(fig.graph) : fig.tri ? triangle(fig.tri) : "";
  return FIGURES[fig] ? FIGURES[fig]() : "";
}

/** Four graphs to pick from, labelled A–D. */
export function graphChoices(specs) {
  return `<div class="choice-grid">${specs.map((s, i) => {
    const L = "ABCD"[i];
    return `<button type="button" class="choice" data-choice="${L}"><span class="choice-letter">${L}</span>${graph(s)}</button>`;
  }).join("")}</div>`;
}
