import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { validateSubmission, judgeTheory } from "./validation";
initializeApp();
export const submitFinalTheory = onCall(
  {
    region: "us-central1",
    enforceAppCheck: process.env.ENFORCE_APP_CHECK === "true",
  },
  async (request) => {
    if (!request.auth)
      throw new HttpsError(
        "unauthenticated",
        "Sign in before submitting a theory.",
      );
    let data;
    try {
      data = validateSubmission(request.data);
    } catch (error) {
      throw new HttpsError("invalid-argument", (error as Error).message);
    }
    const db = getFirestore();
    const uid = request.auth.uid;
    const progress = db.doc(`users/${uid}/gameProgress/blackwoodManor`);
    const result = db.doc(`users/${uid}/results/blackwoodManor`);
    const correct = judgeTheory(data);
    const explanation = correct
      ? "Arthur Whitmore and Gladys Lynch conspired against Eleanor to prevent her from changing her will. Henry Collins was innocent of the murder conspiracy; his request for dessert was exploited as a misleading detail."
      : null;
    await db.runTransaction(async (tx) => {
      const previous = await tx.get(result);
      if (
        previous.exists &&
        previous.get("submittedAt") instanceof Timestamp &&
        Date.now() - previous.get("submittedAt").toMillis() < 5000
      )
        throw new HttpsError(
          "resource-exhausted",
          "Wait a few seconds before trying again.",
        );
      tx.set(result, {
        ...data,
        correct,
        explanation,
        submittedAt: FieldValue.serverTimestamp(),
      });
      tx.set(
        progress,
        {
          status: correct ? "completed" : "in_progress",
          finalResult: correct ? "success" : "failure",
          updatedAt: FieldValue.serverTimestamp(),
          ...(correct ? { completedAt: FieldValue.serverTimestamp() } : {}),
        },
        { merge: true },
      );
    });
    return { correct, ...(explanation ? { explanation } : {}) };
  },
);
