# Login tests
`api.js` checks the server (forged sign-ins, limits, other people's saves). `two.js` plays as two devices in real browsers.
Both use a pretend Google on port 8799 and a local copy of the site on port 8788, started with `npx wrangler dev`:
a config with `main` = `worker/index.js`, a local D1 `DB`, `GOOGLE_CLIENT_ID` = `test-id`, `GOOGLE_KEYS_URL` = `http://127.0.0.1:8799/certs`,
and a built copy of the site whose `account.js` has `GOOGLE_ID = 'test-id'`.
