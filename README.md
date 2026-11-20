# Blackwood Manor

Next.js App Router, strict TypeScript, Tailwind CSS, Motion, Firebase Authentication, Firestore, and callable Cloud Functions. Existing CSS Modules and original supplied artwork are retained.

## Play locally without a Firebase project

```sh
npm run demo
```

Open http://127.0.0.1:3002. Create a disposable local account, then play the full game. The command starts real Firebase emulators; it is not fake authentication. Java 21+ must be installed. Press Ctrl+C to stop. Local demo accounts and progress are exported to the ignored `.firebase/demo-data` directory and restored next time. If emulator services are already running, stop them first to free their ports. Production deployment still requires your own Firebase project.

## Run

Use Node 22 LTS. From this directory:

```sh
npm ci
npm --prefix functions ci
cp .env.example .env.local
npm run dev
```

Add your Firebase public web configuration to `.env.local`. No Firebase project has been supplied, so real accounts and saved gameplay are not yet enabled. There is no fake login or localStorage progress fallback. Public landing/login and the legacy `/about` design preview remain viewable; game routes require a real Firebase session.

## Connect Firebase

1. Create a Firebase project and register a Web app.
2. Enable email/password authentication, email enumeration protection, and a password policy requiring eight or more characters, uppercase, lowercase, a number, and a symbol. Add the deployed site domain to authorized domains.
3. Create Firestore. Cloud Functions deployment requires an eligible billing plan.
4. Copy the public Web configuration to `.env.local`, including `NEXT_PUBLIC_FIREBASE_PROJECT_ID`. Never put Admin credentials in a public variable.
5. Sign in with Firebase CLI, then deploy to your own project:

```sh
npx firebase deploy --project YOUR_PROJECT_ID --only firestore,functions
npm run build
npm start
```

The frontend remains a compatible Next.js static export. Its private data is protected by Firebase Authentication, Firestore rules, and authenticated callable Functions. The server result cannot be forged through a query string or client writes.

## Local Firebase emulators

Java 21+ and Node 22 are recommended. The demo project uses disposable local data.

```sh
npm run test:integration
```

For interactive local testing set public configuration to the demo values and enable the emulator switch:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=demo-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=demo-blackwood.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-blackwood
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=demo-app
NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true
```

Then run `npm run functions:build`, `npx firebase emulators:start --project demo-blackwood --only auth,firestore,functions`, and `npm run dev` in separate terminals. Emulator email verification/reset links are printed in the emulator output. These accounts are genuine Firebase emulator accounts, not production accounts. Never publish a build configured for loopback emulators.

## App Check

Register a reCAPTCHA Enterprise key in Firebase App Check, set `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY`, and set `ENFORCE_APP_CHECK=true` in `functions/.env.YOUR_PROJECT_ID` when deploying the callable function. Keep enforcement disabled only while setting up and for emulator tests. The client automatically initializes App Check when its key is configured. Functions also enforce UID authorization, strict input validation, and a five-second per-player submission interval.

## Routes and behavior

- `/`: original landing artwork; Start Game resumes authenticated players or opens login.
- `/login`, `/register`: Firebase accounts, verification, password reset, persistent sessions.
- `/introduction`: story and smooth-scroll character section.
- `/investigation`: four rooms, invisible keyboard-accessible object hotspots, drawer and statue sequences.
- `/evidences`: live discovered evidence, original images and readable documents.
- `/final-theory`: exactly two questions; multiple suspects and one motive.
- `/result`: reads the server-owned verdict; retry preserves evidence.

`/about` and `/theory` are retained for existing bookmarks. `/theory` uses the protected final theory page. Player discoveries use immutable deterministic Firestore document IDs; current room updates preserve server result fields. Logout never deletes saved progress.

## Checks

```sh
npm run lint
npm run typecheck
npm run functions:build
npm test
npm run test:integration
npm run build
```

See `docs/VERIFICATION.md` for the actual verification report and `DESIGN_NOTES.md` for remaining reference limitations.
