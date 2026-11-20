export function friendlyError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "";
  const messages: Record<string, string> = {
    "auth/wrong-password": "The email or password is incorrect.",
    "auth/user-not-found": "The email or password is incorrect.",
    "auth/user-disabled":
      "This account is disabled. Please contact the project administrator.",
    "auth/invalid-credential": "The email or password is incorrect.",
    "auth/email-already-in-use":
      "An account already uses this email. Please log in.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/weak-password":
      "Choose a stronger password with at least eight characters.",
    "auth/password-does-not-meet-requirements":
      "This password does not meet the account security requirements. Please use a stronger password.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/network-request-failed":
      "Connection failed. Check your internet connection and try again.",
    "auth/operation-not-allowed":
      "Email and password sign-in must be enabled in Firebase.",
    "permission-denied":
      "Access was denied. Check your session and the Firestore rules.",
    "functions/unauthenticated": "Sign in before submitting your theory.",
    "functions/resource-exhausted":
      "Wait a few seconds before submitting again.",
    "functions/unavailable":
      "The case service is unavailable. Please try again later.",
    "functions/not-found": "The case service has not been deployed yet.",
    unavailable:
      "The connection is unavailable. Your clue has not been saved. Please try again.",
  };
  return messages[code] ?? "Something went wrong. Please try again.";
}
