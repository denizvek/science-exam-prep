# Science exam-prep app (5th grade, Hebrew)

Single-file app: `index.html`. Live site: https://denizvek.github.io/science-exam-prep/
A copy is also published as a Claude artifact: https://claude.ai/artifact/DpNcqm6Bx3hXWG96hd3n1u

## Shared results table (Supabase)
- Database setup is in `supabase.sql` (table `results`, view `results_public`, function `save_result`). The anon key may only call the function and read the view.
- `index.html` constants `SUPA_URL` / `SUPA_KEY` turn the live table on; empty means off. Project: `science-exam-prep` (ref `feoomirbcgyypvueaonc`, eu-central-1), set up and connected.
- Build: the source of truth is the artifact file; `index.html` is the same page wrapped as a full document.
- Live duels: `supabase-duels.sql` (tables `duels`, `duel_key`; functions `duel_*`). `duel_key` must match the question bank in `index.html` (qid = question id, answer = right option text); regenerate it when questions change. Each row has `course` (grade:subject, e.g. `ה:science`, `ו:science`); grade-6 qids start at 1000, grade-2 at 2000 (questions with a passage, `ctx`, are not in duel_key).

## Grades / courses
- `COURSES[grade][subject]` in `index.html` holds each course (worlds, cards, question banks); the active profile's grade (first letter of `cls`) picks it at load, switching to a profile of another grade reloads the page.
- Grade ב = preparation for the gifted screening test, stage A (`COURSES.ב.gifted`: reading comprehension with passages in `PASSAGES_G2`, math, word problems, sequences; original questions; never name any commercial prep course as a source). Grade ה = metals/rocks/salts; grade ו = chapter "האנרגיה שסביבנו". Progress for grade ה science stays under `p:<id>`; other courses use `p:<id>:<grade>:<subject>`.
- Grade ו has two subjects: `science` and `english` (Unit 1: 78 words, to be, have/has, Present Simple s/es/ies, capital letters, reading; original sentences and passages). A grade with several subjects asks "מה לומדים היום?" once per visit (`sessionStorage.subjPicked`); the choice is kept per profile in `sci1:subj`, and a dropdown on the home page switches it.
- Each subject has its own server row: `SID()` = `<id>` for the grade's first subject, `<id>~english` for others. `results_public.subject` tells them apart; tables, podium, "learning now" and duels show only the same grade and subject. English duel_key rows: course `ו:english`, qids 3000+.
- `COURSES.ה.hebrew` (שפה, grade ה): `kind:"daily"` – a 28-day plan compressed to 2.12–15.12.2026, two plan days per date (national test 16.12, some classes 17.12; `build.mjs` allows at most 2 days per date) instead of worlds/final exam: learn days (words → skill → practice → challenge 4/5), 3 timed simulations, review/weak/open/final days built from the child's mistakes bank and sim results. Progress in `P.h` (days, sims, mistakes, open, `simDraft` – a simulation in progress, kept on every answer so leaving the app loses nothing; resumes with the original timer), merged across devices in `mergeP`. Each learn day also has an optional "קריאה נוספת" (`src/extra/dayNN.json`: a second short original text + 4 mc questions on the same skill, ids `xNN-k`; wrong answers go to the mistakes bank; it does not affect unlocking). Open answers get an automatic keyword check (`src/keys.json`, attached by `build.mjs` as `q.keys`; every open question must have keys): 3 checks in rubric order (claim, evidence, explanation), groups of alternatives, `@why` / `@quote` / `@text`. `hAuto` pre-ticks the rubric, shows live chips while writing in practice (not in simulations), and ticking a check it did not find asks for confirmation. Tune keys so every `model` answer passes all 3. Content lives in `content/hebrew-g5/src`; edit there, then `node content/hebrew-g5/tools/build.mjs` and `node content/hebrew-g5/tools/inline-hebrew.mjs` (replaces the data between `/* HEBREW_G5:START */` and `/* HEBREW_G5:END */` in `index.html`). Do not change the questions; no duels (`duel_invite` refuses `~hebrew`). Spec: `content/hebrew-g5/HEBREW_SPEC.md`.
- Tables, "learning now" and the duel room show only the same grade (and subject); `duel_invite` refuses other grades or subjects.

## One child, several devices
- Full progress `P` is saved on the server row (`results.state`, `save_state`) with every sync, and merged into the device at start (`get_state` + `mergeP`: union of lessons/cards/mastered, best score, max time).
- Signing up as a student with a name that already exists in the grade asks "כבר נרשמת?"; the child confirms with the avatar chosen at sign-up (`find_users`, `login_user`, 5 tries per hour) and continues with the same id and progress.
- Duplicates are merged on the server with `id_alias(old_id, new_id)` (old rows hidden, duels moved); a device with an old id moves itself at start (`resolve_ids`).

## Rules the owner set
- Final exam opens only at 100% learning meter.
- Practice: a topic is done only when every question was answered right on the first try (3 rounds per topic).
- Wrong practice answers never reveal the answer; they link to the lesson and return to the question.
- Results table shows all classes of the child's own grade. No admin screen.
- Duels only for children whose learning meter is 100%; before that, one trial duel (`P.duelTry`), then a popup asks them to finish the material.
- Any child may look at and study another grade's material (`sci1:view`), but nothing is sent: no scores, not in tables, no duels.
- New school year (1 September): progress resets on the device (`P.season`), kids re-confirm their class; the view `results_public` shows only rows active since `season_start()` and counts duel wins from this school year only.
