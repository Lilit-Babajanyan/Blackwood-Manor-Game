import { HttpError, objectBody } from "../utils/errors.js";
export function evaluateTheory(data) {
  objectBody(data, ["characterIds", "motiveId"]);
  const ids = data.characterIds;
  if (
    !Array.isArray(ids) ||
    ids.length < 1 ||
    ids.length > 3 ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !["arthur", "gladys", "henry"].includes(id)) ||
    !["wealth", "will", "accounts", "revenge"].includes(data.motiveId)
  )
    throw new HttpError(
      400,
      "Choose valid suspects and one motive.",
      "VALIDATION_ERROR",
    );
  const correct =
    ids.length === 2 &&
    ids.includes("arthur") &&
    ids.includes("gladys") &&
    data.motiveId === "will";
  return {
    correct,
    ...(correct
      ? {
          explanation:
            "Arthur Whitmore was the mastermind and Gladys Lynch his accomplice. They conspired to prevent Eleonore from changing her will. Henry Collins was innocent; his dessert request was exploited to mislead the investigation.",
        }
      : {}),
  };
}
