import bcrypt from "bcryptjs";
import { UniqueConstraintError } from "sequelize";
import { User } from "../models/index.js";
import { HttpError, objectBody } from "../utils/errors.js";
export function safeUser(user) {
  return { id: user.id, username: user.username, email: user.email };
}
function credentials(data) {
  if (
    typeof data.email !== "string" ||
    data.email.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
  )
    throw new HttpError(
      400,
      "Enter a valid email address.",
      "VALIDATION_ERROR",
    );
  if (
    typeof data.password !== "string" ||
    !data.password ||
    Buffer.byteLength(data.password, "utf8") > 72
  )
    throw new HttpError(
      400,
      "Enter a password of at most 72 bytes.",
      "VALIDATION_ERROR",
    );
  return { email: data.email.trim().toLowerCase(), password: data.password };
}
export async function registerPlayer(data) {
  objectBody(data, ["username", "email", "password"]);
  const { email, password } = credentials(data);
  if (
    typeof data.username !== "string" ||
    !data.username.trim() ||
    data.username.trim().length > 100
  )
    throw new HttpError(
      400,
      "Enter a username of 1–100 characters.",
      "VALIDATION_ERROR",
    );
  if (password.length < 8)
    throw new HttpError(
      400,
      "Use a password of at least eight characters.",
      "VALIDATION_ERROR",
    );
  if (await User.findOne({ where: { email } }))
    throw new HttpError(
      409,
      "An account already uses this email. Please log in.",
      "EMAIL_IN_USE",
    );
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    return await User.create({
      username: data.username.trim(),
      email,
      passwordHash,
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError)
      throw new HttpError(
        409,
        "An account already uses this email. Please log in.",
        "EMAIL_IN_USE",
      );
    throw error;
  }
}
export async function loginPlayer(data) {
  objectBody(data, ["email", "password"]);
  const { email, password } = credentials(data);
  const user = await User.scope("withPassword").findOne({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    throw new HttpError(
      401,
      "The email or password is incorrect.",
      "INVALID_CREDENTIALS",
    );
  return user;
}
