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
  if (mode === "register" && !fields.name.trim())
    return "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()))
    return "Enter a valid email address.";
  if (!fields.password) return "Enter your password.";
  if (
    mode === "register" &&
    (fields.password.length < 8 ||
      !/[A-Z]/.test(fields.password) ||
      !/[a-z]/.test(fields.password) ||
      !/[0-9]/.test(fields.password) ||
      !/[^A-Za-z0-9]/.test(fields.password))
  )
    return "Use at least eight characters with uppercase, lowercase, a number, and a symbol.";
  if (mode === "register" && fields.password !== fields.confirmation)
    return "Your passwords do not match.";
  return null;
}
