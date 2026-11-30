// Copies evidence files out of Storage, and puts lost ones back. Database dumps do not contain them.
//   node scripts/backup-evidence.mjs <directory>            download every file a record refers to
//   node scripts/backup-evidence.mjs <directory> --restore  upload the ones Storage no longer has
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment.
// The directory holds personal data. Exits 1 if any file could not be copied.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

/** The object name inside the bucket (some stored paths carry the bucket name too). */
export const objectName = (path) => path.replace(/^evidence\//, "");

/** Where an object lives on disk. Stored paths come from users, so they must stay inside the directory. */
export function localPath(dir, name) {
  const root = resolve(dir);
  const target = resolve(root, name);
  if (!target.startsWith(root + sep)) throw new Error("path leaves the backup directory");
  return target;
}

export async function backup(bucket, records, dir) {
  const result = { copied: 0, present: 0, failed: [] };
  for (const record of records) {
    const name = objectName(record.storage_path);
    try {
      const target = localPath(dir, name);
      // Upload names are timestamped and never overwritten, so a same-size copy is current.
      if (existsSync(target) && statSync(target).size === Number(record.file_size)) {
        result.present++;
        continue;
      }
      const { data, error } = await bucket.download(name);
      if (error) throw new Error(error.message);
      mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
      writeFileSync(target, Buffer.from(await data.arrayBuffer()), { mode: 0o600 });
      result.copied++;
    } catch (error) {
      result.failed.push(`${name}: ${error.message}`);
    }
  }
  return result;
}

export async function restore(bucket, records, dir) {
  const result = { copied: 0, present: 0, failed: [] };
  for (const record of records) {
    const name = objectName(record.storage_path);
    try {
      if (!(await bucket.download(name)).error) {
        result.present++;
        continue;
      }
      const body = readFileSync(localPath(dir, name));
      const { error } = await bucket.upload(name, body, { contentType: record.mime_type, upsert: false });
      if (error) throw new Error(error.message);
      result.copied++;
    } catch (error) {
      result.failed.push(`${name}: ${error.message}`);
    }
  }
  return result;
}

/** Every evidence record, read in pages so a large table is not silently cut off. */
async function allRecords(client) {
  const rows = [];
  for (;;) {
    const { data, error } = await client
      .from("evidence_files")
      .select("storage_path, mime_type, file_size")
      .order("id")
      .range(rows.length, rows.length + 999);
    if (error) throw new Error(`Could not read evidence_files: ${error.message}`);
    if (!data.length) return rows;
    rows.push(...data);
  }
}

async function main([dir, flag]) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!dir || !url || !key || (flag && flag !== "--restore")) {
    console.error("usage: NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/backup-evidence.mjs <directory> [--restore]");
    process.exit(2);
  }
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient(url, key, { auth: { persistSession: false } });
  const records = await allRecords(client);
  const result = await (flag ? restore : backup)(client.storage.from("evidence"), records, dir);
  console.log(`${records.length} records: ${result.copied} ${flag ? "restored" : "copied"}, ${result.present} already there, ${result.failed.length} failed`);
  for (const line of result.failed) console.error(line);
  if (result.failed.length) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
