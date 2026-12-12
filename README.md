# Double Trouble

Shake-to-fill mobile mini game. React + Vite, no other dependencies.

- Tap the ♀ charm once → motion permission (iOS) → shake your phone.
- Progress only counts while you're moving; it pauses when you stop.
- No motion sensor (desktop / denied)? Falls back to rapid tapping.
- Challenge length: `CHALLENGE_SECONDS` in `src/config.js`, or `?t=20` in the URL.
- Motion thresholds and themes are in `src/config.js` too.

## Run
npm install
npm run dev      # open the Network URL on your phone (iOS needs HTTPS for motion; use the Vercel deploy to test)

## Deploy
Import the repo on Vercel → framework "Vite" → defaults are correct.
