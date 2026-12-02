// Diagrams used by Grade 8 questions, drawn as SVG so they stay sharp on any tablet.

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
