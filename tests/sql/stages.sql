\set ON_ERROR_STOP 0
INSERT INTO auth.users SELECT u::uuid, jsonb_build_object('slug',s,'role',r,'display_name',s,'institution_id',:'inst','department_id',:'dept')
FROM (VALUES (:'stu','stu-one','student'),(:'men','men-one','mentor'),(:'oth','stu-one','student'),(:'men2','men-two','mentor')) v(u,s,r);
\echo T1_signup_profiles_memberships
SELECT p.slug, m.role, m.status FROM profiles p JOIN memberships m ON m.user_id=p.id ORDER BY 1;
\echo T2_admin_role_signup_must_fail
INSERT INTO auth.users VALUES (gen_random_uuid(), jsonb_build_object('slug','evil','role','platform_admin','institution_id',:'inst','department_id',:'dept'));
UPDATE memberships SET status='active' WHERE role='mentor';
SET ROLE authenticated; SET test.uid = :'stu';
\echo T3_mentor_list
SELECT display_name FROM list_department_mentors(:'dept');
\echo T4_self_as_mentor_must_fail
INSERT INTO projects(institution_id,department_id,created_by,mentor_id,title,problem_statement,solution_description) VALUES(:'inst',:'dept',:'stu',:'stu','x','p','s');
\echo T5_create_private_project_returning
INSERT INTO projects(institution_id,department_id,created_by,mentor_id,title,problem_statement,solution_description,status) VALUES(:'inst',:'dept',:'stu',:'men','Real','p','s','submitted') RETURNING id AS pid \gset
INSERT INTO project_members(project_id,user_id,membership_role) VALUES(:'pid',:'stu','lead');
\echo T6_change_mentor_by_student_must_fail
UPDATE projects SET mentor_id=:'men2' WHERE id=:'pid';
\echo T7_direct_request_insert_must_fail
INSERT INTO stage_requests(project_id,requested_by,from_stage,to_stage,student_notes) VALUES(:'pid',:'stu','idea','prototype','n');
\echo T8_no_upload_must_fail
SELECT submit_stage_request(:'pid','idea','prototype','progress','', 'a.pdf', :'stu'||'/projects/a.pdf','application/pdf',10);
INSERT INTO storage.objects(bucket_id,name) VALUES('evidence', :'stu'||'/projects/a.pdf');
\echo T9_skip_stage_must_fail
SELECT submit_stage_request(:'pid','idea','pilot','progress','', 'a.pdf', :'stu'||'/projects/a.pdf','application/pdf',10);
\echo T10_submit_ok
SELECT submit_stage_request(:'pid','idea','prototype','progress','', 'a.pdf', :'stu'||'/projects/a.pdf','application/pdf',10) AS rid \gset
\echo T11_self_approve_must_fail
SELECT decide_stage_transition(:'rid','approved','looks good to me');
\echo T12_self_points_must_fail
INSERT INTO project_points(project_id,user_id,points,reason,source_type) VALUES(:'pid',:'stu',999,'x','project_created');
SET test.uid = :'oth';
\echo T13_outsider_reads_0_and_cannot_decide
SELECT count(*) FROM storage.objects;
SELECT decide_stage_transition(:'rid','approved','looks good to me');
SET test.uid = :'men2';
\echo T14_unassigned_mentor_reads_0
SELECT count(*) FROM storage.objects;
SET test.uid = :'men';
\echo T15_mentor_sees_request_file_student
SELECT r.status, e.file_name, p.display_name, (SELECT count(*) FROM storage.objects) files FROM stage_requests r JOIN evidence_files e ON e.stage_request_id=r.id JOIN profiles p ON p.id=r.requested_by;
\echo T16_approve
SELECT decide_stage_transition(:'rid','approved','Evidence checks out.');
\echo T17_second_decision_must_fail
SELECT decide_stage_transition(:'rid','approved','again again again');
SET test.uid = :'stu';
\echo T18_student_result
SELECT current_stage,(SELECT sum(points) FROM project_points) pts,(SELECT count(*) FROM project_stage_history) hist,(SELECT reviewer_feedback FROM stage_requests) fb FROM projects;
\echo A1_self_verified_insert_must_fail
INSERT INTO achievements(user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status) VALUES(:'stu',:'inst',:'dept','t','hackathon','d',now(),'verified');
\echo A2_draft_then_self_verify_must_fail
INSERT INTO achievements(user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status) VALUES(:'stu',:'inst',:'dept','Award','hackathon','d',now(),'draft') RETURNING id AS aid \gset
UPDATE achievements SET verification_status='verified' WHERE id=:'aid';
UPDATE achievements SET verification_status='submitted' WHERE id=:'aid';
\echo A3_owner_rpc_must_fail
SELECT decide_achievement(:'aid','verified','great work');
\echo A4_peer_must_fail
SET test.uid = :'oth';
SELECT decide_achievement(:'aid','verified','great work');
\echo A5_fake_review_must_fail
INSERT INTO reviews(reviewer_id,target_type,target_id,decision,feedback) VALUES(:'oth','achievement',:'aid','approved','x');
\echo A6_mentor_sees_and_verifies
SET test.uid = :'men2';
SELECT a.title,p.display_name FROM achievements a JOIN profiles p ON p.id=a.user_id;
SELECT decide_achievement(:'aid','verified','Certificate checks out.');
\echo A7_twice_must_fail
SELECT decide_achievement(:'aid','rejected','changed my mind');
SET test.uid = :'stu';
\echo A8_student_sees
SELECT verification_status,reviewer_feedback FROM achievements;
RESET ROLE; SET test.uid = '';
\echo S1 approval made the project active
SELECT status FROM projects WHERE current_stage='prototype';
