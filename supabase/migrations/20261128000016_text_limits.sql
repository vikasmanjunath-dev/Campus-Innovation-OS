-- The forms limit text length, but the database API did not. NOT VALID: existing rows are left alone.
-- Run after 20261128000015. Limits are at or above the form limits.
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('profiles', 'display_name', 60), ('profiles', 'bio', 500), ('profiles', 'programme', 100),
    ('projects', 'title', 120), ('projects', 'problem_statement', 2000), ('projects', 'solution_description', 2000),
    ('projects', 'expected_outcome', 1000),
    ('achievements', 'title', 120), ('achievements', 'description', 1000), ('achievements', 'achievement_type', 40),
    ('collaboration_invitations', 'contribution_role', 60), ('collaboration_invitations', 'message', 500),
    ('collaboration_opportunities', 'title', 120), ('collaboration_opportunities', 'description', 1500),
    ('collaboration_opportunities', 'expected_contribution', 600),
    ('collaboration_applications', 'statement', 1000)
  ) AS t(tbl, col, max_len) LOOP
    EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT IF EXISTS %I', r.tbl, 'len_' || r.col);
    EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I CHECK (char_length(%I) <= %s) NOT VALID', r.tbl, 'len_' || r.col, r.col, r.max_len);
  END LOOP;
END $$;
