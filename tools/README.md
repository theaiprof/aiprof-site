# Site tools

After changing a simulation, the catalogue or any page head, run in this order:

1. `node tools/test-sims.js` — every path of every engine-based simulation must pass.
2. `python3 tools/build_sim_pages.py` — regenerates play, teaching-note and sim pages from `tools/sims_meta.py`.
3. `python3 tools/seo.py` — rewrites SEO tags, structured data, the library's crawlable list, `sitemap.xml`, `robots.txt` and `llms.txt` from `assets/data/catalogue.js`.

A new simulation is not finished until it has a catalogue entry (subjects, area, courses, teaches, keywords).
