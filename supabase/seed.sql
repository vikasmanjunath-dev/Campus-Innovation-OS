-- Campus Innovation OS: Pilot Department Seed Data
-- File: supabase/seed.sql

-- 1. Insert Pilot Institution
INSERT INTO public.institutions (id, name, slug, is_demo)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'Apex Institute of Technology',
    'apex-tech',
    false
) ON CONFLICT (slug) DO NOTHING;

-- 2. Insert Pilot Department (CSE)
INSERT INTO public.departments (id, institution_id, name, code)
VALUES (
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'Department of Computer Science & Engineering',
    'CSE'
) ON CONFLICT (institution_id, code) DO NOTHING;

-- 3. Insert Demo Institution (Isolated for testing)
INSERT INTO public.institutions (id, name, slug, is_demo)
VALUES (
    'a0000000-0000-0000-0000-000000000002',
    'Demo Benchmark University',
    'demo-univ',
    true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.departments (id, institution_id, name, code)
VALUES (
    'b0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000002',
    'Department of Electrical Engineering',
    'EE'
) ON CONFLICT (institution_id, code) DO NOTHING;
