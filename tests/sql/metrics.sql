-- Pilot metrics over seeded rows. Expected: 1 event, 2 of 4 invited activated, 1 project (draft ignored),
-- 2 requests, 1 of 2 students complete, median 3 days (2 and 4), 66.7% decided.
INSERT INTO auth.users SELECT u::uuid, jsonb_build_object('slug',s,'role',r,'display_name',s,'institution_id',:'inst','department_id',:'dept')
FROM (VALUES (:'stu','stu-one','student'),(:'oth','stu-two','student'),(:'men','men-one','mentor')) v(u,s,r);
UPDATE memberships SET status='active';
UPDATE profiles SET bio='b', programme='p', study_year=2, skills=ARRAY['x'] WHERE id=:'stu';
UPDATE profiles SET bio='only a bio' WHERE id=:'oth';
INSERT INTO projects(id,institution_id,department_id,created_by,mentor_id,title,problem_statement,solution_description,status,created_at) VALUES
 ('aaaaaaaa-0000-0000-0000-000000000001',:'inst',:'dept',:'stu',:'men','Real','p','s','submitted','2027-01-12'),
 ('aaaaaaaa-0000-0000-0000-000000000002',:'inst',:'dept',:'stu',:'men','Draft','p','s','draft','2027-01-12');
INSERT INTO project_members(project_id,user_id,membership_role) VALUES ('aaaaaaaa-0000-0000-0000-000000000001',:'stu','lead');
INSERT INTO stage_requests(id,project_id,requested_by,from_stage,to_stage,student_notes,status,created_at) VALUES
 ('bbbbbbbb-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001',:'stu','idea','prototype','n','verified','2027-01-13'),
 ('bbbbbbbb-0000-0000-0000-000000000002','aaaaaaaa-0000-0000-0000-000000000001',:'stu','prototype','validation','n','submitted','2027-01-20');
INSERT INTO achievements(id,user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status,created_at,submitted_at)
VALUES ('cccccccc-0000-0000-0000-000000000001',:'oth',:'inst',:'dept','Win','hackathon','d','2027-01-01','submitted','2027-01-02','2027-01-14');
INSERT INTO reviews(reviewer_id,target_type,target_id,decision,feedback,created_at) VALUES
 (:'men','stage_request','bbbbbbbb-0000-0000-0000-000000000001','approved','good enough work','2027-01-15'),
 (:'men','achievement','cccccccc-0000-0000-0000-000000000001','changes_requested','add the certificate','2027-01-18');
-- Guardrail cases, dated before the window: a verified record nobody approved and a file that is gone.
INSERT INTO achievements(id,user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status,created_at,submitted_at,first_submitted_at)
VALUES ('cccccccc-0000-0000-0000-000000000002',:'stu',:'inst',:'dept','Old','hackathon','d','2026-10-01','verified','2026-10-01','2026-10-01','2026-10-01');
INSERT INTO evidence_files(owner_user_id,storage_path,file_name,mime_type,file_size) VALUES
 (:'stu',:'stu' || '/kept.pdf','kept.pdf','application/pdf',1),(:'stu',:'stu' || '/gone.pdf','gone.pdf','application/pdf',1);
INSERT INTO storage.objects(bucket_id,name) VALUES ('evidence',:'stu' || '/kept.pdf');
\set start '2027-01-11'
\set end '2027-02-08'
\set invited 4
\i :root/scripts/pilot-metrics.sql
