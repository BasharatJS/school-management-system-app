-- =============================================
-- INSERT DEFAULT SUBJECTS AUTOMATICALLY
-- This script will automatically find your school_id and insert subjects
-- =============================================

-- Insert default subjects for your school
-- This uses a subquery to get the first school_id automatically
INSERT INTO subjects (school_id, name, code, is_theory, is_practical, theory_max_marks, practical_max_marks)
SELECT
  (SELECT id FROM schools ORDER BY created_at LIMIT 1) as school_id,
  subject_name,
  subject_code,
  is_theory,
  is_practical,
  theory_max,
  practical_max
FROM (
  VALUES
    ('Mathematics', 'MATH', true, false, 100, 0),
    ('Physics', 'PHY', true, true, 70, 30),
    ('Chemistry', 'CHEM', true, true, 70, 30),
    ('Biology', 'BIO', true, true, 70, 30),
    ('English', 'ENG', true, false, 100, 0),
    ('Hindi', 'HIN', true, false, 100, 0),
    ('Computer Science', 'CS', true, true, 70, 30),
    ('History', 'HIST', true, false, 100, 0),
    ('Geography', 'GEO', true, false, 100, 0),
    ('Economics', 'ECO', true, false, 100, 0),
    ('Political Science', 'POL', true, false, 100, 0),
    ('Sanskrit', 'SAN', true, false, 100, 0),
    ('Physical Education', 'PE', false, true, 0, 100),
    ('Art', 'ART', false, true, 0, 100),
    ('Music', 'MUS', false, true, 0, 100)
) AS default_subjects(subject_name, subject_code, is_theory, is_practical, theory_max, practical_max);

-- Verify insertion
SELECT
  s.name,
  s.code,
  s.theory_max_marks,
  s.practical_max_marks,
  sc.name as school_name
FROM subjects s
JOIN schools sc ON s.school_id = sc.id
ORDER BY s.name;
