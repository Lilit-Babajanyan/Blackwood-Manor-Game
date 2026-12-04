import { BaseError, ConnectionError, UniqueConstraintError } from "sequelize";
export function handleError(error, _req, res, _next) {
  if (error.status && error.code)
    return res
      .status(error.status)
      .json({ error: { code: error.code, message: error.message } });
  if (error instanceof UniqueConstraintError)
    return res.status(409).json({
      error: { code: "CONFLICT", message: "This record already exists." },
    });
  if (error instanceof ConnectionError)
    return res.status(503).json({
      error: {
        code: "DATABASE_UNAVAILABLE",
        message: "Saved progress is temporarily unavailable. Please try again.",
      },
    });
  if (error.type === "entity.parse.failed")
    return res.status(400).json({
      error: { code: "INVALID_JSON", message: "Invalid JSON request." },
    });
  if (error.type === "entity.too.large")
    return res.status(413).json({
      error: {
        code: "REQUEST_TOO_LARGE",
        message: "The request is too large.",
      },
    });
  if (error instanceof BaseError)
    return res.status(503).json({
      error: {
        code: "DATABASE_ERROR",
        message: "The request could not be saved. Please try again.",
      },
    });
  console.error("Request failed:", error.name);
  res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Something went wrong. Please try again.",
    },
  });
}
