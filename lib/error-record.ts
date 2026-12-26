const EMAIL = /[^\s@/"'<>()=:]+@[^\s@/"'<>()]+\.[a-z]{2,}/gi;
const ID = /[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi;

const scrub = (s: string) => s.replace(EMAIL, "<email>").replace(ID, "<id>").slice(0, 300);

/** One log line per server error, with nothing that identifies a person. */
export function errorRecord(
  error: unknown,
  request: { path: string; method: string },
  context: { routePath: string; routeType: string }
) {
  const e = error as { name?: string; message?: string; digest?: string };
  return {
    level: "error",
    time: new Date().toISOString(),
    method: request.method,
    // Query strings are dropped; public profile handles are derived from names.
    path: scrub(request.path.split("?")[0]!.replace(/^\/u\/[^/]+/, "/u/<handle>")),
    route: context.routePath,
    type: context.routeType,
    name: e?.name ?? "Error",
    message: scrub(String(e?.message ?? error)),
    digest: e?.digest,
  };
}
