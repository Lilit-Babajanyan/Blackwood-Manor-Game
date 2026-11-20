import { test } from "node:test";
import { readFileSync } from "node:fs";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  Timestamp,
  deleteDoc,
  runTransaction,
} from "firebase/firestore";
import assert from "node:assert/strict";
test(
  "Firestore enforces ownership, schema, immutable discovery and duplicate prevention",
  { skip: !process.env.FIRESTORE_EMULATOR_HOST },
  async () => {
    const environment = await initializeTestEnvironment({
      projectId: "demo-blackwood-rules",
      firestore: { rules: readFileSync("firestore.rules", "utf8") },
    });
    try {
      await environment.clearFirestore();
      const alice = environment.authenticatedContext("alice").firestore();
      const bob = environment.authenticatedContext("bob").firestore();
      const guest = environment.unauthenticatedContext().firestore();
      const path = "users/alice/clues/arthurs-letter";
      const evidence = {
        clueId: "arthurs-letter",
        discoveredAt: serverTimestamp(),
      };
      await assertFails(setDoc(doc(guest, path), evidence));
      await assertFails(setDoc(doc(bob, path), evidence));
      await assertFails(
        setDoc(doc(alice, "users/alice/clues/unknown"), {
          clueId: "unknown",
          discoveredAt: serverTimestamp(),
        }),
      );
      await assertFails(
        setDoc(doc(alice, path), { ...evidence, unexpected: true }),
      );
      await assertFails(
        setDoc(doc(alice, path), {
          ...evidence,
          discoveredAt: Timestamp.fromMillis(0),
        }),
      );
      await assertSucceeds(setDoc(doc(alice, path), evidence));
      await assertSucceeds(getDoc(doc(alice, path)));
      await assertFails(getDoc(doc(bob, path)));
      await assertFails(getDoc(doc(guest, path)));
      const initial = (await getDoc(doc(alice, path)))
        .data()
        ?.discoveredAt.toMillis();
      await assertSucceeds(
        runTransaction(alice, async (transaction) => {
          const ref = doc(alice, path);
          if (!(await transaction.get(ref)).exists())
            transaction.set(ref, evidence);
        }),
      );
      assert.equal(
        (await getDoc(doc(alice, path))).data()?.discoveredAt.toMillis(),
        initial,
      );
      await assertFails(setDoc(doc(alice, path), evidence));
      await assertFails(deleteDoc(doc(alice, path)));
      await assertSucceeds(
        setDoc(doc(bob, "users/bob/clues/arthurs-letter"), evidence),
      );
      const reveal = "cases/blackwood/reveal/solution";
      await environment.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(context.firestore(), reveal), {
          mastermindId: "arthur",
          accompliceId: "gladys",
        });
      });
      await assertFails(getDoc(doc(guest, reveal)));
      await assertFails(getDoc(doc(alice, reveal)));
      await assertFails(getDoc(doc(alice, reveal)));
      const progress = doc(alice, "users/alice/gameProgress/blackwoodManor");
      await assertSucceeds(
        setDoc(progress, {
          currentRoom: "dining",
          status: "in_progress",
          startedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
      );
      await assertSucceeds(
        setDoc(
          progress,
          { currentRoom: "study", updatedAt: serverTimestamp() },
          { merge: true },
        ),
      );
      await assertFails(
        setDoc(progress, { finalResult: "success" }, { merge: true }),
      );
      await assertFails(
        setDoc(progress, { status: "completed" }, { merge: true }),
      );
      await assertFails(
        setDoc(doc(alice, "users/alice/results/blackwoodManor"), {
          correct: true,
        }),
      );
      await assertFails(
        getDoc(doc(bob, "users/alice/gameProgress/blackwoodManor")),
      );
      await assertFails(getDoc(doc(bob, reveal)));
      await assertFails(setDoc(doc(alice, reveal), { mastermindId: "henry" }));
    } finally {
      await environment.cleanup();
    }
  },
);
