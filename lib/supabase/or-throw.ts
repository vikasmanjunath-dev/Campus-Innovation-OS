/** A failed read must not look like "no records": throw so the page can say loading failed. */
export function orThrow<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) {
    console.error("read failed:", result.error.message);
    throw new Error("Could not load your data.");
  }
  return result.data;
}
