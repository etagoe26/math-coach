# Math Coach

A tablet math app for a Grade 8 student. It covers the foundations first, then Grade 8 (Ontario), then the high-school courses on the university path: Grades 9, 10 and 11 so far, with Grade 12 to come. It runs in the browser, installs to the home screen, and works offline. All progress and notes stay on the device.

## What's in it

- **Learning path**
  - Foundations F1–F10: place value, operations, times tables, factors, fractions, decimals and percents, negative numbers, order of operations, and measurement. These questions are generated fresh every time.
  - Grade 8 Units 1–17, plus the Final Mixed Review. Each Grade 8 unit also has a question maker (`js/gen8.js`), so practice is fresh every time; the workbook questions are still there under "Workbook questions instead".
  - **Grade 9 (MTH1W, Ontario)**, Units 1–12, plus a Grade 9 Mixed Review. It stays locked until every Grade 8 unit reaches Level 3; once open it stays open. Each unit has a lesson (`js/g9.js`) and a question maker at 3 levels (`js/gen9.js`).
  - **Grade 10 (MPM2D, Ontario)**, Units 1–11 in 3 strands (Analytic Geometry, Quadratic Relations, Trigonometry), plus a Grade 10 Mixed Review. It stays locked until every Grade 9 unit reaches Level 3. Lessons in `js/g10.js`, question makers in `js/gen10.js`; trigonometry questions show the triangle and warn when the answer looks like the calculator was in radian mode.
  - **Grade 11 (MCR3U, Ontario)**, Units 1–10 in 4 strands (Characteristics of Functions, Exponential Functions, Discrete Functions, Trigonometric Functions), plus a Grade 11 Mixed Review. It stays locked until every Grade 10 unit reaches Level 3. Lessons in `js/g11.js`, question makers in `js/gen11.js`; money answers are to the nearest cent, and "simplify to one trig ratio" questions need a single ratio.
  - **Grade 12 Advanced Functions (MHF4U, Ontario)**, Units MHF4U-1 to MHF4U-9 in 4 strands (Polynomial and Rational Functions, Trigonometric Functions, Exponential and Logarithmic Functions, Characteristics of Functions), plus a Mixed Review. It stays locked until every Grade 11 unit reaches Level 3. Lessons in `js/mhf4u.js`, question makers in `js/genmhf4u.js`; trig answers are in radians, logs take a base with `log_2 8`, and rounded answers to 2 decimal places must match to the hundredth.
  - **Grade 12 Data Management (MDM4U, Ontario)**, Units MDM4U-1 to MDM4U-8 in 4 strands (Counting and Probability, Probability Distributions, Organization of Data for Analysis, Statistical Analysis), plus a Mixed Review. Like MHF4U, it opens once every Grade 11 unit reaches Level 3. Lessons in `js/mdm4u.js`, question makers in `js/genmdm4u.js`; counts can be typed as `8!`, `P(8, 3)` or `C(8, 3)`, exact probabilities in any form (`3/8`, `0.375`, `37.5%`), and normal-distribution answers accept z-table or calculator values. The culminating investigation is a project and isn't practised in the app.
  - **Grade 12 Calculus and Vectors (MCV4U, Ontario)**, Units MCV4U-1 to MCV4U-8 in 3 strands (Rate of Change, Derivatives and Their Applications, Geometry and Algebra of Vectors), plus a Mixed Review. It opens once every Grade 12 Advanced Functions unit reaches Level 3. Lessons in `js/mcv4u.js`, question makers in `js/genmcv4u.js`; derivatives can be typed with or without `f′(x) =` / `dy/dx =` in front, trig is marked in radians, vectors as `[a, b, c]` or `ai + bj + ck`, and 3-D lines and planes in any correct form.
  - On Home, the Grade 12 courses sit under one **Grade 12** heading, side by side on a wide screen, and opening them together shows one message.
  - **Answers checked as maths, not text** (`js/expr.js`, `js/answers.js`): any equivalent form counts (2(x+3) = 2x+6), with form rules when the question asks for one ("factored", "expanded", "slope-intercept", "exact"). Equations, solution sets, points, intervals and restrictions are understood. A math key row (x, ², ^, √, π, …) types into the answer box, and a live preview shows the answer as it will be read. Some questions show graphs (`graph()` in `js/figures.js`) or ask her to pick the matching graph.
- **Find my starting point**: 20 questions, 2 per Foundations unit. It recommends where to start.
- **Coach Owl 🦉, a virtual teacher with no AI.** Every message comes from rules in `js/coach.js`, so nothing leaves the device.
  - **Feedback that explains mistakes** (`diagnose()` in `js/checker.js`): a wrong sign, a misplaced decimal point, an upside-down fraction, an unsimplified answer, rounding the wrong way, a small arithmetic slip. Each Foundations question type also lists its own common mistakes ("traps"), such as adding before multiplying, or confusing perimeter with area.
  - **Step-by-step hints**: every Foundations question carries its own steps, shown one at a time. Every Grade 8 and Final Review question has its own steps too (`js/hints8.js`, written by hand), plus the common mistakes Coach Owl can name. A missed question shows "How to solve it".
  - **Fair marking**: short forms count ("bar", "scatter", "none", "same", "6 < x"), "About 207 m" accepts 207.24, and circle/cylinder answers accept the real π or rounding to 1 decimal. When the value is right but the form isn't (not simplified, not a mixed number, not scientific notation), Coach Owl says "Right amount! Now…" and lets her fix it with no wrong mark.
  - **Several children per tablet**: a "Who's practising?" picker, separate progress and notebook for each child, optional child PIN each, one parent PIN for all (`mathcoach.home` lists the children; the first child keeps the original `mathcoach.v1` key, so older data upgrades in place). Backups (version 2) hold every child; version 1 backups still restore into the current child.
  - **Data safety**: asks Chrome for persistent storage at start-up, records the last backup date, and reminds after 30 days.
  - **Questions that adapt** (`js/adapt.js`): every unit's practice has three levels: 🌱 warm-up, 📘 core and ⭐ challenge. 2 right in a row on the first try moves up a level; 2 missed in a row moves down. A new unit starts at warm-up, and next time it starts where the last session ended. Level 4 needs 2 challenge questions right (Level 3 needs 2 core ones), so easy questions alone can't earn a top level.
  - **Spaced review**: once a unit reaches Level 3 it comes back in the Daily 10 after 1 week, then 3 weeks, then 6 weeks. A missed review question brings it back in 3 days, and so does rating a unit 1 or 2 on "How well do I get it?". Home suggests "Daily 10 with review" when 2 or more units are due.
  - **Encouragement that reacts to her**: praise for 3, 5 and 10 right in a row; credit for fixing an answer on the second try; a calm "let's slow down" plan after 3 misses in a row.
  - **Motivation**: a daily goal of 10 questions with a progress ring, 12 badges, and a greeting on Home that always gives **one next step**.
- **Practice**:
  - one question at a time with instant checking
  - a second try, then the answer is shown
  - 💡 hints (the key idea and worked example)
  - a ✏️ handwriting scratchpad
  - a symbol keypad (× ÷ √ ^ π ≤ ≥)
  - self-checked "explain" questions
- **My Mistakes**: every missed question is saved until she gets it right. **Daily 10** mixes up to 3 mistakes, up to 3 review questions that are due, and questions from started units, picked more often from weak units and units she said she's unsure about, each at that unit's current level.
- **📝 Test myself** (its own tab): she picks one or more topics, 20 to 100 questions (in steps of 20), and a mode.
  - **Learning mode**: hints, instant marking, a second try, and questions that get harder or easier with her answers.
  - **Test mode**: no hints and no marks until the end, a mix of warm-up, core and challenge questions, a Skip button,
    then a score, time, a score per topic, and every question with her answer, the right answer and how to solve it.
  - Topics take turns in random order with no repeats. Every topic's question maker makes far more than 40 different questions (`tests.html` checks at least 40). Missed questions go to My Mistakes; recent tests are listed on the tab.
- **Notebook**: one place for notes in every subject. Cornell notes (cue column, handwriting area, summary), typed pages, blank pages, graph paper and dot paper.
  - **My Notebook icon**: long-press Math Coach on the home screen and drag "My Notebook" out. It opens a Notebook-only mode (`./?nb=1#/notebook`) with its own tabs (Notebook, Search, All pages), no lessons, practice prompts or streaks, and a "Math Coach ›" link back.
  - **Subjects and topics**: subject shelves that can be renamed and given a colour and cover emoji, then topic folders, then pages. "Today's class" starts a dated page in two taps. Math unit notes land on the Math shelf with the unit as the topic. A ❓ "Ask my teacher" flag collects confusing pages.
  - **Photos** from the camera or gallery, shrunk on the tablet (1600 px, JPEG), each with a "What does this show?" caption box. Photos live in their own IndexedDB store and are included in backups.
  - **Search** across titles, topics, cue columns, summaries, typed notes, vocabulary rows and photo captions, ignoring accents ("eleve" finds "élève"). Handwriting isn't searchable.
  - **Vocabulary pages** for languages: word · meaning · example sentence · note rows, with an optional handwriting area. Today's class offers one first for language subjects.
  - **Review**: each cue-column line and each vocabulary row (both ways) becomes a card. She writes her answer first, taps Show, and rates herself Got it / Nearly / Not yet. Boxes 1–5 come back after 1, 3, 7, 14 and 30 days; at most 15 cards a day, mixed across subjects. Feedback is progress only ("You remembered 8 of 10 today."), no points or streaks. Card schedules live in the child's state (`notebook.cards`), so backups carry them.
  - **Finish this page**: a same-day prompt for a Cornell page with no questions or summary yet; "Not now" hides it until tomorrow.
  - Works with finger or stylus. Once a stylus is used, fingers scroll instead of draw.
  - 5 pen colours, highlighter, eraser, undo.
  - Every unit has its own "My Notes" page.
- **Tools**: formula sheet, 12×12 times table, perfect squares, metric conversions, note-taking shortcuts.
- **PINs** (`js/lock.js`), stored on the device as salted SHA-256 hashes:
  - The **parent PIN** is set at first launch and guards the Grown-ups area. The area re-locks on leaving it or when the app goes to the background.
  - An optional **child PIN** locks the app when it opens and after 10 minutes in the background. The parent PIN also unlocks it.
  - After 5 wrong tries, the keypad locks for 30 seconds.
- **📊 Progress → Grown-ups area** (parent PIN):
  - **🔍 Search progress**: pick a child (or all children), a date or date range (or Today / This week / This month / Last 30 days), a topic, and "only mistakes". It shows every session that day (what it was, the mode, score, time) and, tapped open, every question with the answer given, the first try, the right answer and Coach Owl's note. Days with no practice are listed too. A Share button sends a plain-text summary. Answers are kept from the day v14 is first opened (`js/store.js` activity log, in IndexedDB, included in backups); earlier days show each unit session's score only.
  - progress by unit on the Ontario 1–4 levels, plus her own confidence ratings
  - teaching tips for each Grade 8 unit
  - her name, and PIN settings
  - backup and restore to a file, and reset

## Run it on this Mac

```bash
python3 -m http.server 8767 --directory .
```

Then open http://localhost:8767.

## Put it on the tablet

Installing to the home screen and working offline both need an **https** address. Any static host works, because the app is just files with no build step:

- **Netlify Drop** (app.netlify.com/drop): drag this folder in and you get an https link.
- **GitHub Pages**: push this folder to a repository and turn on Pages.

On the tablet, open the link:
- **iPad:** in Safari, tap Share → Add to Home Screen.
- **Android:** in Chrome, tap ⋮ → Install app.

After the first visit it works offline.

## Updating content

- Grade 8 content comes from the workbook generator in `../math-notes/make_full_year.py`. After editing it, re-export:

  ```bash
  <python-with-reportlab> tools/export_content.py ../math-notes/make_full_year.py js/content.js
  ```

- Foundations lessons and question generators live in `js/foundations.js`.
- After changing files, bump `VERSION` in `sw.js` so installed copies refresh their offline cache.

## Tests

Open `tests.html` in the browser. It checks the answer checker against about 80 typed-answer cases, the mistake diagnosis, the hint steps for every question type, and every model answer. It also runs each Foundations generator 300 times and verifies that every generated answer is accepted, and runs every Foundations and Grade 8 question maker 150 times at each of the 3 levels (answers accepted, hint steps present, no broken text, no trap that equals the answer, no "tidy it" nudge on a model answer). It also tests the level-up/level-down rules, the level caps and the review schedule.

Open `tests-hs.html` for the Grade 9+ engine: the expression parser and equivalence checker, every answer kind and form rule, graphs, the unlock rules, and every Grade 9, 10 and 11 maker (bank size, model answers accepted, traps, no repeats in a 100-question test).

For local testing only, `?dev=unlock` on localhost opens every grade for that page load without saving anything. `python3 tools/make_review.py g9 OUT.html` builds the parent review page of a course's lessons and sample questions.

## Files

| Path | What it does |
|---|---|
| `js/app.js` | Screens and routing |
| `js/practice.js` | Question flow, feedback, hints, results |
| `js/checker.js` | Answer matching (numbers, fractions, scientific notation, lists, coordinates, text) and mistake diagnosis |
| `js/coach.js` | Coach Owl: messages, daily goal, badges, next step |
| `js/hints8.js` | Step-by-step hints and common mistakes for every Grade 8 question. Kept apart from `content.js`, so re-exporting the workbook keeps them; if a workbook question changes, update its hint too (`tests.html` flags any that no longer match) |
| `js/foundations.js` | Foundations lessons and question generators (each takes a level: 1 warm-up, 2 core, 3 challenge) |
| `js/gen8.js` | Grade 8 question makers, one per unit, at 3 levels, with hint steps and common mistakes |
| `js/quiz.js` | Test myself (topic spread, level mix, no repeats) and the Grown-ups search (grouping by day and session, date ranges) |
| `js/install.js` | "Put Math Coach on the home screen" banner and card |
| `js/adapt.js` | Level up/down rules, level caps, spaced review dates and Daily 10 weighting |
| `js/content.js` | Grade 8 units (generated) |
| `js/ink.js` | Handwriting canvas and toolbar |
| `js/notebook.js` | Notebook page editor |
| `js/nbcore.js` | Notebook logic without screens: subjects, topic folders, search, photo sizes, backup plans, Grown-ups counts |
| `js/photos.js` | Notebook photos: pick, shrink, caption |
| `js/nbreview.js` | Notebook Review logic without screens: cards from notes, box schedule, today's set, summary text |
| `js/nbsession.js` | A Notebook Review session: write first, Show, rate |
| `js/store.js` | Progress (localStorage), notebook pages and photos (IndexedDB) |
| `js/expr.js` | Expression parser, evaluator, equivalence check and pretty preview |
| `js/answers.js` | Grade 9+ marking: answer kinds and form rules |
| `js/paths.js` | Course list and unlock rules (Level 3+ on every unit of the course before) |
| `js/g9.js`, `js/gen9.js` | Grade 9 lessons and question makers |
| `js/g10.js`, `js/gen10.js` | Grade 10 lessons and question makers |
| `js/g11.js`, `js/gen11.js` | Grade 11 lessons and question makers |
| `js/mhf4u.js`, `js/genmhf4u.js` | Grade 12 Advanced Functions (MHF4U) lessons and question makers |
| `js/mdm4u.js`, `js/genmdm4u.js` | Grade 12 Data Management (MDM4U) lessons and question makers |
| `js/mcv4u.js`, `js/genmcv4u.js` | Grade 12 Calculus and Vectors (MCV4U) lessons and question makers |
| `js/report.js` | Parent-teacher conference report (Grown-ups area, behind the parent PIN): built on the tablet by fixed rules from the activity log, never AI |
| `js/gen-util.js` | Shared helpers for the high-school question makers |
| `sw.js`, `manifest.webmanifest` | Offline support and home-screen install |
