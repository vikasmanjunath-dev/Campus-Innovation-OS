-- Access matrix (T-085): rows each role can read and delete, per table, after the stages scenario built real data.
-- A policy change that widens or narrows access changes a number here and fails the comparison; review it, then --update.
\set ON_ERROR_STOP 0
\set QUIET 1
\pset format unaligned
\pset tuples_only on
INSERT INTO auth.users SELECT u::uuid, jsonb_build_object('slug',s,'role','student','display_name',s,'institution_id',:'inst','department_id',:'dept')
FROM (VALUES ('66666666-6666-6666-6666-666666666666','hod-one')) v(u,s);
\set hod '66666666-6666-6666-6666-666666666666'
UPDATE memberships SET role='department_admin', status='active' WHERE user_id=:'hod';
RESET ROLE; SET test.uid = '';
CREATE FUNCTION zz_readable(t text) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE n bigint;
BEGIN EXECUTE format('SELECT count(*) FROM %s', t) INTO n; RETURN n;
EXCEPTION WHEN insufficient_privilege THEN RETURN -1; END $$;
CREATE FUNCTION zz_deletable(t text) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE n bigint := -1;
BEGIN
  BEGIN
    EXECUTE format('WITH d AS (DELETE FROM %s RETURNING 1) SELECT count(*) FROM d', t) INTO n;
    RAISE EXCEPTION 'undo' USING ERRCODE = 'P0001';
  EXCEPTION WHEN raise_exception THEN NULL; WHEN insufficient_privilege THEN n := -1; WHEN OTHERS THEN n := -2;
  END;
  RETURN n;
END $$;
CREATE VIEW zz_tables AS SELECT 'public.' || tablename AS t FROM pg_tables WHERE schemaname = 'public' UNION ALL SELECT 'storage.objects';
GRANT SELECT ON zz_tables TO anon, authenticated;
GRANT EXECUTE ON FUNCTION zz_readable(text), zz_deletable(text) TO anon, authenticated;
\echo legend: number = rows, -1 = permission denied
\echo READ
SET ROLE anon; SET test.uid = '';
SELECT 'anon ' || string_agg(replace(t,'public.','') || '=' || zz_readable(t), ' ' ORDER BY t) FROM zz_tables;
SET ROLE authenticated;
SET test.uid = :'stu';
SELECT 'owner-student ' || string_agg(replace(t,'public.','') || '=' || zz_readable(t), ' ' ORDER BY t) FROM zz_tables;
SET test.uid = :'oth';
SELECT 'other-student ' || string_agg(replace(t,'public.','') || '=' || zz_readable(t), ' ' ORDER BY t) FROM zz_tables;
SET test.uid = :'men';
SELECT 'assigned-mentor ' || string_agg(replace(t,'public.','') || '=' || zz_readable(t), ' ' ORDER BY t) FROM zz_tables;
SET test.uid = :'men2';
SELECT 'other-mentor ' || string_agg(replace(t,'public.','') || '=' || zz_readable(t), ' ' ORDER BY t) FROM zz_tables;
SET test.uid = :'hod';
SELECT 'department-admin ' || string_agg(replace(t,'public.','') || '=' || zz_readable(t), ' ' ORDER BY t) FROM zz_tables;
\echo DELETE (rolled back)
SET test.uid = :'oth';
SELECT 'other-student ' || string_agg(replace(t,'public.','') || '=' || zz_deletable(t), ' ' ORDER BY t) FROM zz_tables WHERE zz_deletable(t) <> 0;
SET test.uid = :'men2';
SELECT 'other-mentor ' || string_agg(replace(t,'public.','') || '=' || zz_deletable(t), ' ' ORDER BY t) FROM zz_tables WHERE zz_deletable(t) <> 0;
SET test.uid = :'men';
SELECT 'assigned-mentor ' || string_agg(replace(t,'public.','') || '=' || zz_deletable(t), ' ' ORDER BY t) FROM zz_tables WHERE zz_deletable(t) <> 0;
SET test.uid = :'stu';
SELECT 'owner-student ' || string_agg(replace(t,'public.','') || '=' || zz_deletable(t), ' ' ORDER BY t) FROM zz_tables WHERE zz_deletable(t) <> 0;
SET test.uid = :'hod';
SELECT 'department-admin ' || string_agg(replace(t,'public.','') || '=' || zz_deletable(t), ' ' ORDER BY t) FROM zz_tables WHERE zz_deletable(t) <> 0;
SET ROLE anon; SET test.uid = '';
SELECT 'anon ' || string_agg(replace(t,'public.','') || '=' || zz_deletable(t), ' ' ORDER BY t) FROM zz_tables WHERE zz_deletable(t) <> 0;
\echo UPLOAD to the evidence bucket
SET ROLE authenticated; SET test.uid = :'oth';
\echo other-student writing into another student folder must fail
INSERT INTO storage.objects(bucket_id,name) VALUES('evidence', :'stu'||'/projects/forged.pdf');
\echo other-student writing into own folder is allowed
INSERT INTO storage.objects(bucket_id,name) VALUES('evidence', :'oth'||'/projects/own.pdf') RETURNING 'ok';
\echo assigned mentor writing into another student folder must fail
SET test.uid = :'men';
INSERT INTO storage.objects(bucket_id,name) VALUES('evidence', :'stu'||'/projects/forged2.pdf');
\echo anon upload must fail
SET ROLE anon; SET test.uid = '';
INSERT INTO storage.objects(bucket_id,name) VALUES('evidence', 'x/y.pdf');
