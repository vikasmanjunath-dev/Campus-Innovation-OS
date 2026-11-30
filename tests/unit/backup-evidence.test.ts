// @vitest-environment node
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { backup, prune, restore, unreferenced } from "../../scripts/backup-evidence.mjs";

const dir = mkdtempSync(join(tmpdir(), "evidence-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function fakeBucket(objects: Map<string, string>) {
  return {
    async download(name: string) {
      const body = objects.get(name);
      return body === undefined ? { data: null, error: { message: "Object not found" } } : { data: new Blob([body]), error: null };
    },
    async upload(name: string, body: Buffer) {
      objects.set(name, body.toString());
      return { error: null };
    },
  };
}
const record = (storage_path: string, size = 5) => ({ storage_path, mime_type: "text/plain", file_size: size });

describe("evidence backup", () => {
  it("copies once, reports missing files and puts a lost one back", async () => {
    const objects = new Map([["u1/a.txt", "hello"]]);
    const records = [record("evidence/u1/a.txt"), record("u1/gone.txt")];

    const first = await backup(fakeBucket(objects), records, dir);
    expect(first).toMatchObject({ copied: 1, present: 0 });
    expect(first.failed).toEqual(["u1/gone.txt: Object not found"]);
    expect((await backup(fakeBucket(objects), records, dir)).present).toBe(1);

    objects.delete("u1/a.txt");
    expect((await restore(fakeBucket(objects), [records[0]], dir)).copied).toBe(1);
    expect(objects.get("u1/a.txt")).toBe("hello");
    expect(readFileSync(join(dir, "u1/a.txt"), "utf8")).toBe("hello");
  });

  it("prunes only copies without a record, and nothing when there are no records", () => {
    writeFileSync(join(dir, "u1/deleted.txt"), "bye");
    expect(() => prune(dir, [])).toThrow("refusing");
    expect(unreferenced(dir, [record("evidence/u1/a.txt")])).toEqual([join("u1", "deleted.txt")]);
    expect(prune(dir, [record("evidence/u1/a.txt")])).toBe(1);
    expect(existsSync(join(dir, "u1/deleted.txt"))).toBe(false);
    expect(existsSync(join(dir, "u1/a.txt"))).toBe(true);
  });

  it("refuses a stored path that points outside the directory", async () => {
    const result = await backup(fakeBucket(new Map([["../x", "hello"]])), [record("../x")], dir);
    expect(result.copied).toBe(0);
    expect(result.failed[0]).toContain("leaves the backup directory");
  });
});
