import "dotenv/config";
export const production = process.env.NODE_ENV === "production";
export const trustedOrigins = new Set(
  (process.env.TRUSTED_ORIGINS || "http://localhost:3000,http://127.0.0.1:3000")
    .split(",")
    .map((s) => new URL(s.trim()).origin),
);
export const cookieName = production
  ? "__Host-blackwood_session"
  : "blackwood_session";
export const cookieOptions = {
  httpOnly: true,
  secure: production,
  sameSite: "lax",
  path: "/",
};
export function signingSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32)
    throw new Error(
      "Set JWT_SECRET to a random value of at least 32 characters.",
    );
  return secret;
}
