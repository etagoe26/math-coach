# Math Coach

A tablet math app for a Grade 8 student. It covers the foundations first, then Grade 8 (Ontario), with Grade 9 to come. It runs in the browser, installs to the home screen, and works offline. All progress and notes stay on the device.

## What's in it

- **Learning path**
  - Foundations F1–F10: place value, operations, times tables, factors, fractions, decimals and percents, negative numbers, order of operations, and measurement. These questions are generated fresh every time.
  - Grade 8 Units 1–17, plus the Final Mixed Review.
  - A Grade 9 placeholder.
- **Find my starting point**: 20 questions, 2 per Foundations unit. It recommends where to start.
- **Coach Owl 🦉, a virtual teacher with no AI.** Every message comes from rules in `js/coach.js`, so nothing leaves the device.
  - **Feedback that explains mistakes** (`diagnose()` in `js/checker.js`): a wrong sign, a misplaced decimal point, an upside-down fraction, an unsimplified answer, rounding the wrong way, a small arithmetic slip. Each Foundations question type also lists its own common mistakes ("traps"), such as adding before multiplying, or confusing perimeter with area.
  - **Step-by-step hints**: every Foundations question carries its own steps, shown one at a time. Every Grade 8 and Final Review question has its own steps too (`js/hints8.js`, written by hand), plus the common mistakes Coach Owl can name. A missed question shows "How to solve it".
  - **Fair marking**: short forms count ("bar", "scatter", "none", "same", "6 < x"), "About 207 m" accepts 207.24, and circle/cylinder answers accept the real π or rounding to 1 decimal. When the value is right but the form isn't (not simplified, not a mixed number, not scientific notation), Coach Owl says "Right amount! Now…" and lets her fix it with no wrong mark.
  - **Several children per tablet**: a "Who's practising?" picker, separate progress and notebook for each child, optional child PIN each, one parent PIN for all (`mathcoach.home` lists the children; the first child keeps the original `mathcoach.v1` key, so older data upgrades in place). Backups (version 2) hold every child; version 1 backups still restore into the current child.
  - **Data safety**: asks Chrome for persistent storage at start-up, records the last backup date, and reminds after 30 days.
  - **Encouragement that reacts to her**: praise for 3, 5 and 10 right in a row; credit for fixing an answer on the second try; a calm "let's slow down" plan after 3 misses in a row.
  - **Motivation**: a daily goal of 10 questions with a progress ring, 12 badges, and a greeting on Home that always gives **one next step**.
- **Practice**:
  - one question at a time with instant checking
  - a second try, then the answer is shown
  - 💡 hints (the key idea and worked example)
  - a ✏️ handwriting scratchpad
  - a symbol keypad (× ÷ √ ^ π ≤ ≥)
  - self-checked "explain" questions
- **My Mistakes**: every missed question is saved until she gets it right. **Daily 10** mixes mistakes with units she has started.
- **Notebook**: Cornell notes (cue column, handwriting area, summary), blank pages and graph paper.
  - Works with finger or stylus. Once a stylus is used, fingers scroll instead of draw.
  - 5 pen colours, highlighter, eraser, undo.
  - Every unit has its own "My Notes" page.
- **Tools**: formula sheet, 12×12 times table, perfect squares, metric conversions, note-taking shortcuts.
- **PINs** (`js/lock.js`), stored on the device as salted SHA-256 hashes:
  - The **parent PIN** is set at first launch and guards the Grown-ups area. The area re-locks on leaving it or when the app goes to the background.
  - An optional **child PIN** locks the app when it opens and after 10 minutes in the background. The parent PIN also unlocks it.
  - After 5 wrong tries, the keypad locks for 30 seconds.
- **Me → Grown-ups area** (parent PIN):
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

Open `tests.html` in the browser. It checks the answer checker against about 80 typed-answer cases, the mistake diagnosis, the hint steps for every question type, and every model answer. It also runs each Foundations generator 300 times and verifies that every generated answer is accepted.

## Files

| Path | What it does |
|---|---|
| `js/app.js` | Screens and routing |
| `js/practice.js` | Question flow, feedback, hints, results |
| `js/checker.js` | Answer matching (numbers, fractions, scientific notation, lists, coordinates, text) and mistake diagnosis |
| `js/coach.js` | Coach Owl: messages, daily goal, badges, next step |
| `js/hints8.js` | Step-by-step hints and common mistakes for every Grade 8 question. Kept apart from `content.js`, so re-exporting the workbook keeps them; if a workbook question changes, update its hint too (`tests.html` flags any that no longer match) |
| `js/foundations.js` | Foundations lessons and question generators |
| `js/content.js` | Grade 8 units (generated) |
| `js/ink.js` | Handwriting canvas and toolbar |
| `js/notebook.js` | Notebook page editor |
| `js/store.js` | Progress (localStorage) and notebook pages (IndexedDB) |
| `sw.js`, `manifest.webmanifest` | Offline support and home-screen install |
