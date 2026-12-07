// Concatenates every migration into supabase/production_schema_consolidated.sql (fresh databases only).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const dir = "supabase/migrations";
const parts = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()
  .map((f) => `\n-- ===== ${f} =====\n${readFileSync(`${dir}/${f}`, "utf8")}`);
writeFileSync(
  "supabase/production_schema_consolidated.sql",
  "-- Campus Innovation OS: all migrations in order, for a FRESH database. Generated; do not edit by hand.\n" +
    "-- Regenerate: npm run db:consolidate. Then run supabase/seed.sql.\n" + parts.join("")
);
