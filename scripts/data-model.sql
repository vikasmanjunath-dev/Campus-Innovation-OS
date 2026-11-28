-- Prints docs/DATA_MODEL.md from a database that has the consolidated schema applied.
\pset format unaligned
\pset tuples_only on
SELECT E'# Data model\n\nGenerated from a fresh database built with `supabase/production_schema_consolidated.sql` using `scripts/data-model.sql`; do not edit by hand.';
SELECT E'\n## ' || c.relname || E'\n\n| Column | Type | Null | Default |\n|---|---|---|---|\n' ||
  (SELECT string_agg(format('| %s | %s | %s | %s |', a.attname, format_type(a.atttypid, a.atttypmod),
            CASE WHEN a.attnotnull THEN 'no' ELSE 'yes' END,
            COALESCE(replace(pg_get_expr(d.adbin, d.adrelid), '|', '\|'), '')), E'\n' ORDER BY a.attnum)
   FROM pg_attribute a LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
   WHERE a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped)
  || COALESCE(E'\n\nRow security policies:\n' ||
   (SELECT string_agg(format('- %s (%s)', p.policyname, p.cmd), E'\n' ORDER BY p.cmd, p.policyname)
    FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = c.relname), '')
  || COALESCE(E'\n\nTriggers: ' ||
   (SELECT string_agg(t.tgname, ', ' ORDER BY t.tgname) FROM pg_trigger t WHERE t.tgrelid = c.oid AND NOT t.tgisinternal), '')
FROM pg_class c WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r' ORDER BY c.relname;
SELECT E'\n## Functions\n\n| Function | Runs as |\n|---|---|\n' || string_agg(
  format('| `%s(%s)` | %s |', p.proname, pg_get_function_identity_arguments(p.oid), CASE WHEN p.prosecdef THEN 'definer' ELSE 'caller' END),
  E'\n' ORDER BY p.proname)
FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace
  AND NOT EXISTS (SELECT 1 FROM pg_depend x WHERE x.objid = p.oid AND x.deptype = 'e');
