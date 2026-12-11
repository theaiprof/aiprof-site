# Site tools

After changing a simulation, a Reality card, the catalogue or any page head, run in this order:

1. `node tools/test-sims.js` — every path of every engine-based simulation must pass.
2. `python3 tools/build_sim_pages.py` — regenerates play, teaching-note and sim pages from `tools/sims_meta.py`.
3. `python3 tools/build_pulse.py` — builds Reality (the section's internal name is Pulse, hence the file names) from `reality/cards/*.json` and `reality/theories.json`: the feed index (`assets/data/pulse-index.js`), each card's full data (`reality/data/`), its cover (`reality/covers/`), its static page (`reality/<slug>/`), the theory pages (`reality/theory/<slug>/`), the crawlable list in `reality/index.html`, the cache version in `reality/sw.js`, a `?v=` version on the section's CSS and JS, and redirect pages under `pulse/` so old links keep working. It stops with a message if a card breaks the schema.
4. `python3 tools/seo.py` — rewrites SEO tags, structured data, the library's crawlable list, `sitemap.xml`, `robots.txt` and `llms.txt` from `assets/data/catalogue.js` and the Reality pages.
5. `node tools/test-pulse.js` — checks the built Reality files and runs the feed script on a stub page.

A new simulation is not finished until it has a catalogue entry (subjects, area, courses, teaches, keywords).

## Reality cards

One JSON file per card in `reality/cards/`, named by its id (`pul-0021.json`). Business moves only: no politics, no individuals beyond what a company says publicly, no buy or sell views. Every card needs a "where the fit breaks" line (`fit_limits`), at most three past parallels, three quiz items (the first one a `lens` question), and dated sources with https links. Write in our own words; quote at most one short line, with its source. Covers are drawn from `visual` (types `stat`, `bars`, `timeline`, `tree`), so no photos or logos are needed. Keep `verified_by` as `pending` until a second person has checked the facts against the sources.
