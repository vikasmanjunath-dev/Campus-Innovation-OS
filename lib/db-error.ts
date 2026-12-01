/** What to tell a person when the database refuses a write. Raw database text is not for users. */
export function dbMessage(error: { code?: string; message?: string } | null | undefined): string {
  switch (error?.code) {
    // Raised deliberately by our own database functions, worded for the person.
    case "P0001":
      return error.message ?? "Could not save. Try again.";
    case "23505":
      return "That already exists.";
    case "22001":
    case "23502":
    case "23514":
      return "Some details are not valid. Check them and try again.";
    case "42501":
      return "You do not have permission to do that.";
    default:
      return "Could not save. Try again.";
  }
}
