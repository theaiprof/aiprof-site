# Classroom server

`worker.js` runs on Cloudflare Workers with the D1 database `aiprof-classroom`. Test: `node server/tests/worker_test.js` and `node server/tests/kaveri_test.js`.

`game.js` holds the rules of the live team game (SIM-023 Kaveri Fresh); deploy it with `worker.js`, after `migration-007.sql`.
Settings: `GOOGLE_CLIENT_ID`, `OWNER_EMAILS`, `ORIGIN`. Binding: `DB`. Data is kept until a teacher or owner asks for it to be removed.
