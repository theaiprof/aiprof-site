# Site tools

After changing a simulation, a Reality card, the catalogue or any page head, run in this order:

1. `node tools/test-sims.js` — every path of every engine-based simulation must pass.
2. `python3 tools/build_sim_pages.py` — regenerates play and sim pages from `tools/sims_meta.py` (and teaching notes, when `teacher-src/` is present; then run `tools/teacher.js lock`).
3. `python3 tools/build_pulse.py` — builds Reality (the section's internal name is Pulse, hence the file names) from `reality/cards/*.json` `reality/theories.json` and `reality/practice.json`: the feed index (`assets/data/pulse-index.js`), each card's full data (`reality/data/`), its cover (`reality/covers/`), its static page (`reality/<slug>/`), the theory pages (`reality/theory/<slug>/`), the practice games' data (`reality/data/practice.json`), the crawlable list in `reality/index.html`, the cache version in `reality/sw.js`, a `?v=` version on the section's CSS and JS, and redirect pages under `pulse/` so old links keep working. It stops with a message if a card breaks the schema.
4. `python3 tools/seo.py` — rewrites SEO tags, structured data, the library's crawlable list, `sitemap.xml`, `robots.txt` and `llms.txt` from `assets/data/catalogue.js` and the Reality pages.
5. `node tools/test-pulse.js` — checks the built Reality files and runs the feed script and every practice game on a stub page.

A new simulation is not finished until it has a catalogue entry (subjects, area, courses, teaches, keywords), a teaching note in `teacher-src/`, and a `student-note.json`.

## Teacher-only pages

This repository is public. Anything that gives away answers (teaching notes, facilitator guides, printables, concept tests, class words) must never be committed in readable form. Readable copies live in `teacher-src/`, which git ignores. The public path holds a sign-in page with the encrypted copy.

- Restore the readable files: `node tools/teacher.js unlock --codes teacher-codes.csv`
- After editing them: `node tools/teacher.js lock --codes teacher-codes.csv`, then commit.
- To give a teacher access: fill in the next `free` row of the register, set it to `issued`, and send that code. Nothing needs to be deployed, because every code in the register already works.
- To withdraw a code: set its status to `revoked`, then `node tools/teacher.js lock --codes teacher-codes.csv --new-key`, then commit. Other codes keep working. A teacher who already printed or saved a note still has it.

The register is private. Keep it off GitHub and keep a backup: without it the notes cannot be opened. Each opened note shows the number of the code that opened it.

## Student learning notes

`student-note.json` in each simulation folder feeds `assets/js/student-note.js`. It opens after an attempt (`AIPROFNote.done()` on the result screen) or with the class word. The file itself is public, so write about ideas and never name the best choices. `word` is the first 16 hex digits of the SHA-256 of the class word.

## Reality cards

One JSON file per card in `reality/cards/`, named by its id (`pul-0021.json`). Business moves only: no politics, no individuals beyond what a company says publicly, no buy or sell views. Every card needs a "where the fit breaks" line (`fit_limits`), at most three past parallels, three quiz items (the first one a `lens` question), and dated sources with https links. Write in our own words; quote at most one short line, with its source. Covers are drawn from `visual` (types `stat`, `bars`, `timeline`, `tree`), so no photos or logos are needed. Keep `verified_by` as `pending` until a second person has checked the facts against the sources.

## Practice games

The Practice button on the Reality feed opens five solo games: Mixed quiz (card questions mixed with classic-case questions), Fill the gap, Match the keywords, Odd one out and Name the Lens. Players pick a unit or All, play at their own pace, and see what they missed at the end. Best scores are kept only in that browser's localStorage, with nothing sent anywhere.

Content lives in `reality/practice.json`, one entry per theory in `theories.json`: four `keys` (a term and a one-line meaning; a term may appear under only one theory), at least two `fill` items (one `___` blank, four options), and one `classic` question with a `why`. `answer` is the index of the right option; the games shuffle options. Odd one out takes three terms from one theory and one from a theory in another unit, and never pairs theories listed in `odd_avoid` because their terms are too close. The mixed quiz also draws every card's three quiz questions, so new cards join it automatically.

## Cases

`cases/cases.json` lists the cases. The student text is `cases/<slug>/case.md`; the teacher text is `teacher-src/cases/<slug>/note.md`, which git ignores. Never put an answer in `case.md`. After an edit run `python3 tools/build_cases.py` (needs `pip install markdown`), then `tools/teacher.js lock`, then `tools/seo.py`.
