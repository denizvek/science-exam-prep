# Hebrew (שפה) test prep for grade ה – build spec for Claude Code

Add a new subject, **שפה**, to grade ה in this app. It prepares 5th graders for the national Hebrew reading-comprehension test on **30.12.2026**.

The content is already written and validated. Do not write or change questions. Your job is to wire the data in and build the screens.

This module is **not** shaped like the science and English courses. Those use worlds → lessons → practice → one final exam. This one is a **28-day plan**: one short session a day, a daily challenge that unlocks the next day, and three timed simulations to measure progress.

## 1. Files in this package

```
content/hebrew-g5/
  HEBREW_SPEC.md          this file
  src/plan.json           the 28 days: date, type, dimension, title, texts for special days
  src/days/dayNN.json     19 learning days: words, lesson, passage(s), questions
  src/sims/sim1-3.json    3 simulations: 2 passages + 20 questions each
  tools/build.mjs         validates src/ and writes dist/hebrew-g5.js
  dist/hebrew-g5.js       the built data: `const HEBREW_G5 = {...}`
```

Put the whole folder in the repo under `content/hebrew-g5/`. Run `node content/hebrew-g5/tools/build.mjs`. It must print `OK: 19 learning days, 3 sims, 212 questions`.

The app is one file (`index.html`, mirrored to the artifact). Inline `dist/hebrew-g5.js` into `index.html` between the markers `/* HEBREW_G5:START */` and `/* HEBREW_G5:END */`. Add a small script, `tools/inline-hebrew.mjs`, that replaces what is between the markers, so that content edits are: edit `src/` → build → inline.

## 2. Data shape (`HEBREW_G5`)

- `dims`: the 4 comprehension dimensions, matching the official RAMA spec:
  `explicit` משמעות גלויה, `implied` משמעות משתמעת, `interpret` פרשנות ויישום, `evaluate` הערכה של תוכן, מבנה ולשון.
- `days[]`: `{day, date, type, title, dim?, dims?, sim?, after?}`, days 1–28, one per calendar day from 2026-12-02 to 2026-12-29.
  Types:
  - `learn`: 19 days.
  - `sim`: days 1, 15, 25.
  - `review`: days 7, 14.
  - `weak`: days 16, 26.
  - `open`: day 27.
  - `final`: day 28.
- `specialDays[type]`: `{pts[], challenge}`. These are the lesson bullets and the challenge description for the review, weak, open and final days.
- `content[day]` (learn days only):
  - `words[3]`: `{w, m, ex}`.
  - `lesson`: `{pts[], example:{text, q, a, why}}`.
  - `passages[]` and `questions[]`.
- `sims[simId]`: `{id, title, minutes:60, intro, passages[], questions[20]}`.
- **Passage**: `{id, title, genre, noTitle?, paras[]}`. A `paras` item is one of:
  - a string: a paragraph. Number these 1, 2, 3… in the margin, because questions refer to ״פסקה 3״.
  - `{h}`: a sub-heading. Not numbered.
  - `{table:[[...],[...]]}`: a table. The first row is the header.

  Strings may contain `\n`, which means a line break (poems). Some text has niqqud, so use a font that renders it.
- **Question**:
  - Every question has `{id, p:[passageIds], dim, type, q, role?}`.
  - `role` is `practice` or `challenge` on learn days. Sims have no role.
  - `type:"mc"`: `o[]` is the options and `e` is the explanation. **The correct option is always `o[0]`** (`a:0`). Shuffle at display time, as the app already does.
  - `type:"open"`: `model` is a model answer. `rubric[3]` is three checks: claim, evidence from the text, explanation.
  - `p:[]` means a stand-alone sentence question with no passage.

## 3. Wiring into the app

- Add the course: `COURSES["ה"].hebrew = {subject:"שפה", icon:"📖", brand:"מבחן ארצי בשפה", title:"הכנה למבחן הארצי בשפה", kind:"daily", DATA:HEBREW_G5, WORLDS:[], CARDS:[], QB:[], QB2:[], LESSON_VER:{}}`.
  Grade ה then has two subjects, so the existing "מה לומדים היום?" picker and the home dropdown appear automatically.
- Progress key: `p:<id>:ה:hebrew`. Server row: `SID() = <id>~hebrew`, the same as English. Science for grade ה keeps `p:<id>`.
- Everywhere the code assumes worlds, cards, a question bank or the final exam, branch on `COURSE.kind==="daily"`. The empty arrays only stop crashes. The home screen of this course is the **plan map** (section 4).
- **Duels:** off for this course. All questions are passage-based, like the questions in `ctx` that are already excluded from `duel_key`. Hide the duel entry points. `duel_invite` must refuse `ה:hebrew`. Do not touch `duel_key`.
- **Results table** (`results_public`, same grade and subject only, as now):
  - `meter()` = days done / 28.
  - "best" = the best simulation total %.
  - The podium and "learning now" work unchanged.
- **Multi-device:** extend `mergeP` for the new fields (section 6). Take the union of done days, keep every sim attempt, and merge the mistakes bank by question id.

## 4. Screens

All text is Hebrew and the layout is RTL. Use the existing visual style and components.

### 4.1 Plan map (home of the course)
- 28 tiles in order. Each tile shows the day number, date (״ד׳ 2.12״), title and a status: locked, open, done.
- Sim tiles stand out (they are the "boss levels"). Today's tile is highlighted.
- Header:
  - days done, for example ״9/28״
  - a countdown to the test: ״עוד X ימים למבחן״
  - the latest sim score
- Below the map: a **progress card** with the three sims side by side. Show the total % and the % per dimension, with a bar per dimension and the change since the previous sim. Before any sim is done, hide the card.

### 4.2 Learning day (`learn`): 4 steps, about 30 minutes
A step bar shows ״מילים ← מיומנות ← תרגול ← אתגר״. A soft timer shows the minutes spent. It never blocks.

1. **מילים (≈5 min):** 3 flip cards (word → meaning + example).
2. **מיומנות (≈5 min):** lesson `pts` as bullets, then the `example`. The answer is hidden behind ״הצג תשובה״, and `why` is shown under it.
3. **תרגול (≈15 min):**
   - The passage sits in a panel that can be collapsed or pinned, with numbered paragraphs. Two passages (`p` has 2+ ids) are shown as tabs.
   - Then the practice questions, one per screen.
   - mc, right answer: show ✓ and `e`.
   - mc, wrong answer: follow the existing rule. **Never reveal the answer.** Show ״לא מדויק. חזרו לטקסט ונסו שוב״ and a link to the lesson step, then return to the question. Only the first try counts as right or wrong.
   - open:
     1. Textarea. At least 15 characters are needed to submit.
     2. After submit, show `model`.
     3. Show the 3 `rubric` items as checkboxes. The child ticks what their own answer has.
     4. Save the text and the ticks.
     5. Any tick missing: show ״כדאי לשפר״ and let them edit once more. Not required.
4. **אתגר (≈5 min):** 5 mc questions, shuffled, with no feedback until the end.
   - The day's 3 `challenge` questions.
   - 2 **review** questions picked by the spaced-repetition rule (section 5).
   - Then show the results.
   - Pass = **4/5 or more on the first try** → the day is done, with confetti.
   - Fail → ״כמעט! קראו שוב את הטקסט ונסו שוב״. A retry uses the same 3 challenge questions, shuffled, with new review picks. Retries are unlimited.

### 4.3 Simulation day (`sim`)
- Intro screen: `intro`, the number of questions, and a 60-minute countdown.
- Exam layout:
  - Passage tabs (A, B) on one side, or above on a phone.
  - The questions of the active passage, with free navigation.
  - ״סמן לחזרה״ flags.
  - **No feedback during the sim.**
- Timer:
  - Show it all the time.
  - Warn at 10 minutes left.
  - At 0, show ״הזמן נגמר״ and let them finish, but record `overtime:true`.
- Before submit: a review page that lists unanswered and flagged questions.
- After submit:
  1. mc questions are auto-graded.
  2. For each open question, show the child's answer next to `model`, and the child ticks the rubric (0–3 points).
  3. Score: mc = 1 point, open = 3 points. Compute the total % and the % per dimension.
- Results screen:
  - Total, the 4 dimension bars, and a comparison to earlier sims.
  - Every wrong mc question and every open question with fewer than 3 ticks goes to the mistakes bank (section 5).
  - The day is done once the sim is submitted. Score has no threshold.
- A sim can be taken once for the record. ״תרגול חוזר״ may reopen it for practice, but the stored result does not change.

### 4.4 Special days
All of them first show `specialDays[type].pts` as the "lesson" step, then the challenge. The pass rule is the same (4/5), except for `open`.
- **review (7, 14):** 5 questions from the mistakes bank, filtered to `dims`. Questions due soonest come first. If the bank has fewer than 5, fill from those dims at random, from learn days already done.
- **weak (16, 26):**
  1. Find the dimension with the lowest % in the sim named by `after`.
  2. Show its name: ״הממד שלך לחיזוק היום: …״.
  3. Re-show the lesson bullets of the learn days of that dimension, as a short summary.
  4. Challenge: 5 questions of that dimension that were never answered right on the first try. If there are not enough, use any questions of that dimension.
- **open (27):**
  - Show the open questions (from sims and days) whose rubric had fewer than 3 ticks. Fill up to at least 3 from the sim open questions.
  - The child rewrites 3 answers with their old answer visible, then checks the rubric again.
  - Done when 3 rewrites have all 3 ticks.
- **final (28):** 5 questions the child already answered right, mixing all dims, so the day ends in success. Then a short message: ״בהצלחה מחר! ישנים מוקדם, אוכלים ארוחת בוקר, וקוראים קודם את השאלות.״

## 5. Rules

- **Unlocking:**
  - Day 1 is always open.
  - Day N+1 opens when day N is done **and** either of these holds:
    - today ≥ the date of day N+1, or
    - day N was finished on an earlier calendar day than today.
  - So there is at most one new day per calendar day, except to catch up when the child is behind the plan's dates.
  - Done days stay open for practice. Re-doing a day never removes "done".
- **Mistakes bank (spaced repetition):**
  - When a question is answered wrong (first try, in a practice, challenge or sim), add `{qid, wrongOnDay, due:[thatDay+2, thatDay+7]}`. Day numbers are plan days.
  - Review picks for a challenge take questions whose next `due` ≤ the current plan day, the oldest first.
  - A right answer to a review pick removes that `due` entry. Both answered right → the question leaves the bank.
  - Stand-alone questions (`p:[]`) are fine to pick. Show the passage again for passage questions.
- **Dimension score:** points earned / points possible for the questions of that dimension in that sim.
- Nothing about this course changes science or English progress.

## 6. Progress object (inside P for this course)

```js
{ days: { [n]: { done:true, doneAt:"ISO", tries:2, practice:{[qid]:"ok"|"wrong"} } },
  sims: { sim1: { at:"ISO", overtime:false, total:72, byDim:{explicit:80,...}, answers:{[qid]:optionText|{text,ticks:[b,b,b]}} } },
  mistakes: { [qid]: { wrongOnDay:9, due:[11,16] } },
  open: { [qid]: { text, ticks:[b,b,b], rewritten:false } } }
```

Store mc answers by **option text**, not index, because options are shuffled.

## 7. Parent view

The app already has `isParent()`. For this course, show a summary:
- days done
- streak
- the sim comparison card (4.1)
- the 3 weakest questions types (dimension + count of mistakes in the bank)

There is no admin screen. This follows the existing rule.

## 8. Docs

Add to `CLAUDE.md`, under "Grades / courses": one paragraph on `COURSES.ה.hebrew` (kind `daily`, data in `content/hebrew-g5`, how to rebuild and inline, no duels). Add one line to `README.md`.

## 9. Acceptance checklist

- [ ] `node content/hebrew-g5/tools/build.mjs` prints OK. `index.html` contains the inlined data between the markers.
- [ ] A grade ה profile sees the "מה לומדים היום?" picker with מדעים and שפה. Science still works exactly as before.
- [ ] Plan map: on 2.12 only day 1 is open. Finishing a day does not open the next one until the next calendar day, unless the child is behind the plan.
- [ ] A learn day goes through all 4 steps. A wrong practice answer never shows the right one. The challenge passes at 4/5 and fails at 3/5. A retry draws new review questions.
- [ ] Sim: timer, flags, review page, no feedback during the test, rubric self-check after, per-dimension results, and comparison across sims 1–3.
- [ ] A wrong answer on day 9 shows up as a review pick on day 11 and on day 16.
- [ ] Weak days pick the lowest dimension of the right sim.
- [ ] Progress syncs across two devices (union of days done, sims kept).
- [ ] Results table for grade ה + שפה shows days/28 and the best sim. There are no duel buttons in this course.
- [ ] Passages: paragraphs numbered, headings not numbered, tables render, the poem keeps line breaks and niqqud.
