-- =============================================
-- MANUAL DEMO USERS SETUP (SAFE METHOD)
-- =============================================
--
-- Prerequisites:
-- 1. First, manually create all 6 users in Supabase Dashboard
-- 2. Then run this SQL script in SQL Editor
--
-- This script will:
-- 1. Create a demo school
-- 2. Update profiles for all demo users
-- 3. Create teacher and student records
-- =============================================

-- Step 1: Create Demo School (only if it doesn't exist)
INSERT INTO schools (name, address, phone, email, city, state)
SELECT 'Demo School', '123 Demo Street, Demo City', '+91 98765 43210', 'demo@school.com', 'Demo City', 'Demo State'
WHERE NOT EXISTS (SELECT 1 FROM schools WHERE name = 'Demo School');

-- Get the school ID
SELECT id as school_id FROM schools WHERE name = 'Demo School';

-- =============================================
-- IMPORTANT: Replace 'YOUR_SCHOOL_ID_HERE' below with the actual school_id from above query
-- =============================================

DO $$
DECLARE
  v_school_id UUID;
  v_super_admin_id UUID;
  v_admin_id UUID;
  v_teacher_id UUID;
  v_student_id UUID;
  v_parent_id UUID;
  v_accountant_id UUID;
BEGIN
  -- Get the school ID
  SELECT id INTO v_school_id FROM schools WHERE name = 'Demo School';

  -- Get user IDs from auth.users
  SELECT id INTO v_super_admin_id FROM auth.users WHERE email = 'superadmin@school.com';
  SELECT id INTO v_admin_id FROM auth.users WHERE email = 'admin@school.com';
  SELECT id INTO v_teacher_id FROM auth.users WHERE email = 'teacher@school.com';
  SELECT id INTO v_student_id FROM auth.users WHERE email = 'student@school.com';
  SELECT id INTO v_parent_id FROM auth.users WHERE email = 'parent@school.com';
  SELECT id INTO v_accountant_id FROM auth.users WHERE email = 'accountant@school.com';

  -- Check if all users exist
  IF v_super_admin_id IS NULL OR v_admin_id IS NULL OR v_teacher_id IS NULL OR
     v_student_id IS NULL OR v_parent_id IS NULL OR v_accountant_id IS NULL THEN
    RAISE EXCEPTION 'Some users are missing! Please create all users first in Authentication > Users';
  END IF;

  -- Step 2: Create/Update Profiles

  -- Super Admin Profile
  INSERT INTO profiles (id, email, first_name, last_name, phone, role, school_id, is_active, pending_approval)
  VALUES (v_super_admin_id, 'superadmin@school.com', 'Super', 'Admin', '+91 98765 00001', 'super_admin', v_school_id, true, false)
  ON CONFLICT (id) DO UPDATE SET
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    phone = EXCLUDED.phone,
    role = EXCLUDED.role,
    school_id = EXCLUDED.school_id,
    is_active = EXCLUDED.is_active,
    pending_approval = EXCLUDED.pending_approval;

  -- Admin Profile
  INSERT INTO profiles (id, email, first_name, last_name, phone, role, school_id, is_active, pending_approval)
  VALUES (v_admin_id, 'admin@school.com', 'School', 'Admin', '+91 98765 00002', 'admin', v_school_id, true, false)
  ON CONFLICT (id) DO UPDATE SET
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    phone = EXCLUDED.phone,
    role = EXCLUDED.role,
    school_id = EXCLUDED.school_id,
    is_active = EXCLUDED.is_active,
    pending_approval = EXCLUDED.pending_approval;

  -- Teacher Profile
  INSERT INTO profiles (id, email, first_name, last_name, phone, role, school_id, is_active, pending_approval)
  VALUES (v_teacher_id, 'teacher@school.com', 'Demo', 'Teacher', '+91 98765 00003', 'teacher', v_school_id, true, false)
  ON CONFLICT (id) DO UPDATE SET
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    phone = EXCLUDED.phone,
    role = EXCLUDED.role,
    school_id = EXCLUDED.school_id,
    is_active = EXCLUDED.is_active,
    pending_approval = EXCLUDED.pending_approval;

  -- Student Profile
  INSERT INTO profiles (id, email, first_name, last_name, phone, role, school_id, is_active, pending_approval)
  VALUES (v_student_id, 'student@school.com', 'Demo', 'Student', '+91 98765 00004', 'student', v_school_id, true, false)
  ON CONFLICT (id) DO UPDATE SET
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    phone = EXCLUDED.phone,
    role = EXCLUDED.role,
    school_id = EXCLUDED.school_id,
    is_active = EXCLUDED.is_active,
    pending_approval = EXCLUDED.pending_approval;

  -- Parent Profile
  INSERT INTO profiles (id, email, first_name, last_name, phone, role, school_id, is_active, pending_approval)
  VALUES (v_parent_id, 'parent@school.com', 'Demo', 'Parent', '+91 98765 00005', 'parent', v_school_id, true, false)
  ON CONFLICT (id) DO UPDATE SET
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    phone = EXCLUDED.phone,
    role = EXCLUDED.role,
    school_id = EXCLUDED.school_id,
    is_active = EXCLUDED.is_active,
    pending_approval = EXCLUDED.pending_approval;

  -- Accountant Profile
  INSERT INTO profiles (id, email, first_name, last_name, phone, role, school_id, is_active, pending_approval)
  VALUES (v_accountant_id, 'accountant@school.com', 'Demo', 'Accountant', '+91 98765 00006', 'accountant', v_school_id, true, false)
  ON CONFLICT (id) DO UPDATE SET
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    phone = EXCLUDED.phone,
    role = EXCLUDED.role,
    school_id = EXCLUDED.school_id,
    is_active = EXCLUDED.is_active,
    pending_approval = EXCLUDED.pending_approval;

  -- Step 3: Create Teacher Record
  INSERT INTO teachers (school_id, user_id, employee_id, designation, specialization, joining_date, is_active)
  VALUES (v_school_id, v_teacher_id, 'EMP2024001', 'Senior Teacher', 'Mathematics', '2024-01-01', true)
  ON CONFLICT (employee_id) DO UPDATE SET
    school_id = EXCLUDED.school_id,
    user_id = EXCLUDED.user_id,
    designation = EXCLUDED.designation,
    specialization = EXCLUDED.specialization,
    joining_date = EXCLUDED.joining_date,
    is_active = EXCLUDED.is_active;

  -- Step 4: Create Student Record
  INSERT INTO students (school_id, user_id, admission_number, section, admission_date, is_active)
  VALUES (v_school_id, v_student_id, 'STD2024001', 'A', '2024-01-01', true)
  ON CONFLICT (admission_number) DO UPDATE SET
    school_id = EXCLUDED.school_id,
    user_id = EXCLUDED.user_id,
    section = EXCLUDED.section,
    admission_date = EXCLUDED.admission_date,
    is_active = EXCLUDED.is_active;

  RAISE NOTICE 'Demo users setup completed successfully!';
END $$;

-- Verify the setup
SELECT
  'Profiles Created' as step,
  COUNT(*) as count
FROM profiles
WHERE email IN (
  'superadmin@school.com',
  'admin@school.com',
  'teacher@school.com',
  'student@school.com',
  'parent@school.com',
  'accountant@school.com'
);

SELECT
  'Teacher Record' as step,
  COUNT(*) as count
FROM teachers
WHERE employee_id = 'EMP2024001';

SELECT
  'Student Record' as step,
  COUNT(*) as count
FROM students
WHERE admission_number = 'STD2024001';

-- Success message
SELECT '✅ Demo users setup completed successfully!' as message;
