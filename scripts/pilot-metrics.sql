-- Pilot metrics (goals.md) for one department. Read-only; run with an owner connection, which
-- bypasses row security. "end" is exclusive and "invited" is the number of students invited.
--   psql "$DATABASE_URL" -v dept=<department uuid> -v start=2027-01-11 -v end=2027-02-08 -v invited=25 -f scripts/pilot-metrics.sql
-- Not covered: KR3.3 (survey) and KR4.1 (timed task).
WITH students AS (
  SELECT DISTINCT p.* FROM public.memberships m JOIN public.profiles p ON p.id = m.user_id
  WHERE m.department_id = :'dept' AND m.role = 'student' AND m.status = 'active'
),
activated AS (
  SELECT id FROM students WHERE coalesce(trim(bio), '') <> '' OR coalesce(cardinality(skills), 0) > 0
),
complete AS (
  SELECT s.id FROM students s
  WHERE coalesce(trim(s.bio), '') <> '' AND coalesce(trim(s.programme), '') <> ''
    AND s.study_year IS NOT NULL AND coalesce(cardinality(s.skills), 0) > 0
    AND (EXISTS (SELECT 1 FROM public.project_members pm JOIN public.projects pr ON pr.id = pm.project_id
                 WHERE pm.user_id = s.id AND pr.status <> 'draft')
         OR EXISTS (SELECT 1 FROM public.evidence_files e WHERE e.owner_user_id = s.id))
),
new_projects AS (
  SELECT id FROM public.projects
  WHERE department_id = :'dept' AND status <> 'draft' AND created_at >= :'start' AND created_at < :'end'
),
requests AS (
  SELECT r.id, r.created_at FROM public.stage_requests r JOIN public.projects pr ON pr.id = r.project_id
  WHERE pr.department_id = :'dept' AND r.created_at >= :'start' AND r.created_at < :'end'
),
-- Achievements are timed from their first hand-in.
submissions AS (
  SELECT id, created_at, 'stage_request' AS kind FROM requests
  UNION ALL
  SELECT id, coalesce(first_submitted_at, created_at), 'achievement' FROM public.achievements
  WHERE department_id = :'dept' AND verification_status <> 'draft' AND coalesce(first_submitted_at, created_at) >= :'start' AND coalesce(first_submitted_at, created_at) < :'end'
),
first_decision AS (
  SELECT s.id, s.created_at, min(v.created_at) AS decided_at
  FROM submissions s LEFT JOIN public.reviews v ON v.target_id = s.id AND v.target_type = s.kind AND v.created_at < :'end'
  GROUP BY s.id, s.created_at
),
progress AS (
  SELECT v.id FROM public.reviews v
  WHERE v.decision = 'approved' AND v.created_at >= :'start' AND v.created_at < :'end'
    AND (EXISTS (SELECT 1 FROM public.stage_requests r JOIN public.projects pr ON pr.id = r.project_id
                 WHERE v.target_type = 'stage_request' AND r.id = v.target_id AND pr.department_id = :'dept')
         OR EXISTS (SELECT 1 FROM public.achievements a
                    WHERE v.target_type = 'achievement' AND a.id = v.target_id AND a.department_id = :'dept'))
),
self_reviews AS (
  SELECT v.id FROM public.reviews v
  WHERE EXISTS (SELECT 1 FROM public.achievements a
                WHERE v.target_type = 'achievement' AND a.id = v.target_id AND a.user_id = v.reviewer_id
                  AND a.department_id = :'dept')
     OR EXISTS (SELECT 1 FROM public.stage_requests r JOIN public.projects pr ON pr.id = r.project_id
                WHERE v.target_type = 'stage_request' AND r.id = v.target_id AND r.requested_by = v.reviewer_id
                  AND pr.department_id = :'dept')
),
-- Guardrails over all time, not only the window.
unreviewed AS (
  SELECT t.id FROM (
    SELECT a.id, 'achievement' AS kind FROM public.achievements a
    WHERE a.department_id = :'dept' AND a.verification_status = 'verified'
    UNION ALL
    SELECT r.id, 'stage_request' FROM public.stage_requests r JOIN public.projects pr ON pr.id = r.project_id
    WHERE pr.department_id = :'dept' AND r.status = 'verified'
  ) t
  WHERE NOT EXISTS (SELECT 1 FROM public.reviews v
                    WHERE v.target_id = t.id AND v.target_type = t.kind AND v.decision = 'approved')
),
lost_evidence AS (
  SELECT e.id FROM public.evidence_files e
  WHERE e.owner_user_id IN (SELECT id FROM students)
    AND NOT EXISTS (SELECT 1 FROM storage.objects o
                    WHERE o.bucket_id = 'evidence' AND e.storage_path IN (o.name, 'evidence/' || o.name))
)
SELECT * FROM (VALUES
  ('north_star verified progress events', (SELECT count(*) FROM progress)::numeric, 'track'),
  ('KR2.1 activation % of invited', round(100.0 * (SELECT count(*) FROM activated) / nullif(:invited, 0), 1), '>=60'),
  ('KR2.2 projects submitted', (SELECT count(*) FROM new_projects)::numeric, '>=8'),
  ('KR2.2 stage requests', (SELECT count(*) FROM requests)::numeric, '>=20'),
  ('KR2.3 complete profiles % of students', (SELECT round(100.0 * (SELECT count(*) FROM complete) / nullif(count(*), 0), 1) FROM students), '>=70'),
  ('KR3.1 median days to first decision', (SELECT round((percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM decided_at - created_at) / 86400))::numeric, 1) FROM first_decision WHERE decided_at IS NOT NULL), '<=7'),
  ('KR3.1 undecided over 7 days at end', (SELECT count(*) FROM first_decision WHERE decided_at IS NULL AND created_at < :'end'::timestamptz - interval '7 days')::numeric, '0'),
  ('KR3.2 submissions decided %', (SELECT round(100.0 * count(decided_at) / nullif(count(*), 0), 1) FROM first_decision), '>=90'),
  ('guardrail self-reviews', (SELECT count(*) FROM self_reviews)::numeric, '0'),
  ('guardrail verified without approval', (SELECT count(*) FROM unreviewed)::numeric, '0'),
  ('guardrail lost evidence files', (SELECT count(*) FROM lost_evidence)::numeric, '0')
) AS metrics(metric, value, target);
