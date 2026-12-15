import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

// Hex literals here do not follow light, dark or forced colours; use a theme token.
it("department charts and data carry no raw colours", () => {
  const offenders = ["components/department", "lib/department"].flatMap((dir) =>
    readdirSync(dir)
      .filter((f) => /\.tsx?$/.test(f))
      .filter((f) => /#[0-9a-f]{6}\b/i.test(readFileSync(`${dir}/${f}`, "utf8")))
      .map((f) => `${dir}/${f}`),
  );
  expect(offenders).toEqual([]);
});
