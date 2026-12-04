export interface AuthFields {
  name: string;
  email: string;
  password: string;
  confirmation: string;
}
export function validateAuth(
  fields: AuthFields,
  mode: "login" | "register",
): string | null {
  if (mode === "register" && !fields.name.trim()) return "Enter your username.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()))
    return "Enter a valid email address.";
  if (!fields.password) return "Enter your password.";
  if (
    mode === "register" &&
    (fields.password.length < 8 ||
      new TextEncoder().encode(fields.password).length > 72)
  )
    return "Use a password of at least eight characters and at most 72 bytes.";
  if (mode === "register" && fields.name.trim().length > 100)
    return "Use a username of at most 100 characters.";
  if (mode === "register" && fields.password !== fields.confirmation)
    return "Your passwords do not match.";
  return null;
}
