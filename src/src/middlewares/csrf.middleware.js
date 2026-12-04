import { trustedOrigins } from "../config/env.js";
import { HttpError } from "../utils/errors.js";
export function protectMutation(req, _res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (
    !trustedOrigins.has(req.get("origin")) ||
    req.get("x-csrf-protection") !== "1"
  )
    throw new HttpError(
      403,
      "This request origin is not allowed. Refresh the page and try again.",
      "CSRF_REJECTED",
    );
  if (req.get("content-type")?.split(";")[0] !== "application/json")
    throw new HttpError(415, "Send JSON requests.", "UNSUPPORTED_MEDIA_TYPE");
  next();
}
