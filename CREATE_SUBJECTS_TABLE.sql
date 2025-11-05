-- =============================================
-- CREATE SUBJECTS TABLE FOR EXAM MODULE
-- =============================================

-- Create subjects table
CREATE TABLE IF NOT EXISTS subjects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT,
  description TEXT,
  is_theory BOOLEAN DEFAULT true,
  is_practical BOOLEAN DEFAULT false,
  theory_max_marks INTEGER DEFAULT 70,
  practical_max_marks INTEGER DEFAULT 30,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_subjects_school_id ON subjects(school_id);
CREATE INDEX IF NOT EXISTS idx_subjects_is_active ON subjects(is_active);

-- Add RLS (Row Level Security) policies
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view subjects from their school
CREATE POLICY "Users can view subjects from their school"
  ON subjects
  FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Policy: Admins can insert subjects
CREATE POLICY "Admins can insert subjects"
  ON subjects
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
      AND school_id = subjects.school_id
    )
  );

-- Policy: Admins can update subjects
CREATE POLICY "Admins can update subjects"
  ON subjects
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
      AND school_id = subjects.school_id
    )
  );

-- Policy: Admins can delete subjects
CREATE POLICY "Admins can delete subjects"
  ON subjects
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
      AND school_id = subjects.school_id
    )
  );

-- =============================================
-- INSERT DEFAULT SUBJECTS
-- =============================================
-- Note: You need to replace 'YOUR_SCHOOL_ID_HERE' with your actual school ID

-- Get your school_id by running: SELECT id FROM schools LIMIT 1;
-- Then replace it below

-- Example default subjects (update school_id as needed)
-- INSERT INTO subjects (school_id, name, code, description, is_theory, is_practical, theory_max_marks, practical_max_marks) VALUES
-- ('YOUR_SCHOOL_ID_HERE', 'Mathematics', 'MATH', 'Mathematics subject', true, false, 100, 0),
-- ('YOUR_SCHOOL_ID_HERE', 'Physics', 'PHY', 'Physics subject', true, true, 70, 30),
-- ('YOUR_SCHOOL_ID_HERE', 'Chemistry', 'CHEM', 'Chemistry subject', true, true, 70, 30),
-- ('YOUR_SCHOOL_ID_HERE', 'Biology', 'BIO', 'Biology subject', true, true, 70, 30),
-- ('YOUR_SCHOOL_ID_HERE', 'English', 'ENG', 'English subject', true, false, 100, 0),
-- ('YOUR_SCHOOL_ID_HERE', 'Hindi', 'HIN', 'Hindi subject', true, false, 100, 0),
-- ('YOUR_SCHOOL_ID_HERE', 'Computer Science', 'CS', 'Computer Science subject', true, true, 70, 30),
-- ('YOUR_SCHOOL_ID_HERE', 'History', 'HIST', 'History subject', true, false, 100, 0),
-- ('YOUR_SCHOOL_ID_HERE', 'Geography', 'GEO', 'Geography subject', true, false, 100, 0),
-- ('YOUR_SCHOOL_ID_HERE', 'Economics', 'ECO', 'Economics subject', true, false, 100, 0);
