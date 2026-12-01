\set QUIET 1
\pset format unaligned
\pset tuples_only on
INSERT INTO auth.users SELECT u::uuid, jsonb_build_object('slug',s,'role',r,'display_name',s,'institution_id',:'inst','department_id',:'dept') FROM (VALUES (:'stu','stu-one','student'),(:'men','men-one','mentor'),(:'men2','men-two','mentor')) v(u,s,r);
INSERT INTO auth.users SELECT u::uuid, jsonb_build_object('slug',s,'role','student','display_name',s,'institution_id',:'inst','department_id',:'dept')
FROM (VALUES ('55555555-5555-5555-5555-555555555555','stu-two'),('66666666-6666-6666-6666-666666666666','hod-one'),('77777777-7777-7777-7777-777777777777','stu-new')) v(u,s);
\set two '55555555-5555-5555-5555-555555555555'
\set hod '66666666-6666-6666-6666-666666666666'
UPDATE memberships SET role='department_admin', status='active' WHERE user_id=:'hod';
UPDATE memberships SET status='active' WHERE user_id IN (:'stu',:'two',:'men');
UPDATE profiles SET visibility='institution_only' WHERE id=:'two';
INSERT INTO projects(id,institution_id,department_id,created_by,title,problem_statement,solution_description,status) VALUES('99999999-9999-9999-9999-999999999999',:'inst',:'dept',:'stu','Proj','p','s','active');
\set pid '99999999-9999-9999-9999-999999999999'
INSERT INTO project_members(project_id,user_id,membership_role) VALUES(:'pid',:'stu','lead');
SET ROLE authenticated; SET test.uid = :'stu';
\echo A1 search finds visible student only
SELECT slug FROM search_students('stu');
INSERT INTO collaboration_invitations(project_id,inviter_id,invitee_id,contribution_role) VALUES(:'pid',:'stu',:'two','UI') RETURNING 'A2 invited';
\echo A3 inviter cannot accept for invitee
SELECT respond_invitation(id,'accepted') FROM collaboration_invitations;
SET test.uid = :'two';
\echo A4 invitee sees project, notification, accepts
SELECT title FROM projects WHERE id=:'pid';
SELECT message FROM notifications;
SELECT respond_invitation(id,'accepted') IS NOT NULL FROM collaboration_invitations;
SELECT count(*) AS members FROM project_members WHERE project_id=:'pid';
\echo A5 forge notification fails
INSERT INTO notifications(user_id,message,href) VALUES(:'stu','x','/');
SET test.uid = :'stu';
INSERT INTO collaboration_opportunities(id,project_id,owner_id,title,description,expected_contribution,spots_available) VALUES('88888888-8888-8888-8888-888888888888',:'pid',:'stu','RF role','d','e',1);
RESET ROLE; UPDATE memberships SET status='active' WHERE user_id='77777777-7777-7777-7777-777777777777'; SET ROLE authenticated;
SET test.uid = '77777777-7777-7777-7777-777777777777';
\echo A6 self-accepted application fails
INSERT INTO collaboration_applications(opportunity_id,applicant_id,statement,status) VALUES('88888888-8888-8888-8888-888888888888',auth.uid(),'s','accepted');
INSERT INTO collaboration_applications(opportunity_id,applicant_id,statement) VALUES('88888888-8888-8888-8888-888888888888',auth.uid(),'s') RETURNING 'A7 applied';
SET test.uid = :'stu';
\echo A8 owner accepts, member added, slot closes
SELECT respond_application(id,'accepted') IS NOT NULL FROM collaboration_applications;
SELECT status FROM collaboration_opportunities;
SELECT count(*) FROM project_members WHERE project_id=:'pid';
\echo A9 student cannot list or decide memberships
SELECT count(*) FROM list_memberships();
SET test.uid = :'hod';
\echo B1 hod cannot update memberships directly
UPDATE memberships SET role='platform_admin' WHERE user_id=:'stu';
\echo B2 hod cannot decide own
SELECT decide_membership(id,'active') FROM list_memberships() WHERE user_id=:'hod';
\echo B3 hod approves a mentor
SELECT decide_membership(id,'active') FROM list_memberships() WHERE display_name='men-two';
SELECT status FROM list_memberships() WHERE display_name='men-two';
\echo B4 forged decision audit fails
INSERT INTO audit_events(actor_user_id,action,target_type) VALUES(auth.uid(),'ACHIEVEMENT_VERIFIED','x');
RESET ROLE;
SELECT 'roles', string_agg(DISTINCT role, ',') FROM memberships WHERE user_id=:'stu';
SET ROLE authenticated;
SET test.uid = :'two';
\echo C1 contributor cannot archive
UPDATE projects SET status='archived' WHERE id=:'pid';
\echo C2 contributor cannot post feedback
INSERT INTO project_feedback(project_id,author_id,body) VALUES(:'pid',auth.uid(),'long enough text');
\echo C3 hod posts feedback, team notified
SET test.uid = :'hod';
INSERT INTO project_feedback(project_id,author_id,body) VALUES(:'pid',auth.uid(),'long enough text');
SET test.uid = :'two';
SELECT count(*) FROM project_feedback;
SELECT count(*) FROM notifications WHERE message LIKE 'New mentor feedback%';
\echo C4 creator archives and updated_at moves
SET test.uid = :'stu';
UPDATE projects SET status='archived' WHERE id=:'pid' RETURNING status, updated_at > created_at;
RESET ROLE;
INSERT INTO achievements(id,user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status)
VALUES('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',:'stu',:'inst',:'dept','Win','hackathon','d','2026-01-01','submitted');
SET ROLE authenticated; SET test.uid = :'stu';
\echo D1 owner attaches two files while pending
INSERT INTO evidence_files(owner_user_id,achievement_id,file_name,storage_path,mime_type,file_size)
SELECT auth.uid(),'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',n,auth.uid()||'/achievements/'||n,'application/pdf',10 FROM unnest(ARRAY['a.pdf','b.pdf']) n;
SELECT count(*) FROM evidence_files WHERE achievement_id='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
SET test.uid = :'men'; SELECT decide_achievement('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','verified','Checked both files.') IS NOT NULL;
SET test.uid = :'stu';
\echo D2 no new files after the decision
INSERT INTO evidence_files(owner_user_id,achievement_id,file_name,storage_path,mime_type,file_size)
VALUES(auth.uid(),'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','c.pdf',auth.uid()||'/achievements/c.pdf','application/pdf',10);
RESET ROLE;
INSERT INTO project_members(project_id,user_id,membership_role) VALUES(:'pid',:'two','contributor') ON CONFLICT DO NOTHING;
SET ROLE authenticated; SET test.uid = :'two';
\echo E1 member cannot take ownership
UPDATE projects SET created_by=auth.uid() WHERE id=:'pid';
\echo E2 member adds and completes a milestone
INSERT INTO project_milestones(project_id,title) VALUES(:'pid','Field test') RETURNING title;
UPDATE project_milestones SET done_at=now() RETURNING done_at IS NOT NULL;
\echo E3 adviser reads but cannot edit
SET test.uid = :'hod';
SELECT count(*) FROM project_milestones;
UPDATE project_milestones SET title='Hijacked' RETURNING title;
\echo E4 outsider sees nothing
SET test.uid = '77777777-7777-7777-7777-777777777778';
SELECT count(*) FROM project_milestones;
SET test.uid = :'stu';
\echo F1 draft cannot request a stage
INSERT INTO projects(id,institution_id,department_id,created_by,title,problem_statement,solution_description,status)
VALUES('dddddddd-dddd-dddd-dddd-dddddddddddd',:'inst',:'dept',auth.uid(),'Draft one','p','s','draft');
INSERT INTO project_members(project_id,user_id,membership_role) VALUES('dddddddd-dddd-dddd-dddd-dddddddddddd',auth.uid(),'lead');
RESET ROLE;
INSERT INTO stage_requests(project_id,requested_by,from_stage,to_stage,student_notes) VALUES('dddddddd-dddd-dddd-dddd-dddddddddddd',:'stu','idea','prototype','n');
SET ROLE authenticated;
UPDATE projects SET status='submitted' WHERE id='dddddddd-dddd-dddd-dddd-dddddddddddd' RETURNING status;
\echo F2 no return to draft
UPDATE projects SET status='draft' WHERE id='dddddddd-dddd-dddd-dddd-dddddddddddd';
\echo F3 students cannot write audit rows or change roles
INSERT INTO audit_events(actor_user_id,action,target_type) VALUES(auth.uid(),'PROJECT_CREATED','project');
SELECT set_member_role(id,'platform_admin') FROM memberships WHERE user_id=auth.uid();
\echo F4 hod cannot mint admins but can make a mentor
SET test.uid = :'hod';
SELECT set_member_role(id,'department_admin') FROM list_memberships() WHERE display_name='stu-two';
SELECT set_member_role(id,'mentor') FROM list_memberships() WHERE display_name='stu-two';
SELECT role FROM list_memberships() WHERE display_name='stu-two';
RESET ROLE;
\echo F5 database recorded creations
SELECT count(*) > 0 FROM audit_events WHERE action='PROJECT_CREATED' AND metadata->>'title'='Draft one';
SET ROLE authenticated; SET test.uid = :'two';
\echo G1 twenty-first achievement within an hour is refused
DO $$ BEGIN
  FOR i IN 1..10 LOOP
    INSERT INTO achievements(user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status)
    SELECT auth.uid(), institution_id, department_id, 'burst','hackathon','d','2026-01-01','draft' FROM memberships WHERE user_id=auth.uid() LIMIT 1;
  END LOOP;
  FOR i IN 1..11 LOOP
    INSERT INTO achievements(user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status)
    SELECT auth.uid(), institution_id, department_id, 'burst','hackathon','d','2026-01-01','draft' FROM memberships WHERE user_id=auth.uid() LIMIT 1;
  END LOOP;
END $$;
SELECT count(*) FROM achievements WHERE title='burst';
\echo G2 unreferenced upload can be removed, referenced one cannot
SET test.uid = :'stu';
INSERT INTO storage.objects(bucket_id,name) VALUES('evidence', auth.uid()||'/achievements/a.pdf'), ('evidence', auth.uid()||'/achievements/orphan.pdf');
DELETE FROM storage.objects WHERE name LIKE auth.uid()||'/achievements/%';
RESET ROLE;
SELECT split_part(name,'/',3) FROM storage.objects WHERE name LIKE '%/achievements/%' ORDER BY 1;
SET ROLE anon; SET test.uid = '';
\echo H1 visitors see department names for sign-up only
SELECT count(*) >= 1 FROM list_signup_departments();
SELECT count(*) FROM departments;
RESET ROLE;
\echo I1 only the creator or the member removes a member; creator stays
RESET ROLE;
INSERT INTO projects(id,institution_id,department_id,created_by,title,problem_statement,solution_description,status)
VALUES('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',:'inst',:'dept',:'stu','Team','p','s','active');
INSERT INTO project_members(project_id,user_id,membership_role) VALUES('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',:'stu','lead'),('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',:'two','contributor');
SET ROLE authenticated; SET test.uid = :'hod';
SELECT remove_member('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',:'two');
SET test.uid = :'two';
SELECT remove_member('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',:'stu');
SELECT remove_member('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',auth.uid());
\echo I2 invitation cancelled by inviter only
SET test.uid = :'stu';
INSERT INTO collaboration_invitations(id,project_id,inviter_id,invitee_id,contribution_role) VALUES('ffffffff-ffff-ffff-ffff-ffffffffffff','eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',auth.uid(),:'two','x');
SET test.uid = :'two';
SELECT cancel_invitation('ffffffff-ffff-ffff-ffff-ffffffffffff');
SET test.uid = :'stu';
SELECT cancel_invitation('ffffffff-ffff-ffff-ffff-ffffffffffff');
SELECT status FROM collaboration_invitations WHERE id='ffffffff-ffff-ffff-ffff-ffffffffffff';
\echo I3 withdraw own undecided request only
RESET ROLE;
INSERT INTO stage_requests(id,project_id,requested_by,from_stage,to_stage,student_notes) VALUES('abababab-abab-abab-abab-abababababab','eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',:'stu','idea','prototype','n');
SET ROLE authenticated; SET test.uid = :'two';
SELECT withdraw_stage_request('abababab-abab-abab-abab-abababababab');
SET test.uid = :'stu';
SELECT withdraw_stage_request('abababab-abab-abab-abab-abababababab');
SELECT count(*) FROM stage_requests WHERE id='abababab-abab-abab-abab-abababababab';
RESET ROLE;
\echo J1 withdraw own pending achievement, then resubmit; others cannot
INSERT INTO achievements(id,user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status)
VALUES('cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd',:'stu',:'inst',:'dept','W','hackathon','d','2026-01-01','submitted');
SET ROLE authenticated; SET test.uid = :'two';
SELECT withdraw_achievement('cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd');
SET test.uid = :'stu';
SELECT withdraw_achievement('cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd');
UPDATE achievements SET verification_status='submitted' WHERE id='cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd' RETURNING verification_status;
\echo J2 only an unused draft can be deleted
INSERT INTO projects(id,institution_id,department_id,created_by,title,problem_statement,solution_description,status)
VALUES('babababa-baba-baba-baba-babababababa',:'inst',:'dept',auth.uid(),'Del','p','s','draft');
SELECT delete_draft_project('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee');
SELECT delete_draft_project('babababa-baba-baba-baba-babababababa');
SELECT count(*) FROM projects WHERE id='babababa-baba-baba-baba-babababababa';
RESET ROLE;
\echo K1 only administrators set stage requirements
SET ROLE authenticated; SET test.uid = :'stu';
INSERT INTO stage_requirements(department_id,stage,requirement) VALUES(:'dept','pilot','Signed letter from a pilot user.');
SET test.uid = :'hod';
INSERT INTO stage_requirements(department_id,stage,requirement) VALUES(:'dept','pilot','Signed letter from a pilot user.') RETURNING stage;
SET test.uid = :'stu';
SELECT count(*) FROM stage_requirements;
RESET ROLE;
\echo L1 only administrators reassign mentors, to eligible mentors
SET ROLE authenticated; SET test.uid = :'stu';
SELECT reassign_mentor('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',:'men');
SET test.uid = :'hod';
SELECT reassign_mentor('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',:'stu');
SELECT reassign_mentor('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',:'men');
RESET ROLE;
SELECT mentor_id = :'men' FROM projects WHERE id='eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee';
\echo M1 faculty hear about a submission once
SET ROLE authenticated; SET test.uid = :'stu';
INSERT INTO achievements(user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status)
VALUES(auth.uid(),:'inst',:'dept','Ping','hackathon','d','2026-01-01','submitted');
UPDATE achievements SET description='e' WHERE title='Ping';
SET test.uid = :'men';
SELECT count(*) FROM notifications WHERE message='Achievement to verify: Ping';
RESET ROLE;
\echo N1 a department with data cannot be deleted, even by the database owner
DELETE FROM departments WHERE id=:'dept';
SELECT count(*) FROM departments WHERE id=:'dept';
INSERT INTO departments(id,institution_id,name,code) VALUES('12121212-1212-1212-1212-121212121212',:'inst','Empty','EMP');
DELETE FROM departments WHERE code='EMP' RETURNING code;
\echo O1 no launched-at-birth project, no direct decision, no conscripted member, no moved opportunity
SET ROLE authenticated; SET test.uid = :'stu';
INSERT INTO projects(institution_id,department_id,created_by,title,problem_statement,solution_description,current_stage,status)
VALUES(:'inst',:'dept',auth.uid(),'Born big','p','s','launched','active');
INSERT INTO project_members(project_id,user_id,membership_role) VALUES('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',:'two','contributor');
INSERT INTO collaboration_opportunities(id,project_id,owner_id,title,description,expected_contribution) VALUES('34343434-3434-3434-3434-343434343434','eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',auth.uid(),'t','d','e');
UPDATE collaboration_opportunities SET project_id=:'pid' WHERE id='34343434-3434-3434-3434-343434343434';
RESET ROLE;
INSERT INTO stage_requests(id,project_id,requested_by,from_stage,to_stage,student_notes) VALUES('56565656-5656-5656-5656-565656565656','eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',:'stu','idea','prototype','n');
SET ROLE authenticated; SET test.uid = :'men';
UPDATE stage_requests SET status='verified' WHERE id='56565656-5656-5656-5656-565656565656' RETURNING 'BYPASSED';
RESET ROLE;
SELECT status FROM stage_requests WHERE id='56565656-5656-5656-5656-565656565656';
\echo P1 pending accounts, private people, drafts and anonymous probes
RESET ROLE; SET test.uid = '';
INSERT INTO auth.users VALUES('78787878-7878-7878-7878-787878787878', jsonb_build_object('slug','pending-one','role','mentor','display_name','pending-one','institution_id',:'inst','department_id',:'dept'));
UPDATE profiles SET visibility='institution_only' WHERE id=:'stu';
UPDATE profiles SET visibility='private' WHERE id=:'men2';
INSERT INTO projects(id,institution_id,department_id,created_by,title,problem_statement,solution_description,status,visibility)
VALUES('90909090-9090-9090-9090-909090909090',:'inst',:'dept',:'stu','Secret draft','p','s','draft','institution_only');
SET ROLE authenticated; SET test.uid = '78787878-7878-7878-7878-787878787878';
SELECT count(*) AS pending_sees_profiles FROM profiles WHERE id=:'stu';
SELECT count(*) AS pending_sees_posts FROM collaboration_opportunities;
SET test.uid = :'stu';
INSERT INTO collaboration_invitations(project_id,inviter_id,invitee_id,contribution_role) VALUES('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',auth.uid(),:'men2','x');
SET test.uid = :'two';
SELECT count(*) AS others_see_draft FROM projects WHERE id='90909090-9090-9090-9090-909090909090';
SET ROLE anon; SET test.uid = '';
SELECT is_platform_admin(:'hod');
SELECT count(*) >= 0 AS anon_public_pages_work FROM projects;
SELECT count(*) >= 0 AS anon_profiles_work FROM profiles;
RESET ROLE;
\echo Q1 script links are refused by the database
UPDATE profiles SET website_url='javascript:alert(1)' WHERE id=:'stu';
UPDATE profiles SET website_url='https://example.edu' WHERE id=:'stu' RETURNING website_url;
\echo R1 oversized text is refused
UPDATE profiles SET bio=repeat('x',501) WHERE id=:'stu';
\echo T1 own request only; the department admin can see it
SET ROLE authenticated; SET test.uid = :'two';
INSERT INTO deletion_requests(user_id) VALUES(:'stu');
INSERT INTO deletion_requests(user_id) VALUES(auth.uid()) RETURNING 'requested';
SET test.uid = :'stu';
SELECT count(*) AS others_see FROM deletion_requests;
SET test.uid = :'hod';
SELECT count(*) AS hod_sees FROM deletion_requests;
RESET ROLE;
\echo L1 search is refused after 300 in an hour; others unaffected; old calls expire
INSERT INTO rate_events(user_id,action) SELECT :'stu','search' FROM generate_series(1,300);
SET ROLE authenticated; SET test.uid = :'stu';
SELECT count(*) FROM search_students('');
SET test.uid = :'two';
SELECT count(*) >= 0 AS other_user_ok FROM search_students('');
\echo L2 a client cannot clear its own counter
SET test.uid = :'stu';
DELETE FROM rate_events;
RESET ROLE;
SELECT count(*) AS still_counted FROM rate_events WHERE user_id=:'stu';
UPDATE rate_events SET created_at = now() - interval '2 hours' WHERE user_id=:'stu';
SET ROLE authenticated; SET test.uid = :'stu';
SELECT count(*) >= 0 AS allowed_again FROM search_students('');
RESET ROLE; SET test.uid = '';
\echo L3 waitlist stops at 200 an hour, even with backdated rows
INSERT INTO waitlist_signups(email,role,created_at) SELECT 'w'||g||'@example.edu','student','2000-01-01' FROM generate_series(1,200) g;
SET ROLE anon;
INSERT INTO waitlist_signups(email,role) VALUES('late@example.edu','student');
RESET ROLE;
\echo M1 with an allow-list, only that domain can sign up
UPDATE institutions SET allowed_email_domains = '{College.edu}' WHERE id = :'inst';
INSERT INTO auth.users VALUES (gen_random_uuid(), jsonb_build_object('slug','out-sider','role','student','institution_id',:'inst','department_id',:'dept'), 'a@college.edu.evil.com');
INSERT INTO auth.users VALUES (gen_random_uuid(), jsonb_build_object('slug','in-sider','role','student','institution_id',:'inst','department_id',:'dept'), 'a@college.edu');
SELECT slug FROM profiles WHERE slug IN ('out-sider','in-sider');
\echo M2 a client cannot change the list
SET ROLE authenticated; SET test.uid = :'hod';
UPDATE institutions SET allowed_email_domains = NULL WHERE id = :'inst';
RESET ROLE; SET test.uid = '';
SELECT allowed_email_domains FROM institutions WHERE id = :'inst';
\echo O1 evidence files no record points at (RUNBOOK query)
INSERT INTO storage.objects(bucket_id,name) VALUES('evidence','seeded/orphan.pdf');
\i :root/scripts/orphan-evidence.sql
\echo N1 anonymise needs a request, and no client may call it
SELECT anonymise_user(:'stu');
SET ROLE authenticated; SET test.uid = :'hod';
SELECT anonymise_user(:'stu');
RESET ROLE; SET test.uid = '';
\echo N2 identity goes, verified decisions stay
INSERT INTO deletion_requests(user_id) VALUES(:'stu') ON CONFLICT DO NOTHING;
INSERT INTO achievements(id,user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status)
VALUES('aaaaaaaa-aaaa-aaaa-aaaa-bbbbbbbbbbbb',:'stu',:'inst',:'dept','Unchecked','hackathon','d','2026-01-01','submitted');
INSERT INTO evidence_files(owner_user_id,achievement_id,file_name,storage_path,mime_type,file_size)
VALUES(:'stu','aaaaaaaa-aaaa-aaaa-aaaa-bbbbbbbbbbbb','u.pdf','seeded/unchecked.pdf','application/pdf',10);
SELECT count(*) AS verified_before FROM achievements WHERE user_id=:'stu' AND verification_status='verified';
SELECT * FROM anonymise_user(:'stu');
SELECT email LIKE 'deleted-%@deleted.invalid' AS email_gone, raw_user_meta_data = '{}'::jsonb AS name_gone, banned_until > now() AS blocked FROM auth.users WHERE id=:'stu';
SELECT display_name, bio IS NULL, visibility FROM profiles WHERE id=:'stu';
SELECT count(*) AS verified_after, bool_and(visibility='private') FROM achievements WHERE user_id=:'stu';
SELECT count(*) AS active_memberships FROM memberships WHERE user_id=:'stu' AND status='active';
SELECT count(*) AS requests_left FROM deletion_requests WHERE user_id=:'stu';
\echo P1 only a platform admin edits an institution, and the change is audited
RESET ROLE; SET test.uid = '';
UPDATE memberships SET role='platform_admin', status='active' WHERE user_id=:'hod';
SET ROLE authenticated; SET test.uid = :'men';
UPDATE institutions SET name='Hijacked' WHERE id=:'inst';
SET test.uid = :'hod';
UPDATE institutions SET name='Renamed Institute', allowed_email_domains='{college.edu}' WHERE id=:'inst';
RESET ROLE; SET test.uid = '';
SELECT name FROM institutions WHERE id=:'inst';
SELECT count(*) AS audited FROM audit_events WHERE action='INSTITUTION_UPDATED' AND actor_user_id=:'hod';
\echo Q1 signed-out visitors see public rows until the institution closes them
UPDATE profiles SET visibility='public' WHERE id=:'two';
UPDATE projects SET visibility='public', status='active' WHERE id=:'pid';
SET ROLE anon; SET test.uid = '';
SELECT (SELECT count(*) FROM profiles WHERE id=:'two') AS profile, (SELECT count(*) FROM projects WHERE id=:'pid') AS project;
RESET ROLE;
UPDATE institutions SET public_profiles_allowed=false WHERE id=:'inst';
SET ROLE anon;
SELECT (SELECT count(*) FROM profiles) AS profiles, (SELECT count(*) FROM projects) AS projects, (SELECT count(*) FROM achievements) AS achievements;
\echo Q2 signed-in users are unaffected and settings are kept
SET ROLE authenticated; SET test.uid = :'two';
SELECT visibility FROM profiles WHERE id=:'two';
RESET ROLE; SET test.uid = '';
SELECT visibility FROM projects WHERE id=:'pid';
UPDATE institutions SET public_profiles_allowed=true WHERE id=:'inst';
\echo S1 hand-in times are set by the database and cannot be forged
UPDATE memberships SET status='active' WHERE user_id=:'two';
SET ROLE authenticated; SET test.uid = :'two';
INSERT INTO achievements(id,user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status,submitted_at,first_submitted_at)
VALUES('aaaaaaaa-aaaa-aaaa-aaaa-ffffffffffff',:'two',:'inst',:'dept','Draft first','hackathon','d','2026-01-01','draft','2000-01-01','2000-01-01');
SELECT submitted_at IS NULL, first_submitted_at IS NULL FROM achievements WHERE id='aaaaaaaa-aaaa-aaaa-aaaa-ffffffffffff';
UPDATE achievements SET verification_status='submitted', submitted_at='2000-01-01' WHERE id='aaaaaaaa-aaaa-aaaa-aaaa-ffffffffffff';
SELECT submitted_at > now() - interval '1 minute', first_submitted_at = submitted_at FROM achievements WHERE id='aaaaaaaa-aaaa-aaaa-aaaa-ffffffffffff';
UPDATE achievements SET submitted_at='2000-01-01' WHERE id='aaaaaaaa-aaaa-aaaa-aaaa-ffffffffffff';
SELECT submitted_at > now() - interval '1 minute' AS still_recent FROM achievements WHERE id='aaaaaaaa-aaaa-aaaa-aaaa-ffffffffffff';
RESET ROLE; SET test.uid = '';
\echo Z9 a decision is readable by the owner and the department admin, not by other students
BEGIN;
SELECT gen_random_uuid() AS z9 \gset
UPDATE memberships SET role='department_admin', status='active', department_id=:'dept' WHERE user_id=:'hod';
INSERT INTO achievements(id,user_id,institution_id,department_id,title,achievement_type,description,achieved_on,verification_status)
VALUES(:'z9',:'two',:'inst',:'dept','Read me','hackathon','d','2026-01-01','verified');
INSERT INTO reviews(reviewer_id,target_type,target_id,decision,feedback)
VALUES(:'men','achievement',:'z9','approved','Checked the certificate.');
SET ROLE authenticated;
SET test.uid = :'two';
SELECT count(*) AS owner_sees FROM reviews WHERE target_id=:'z9';
SET test.uid = :'hod';
SELECT count(*) AS department_admin_sees FROM reviews WHERE target_id=:'z9';
SET test.uid = :'stu';
SELECT count(*) AS other_student_sees FROM reviews WHERE target_id=:'z9';
ROLLBACK;
RESET ROLE; SET test.uid = '';
