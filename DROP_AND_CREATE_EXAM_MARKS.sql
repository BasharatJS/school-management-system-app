-- =============================================
-- DROP AND RECREATE EXAM_MARKS TABLE WITH ALL COLUMNS
-- =============================================

-- Drop existing table if it exists
DROP TABLE IF EXISTS exam_marks CASCADE;

-- Create exam_marks table with all required columns
CREATE TABLE exam_marks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  theory_marks INTEGER DEFAULT 0,
  practical_marks INTEGER DEFAULT 0,
  total_marks INTEGER DEFAULT 0,
  max_marks INTEGER NOT NULL,
  obtained_percentage DECIMAL(5,2),
  grade VARCHAR(5),
  is_passed BOOLEAN DEFAULT false,
  remarks TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(exam_id, student_id, subject_id)
);

-- Create indexes for faster queries
CREATE INDEX idx_exam_marks_school_id ON exam_marks(school_id);
CREATE INDEX idx_exam_marks_exam_id ON exam_marks(exam_id);
CREATE INDEX idx_exam_marks_student_id ON exam_marks(student_id);
CREATE INDEX idx_exam_marks_subject_id ON exam_marks(subject_id);

-- Enable RLS
ALTER TABLE exam_marks ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view marks from their school"
  ON exam_marks FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Teachers and admins can insert marks"
  ON exam_marks FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin', 'teacher')
      AND school_id = exam_marks.school_id
    )
  );

CREATE POLICY "Teachers and admins can update marks"
  ON exam_marks FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin', 'teacher')
      AND school_id = exam_marks.school_id
    )
  );

CREATE POLICY "Admins can delete marks"
  ON exam_marks FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
      AND school_id = exam_marks.school_id
    )
  );

-- Success message
SELECT 'exam_marks table created successfully with all columns!' as message;
