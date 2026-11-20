# Verification — November 21, 2026

## Passed

- `npm run lint` — no errors.
- `npm run typecheck` — strict TypeScript check passed.
- `npm run functions:build` — callable function compiled.
- `npm test` — four unit tests passed; emulator-dependent tests skip when services are absent.
- `npm run test:integration` — all six tests passed against Auth, Firestore, and Functions emulators.
- Final integration rerun against the active local services — six passed, zero skipped, including malformed callable payloads, anonymous submissions, submission rate limiting, and protected result writes.
- `NEXT_DIST_DIR=.next-build npm run build` — production export passed for all application routes. The separate build directory preserved the user's running development server.

The default Turbopack build did not complete in this environment and was stopped. The build and dev scripts now explicitly use Next.js's supported Webpack mode; the production build completed successfully.

## Browser walkthrough

Used disposable account `browser-qa@blackwood.example` in demo Firebase emulators. Verified:

- Registration redirects to `/introduction`.
- New investigation begins in the Dining Room.
- Every one of the eight clues opens and automatically saves.
- Room navigation excludes the active room and includes the previous room.
- Drawer and statue sequences complete before the readable evidence opens.
- The evidence page contains all eight discoveries and each original available image.
- The final theory presents exactly two questions, checkboxes for suspects, and radio buttons for motives.
- Correct submission produces the server-confirmed success screen; an incorrect submission produces the failure screen.
- Try Again returns to the final theory without deleting evidence.
- Refresh restores the active room.
- Logout returns protected game routes to login.
- Incorrect login displays a generic credential error; correct login restores the eight clues and active room.
- 1440×1024 desktop and 390×844 mobile layouts were inspected. Mobile document width equals viewport width; no horizontal overflow.
- Escape closes evidence overlays. No browser error logs were present at the end of the walkthrough.

Screenshot: `docs/final-dining-desktop.jpg`.

- `npm run demo` — verified startup of Auth, Firestore, Functions, and the separate Next.js preview on port 3002.

## Limits

No production Firebase project was provided. Live email delivery, production App Check, production authentication, cloud deployment, and production saved progress were not tested. Emulator verification/reset links were generated successfully. Artwork and animation limitations are listed in `DESIGN_NOTES.md`.

The initial publication attempt was blocked by automatic approval review pending permission. The user subsequently authorized private frontend publication. No production Firebase deployment was performed.
