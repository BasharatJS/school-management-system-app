-- =====================================================
-- UPDATE TEACHERS TABLE SCHEMA
-- Add all required columns for complete teacher information
-- =====================================================

-- Add personal information columns
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS date_of_birth DATE;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('Male', 'Female', 'Other'));
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS blood_group TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS religion TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS aadhar_number TEXT;

-- Add contact information columns
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS state TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS pincode TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS address TEXT;

-- Add emergency contact
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS emergency_contact TEXT;
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS emergency_phone TEXT;

-- Add department
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS department TEXT;

-- Add profile picture
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS profile_picture TEXT;

-- Add employee_code column (for consistency with form)
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS employee_code TEXT;

-- Copy data from employee_id to employee_code
UPDATE teachers SET employee_code = employee_id WHERE employee_code IS NULL;

-- Make employee_code unique
ALTER TABLE teachers ADD CONSTRAINT teachers_employee_code_unique UNIQUE (employee_code);

-- Rename account_number to bank_account for consistency
ALTER TABLE teachers ADD COLUMN IF NOT EXISTS bank_account TEXT;

-- Copy data from account_number to bank_account
UPDATE teachers SET bank_account = account_number WHERE bank_account IS NULL;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_teachers_first_name ON teachers(first_name);
CREATE INDEX IF NOT EXISTS idx_teachers_last_name ON teachers(last_name);
CREATE INDEX IF NOT EXISTS idx_teachers_employee_code ON teachers(employee_code);
CREATE INDEX IF NOT EXISTS idx_teachers_phone ON teachers(phone);
CREATE INDEX IF NOT EXISTS idx_teachers_email ON teachers(email);
CREATE INDEX IF NOT EXISTS idx_teachers_department ON teachers(department);

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Teachers table schema updated successfully!';
    RAISE NOTICE 'New columns added: first_name, last_name, date_of_birth, gender, blood_group, religion, aadhar_number, phone, email, city, state, pincode, address, emergency_contact, emergency_phone, department, profile_picture, employee_code, bank_account';
END $$;
