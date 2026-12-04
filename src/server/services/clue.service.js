import { readFileSync } from "node:fs";
import { DiscoveredClue } from "../models/index.js";
import { HttpError, objectBody } from "../utils/errors.js";
export const validClueIds = JSON.parse(
  readFileSync(
    new URL("../../../shared/clue-ids.json", import.meta.url),
    "utf8",
  ),
);
export async function getClues(userId) {
  const rows = await DiscoveredClue.findAll({
    where: { userId },
    attributes: ["clueId", "discoveredAt"],
    order: [
      ["discoveredAt", "ASC"],
      ["id", "ASC"],
    ],
  });
  return {
    clues: rows.map((row) => row.clueId),
    discoveries: rows.map((row) => ({
      clueId: row.clueId,
      discoveredAt: row.discoveredAt.toISOString(),
    })),
  };
}
export async function discoverClue(userId, data) {
  objectBody(data, ["clueId"]);
  if (typeof data.clueId !== "string" || !validClueIds.includes(data.clueId))
    throw new HttpError(400, "Unknown clue identifier.", "INVALID_CLUE");
  const [row, created] = await DiscoveredClue.findOrCreate({
    where: { userId, clueId: data.clueId },
  });
  return {
    created,
    clue: { clueId: row.clueId, discoveredAt: row.discoveredAt.toISOString() },
  };
}
