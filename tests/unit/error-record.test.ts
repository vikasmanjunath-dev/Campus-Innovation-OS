import { describe, expect, it } from "vitest";
import { errorRecord } from "@/lib/error-record";

describe("server error record", () => {
  it("keeps the route and drops emails, ids, handles and query strings", () => {
    const record = errorRecord(
      new Error('Key (email)=(asha.rao@college.edu) for 11111111-1111-1111-1111-111111111111 exists'),
      { path: "/u/asha-rao?email=asha.rao@college.edu", method: "GET" },
      { routePath: "/u/[slug]", routeType: "render" }
    );
    expect(record.path).toBe("/u/<handle>");
    expect(record.route).toBe("/u/[slug]");
    expect(record.message).toBe("Key (email)=(<email>) for <id> exists");
    expect(JSON.stringify(record)).not.toMatch(/asha|college|1111/);
  });
});
