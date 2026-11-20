import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
// Genuine Firebase emulator services: all identities and saves remain on this machine.
const env = {
  ...process.env,
  NEXT_DIST_DIR: ".next-demo",
  NEXT_PUBLIC_FIREBASE_API_KEY: "demo-key",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "demo-blackwood.firebaseapp.com",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-blackwood",
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "123456789",
  NEXT_PUBLIC_FIREBASE_APP_ID: "demo-app",
  NEXT_PUBLIC_USE_FIREBASE_EMULATORS: "true",
};
const child = spawn(
  "firebase",
  [
    "emulators:exec",
    "--project",
    "demo-blackwood",
    "--only",
    "auth,firestore,functions",
    ...(existsSync(".firebase/demo-data/firebase-export-metadata.json")
      ? ["--import", ".firebase/demo-data"]
      : []),
    "--export-on-exit",
    ".firebase/demo-data",
    "next dev --webpack --hostname 127.0.0.1 --port 3002",
  ],
  { env, stdio: "inherit", detached: process.platform !== "win32" },
);
child.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
child.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => child.kill(signal));
