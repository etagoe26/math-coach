# Installing Math Coach

Part A puts the app on your GitHub Pages site. Part B installs it on the Samsung Galaxy Tab S10 Lite. You only do this once, and it takes about 15 minutes. You don't need git or any software, just a web browser.

---

## Part A: Put it on GitHub Pages (on your computer)

1. **Unzip** `math-coach-site.zip`. You'll get a folder with `index.html`, `INSTALL.md`, `manifest.webmanifest`, `sw.js` and the folders `css`, `js` and `icons`.

2. Go to **github.com** and sign in to your **personal** account.

3. Create the repository:
   1. Click **+** (top right), then **New repository**.
   2. **Repository name:** `math-coach`. This becomes part of the web address.
   3. Choose **Public**. Free GitHub Pages needs a public repository. The app contains no personal information; your daughter's progress and notes are saved only on the tablet, never in GitHub.
   4. Leave "Add a README" **unticked**.
   5. Click **Create repository**.

4. Upload the files:
   1. On the new, empty repository page, click the link **"uploading an existing file"**.
   2. Open the unzipped folder, select **everything inside it** (Cmd+A on a Mac, Ctrl+A on Windows), and drag it onto the GitHub page. Drag the *contents*, not the folder itself: `index.html` must end up at the top level of the repository.
   3. Wait until every file is listed (about 20 files), then click **Commit changes**.
   4. If the hidden `.nojekyll` file didn't come across, that's fine. The app works without it.

5. Turn on GitHub Pages:
   1. In the repository, go to **Settings**, then **Pages** (left sidebar).
   2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
   3. Set **Branch** to **main** and the folder to **/ (root)**, then click **Save**.

6. Wait 1–2 minutes, then refresh the Pages settings page. It will show:
   **"Your site is live at `https://YOUR-USERNAME.github.io/math-coach/`"**
   Open that link on your computer. You should see the Math Coach welcome screen.

---

## Part B: Install on the Galaxy Tab S10 Lite

1. On the tablet, open **Chrome**. Samsung Internet works too; its steps are in brackets.

2. Type the address from step 6: `https://YOUR-USERNAME.github.io/math-coach/`

3. Install it:
   - **Chrome:** tap **⋮** (top right), then **Add to home screen**, then **Install**. Chrome may instead show an **"Install app"** banner; tap it.
   - *(Samsung Internet: tap **☰**, then **Add page to**, then **Home screen**.)*

4. Close the browser. A **Math Coach** icon is now on the home screen. Tap it, and it opens full-screen like a normal app.

5. **First launch (do this part yourself):**
   1. Type her first name and tap **Let's go**.
   2. On **"Grown-up: create a parent PIN"**, type a 4–6 digit PIN, tap ✓, then type it again to confirm. **Write it down somewhere safe**, because it can't be recovered.
   3. **Optional, a child PIN:** tap **📊 Progress**, then **Grown-ups area**, enter your parent PIN, then tap **Turn on child PIN**. Choose it together with her.
   4. Hand her the tablet. She taps **Find my starting point**: 20 quick questions that mark the unit where she should start with a **"Start here"** badge.

6. **Check offline mode:** turn on **Airplane mode** and open Math Coach. It should still work. Turn Airplane mode off again.

### Parent and child PINs

| | Parent PIN | Child PIN (optional) |
|---|---|---|
| **Who uses it** | You | Her |
| **When it's asked** | Every time someone opens **Progress → Grown-ups area** | When the app opens, and again after 10 minutes away |
| **What it protects** | Detailed progress by unit, teaching tips, her name, PIN settings, backup, restore and reset | The whole app |
| **Notes** | The Grown-ups area locks again as soon as you leave it | Your parent PIN also unlocks it |

- After 5 wrong tries, the keypad locks for 30 seconds.
- PINs are stored scrambled (hashed) on the tablet only. They never go to GitHub or anywhere else.
- **Forgot the parent PIN?** There's no recovery. The only way back in is to clear Math Coach's data in Chrome, which erases her progress (tap ⋮, then **Settings**, then **Site settings**, then **All sites**, then your site, then **Clear & reset**). A backup file restores progress, but it also keeps the old PINs.
- This is a lock to keep casual hands out, not bank-level security. Someone who clears Chrome's data can start over, but that also wipes the progress.

### More than one child on the tablet

Each child gets their own progress, badges, mistakes and notebook.
- **Add a child:** **Progress**, then **Grown-ups area** (parent PIN), then **👥 Children on this tablet**. Type the child's first name and tap **+ Add child**.
- **Who's practising?** Once there are two or more children, the app asks this every time it opens and after 10 minutes away. Each child taps their own name.
- **Child PINs** are per child, and optional. Your one **parent PIN** opens the Grown-ups area for all of them, and also unlocks any child.
- **See a child's progress:** in the Grown-ups area, tap **See progress** next to their name. **Lock & exit** then goes back to **Who's practising?**, so the tablet is never left in the wrong child's profile.
- **Remove a child** erases only that child's progress and notebook. Save a backup first.
- A **backup file** holds every child on the tablet. Restoring it replaces all of them.
- On **another child's own tablet**, the app is completely separate: its own progress and its own parent PIN. Nothing is shared between devices.

### Coach Owl 🦉

The app has a built-in coach. It's not AI and it doesn't go online: every message comes from fixed rules inside the app.
- **When she gets an answer wrong,** it says what probably went wrong (for example, "the decimal point moved the wrong way") and gives her a second try.
- **💡 Hint** shows one step at a time, for every question from Foundations to the Grade 8 Final Review.
- **When she misses twice,** it shows the answer and how to solve it.
- **It praises streaks and effort,** and suggests a calmer plan when she's stuck.
- **On Home,** a daily goal of 10 questions, badges, and "Your next step" always show her what to do.

### Grades 9 and up

Grade 9 shows on Home as a locked tile with how many Grade 8 units are done. It opens by itself once **every Grade 8 unit is at Level 3 or higher**, with a short "Grade 9 is open!" message, and it stays open after that. Grade 10 works the same way: its locked tile appears once Grade 9 is open, and it opens when every Grade 9 unit is at Level 3 or higher. Grade 11 follows Grade 10 the same way, and Grade 12 Advanced Functions (MHF4U) and Grade 12 Data Management (MDM4U) both open after every Grade 11 unit is at Level 3 or higher. Grade 12 Calculus and Vectors (MCV4U) opens after every Grade 12 Advanced Functions unit is at Level 3 or higher. There is no override. Answers can be typed in any correct form; the row of math keys under the answer box gives x, ², ^, √, π and brackets, and the preview shows how the app reads the answer.

### My Notebook: notes for every subject

- Math Coach's Notebook works for **every subject**, not just maths: French, Science, History and the rest each get a shelf, with topic folders inside.
- **Put My Notebook on the home screen:** install Math Coach first, then **press and hold the Math Coach icon** and **drag "My Notebook"** onto the home screen. It opens straight into the Notebook, with no maths lessons on those screens.
- Pages can be handwritten with the S Pen, typed, or include a photo of the board (with a line saying what it shows).
- **Vocabulary pages** (for French and other languages) hold word · meaning · example · note rows.
- **Review** turns each question in a cue column and each vocabulary word into a card for a few minutes of self-testing a day, spaced over days. The answer is written first, then checked. There are no points or streaks.
- The **Grown-ups area** shows counts only (pages per subject this month, photos, review cards this month, backup size), not what is written.
- Photos make backups bigger. Over 50 MB, the Grown-ups area also offers **Back up notes only (no photos)**; restoring that file keeps the photos already on the tablet.

### Using the S Pen

- She can write anywhere there's a writing area: the notebook, unit notes, and the ✏️ Scratchpad in practice.
- Once she uses the S Pen, **fingers scroll** and **only the pen writes**, so her palm won't leave marks. The **✍️ / 🖐️** button in the pen toolbar switches this.
- **Hold the S Pen's side button** while drawing to erase.
- She can type answers with the keyboard. The symbol buttons under the answer box give × ÷ √ ^ π ≤ ≥.

---

## Keeping her work safe

- Progress, notebook pages and photos are saved **only on the tablet**, inside Chrome.
- They will be **erased** if you clear Chrome's data or storage, uninstall Chrome, or reset the tablet. Uninstalling the Math Coach icon may also erase them.
- **Back up** now and then: in Math Coach, tap **📊 Progress**, then **Grown-ups area** (parent PIN), then **Save backup file**. The file goes to the tablet's **Downloads** folder; copy it somewhere safe, such as Google Drive.
- To restore: **Progress**, then **Grown-ups area**, then **Restore from backup**, and pick the file.
- **Reminders:** the Grown-ups area shows **Last backup: …**. If it's been 30 days or more, a 🔔 note also appears on her **Progress** page.
- The app asks Chrome to keep its data even when the tablet runs low on space. The Grown-ups area shows whether Chrome agreed (**Storage: …**). Installing Math Coach to the home screen usually makes Chrome agree.

---

## Updating the app later

1. In the `math-coach` folder on your computer, run `python3 tools/make_release.py` to build a new zip.
2. In your GitHub repository, click **Add file**, then **Upload files**, drag in the new files (they replace the old ones), and click **Commit changes**.
3. Next time the tablet opens Math Coach while online, it picks up the new version. Her progress and notes are kept.

---

## If something doesn't work

| Problem | Fix |
|---|---|
| GitHub shows a 404 page | Wait 2 more minutes. Check that `index.html` is at the **top level** of the repository, not inside a `math-coach-site` folder. |
| No "Install" or "Add to home screen" option | Make sure the address starts with **https://** and the page has fully loaded, then reload it once. |
| The pen also scrolls, or the finger draws | Tap the ✍️ / 🖐️ button in the pen toolbar. |
| The screen is blank, or says **"Oops, this screen didn't load"** | Tap **Try again**. If that doesn't help, go online and tap **Refresh the app**: it fetches a fresh copy and keeps her progress and notes. Under **Details for a grown-up** you'll find the exact error. |
| An answer she knows is right is marked wrong | After the answer is shown, tap **"I was right (I typed it differently)"**. |
