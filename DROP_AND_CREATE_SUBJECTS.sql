-- =============================================
-- DROP OLD SUBJECTS TABLE AND CREATE FRESH ONE
-- Run this if you're getting column errors
-- =============================================

-- Drop old table if exists (careful! This deletes all existing subject data)
DROP TABLE IF EXISTS subjects CASCADE;

-- Create fresh subjects table with all required columns
CREATE TABLE subjects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  description TEXT,
  is_theory BOOLEAN DEFAULT true,
  is_practical BOOLEAN DEFAULT false,
  theory_max_marks INTEGER DEFAULT 70,
  practical_max_marks INTEGER DEFAULT 30,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_subjects_school_id ON subjects(school_id);
CREATE INDEX idx_subjects_is_active ON subjects(is_active);

-- Enable RLS
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view subjects from their school"
  ON subjects FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins can insert subjects"
  ON subjects FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
      AND school_id = subjects.school_id
    )
  );

CREATE POLICY "Admins can update subjects"
  ON subjects FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
      AND school_id = subjects.school_id
    )
  );

CREATE POLICY "Admins can delete subjects"
  ON subjects FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
      AND school_id = subjects.school_id
    )
  );

-- Insert default subjects automatically
INSERT INTO subjects (school_id, name, code, description, is_theory, is_practical, theory_max_marks, practical_max_marks)
SELECT
  (SELECT id FROM schools ORDER BY created_at LIMIT 1) as school_id,
  subject_name,
  subject_code,
  subject_desc,
  is_theory,
  is_practical,
  theory_max,
  practical_max
FROM (
  VALUES
    ('Mathematics', 'MATH', 'Core Mathematics', true, false, 100, 0),
    ('Physics', 'PHY', 'Physics with Lab', true, true, 70, 30),
    ('Chemistry', 'CHEM', 'Chemistry with Lab', true, true, 70, 30),
    ('Biology', 'BIO', 'Biology with Lab', true, true, 70, 30),
    ('English', 'ENG', 'English Language & Literature', true, false, 100, 0),
    ('Hindi', 'HIN', 'Hindi Language & Literature', true, false, 100, 0),
    ('Computer Science', 'CS', 'Computer Science with Practicals', true, true, 70, 30),
    ('History', 'HIST', 'History', true, false, 100, 0),
    ('Geography', 'GEO', 'Geography', true, false, 100, 0),
    ('Economics', 'ECO', 'Economics', true, false, 100, 0),
    ('Political Science', 'POL', 'Political Science', true, false, 100, 0),
    ('Sanskrit', 'SAN', 'Sanskrit', true, false, 100, 0),
    ('Physical Education', 'PE', 'Physical Education', false, true, 0, 100),
    ('Art', 'ART', 'Art & Craft', false, true, 0, 100),
    ('Music', 'MUS', 'Music', false, true, 0, 100)
) AS default_subjects(subject_name, subject_code, subject_desc, is_theory, is_practical, theory_max, practical_max);

-- Verify installation
SELECT
  s.name,
  s.code,
  s.is_theory,
  s.is_practical,
  s.theory_max_marks,
  s.practical_max_marks,
  sc.name as school_name
FROM subjects s
JOIN schools sc ON s.school_id = sc.id
ORDER BY s.name;
