import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
} from "firebase/auth";
import {
  connectFirestoreEmulator,
  doc,
  getDoc,
  setDoc,
  terminate,
} from "firebase/firestore";
import { deleteApp } from "firebase/app";

test(
  "real data layer restores independent accounts and gates correct/incorrect verdicts",
  {
    skip:
      !process.env.FIRESTORE_EMULATOR_HOST ||
      !process.env.FIREBASE_AUTH_EMULATOR_HOST,
  },
  async () => {
    Object.assign(process.env, {
      NEXT_PUBLIC_FIREBASE_API_KEY: "demo-key",
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "demo-blackwood.firebaseapp.com",
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-blackwood",
      NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "123456789",
      NEXT_PUBLIC_FIREBASE_APP_ID: "demo-app",
    });
    const environment = await initializeTestEnvironment({
      projectId: "demo-blackwood",
      firestore: { rules: readFileSync("firestore.rules", "utf8") },
    });
    const { getFirebase } = await import("../src/lib/firebase");
    const { discoverClue, subscribeToClues } =
      await import("../src/lib/progress");
    const { connectFunctionsEmulator } = await import("firebase/functions");
    const { evaluateTheory } = await import("../src/lib/verdict");
    const { clues } = await import("../src/data/case");
    const { auth, db, functions } = getFirebase();
    connectFunctionsEmulator(functions, "127.0.0.1", 5001);
    connectAuthEmulator(
      auth,
      "http://" + process.env.FIREBASE_AUTH_EMULATOR_HOST,
      { disableWarnings: true },
    );
    const [host, port] = process.env.FIRESTORE_EMULATOR_HOST!.split(":");
    connectFirestoreEmulator(db, host, Number(port));
    const email = `qa-${crypto.randomUUID()}@example.com`;
    const password = "Disposable123!";
    try {
      await environment.withSecurityRulesDisabled(async (context) => {
        await setDoc(
          doc(context.firestore(), "cases/blackwood/reveal/solution"),
          { mastermindId: "arthur", accompliceId: "gladys" },
        );
      });
      const first = await createUserWithEmailAndPassword(auth, email, password);
      for (const invalid of [
        { characterIds: ["arthur", "arthur"], motiveId: "will" },
        { characterIds: ["intruder"], motiveId: "will" },
        { characterIds: ["arthur"], motiveId: "unknown" },
      ])
        await assert.rejects(
          evaluateTheory(invalid.characterIds, invalid.motiveId),
          { code: "functions/invalid-argument" },
        );
      await sendEmailVerification(first.user);
      await sendPasswordResetEmail(auth, email);
      await discoverClue(first.user.uid, clues[0].id);
      const reference = doc(db, "users", first.user.uid, "clues", clues[0].id);
      const date = (await getDoc(reference)).data()?.discoveredAt.toMillis();
      await discoverClue(first.user.uid, clues[0].id);
      assert.equal(
        (await getDoc(reference)).data()?.discoveredAt.toMillis(),
        date,
      );
      await signOut(auth);
      await assert.rejects(evaluateTheory(["arthur", "gladys"], "will"), {
        code: "functions/unauthenticated",
      });
      await assert.rejects(discoverClue(first.user.uid, clues[1].id));
      await assert.rejects(
        signInWithEmailAndPassword(auth, email, "WrongPassword123!"),
      );
      const second = await createUserWithEmailAndPassword(
        auth,
        `qa-${crypto.randomUUID()}@example.com`,
        password,
      );
      assert.equal(
        (
          await getDoc(doc(db, "users", second.user.uid, "clues", clues[0].id))
        ).exists(),
        false,
      );
      await assert.rejects(getDoc(reference), { code: "permission-denied" });
      await signOut(auth);
      await signInWithEmailAndPassword(auth, email, password);
      const { saveCurrentRoom, subscribeToRoom } =
        await import("../src/lib/progress");
      await saveCurrentRoom(first.user.uid, "study");
      await new Promise<void>((resolve, reject) => {
        let stop: () => void = () => {};
        const timer = setTimeout(() => {
          stop();
          reject(new Error("Room restoration timed out"));
        }, 5000);
        stop = subscribeToRoom(
          first.user.uid,
          (room) => {
            if (room === "study") {
              clearTimeout(timer);
              stop();
              resolve();
            }
          },
          reject,
        );
      });
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => {
          unsubscribe();
          reject(new Error("Progress restoration timed out"));
        }, 5000);
        const unsubscribe = subscribeToClues(
          first.user.uid,
          (restored) => {
            if (restored.some((item) => item.clueId === clues[0].id)) {
              clearTimeout(timer);
              unsubscribe();
              resolve();
            }
          },
          reject,
        );
      });
      for (const clue of clues.slice(1))
        await discoverClue(first.user.uid, clue.id);
      assert.deepEqual(await evaluateTheory(["henry", "gladys"], "will"), {
        correct: false,
      });
      await assert.rejects(evaluateTheory(["arthur", "gladys"], "will"), {
        code: "functions/resource-exhausted",
      });
      await new Promise((resolve) => setTimeout(resolve, 5100));
      const solved = await evaluateTheory(["gladys", "arthur"], "will");
      assert.equal(solved.correct, true);
      if (solved.correct)
        assert.match(solved.explanation!, /changing her will/);
    } finally {
      await signOut(auth);
      await terminate(db);
      await deleteApp(auth.app);
      await environment.cleanup();
    }
  },
);
