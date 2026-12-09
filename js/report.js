// The parent-teacher conference report (Grown-ups area, behind the parent PIN).
// Pure: no DOM, no storage, no network, no AI. Built by fixed rules from the child's activity log, so
// every sentence points at something that was recorded. Wording rule: the child's name, never he/she.
//
// conferenceReport({ name, from, to, entries, earlier, info, units, logSince, helpSince, today })
//   entries   log entries from `from` to `to` (see store.js: { sid, d, ts, kind, mode, unitId, tier, q, a,
//             head, given, tries, correct, why, override?, hints?, scratch?, self? })
//   earlier   log entries from the same length of time just before `from` (for comparison)
//   info(id)  { label: "MDM4U-3", title, course: "Grade 12 Data Management (MDM4U)", explain: {q, a}, key: [..], tips: [..] }
//   units     the child's unit records { [id]: { confidence?, best?, sessions: [...] } }
//   helpSince the day hints and scratchpad use started being recorded (null if never)
// Returns { title, sections: [{ h, html, text }], short: boolean }.

const TIER = { 1: "warm-up", 2: "core", 3: "challenge" };
const LEVEL = { 1: "Level 1", 2: "Level 2", 3: "Level 3", 4: "Level 4" };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = (s) => { const [y, m, d] = s.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
/** Plain text of a question or answer (strips the app's markup), shortened for a report line. */
export const plainText = (x, max = 170) => {
  let s = typeof x === "string" ? x : x?.code ? "(a code question)" : JSON.stringify(x ?? "");
  s = s.replace(/<sup>(.*?)<\/sup>/g, "^$1").replace(/<sub>(.*?)<\/sub>/g, "$1").replace(/<[^>]+>/g, "").replace(/\*\*/g, "")
    .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
};
/** What she typed, exactly (no markup stripping: "x<3" must stay "x<3"), shortened. */
const typedText = (x, max = 60) => { const s = String(x ?? "").replace(/\s+/g, " ").trim(); return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s; };
const n = (k, w, ws = `${w}s`) => `${k} ${k === 1 ? w : ws}`;
const times = (k) => (k === 1 ? "once" : k === 2 ? "twice" : `${k} times`);
const PRONOUN = /\b(she|her|hers|herself|he|him|his|himself)\b/i;
/** The first lesson line with no he/she in it (lesson text is written about the student). */
const safe = (list) => (list || []).find((t) => !PRONOUN.test(plainText(t, 400))) || "";
const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
const uniq = (a) => [...new Set(a.filter(Boolean))];

/** How an answer was reached. */
export function outcome(e) {
  if (e.why === "Skipped") return "skipped";
  if (!e.correct) return "missed";
  if (e.override) return "claimed";
  if ((e.hints || 0) > 0) return "hinted";
  if ((e.tries?.length || 1) > 1) return "retry";
  return "alone";
}
/** The explain-it questions she marks herself (her own words are in `given`). */
// Entries from before v22 have no `hints` field and no `self` flag: their explain-it questions are headed "Think about it".
const isSelf = (e) => !!(e.self ?? (!("hints" in e) && (e.head === "Think about it" || (!e.head && typeof e.a === "string" && e.a.length > 80 && (e.tries?.length || 0) <= 1 && !e.why))));
const blankSelf = (e) => isSelf(e) && !String(e.given ?? "").trim();
/** Right on the first try (hint or not): the measure that works for days before hints were recorded too. */
const firstTry = (e) => e.correct && !e.override && (e.tries?.length || 1) <= 1 && e.why !== "Skipped";
const hintsKnown = (e) => "hints" in e;

/** Group machine-marked entries by skill: unit + question type. */
function skills(entries, info) {
  const m = new Map();
  for (const e of entries) {
    if (isSelf(e) || !e.unitId) continue;
    const key = `${e.unitId}|${e.head || ""}`;
    if (!m.has(key)) {
      const u = info(e.unitId) || {};
      m.set(key, { key, unitId: e.unitId, unit: u, name: e.head || u.title || "Mixed questions", items: [] });
    }
    m.get(key).items.push(e);
  }
  for (const s of m.values()) {
    s.items.sort((a, b) => a.ts - b.ts);
    const c = { alone: 0, retry: 0, hinted: 0, claimed: 0, missed: 0, skipped: 0 };
    s.items.forEach((e) => c[outcome(e)]++);
    s.c = c;
    s.n = s.items.length;
    s.sessions = uniq(s.items.map((e) => e.sid)).length;
    s.days = uniq(s.items.map((e) => e.d)).length;
    s.tiers = uniq(s.items.map((e) => e.tier)).sort();
    s.aloneTiers = uniq(s.items.filter((e) => outcome(e) === "alone").map((e) => e.tier)).sort();
    s.tests = s.items.filter((e) => e.mode === "test");
    s.label = `${s.name}${s.unit.label ? ` (${s.unit.label} ${s.unit.title})` : ""}`;
    s.trouble = c.missed + c.skipped + 0.5 * (c.retry + c.hinted);
  }
  return [...m.values()];
}
const strength = (s) => {
  if (s.c.alone >= 3 && s.sessions >= 2 && s.c.alone / s.n >= 0.75) return "consistent";
  if (s.c.alone >= 2) return "some";
  return s.c.alone === 1 ? "once" : "";
};
const example = (e) => `“${plainText(e.q)}”`;
const typed = (e, first = false) => {
  const v = first && e.tries?.length ? e.tries[0] : e.given;
  return String(v ?? "").trim() ? `“${typedText(v)}”` : "no answer";
};

/** Everything in the period at a glance: counts by outcome. */
function totals(entries) {
  const t = { all: 0, alone: 0, retry: 0, hinted: 0, claimed: 0, missed: 0, skipped: 0, self: 0 };
  t.first = 0; t.unknown = 0;
  for (const e of entries) { if (isSelf(e)) { if (!blankSelf(e)) t.self++; continue; } t.all++; t[outcome(e)]++; if (firstTry(e)) t.first++; if (!hintsKnown(e)) t.unknown++; }
  t.days = uniq(entries.map((e) => e.d)).length;
  t.sessions = uniq(entries.map((e) => e.sid)).length;
  return t;
}

export function conferenceReport({ name, from, to, entries = [], earlier = [], info = () => null, units = {}, logSince = null, helpSince = null }) {
  const who = name || "Your child";
  const byTime = (a) => [...a].sort((x, y) => (x.ts || 0) - (y.ts || 0));
  entries = byTime(entries); earlier = byTime(earlier);
  const sk = skills(entries, info), skE = skills(earlier, info), T = totals(entries), TE = totals(earlier);
  const courses = uniq(sk.map((s) => s.unit.course));
  const helpKnown = helpSince && helpSince <= to;
  const helpNote = helpKnown && helpSince > from ? ` Hints and scratchpad use are recorded from ${longDate(helpSince)}.` : "";
  const short = T.all < 15;
  const out = [];
  const tidy = (x) => x.replace(/([.?!])”\./g, "$1”");
  const add = (h, parts) => { const ps = parts.filter(Boolean).map(tidy); out.push({ h, html: ps.join(""), text: ps.map(toText).join("\n") }); };
  const P = (s) => `<p>${s}</p>`, LI = (a) => (a.length ? `<ul>${a.map((s) => `<li>${s}</li>`).join("")}</ul>` : "");

  const header = `${who}${courses.length ? ` · ${courses.join(", ")}, Ontario curriculum` : ""} · Work reviewed ${longDate(from)} to ${longDate(to)}`;

  if (!T.all && !T.self) {
    add("No recorded work in this period", [P(`There is no recorded practice for ${esc(who)} from ${longDate(from)} to ${longDate(to)}${logSince && logSince > from ? ` (detailed answers are kept from ${longDate(logSince)})` : ""}.`),
      P(`To give a useful review, about three short sessions a week for two weeks would help: one unit practice and one Daily 10 each time. Then build this report again.`)]);
    return { title: "Parent-teacher conference report", header, sections: out, short: true };
  }

  // A support need is a pattern, not one slip: 2+ misses, or at least a quarter not solved alone.
  const needs = sk.filter((s) => s.trouble >= 1 && (s.c.missed + s.c.skipped >= 2 || (s.n - s.c.alone) / s.n >= 0.25)).sort((a, b) => b.trouble - a.trouble || b.n - a.n).slice(0, 3);
  const RANK = { consistent: 0, some: 1, once: 2 };
  const strong = sk.filter((s) => strength(s) && !needs.includes(s)).sort((a, b) => RANK[strength(a)] - RANK[strength(b)] || b.c.alone - a.c.alone || b.n - a.n);
  const prevByKey = new Map(skE.map((s) => [s.key, s]));

  // 1. Summary
  {
    const best = strong[0], top = needs[0];
    const change = (() => {
      if (TE.all < 10) return null;
      // Hints weren't recorded in part of either period: compare "right on the first try" instead of "alone".
      const blind = T.unknown || TE.unknown, what = blind ? "right on the first try" : "solved alone";
      const now = pct(blind ? T.first : T.alone, T.all), then = pct(blind ? TE.first : TE.alone, TE.all);
      const note = blind ? " (Hints weren't recorded for all of these days, so this compares answers right on the first try.)" : "";
      if (Math.abs(now - then) < 10) return `About as many questions were ${what} as in the period before (${now}% now, ${then}% then).${note}`;
      return now > then ? `More questions are being ${what} than in the period before: ${now}% now, up from ${then}%.${note}`
        : `Fewer questions were ${what} than in the period before: ${now}% now, down from ${then}%. The questions may also be harder now; section 5 compares like with like.${note}`;
    })();
    add("1. What I would tell you at a parent-teacher conference", [
      P(`${esc(who)} answered ${n(T.all, "question")} over ${n(T.days, "day")} and ${n(T.sessions, "session")}${T.self ? `, and wrote ${n(T.self, "explanation")}` : ""}. ${T.alone} of the ${T.all} were right on the first try with no help.${helpNote}`),
      best ? P(`<b>A strength:</b> ${esc(best.label)}. ${esc(who)} solved ${best.c.alone} of ${best.n} of these alone${best.sessions > 1 ? ` across ${n(best.sessions, "session")}` : ""}.`) : "",
      change ? P(`<b>What has changed:</b> ${change}`) : P(`<b>What has changed:</b> there isn't enough earlier work to compare with yet.`),
      top ? P(`<b>The priority now:</b> ${esc(top.label)}. ${top.c.missed ? `${top.c.missed} of ${top.n} weren't solved` : `${top.c.retry + top.c.hinted} of ${top.n} needed a second try or a hint`}. ${priorityEffect(top)}`) : P(`<b>The priority now:</b> nothing stands out as a difficulty in this period. The next step is to keep moving to new units and harder levels.`),
    ]);
  }

  // 2. On their own
  {
    const lines = strong.slice(0, short ? 3 : 5).map((s) => {
      const e = s.items.find((x) => outcome(x) === "alone");
      const kind = strength(s) === "consistent" ? `<b>Consistently:</b> ${s.c.alone} of ${s.n} alone, over ${n(s.sessions, "session")}`
        : strength(s) === "some" ? `${s.c.alone} of ${s.n} alone${s.sessions === 1 ? ", all in one session, so worth seeing again" : ""}`
        : `Once (${s.c.alone} of ${s.n}): a good sign, not yet a pattern`;
      const fresh = !prevByKey.has(s.key) && outcome(s.items[0]) === "alone" ? ` <b>New:</b> this type of question hadn't come up before, and ${esc(who)} solved the first one alone.` : "";
      const hard = s.aloneTiers.includes(3) ? ` Solved at the challenge level too.` : "";
      const test = s.tests.filter((x) => x.correct).length ? ` ${s.tests.filter((x) => x.correct).length} of these were in Test myself, with no hints available.` : "";
      return `<b>${esc(s.label)}.</b> ${kind}. For example ${esc(example(e))}: answered ${esc(typed(e))}.${hard}${fresh}${test}`;
    });
    add("2. What " + esc(who) + " can do on their own", [
      lines.length ? LI(lines) : P(T.alone ? `${T.alone} ${T.alone === 1 ? "question was" : "questions were"} solved alone, but no type of question has been solved alone often enough yet to call it secure.` : `No question was solved on the first try without help in this period yet.`),
      T.unknown && lines.length ? P(`<span class="muted">Hints weren't recorded before ${helpSince ? longDate(helpSince) : "this version of the app"}, so for those days “alone” means right on the first try.</span>`) : "",
      lines.length ? P(`<span class="muted">“Alone” means right on the first try, with no hint and without marking it right by hand.</span>`) : "",
    ]);
  }

  // 3. Needs support
  {
    const blocks = needs.map((s) => {
      const miss = s.items.filter((e) => outcome(e) !== "alone");
      const e = miss.find((x) => outcome(x) === "missed") || miss[0];
      const whys = uniq(miss.map((x) => x.why).filter((w) => w && w !== "Skipped"));
      const helped = s.items.map((x, i) => ({ x, prev: s.items[i - 1] })).filter(({ x, prev }) => prev && outcome(prev) === "missed" && outcome(x) === "alone").length;
      const pattern = miss.length === 1 ? "This happened once, so it may have been a slip." : `This showed up in ${miss.length} of ${s.n} questions${s.sessions > 1 ? `, over ${n(s.sessions, "session")}` : ", in one session"}.`;
      const reached = [s.c.missed && `${s.c.missed} not solved`, s.c.retry && `${s.c.retry} right on the second try`, s.c.hinted && `${s.c.hinted} right after a hint`, s.c.claimed && `${s.c.claimed} marked right by ${esc(who)} (“I typed it differently”)`, s.c.skipped && `${s.c.skipped} skipped`, s.c.alone && `${s.c.alone} solved alone`].filter(Boolean).join(", ");
      const suggests = whys.length
        ? `The app recognised ${whys.length === 1 ? "a common mistake" : "these common mistakes"}: ${whys.slice(0, 2).map((w) => `“${esc(plainText(w, 140))}”`).join(" and ")}. That may point to the cause, but it's a hypothesis until it shows up again.`
        : `The answers alone don't show the cause. The app only records the final answer, not the working.`;
      const help = [helped && `after a miss and the worked steps, the next question of this type was solved alone ${times(helped)}`,
        s.c.retry && `the app's message after a first wrong answer led to the right answer ${times(s.c.retry)}`,
        s.c.hinted && `hints led to the right answer ${times(s.c.hinted)}`,
        helpKnown && s.items.some((x) => x.scratch) && `the scratchpad was used on ${s.items.filter((x) => x.scratch).length} of these questions`].filter(Boolean);
      const check = `Ask ${esc(who)} to talk through ${e ? esc(example(e)) : "one of these questions"} before writing anything. Listen for the first step${safe(s.unit.key) ? `, which should use this idea: “${esc(plainText(safe(s.unit.key), 150))}”` : ""}.`;
      return `<h4>${esc(s.label)}</h4>${LI([
        e ? `<b>What happened:</b> the question asked ${esc(example(e))}. ${esc(who)} answered ${esc(typed(e, true))}${(e.tries?.length || 0) > 1 ? (typedText(e.tries[0]) === typedText(e.given) ? " both times" : `, then ${esc(typed(e))}`) : ""}; the answer is “${esc(plainText(e.a, 60))}”.` : "",
        `<b>Once or a pattern:</b> ${pattern} Of ${s.n}: ${reached}.`,
        `<b>What it may suggest:</b> ${suggests}`,
        help.length ? `<b>What helped:</b> ${help.join("; ")}.` : `<b>What helped:</b> nothing recorded yet${helpKnown ? "" : " (hints weren't being recorded in this period)"}.`,
        `<b>What I'd check next:</b> ${check}`,
      ].filter(Boolean))}`;
    });
    add(`3. Where ${esc(who)} still needs support`, [blocks.length ? blocks.join("") : P(`No question type caused repeated trouble in this period.`)]);
  }

  // 4. Approach
  if (!short || T.self) {
    const firstWrong = entries.filter((e) => !isSelf(e) && !e.override && (e.tries?.length || 0) >= 2);
    const fixed = firstWrong.filter((e) => e.correct && !e.hints).length;
    const self = [...new Map(entries.filter((e) => isSelf(e) && !blankSelf(e)).map((e) => [plainText(e.q), e])).values()].slice(-2);
    const hinted = entries.filter((e) => !isSelf(e) && (e.hints || 0) > 0);
    const conf = Object.entries(units).filter(([id, r]) => r?.confidence && info(id)).slice(0, 4)
      .map(([id, r]) => `${esc(info(id).label)} ${esc(info(id).title)}: “${LEVEL[r.confidence]}”${r.best ? ` (best score ${r.best.s}/${r.best.t})` : ""}`);
    add(`4. How ${esc(who)} approaches maths`, [LI([
      firstWrong.length ? `<b>Correcting mistakes:</b> after a first wrong answer and the app's message, ${esc(who)} fixed it on the second try in ${fixed} of ${firstWrong.length} cases.` : "",
      helpKnown ? (hinted.length ? `<b>Using hints:</b> hints were opened on ${n(hinted.length, "question")}, and ${hinted.filter((e) => e.correct).length} of those then ended right.` : `<b>Using hints:</b> no hints were opened in this period.`) : `<b>Using hints:</b> not recorded in this period.`,
      helpKnown && entries.some((e) => e.scratch) ? `<b>Drawing or writing it out:</b> the scratchpad was opened on ${n(entries.filter((e) => e.scratch).length, "question")}.` : "",
      T.claimed ? `<b>Checking the marking:</b> ${esc(who)} marked ${n(T.claimed, "answer")} right with “I was right (I typed it differently)”. Worth looking at these together in Search progress.` : "",
      self.length ? `<b>Explaining a strategy:</b> ${self.map((e) => `asked ${esc(example(e))}, ${esc(who)} wrote: “${esc(typedText(e.given, 220))}”`).join("; ")}.` : `<b>Explaining a strategy:</b> no written explanations in this period.`,
      conf.length ? `<b>How ${esc(who)} rated their own understanding</b> (the app asks after each unit): ${conf.join("; ")}.` : "",
    ].filter(Boolean)), P(`<span class="muted">The app doesn't record feelings beyond these ratings, so I haven't guessed at confidence or frustration.</span>`)]);
  }

  // 5. Progress
  {
    const both = sk.filter((s) => prevByKey.has(s.key) && s.n >= 2 && prevByKey.get(s.key).n >= 2);
    const lines = both.slice(0, 5).map((s) => {
      const p = prevByKey.get(s.key);
      const tn = s.tiers.map(Number).filter(Boolean), tp = p.tiers.map(Number).filter(Boolean);
      const higher = tn.length && tp.length && Math.max(...tn) > Math.max(...tp);
      return `<b>${esc(s.label)}:</b> ${s.c.alone} of ${s.n} alone now, ${p.c.alone} of ${p.n} before${higher ? `, and now at a harder level (${TIER[Math.max(...tn)]})` : ""}.`;
    });
    const stale = uniq(skE.map((s) => s.unitId)).filter((id) => !sk.some((s) => s.unitId === id)).map((id) => info(id)).filter(Boolean);
    add("5. Progress since the last review", [
      TE.all < 10 ? P(`There are only ${n(TE.all, "recorded question")} in the ${n(dayCount(from, to), "day")} before ${longDate(from)}, so there isn't enough to judge progress yet. Another few weeks of practice on the same units will make this section useful.`)
        : P(`Overall: ${T.alone} of ${T.all} alone now (${pct(T.alone, T.all)}%), ${TE.alone} of ${TE.all} in the period before (${pct(TE.alone, TE.all)}%).`),
      lines.length ? LI(lines) : TE.all >= 10 ? P(`Different question types were practised in the two periods, so like-for-like comparisons aren't possible yet.`) : "",
      stale.length ? P(`Practised before but not recently: ${stale.map((u) => `${esc(u.label)} ${esc(u.title)}`).join(", ")}.`) : "",
    ]);
  }

  // 6. Next two weeks
  {
    const pool = needs.length ? needs : strong.filter((s) => !s.aloneTiers.includes(3));
    const pri = pool.filter((s, i) => pool.findIndex((x) => x.unitId === s.unitId) === i).slice(0, short ? 1 : 2);
    add("6. What we'll work on in the next two weeks", [pri.length ? LI(pri.map((s) => `<b>${esc(s.label)}.</b> Goal: 4 of 5 of these questions right on the first try with no hint${needs.includes(s) ? "" : ", at the challenge level"}. How: practise ${s.unit.label ? `unit ${esc(s.unit.label)}` : "this unit"} two or three times a week; the app starts at the level ${esc(who)} reached and moves up after two right in a row, and missed questions come back in My Mistakes and the Daily 10. Independent success looks like: the right answer first time, with the working on the scratchpad, without opening a hint. How we'll check: at the end of the two weeks, use <b>Test myself</b> on this unit. It has no hints and new numbers, so it shows whether the skill holds up in a fresh question.`))
      : P(`Keep going with the next unit on the Home screen. There's nothing to fix first.`)]);
  }

  // 7. Home
  {
    const pick = [...needs, ...strong, ...sk].find((x) => x.unit?.explain) || needs[0] || strong[0] || sk[0];
    const u = pick?.unit || {};
    const listen = u.explain && !PRONOUN.test(plainText(u.explain.a, 400)) ? plainText(u.explain.a, 260) : plainText(safe(u.key), 260);
    const ask = u.explain ? `ask “${esc(plainText(u.explain.q, 220))}”` : u.example?.[0] ? `show ${esc(who)} this worked example and ask what each step does: “${esc(plainText(u.example[0], 200))}”` : `ask ${esc(who)} to show you how one recent question was solved`;
    const tip = safe(u.tips);
    add("7. How you can help at home", [
      P(`About 5 to 10 minutes, no worksheets needed.`),
      LI([
        `<b>Talk it through:</b> ${ask}${ask.endsWith("”") ? "" : "."} Let ${esc(who)} explain out loud, using paper or whatever is on the table.${listen ? ` <b>Listen for:</b> ${esc(listen)}` : ""}`,
        tip ? `<b>From this unit's notes for grown-ups:</b> ${esc(plainText(tip, 260))}` : "",
        `<b>If ${esc(who)} gets stuck:</b> “What do you already know, and what are you trying to find?” Then wait. Silence is fine.`,
      ].filter(Boolean)),
    ]);
  }

  // Closing question
  {
    const e = [...entries].reverse().find((x) => !isSelf(x) && outcome(x) === "alone") || entries[entries.length - 1];
    if (e) add("A question to ask", [P(`“You practised ${e.head ? `“${esc(e.head)}” questions` : "questions"} recently, like this one: ${esc(plainText(e.q, 120))} How would you explain the first step to someone who has never seen one?”`)]);
  }

  if (short) add("About this report", [P(`This is a shorter report because there are only ${n(T.all, "marked question")} in this period. About three sessions a week for two weeks, mixing unit practice, Daily 10 and one Test myself, would give enough evidence for a fuller review.`)]);
  return { title: "Parent-teacher conference report", header, sections: out, short };
}

function priorityEffect(s) {
  return s.unit.title ? `It matters because later questions in ${s.unit.title} build on it, so getting it secure makes the harder levels possible.`
    : "Getting it secure makes the harder levels possible.";
}
const dayCount = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5) + 1;
function toText(html) {
  return html.replace(/<li>/g, "\n• ").replace(/<h4>/g, "\n").replace(/<\/(p|h4|ul)>/g, "\n").replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
}

/** The whole report as plain text (for Copy). */
export const reportText = (r) => [r.title, r.header, "", ...r.sections.map((s) => `${toText(s.h)}\n${s.text}\n`)].join("\n");
