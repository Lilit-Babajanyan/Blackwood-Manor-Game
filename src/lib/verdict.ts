import { httpsCallable } from "firebase/functions";
import { getFirebase } from "./firebase";
export interface TheorySubmission {
  characterIds: string[];
  motiveId: string;
}
export interface Verdict {
  correct: boolean;
  explanation?: string;
}
export async function evaluateTheory(
  characterIds: string[],
  motiveId: string,
): Promise<Verdict> {
  const call = httpsCallable<TheorySubmission, Verdict>(
    getFirebase().functions,
    "submitFinalTheory",
  );
  return (await call({ characterIds, motiveId })).data;
}
