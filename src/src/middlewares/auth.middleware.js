import { cookieName } from "../config/env.js";
import { verifySession, clearSession } from "../utils/jwt.js";
import { User } from "../models/index.js";
import { HttpError } from "../utils/errors.js";
export async function authenticate(req, res, next) {
  const token = req.cookies[cookieName];
  if (!token)
    throw new HttpError(401, "Please log in to continue.", "UNAUTHENTICATED");
  let payload;
  try {
    payload = verifySession(token);
  } catch {
    clearSession(res);
    throw new HttpError(
      401,
      "Your session has expired. Please log in again.",
      "SESSION_EXPIRED",
    );
  }
  if (typeof payload.sub !== "string" || !/^\d+$/.test(payload.sub))
    throw new HttpError(
      401,
      "Invalid session. Please log in.",
      "UNAUTHENTICATED",
    );
  const user = await User.findByPk(payload.sub);
  if (!user) {
    clearSession(res);
    throw new HttpError(401, "Please log in to continue.", "UNAUTHENTICATED");
  }
  req.user = user;
  next();
}
