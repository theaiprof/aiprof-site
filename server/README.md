# Classroom server

`worker.js` runs on Cloudflare Workers with the D1 database `aiprof-classroom`. Test: `node server/tests/worker_test.js`.
Settings: `GOOGLE_CLIENT_ID`, `OWNER_EMAILS`, `ORIGIN`. Binding: `DB`. Data is kept until a teacher or owner asks for it to be removed.
