// Coach Owl: a friendly virtual teacher. No AI and nothing online: every message comes from
// rules in this file, using only the progress already stored on this device.
import { state, save, today, streak, unitLevel, openMistakes } from "./store.js";
import { isDue } from "./adapt.js";

export const OWL = "\u{1F989}";
export const DAILY_GOAL = 10; // questions per day
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ------------------------------------------------------------------ what the coach says
const SAY = {
  correct: ["Correct! \u{1F389}", "Nice work!", "You got it!", "Great thinking!", "Yes! That's right.", "Spot on!"],
  run3: ["3 in a row! You're warming up \u{1F525}", "Three right in a row. You've got the hang of this!"],
  run5: ["5 in a row! You're on fire \u{1F525}", "Five straight! Your practice is paying off."],
  run10: ["10 in a row! That's mastery \u{1F3C6}", "Ten in a row! You could teach this."],
  retry: ["You fixed it! That's exactly how learning works \u{1F4AA}", "Second try, nailed it! Checking your work paid off.",
    "You didn't give up, and you got it. That's a real skill."],
  firstWrong: ["Not quite. Check your work and try once more.", "Almost there? Take another look and try again.",
    "Hmm, not yet. Have another go: you've got this."],
  reveal: ["That's OK. Mistakes help your brain grow. Let's look at how it works.", "This one was tricky. Read the steps, then you'll recognise it next time.",
    "No problem: now you've seen how to do it. It's saved in My Mistakes so you can try again."],
  revealNoSteps: ["That's OK. Mistakes help your brain grow. Compare the answer with yours: where did they split?",
    "No problem. It's saved in My Mistakes so you can try again. Tap 💡 Hint next time for the key idea.",
    "Tricky one! Look at the answer, then re-read the worked example in the Learn tab."],
  struggle: ["Let's slow down for a moment. Tough questions are where the learning happens.",
    "These are tricky! Even good mathematicians get stuck. Let's try a different approach."],
  empty: "Type an answer first. Use the symbol buttons for ×, √, ^ and more.",
};
export const say = (k) => (Array.isArray(SAY[k]) ? pick(SAY[k]) : SAY[k]);

export function runMessage(run) {
  if (run === 10 || (run > 10 && run % 10 === 0)) return say("run10");
  if (run === 5) return say("run5");
  if (run === 3) return say("run3");
  return null;
}

export function doneMessage(lv, score, total) {
  if (lv >= 4) return pick(["Amazing! You really know this. Try the next unit, or teach it to someone!", "Outstanding. You've mastered this one!"]);
  if (lv === 3) return pick(["Great work! You've got it. A bit more practice and you'll own it.", "Solid! You understand this. Redo the misses to make it stick."]);
  if (lv === 2) return pick(["You're getting there! Look at the ones you missed, then practise again. You'll improve fast.",
    "Good effort. Read the Learn tab once more, then try again. Each round gets easier."]);
  return pick([`You answered ${score} of ${total}. That's a start! Go back to the Learn tab, read the worked example, then try again. Every try makes your brain stronger.`,
    "This one is still new, and that's OK. Read the lesson, use the scratchpad, and try again. You'll get there."]);
}

// ------------------------------------------------------------------ daily goal + stats
export const todayCount = () => state.coach.byDay[today()] || 0;

/** Record one answered question. Returns badges newly earned by it. */
export function recordAnswer({ correct, secondTry, run }) {
  const c = state.coach;
  c.byDay[today()] = (c.byDay[today()] || 0) + 1;
  if (correct) c.correct++;
  if (correct && secondTry) c.retries++;
  if (run > c.bestRun) c.bestRun = run;
  const days = Object.keys(c.byDay).sort();
  if (days.length > 60) days.slice(0, days.length - 60).forEach((d) => delete c.byDay[d]); // keep it small
  save();
  return checkBadges();
}

export function goalRing(size = 64) {
  const n = Math.min(todayCount(), DAILY_GOAL), r = 26, len = 2 * Math.PI * r;
  const done = todayCount() >= DAILY_GOAL;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 64 64" aria-label="${todayCount()} of ${DAILY_GOAL} questions today">
    <circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--line)" stroke-width="7"/>
    <circle cx="32" cy="32" r="${r}" fill="none" stroke="${done ? "var(--green)" : "var(--blue)"}" stroke-width="7" stroke-linecap="round"
      stroke-dasharray="${(len * n) / DAILY_GOAL} ${len}" transform="rotate(-90 32 32)"/>
    <text x="32" y="37" text-anchor="middle" font-size="15" font-weight="800" fill="var(--ink)">${done ? "✓" : `${n}/${DAILY_GOAL}`}</text></svg>`;
}

// ------------------------------------------------------------------ badges
const goalDays = () => Object.values(state.coach.byDay).filter((n) => n >= DAILY_GOAL).length;
export const BADGES = [
  { id: "first", icon: "\u{1F331}", name: "First Steps", how: "Answer your first question", test: () => state.coach.correct + Object.keys(state.mistakes).length > 0 },
  { id: "goal1", icon: "\u{1F3AF}", name: "Goal Getter", how: `Answer ${DAILY_GOAL} questions in one day`, test: () => goalDays() >= 1 },
  { id: "goal5", icon: "\u{1F4C5}", name: "Habit Builder", how: "Reach the daily goal on 5 days", test: () => goalDays() >= 5 },
  { id: "streak3", icon: "\u{1F525}", name: "On a Roll", how: "Practise 3 days in a row", test: () => streak() >= 3 },
  { id: "streak7", icon: "\u{1F31F}", name: "Week Warrior", how: "Practise 7 days in a row", test: () => streak() >= 7 },
  { id: "run5", icon: "⚡", name: "Hot Streak", how: "Get 5 right in a row", test: () => state.coach.bestRun >= 5 },
  { id: "run10", icon: "\u{1F3C6}", name: "Unstoppable", how: "Get 10 right in a row", test: () => state.coach.bestRun >= 10 },
  { id: "retry10", icon: "\u{1F4AA}", name: "Never Give Up", how: "Fix 10 answers on your second try", test: () => state.coach.retries >= 10 },
  { id: "fixer", icon: "\u{1F527}", name: "Mistake Fixer", how: "Fix 10 questions from My Mistakes", test: () => state.coach.fixed >= 10 },
  { id: "unit3", icon: "\u{1F393}", name: "Got It!", how: "Reach Level 3 in any unit", test: () => Object.keys(state.units).some((id) => unitLevel(id) >= 3) },
  { id: "five3", icon: "\u{1F4DA}", name: "Five Units Strong", how: "Reach Level 3 in 5 units", test: () => Object.keys(state.units).filter((id) => unitLevel(id) >= 3).length >= 5 },
  { id: "found", icon: "\u{1F9F1}", name: "Strong Foundations", how: "Reach Level 3 in all 10 Foundations units",
    test: () => Array.from({ length: 10 }, (_, i) => unitLevel(`fu${i + 1}`)).every((l) => l >= 3) },
];

/** Award any badges whose rule is now met. Returns the newly earned ones. */
export function checkBadges() {
  const got = state.coach.badges, fresh = [];
  for (const b of BADGES) if (!got[b.id] && b.test()) { got[b.id] = today(); fresh.push(b); }
  if (fresh.length) save();
  return fresh;
}

export function badgeShelf() {
  const got = state.coach.badges;
  return `<div class="badges">${BADGES.map((b) => `<div class="badge ${got[b.id] ? "on" : ""}" title="${b.how}">
    <span class="bi">${got[b.id] ? b.icon : "\u{1F512}"}</span><b>${b.name}</b><small>${got[b.id] ? `Earned ${got[b.id]}` : b.how}</small></div>`).join("")}</div>`;
}

export const badgeToast = (list) => list.map((b) => `<div class="badge-toast">${b.icon} <b>New badge: ${b.name}!</b> <small>${b.how}</small></div>`).join("");

// ------------------------------------------------------------------ what to do next
/**
 * The single most useful next step, so she always knows what to do.
 * `ctx` supplies app helpers: { path: ordered units, title(u) }.
 */
export function nextStep({ path, title }) {
  const mist = openMistakes().length;
  if (!state.placement) return { href: "#/practice/placement", label: "Find my starting point", why: "20 quick questions so I can find the best place for you to start." };
  if (mist >= 5) return { href: "#/practice/mistakes", label: `Fix my mistakes (${mist})`, why: "Fixing mistakes is the fastest way to get better." };
  const due = Object.values(state.units).filter((r) => isDue(r, today())).length;
  if (due >= 2) return { href: "#/practice/daily", label: `Daily 10 with review (${due} units)`, why: "Time for a quick check on units you finished, so you keep what you learned." };
  const startIdx = Math.max(0, path.findIndex((u) => u.id === state.placement?.start));
  const target = path.slice(startIdx).find((u) => unitLevel(u.id) < 3) || path.find((u) => unitLevel(u.id) < 3);
  if (target) {
    const started = state.units[target.id]?.sessions.length;
    return { href: `#/u/${target.id}/${started ? "practice" : "learn"}`, label: `${started ? "Keep practising" : "Start"}: ${title(target)}`,
      why: started ? `You're at Level ${unitLevel(target.id)} here. Reach Level 3 to unlock the next step!` : "Read the lesson, then try the practice." };
  }
  return { href: "#/practice/final", label: "Grade 8 Final Mixed Review", why: "You've reached Level 3 everywhere. Show what you know!" };
}

export function greeting(name) {
  const h = new Date().getHours();
  const hi = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const n = todayCount(), s = streak();
  let line;
  if (n >= DAILY_GOAL) line = pick(["You've hit today's goal! Anything more is bonus brain power.", "Daily goal done! Proud of you."]);
  else if (n > 0) line = `${DAILY_GOAL - n} more question${DAILY_GOAL - n === 1 ? "" : "s"} to reach today's goal. You can do it!`;
  else if (s >= 2) line = `You're on a ${s}-day streak. Let's keep it going today!`;
  else if (state.days.length) line = pick(["Welcome back! A little practice every day makes a big difference.", "Ready for some math? Let's go!"]);
  else line = "I'm Coach Owl. I'll help you learn step by step. Let's start!";
  return `${hi}, ${name}! ${line}`;
}
