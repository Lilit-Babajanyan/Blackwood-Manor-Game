export interface Submission {
  characterIds: string[];
  motiveId: string;
}
export function validateSubmission(input: unknown): Submission {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error("Invalid submission.");
  const data = input as Record<string, unknown>;
  if (
    Object.keys(data).some((key) => !["characterIds", "motiveId"].includes(key))
  )
    throw new Error("Unknown field.");
  const ids = data.characterIds;
  if (
    !Array.isArray(ids) ||
    ids.length < 1 ||
    ids.length > 3 ||
    ids.some(
      (id) =>
        typeof id !== "string" || !["arthur", "gladys", "henry"].includes(id),
    ) ||
    new Set(ids).size !== ids.length
  )
    throw new Error("Choose one to three different suspects.");
  if (
    typeof data.motiveId !== "string" ||
    !["wealth", "will", "accounts", "revenge"].includes(data.motiveId)
  )
    throw new Error("Choose a valid motive.");
  return { characterIds: ids, motiveId: data.motiveId };
}
// This module is only imported by trusted Functions code and server tests.
export function judgeTheory(data: Submission) {
  return (
    data.characterIds.length === 2 &&
    data.characterIds.includes("arthur") &&
    data.characterIds.includes("gladys") &&
    data.motiveId === "will"
  );
}
