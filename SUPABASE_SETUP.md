# Supabase Database Setup Guide

## 🚨 CRITICAL: Run This First!

The application **will not work** until you set up the database in Supabase. Follow these steps carefully.

---

## Step 1: Access Supabase SQL Editor

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Select your project: `imzmoajsnzskgmjempbn`
3. Click on "SQL Editor" in the left sidebar
4. Click "New Query"

---

## Step 2: Run the Complete SQL Schema

Copy and paste the **ENTIRE** SQL script below into the Supabase SQL Editor, then click "Run":

```sql
-- =====================================================
-- SCHOOL MANAGEMENT SYSTEM - DATABASE SCHEMA
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLES
-- =====================================================

-- Schools table
CREATE TABLE IF NOT EXISTS schools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  logo_url TEXT,
  udise_code TEXT UNIQUE,
  affiliation TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  principal_name TEXT,
  established_year INTEGER,
  current_session TEXT DEFAULT '2024-2025',
  working_days JSONB DEFAULT '{"monday": true, "tuesday": true, "wednesday": true, "thursday": true, "friday": true, "saturday": true, "sunday": false}'::jsonb,
  school_timing JSONB DEFAULT '{"start": "08:00", "end": "14:00"}'::jsonb,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Profiles table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'teacher', 'student', 'parent', 'accountant')),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('Male', 'Female', 'Other')),
  address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  aadhar_number TEXT,
  blood_group TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Classes table
CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  sections JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Subjects table
CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT,
  type TEXT CHECK (type IN ('Theory', 'Practical', 'Both')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Class-Subject mapping
CREATE TABLE IF NOT EXISTS class_subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES profiles(id),
  max_marks INTEGER DEFAULT 100,
  pass_marks INTEGER DEFAULT 33,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(class_id, subject_id)
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  admission_number TEXT UNIQUE NOT NULL,
  roll_number TEXT,
  class_id UUID REFERENCES classes(id),
  section TEXT,
  admission_date DATE NOT NULL,
  previous_school TEXT,
  category TEXT CHECK (category IN ('General', 'OBC', 'SC', 'ST', 'EWS')),
  is_transport_user BOOLEAN DEFAULT false,
  bus_route_id UUID,
  father_name TEXT,
  father_phone TEXT,
  father_occupation TEXT,
  mother_name TEXT,
  mother_phone TEXT,
  mother_occupation TEXT,
  guardian_name TEXT,
  guardian_relation TEXT,
  guardian_phone TEXT,
  emergency_contact TEXT,
  permanent_address TEXT,
  current_address TEXT,
  documents JSONB DEFAULT '{}'::jsonb,
  medical_info JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Parent-Student mapping
CREATE TABLE IF NOT EXISTS parent_students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parent_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  relation TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(parent_id, student_id)
);

-- Teachers table
CREATE TABLE IF NOT EXISTS teachers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  employee_id TEXT UNIQUE NOT NULL,
  designation TEXT,
  qualification TEXT,
  specialization TEXT,
  experience_years INTEGER,
  joining_date DATE NOT NULL,
  salary DECIMAL(10, 2),
  account_number TEXT,
  ifsc_code TEXT,
  pan_number TEXT,
  is_class_teacher BOOLEAN DEFAULT false,
  class_teacher_of UUID REFERENCES classes(id),
  section TEXT,
  subjects_teaching JSONB DEFAULT '[]'::jsonb,
  documents JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id),
  section TEXT,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Present', 'Absent', 'Half-day', 'Leave', 'Holiday')),
  marked_by UUID REFERENCES profiles(id),
  remarks TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(student_id, date)
);

-- Fee structure table
CREATE TABLE IF NOT EXISTS fee_structures (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id),
  academic_year TEXT NOT NULL,
  fee_type TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  frequency TEXT CHECK (frequency IN ('One-time', 'Monthly', 'Quarterly', 'Annually')),
  due_day INTEGER,
  is_mandatory BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Fee payments table
CREATE TABLE IF NOT EXISTS fee_payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  receipt_number TEXT UNIQUE NOT NULL,
  payment_date DATE NOT NULL,
  academic_year TEXT NOT NULL,
  fee_items JSONB NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  discount DECIMAL(10, 2) DEFAULT 0,
  late_fee DECIMAL(10, 2) DEFAULT 0,
  total_amount DECIMAL(10, 2) NOT NULL,
  payment_mode TEXT NOT NULL CHECK (payment_mode IN ('Cash', 'UPI', 'Card', 'Cheque', 'Online')),
  transaction_id TEXT,
  collected_by UUID REFERENCES profiles(id),
  remarks TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Fee concessions/scholarships
CREATE TABLE IF NOT EXISTS fee_concessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  concession_type TEXT NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('Percentage', 'Flat')),
  discount_value DECIMAL(10, 2) NOT NULL,
  applicable_fees JSONB,
  valid_from DATE NOT NULL,
  valid_until DATE,
  remarks TEXT,
  approved_by UUID REFERENCES profiles(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Exams table
CREATE TABLE IF NOT EXISTS exams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  exam_type TEXT NOT NULL CHECK (exam_type IN ('Unit Test', 'Term', 'Annual')),
  academic_year TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  classes JSONB,
  syllabus TEXT,
  instructions TEXT,
  created_by UUID REFERENCES profiles(id),
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Exam schedule table
CREATE TABLE IF NOT EXISTS exam_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id),
  subject_id UUID REFERENCES subjects(id),
  exam_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  duration INTEGER,
  max_marks INTEGER NOT NULL,
  pass_marks INTEGER NOT NULL,
  room_number TEXT,
  invigilator_id UUID REFERENCES profiles(id),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(exam_id, class_id, subject_id)
);

-- Exam marks table
CREATE TABLE IF NOT EXISTS exam_marks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id),
  subject_id UUID REFERENCES subjects(id),
  marks_obtained DECIMAL(5, 2),
  max_marks INTEGER NOT NULL,
  grade TEXT,
  remarks TEXT,
  is_absent BOOLEAN DEFAULT false,
  entered_by UUID REFERENCES profiles(id),
  entered_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(exam_id, student_id, subject_id)
);

-- Timetable table
CREATE TABLE IF NOT EXISTS timetables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id),
  section TEXT NOT NULL,
  day_of_week TEXT NOT NULL CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
  period_number INTEGER NOT NULL,
  subject_id UUID REFERENCES subjects(id),
  teacher_id UUID REFERENCES profiles(id),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  room_number TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(class_id, section, day_of_week, period_number)
);

-- Homework/Assignments table
CREATE TABLE IF NOT EXISTS homework (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id),
  section TEXT,
  subject_id UUID REFERENCES subjects(id),
  title TEXT NOT NULL,
  description TEXT,
  homework_date DATE NOT NULL,
  submission_date DATE NOT NULL,
  attachment_urls JSONB,
  created_by UUID REFERENCES profiles(id),
  total_marks INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Homework submissions table
CREATE TABLE IF NOT EXISTS homework_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  homework_id UUID REFERENCES homework(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  submission_date TIMESTAMP,
  attachment_urls JSONB,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'submitted', 'evaluated')),
  marks_obtained DECIMAL(5, 2),
  feedback TEXT,
  evaluated_by UUID REFERENCES profiles(id),
  evaluated_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Announcements table
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  announcement_type TEXT NOT NULL CHECK (announcement_type IN ('General', 'Urgent', 'Holiday', 'Event', 'Exam')),
  target_audience JSONB,
  attachment_urls JSONB,
  published_by UUID REFERENCES profiles(id),
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMP,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('info', 'success', 'warning', 'error')),
  reference_type TEXT,
  reference_id UUID,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_profiles_school_role ON profiles(school_id, role);
CREATE INDEX IF NOT EXISTS idx_students_school_class ON students(school_id, class_id);
CREATE INDEX IF NOT EXISTS idx_students_admission_number ON students(admission_number);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON attendance(student_id, date);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_fee_payments_student ON fee_payments(student_id);
CREATE INDEX IF NOT EXISTS idx_fee_payments_date ON fee_payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_exam_marks_exam_student ON exam_marks(exam_id, student_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_teachers_employee_id ON teachers(employee_id);

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee_concessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE timetables ENABLE ROW LEVEL SECURITY;
ALTER TABLE homework ENABLE ROW LEVEL SECURITY;
ALTER TABLE homework_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies (users can read their own profile)
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Allow authenticated users to read from most tables (more granular policies can be added later)
DROP POLICY IF EXISTS "Authenticated users can view schools" ON schools;
CREATE POLICY "Authenticated users can view schools" ON schools
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view classes" ON classes;
CREATE POLICY "Authenticated users can view classes" ON classes
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view subjects" ON subjects;
CREATE POLICY "Authenticated users can view subjects" ON subjects
  FOR SELECT USING (auth.role() = 'authenticated');

-- =====================================================
-- SEED DATA (Demo School & Admin User)
-- =====================================================

-- Insert demo school
INSERT INTO schools (id, name, affiliation, address, city, state, current_session)
VALUES (
  '00000000-0000-0000-0000-000000000001'::uuid,
  'Delhi Public School',
  'CBSE',
  'Sector 45, Institutional Area',
  'New Delhi',
  'Delhi',
  '2024-2025'
) ON CONFLICT DO NOTHING;

-- Note: You'll need to create the admin user manually through Supabase Auth UI
-- Then update the profile with the school_id and role

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_students_updated_at ON students;
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_teachers_updated_at ON teachers;
CREATE TRIGGER update_teachers_updated_at BEFORE UPDATE ON teachers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_schools_updated_at ON schools;
CREATE TRIGGER update_schools_updated_at BEFORE UPDATE ON schools
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

```

---

## Step 3: Verify Tables Were Created

After running the SQL:

1. Go to "Table Editor" in Supabase
2. You should see all these tables:
   - ✅ schools
   - ✅ profiles
   - ✅ classes
   - ✅ subjects
   - ✅ students
   - ✅ teachers
   - ✅ attendance
   - ✅ fee_payments
   - ✅ exams
   - ✅ And many more...

---

## Step 4: Set Up Storage Buckets

1. Go to "Storage" in Supabase
2. Create these buckets:
   - **avatars** (for profile pictures)
     - Make it public
   - **documents** (for student/teacher documents)
     - Keep private
   - **homework** (for homework attachments)
     - Keep private

---

## Step 5: Create Demo Admin User

1. Go to "Authentication" > "Users" in Supabase
2. Click "Add User"
3. Enter:
   - Email: `admin@school.com`
   - Password: `admin123`
   - Auto Confirm: ✅ ON
4. Click "Create User"

---

## Step 6: Link Admin User to Profile

1. Copy the user ID from the created user
2. Go to "SQL Editor"
3. Run this query (replace `USER_ID_HERE` with the actual ID):

```sql
-- Insert admin profile
INSERT INTO profiles (
  id,
  school_id,
  role,
  first_name,
  last_name,
  email,
  is_active
) VALUES (
  'USER_ID_HERE'::uuid,  -- Replace with actual user ID
  '00000000-0000-0000-0000-000000000001'::uuid,
  'super_admin',
  'System',
  'Administrator',
  'admin@school.com',
  true
);
```

---

## Step 7: Test Login

1. Go to your app: http://localhost:3000
2. You should be redirected to login
3. Enter:
   - Email: admin@school.com
   - Password: admin123
4. You should be logged in and redirected to Super Admin Dashboard!

---

## 🎉 Setup Complete!

Your database is now ready! The app should work properly now.

---

## 🔧 Troubleshooting

### "Failed to fetch user profile"
- Make sure you created the profile record with the correct user ID
- Check that the user ID matches in both auth.users and profiles tables

### "Table does not exist"
- Make sure you ran the complete SQL schema
- Check "Table Editor" to verify tables exist

### "Permission denied"
- Check RLS policies are created
- Make sure user is authenticated

### Login not working
- Verify user was created in Authentication
- Check email and password are correct
- Ensure "Auto Confirm" was enabled

---

## 📞 Need Help?

If you encounter any issues:
1. Check Supabase logs (Logs section)
2. Verify all tables exist
3. Check RLS policies are enabled
4. Ensure user profile record exists

---

**Last Updated:** October 27, 2024
