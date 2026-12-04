import { getClues, discoverClue } from "../services/clue.service.js";
export async function list(req, res) {
  res.json(await getClues(req.user.id));
}
export async function discover(req, res) {
  const { created, clue } = await discoverClue(req.user.id, req.body);
  res.status(created ? 201 : 200).json({ clue });
}
