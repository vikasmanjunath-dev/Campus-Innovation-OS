import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const pages = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? pages(join(dir, e.name)) : e.name === "page.tsx" ? [dir] : [],
  );

const titleOf = (dir: string) => {
  for (const name of ["layout.tsx", "page.tsx"]) {
    const file = join(dir, name);
    if (!existsSync(file)) continue;
    const m = readFileSync(file, "utf8").match(/title: (?:\{ (?:default|absolute): )?("[^"]+"|title)/);
    if (m) return m[1];
  }
};

describe("page titles (WCAG 2.4.2)", () => {
  const routes = pages("app").filter((d) => d !== "app");
  it("every route names itself", () => {
    expect(routes.filter((d) => !titleOf(d))).toEqual([]);
  });
  it("no two routes share a title", () => {
    const titles = routes.map(titleOf);
    expect(titles.filter((t, i) => titles.indexOf(t) !== i)).toEqual([]);
  });
});
