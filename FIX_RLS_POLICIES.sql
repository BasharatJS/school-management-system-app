-- =====================================================
-- FIX: Add RLS Policies for All Tables
-- =====================================================
-- Run this in Supabase SQL Editor to fix the access issues

-- Students Table Policies
DROP POLICY IF EXISTS "Authenticated users can view students" ON students;
CREATE POLICY "Authenticated users can view students" ON students
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can insert students" ON students;
CREATE POLICY "Authenticated users can insert students" ON students
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update students" ON students;
CREATE POLICY "Authenticated users can update students" ON students
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete students" ON students;
CREATE POLICY "Authenticated users can delete students" ON students
  FOR DELETE USING (auth.role() = 'authenticated');

-- Teachers Table Policies
DROP POLICY IF EXISTS "Authenticated users can view teachers" ON teachers;
CREATE POLICY "Authenticated users can view teachers" ON teachers
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can insert teachers" ON teachers;
CREATE POLICY "Authenticated users can insert teachers" ON teachers
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update teachers" ON teachers;
CREATE POLICY "Authenticated users can update teachers" ON teachers
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete teachers" ON teachers;
CREATE POLICY "Authenticated users can delete teachers" ON teachers
  FOR DELETE USING (auth.role() = 'authenticated');

-- Attendance Table Policies
DROP POLICY IF EXISTS "Authenticated users can view attendance" ON attendance;
CREATE POLICY "Authenticated users can view attendance" ON attendance
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can insert attendance" ON attendance;
CREATE POLICY "Authenticated users can insert attendance" ON attendance
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update attendance" ON attendance;
CREATE POLICY "Authenticated users can update attendance" ON attendance
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete attendance" ON attendance;
CREATE POLICY "Authenticated users can delete attendance" ON attendance
  FOR DELETE USING (auth.role() = 'authenticated');

-- Fee Structures Table Policies
DROP POLICY IF EXISTS "Authenticated users can view fee_structures" ON fee_structures;
CREATE POLICY "Authenticated users can view fee_structures" ON fee_structures
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can insert fee_structures" ON fee_structures;
CREATE POLICY "Authenticated users can insert fee_structures" ON fee_structures
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update fee_structures" ON fee_structures;
CREATE POLICY "Authenticated users can update fee_structures" ON fee_structures
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Fee Payments Table Policies
DROP POLICY IF EXISTS "Authenticated users can view fee_payments" ON fee_payments;
CREATE POLICY "Authenticated users can view fee_payments" ON fee_payments
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can insert fee_payments" ON fee_payments;
CREATE POLICY "Authenticated users can insert fee_payments" ON fee_payments
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update fee_payments" ON fee_payments;
CREATE POLICY "Authenticated users can update fee_payments" ON fee_payments
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete fee_payments" ON fee_payments;
CREATE POLICY "Authenticated users can delete fee_payments" ON fee_payments
  FOR DELETE USING (auth.role() = 'authenticated');

-- Exams Table Policies
DROP POLICY IF EXISTS "Authenticated users can view exams" ON exams;
CREATE POLICY "Authenticated users can view exams" ON exams
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can insert exams" ON exams;
CREATE POLICY "Authenticated users can insert exams" ON exams
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update exams" ON exams;
CREATE POLICY "Authenticated users can update exams" ON exams
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete exams" ON exams;
CREATE POLICY "Authenticated users can delete exams" ON exams
  FOR DELETE USING (auth.role() = 'authenticated');

-- Exam Marks Table Policies (actual table name is exam_marks)
DROP POLICY IF EXISTS "Authenticated users can view exam_marks" ON exam_marks;
CREATE POLICY "Authenticated users can view exam_marks" ON exam_marks
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can insert exam_marks" ON exam_marks;
CREATE POLICY "Authenticated users can insert exam_marks" ON exam_marks
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update exam_marks" ON exam_marks;
CREATE POLICY "Authenticated users can update exam_marks" ON exam_marks
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete exam_marks" ON exam_marks;
CREATE POLICY "Authenticated users can delete exam_marks" ON exam_marks
  FOR DELETE USING (auth.role() = 'authenticated');

-- Exam Schedules Table Policies (actual table name is exam_schedules)
DROP POLICY IF EXISTS "Authenticated users can view exam_schedules" ON exam_schedules;
CREATE POLICY "Authenticated users can view exam_schedules" ON exam_schedules
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can insert exam_schedules" ON exam_schedules;
CREATE POLICY "Authenticated users can insert exam_schedules" ON exam_schedules
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update exam_schedules" ON exam_schedules;
CREATE POLICY "Authenticated users can update exam_schedules" ON exam_schedules
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete exam_schedules" ON exam_schedules;
CREATE POLICY "Authenticated users can delete exam_schedules" ON exam_schedules
  FOR DELETE USING (auth.role() = 'authenticated');

-- Class Subjects Table Policies
DROP POLICY IF EXISTS "Authenticated users can view class_subjects" ON class_subjects;
CREATE POLICY "Authenticated users can view class_subjects" ON class_subjects
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can insert class_subjects" ON class_subjects;
CREATE POLICY "Authenticated users can insert class_subjects" ON class_subjects
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update class_subjects" ON class_subjects;
CREATE POLICY "Authenticated users can update class_subjects" ON class_subjects
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete class_subjects" ON class_subjects;
CREATE POLICY "Authenticated users can delete class_subjects" ON class_subjects
  FOR DELETE USING (auth.role() = 'authenticated');

-- Profiles All Operations
DROP POLICY IF EXISTS "Authenticated users can view all profiles" ON profiles;
CREATE POLICY "Authenticated users can view all profiles" ON profiles
  FOR SELECT USING (auth.role() = 'authenticated');

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================
SELECT 'RLS Policies successfully created! Now try loading the students page again.' AS message;
