export function friendlyError(error: unknown): string {
  if (error && typeof error === "object" && "data" in error) {
    const data = error.data;
    if (data && typeof data === "object" && "error" in data) {
      const detail = data.error;
      if (
        detail &&
        typeof detail === "object" &&
        "message" in detail &&
        typeof detail.message === "string"
      )
        return detail.message;
    }
  }
  if (error && typeof error === "object" && "status" in error) {
    if (error.status === "FETCH_ERROR")
      return "Cannot connect to the game server. Check that the backend is running and try again.";
    if (error.status === 401)
      return "Your session has expired. Please log in again.";
    if (error.status === 503)
      return "Saved progress is temporarily unavailable. Please try again.";
  }
  return "The request could not be completed. Please try again.";
}
