import {
  registerPlayer,
  loginPlayer,
  safeUser,
} from "../services/auth.service.js";
import { createSession, clearSession } from "../utils/jwt.js";
export async function register(req, res) {
  const user = await registerPlayer(req.body);
  createSession(res, user);
  res.status(201).json({ user: safeUser(user) });
}
export async function login(req, res) {
  const user = await loginPlayer(req.body);
  createSession(res, user);
  res.json({ user: safeUser(user) });
}
export function logout(_req, res) {
  clearSession(res);
  res.status(204).end();
}
export function me(req, res) {
  res.json({ user: safeUser(req.user) });
}
