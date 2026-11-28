/** Server actions report their own errors; this covers the call itself failing (offline, server down). */
export async function attempt<T extends { success: boolean; error?: string }>(
  run: () => Promise<T>
): Promise<T | { success: false; error: string }> {
  try {
    return await run();
  } catch {
    return { success: false, error: "Could not reach the server. Check your connection and try again." };
  }
}
