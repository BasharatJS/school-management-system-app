-- =====================================================
-- UPDATE STUDENTS TABLE SCHEMA
-- Add all required columns for complete student information
-- =====================================================

-- Add personal information columns
ALTER TABLE students ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS date_of_birth DATE;
ALTER TABLE students ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('Male', 'Female', 'Other'));
ALTER TABLE students ADD COLUMN IF NOT EXISTS blood_group TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS religion TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS aadhar_number TEXT;

-- Add contact information columns
ALTER TABLE students ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS state TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS pincode TEXT;

-- Add parent information (keeping existing parent columns)
ALTER TABLE students ADD COLUMN IF NOT EXISTS parent_email TEXT;

-- Add profile picture
ALTER TABLE students ADD COLUMN IF NOT EXISTS profile_picture TEXT;

-- Rename admission_number to student_code for consistency
ALTER TABLE students ADD COLUMN IF NOT EXISTS student_code TEXT;

-- Copy data from admission_number to student_code
UPDATE students SET student_code = admission_number WHERE student_code IS NULL;

-- Make student_code unique
ALTER TABLE students ADD CONSTRAINT students_student_code_unique UNIQUE (student_code);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_students_first_name ON students(first_name);
CREATE INDEX IF NOT EXISTS idx_students_last_name ON students(last_name);
CREATE INDEX IF NOT EXISTS idx_students_student_code ON students(student_code);
CREATE INDEX IF NOT EXISTS idx_students_phone ON students(phone);
CREATE INDEX IF NOT EXISTS idx_students_email ON students(email);

-- Update updated_at trigger if not exists
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_students_updated_at ON students;
CREATE TRIGGER update_students_updated_at
    BEFORE UPDATE ON students
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Students table schema updated successfully!';
    RAISE NOTICE 'New columns added: first_name, last_name, date_of_birth, gender, blood_group, religion, aadhar_number, phone, email, city, state, pincode, parent_email, profile_picture, student_code';
END $$;
