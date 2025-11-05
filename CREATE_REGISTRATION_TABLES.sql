-- =============================================
-- CREATE REGISTRATION & INVITATION TABLES
-- =============================================

-- 1. Pending Registrations Table (for student self-registration approval)
CREATE TABLE IF NOT EXISTS pending_registrations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  admission_number TEXT,
  class TEXT,
  section TEXT,
  date_of_birth DATE,
  registration_type TEXT NOT NULL CHECK (registration_type IN ('student', 'parent')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  approved_at TIMESTAMP,
  rejected_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. Staff Invitations Table (for teacher/admin/accountant invitations)
CREATE TABLE IF NOT EXISTS staff_invitations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'admin', 'accountant')),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  invited_by UUID NOT NULL REFERENCES auth.users(id),
  invitation_token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired', 'revoked')),
  accepted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_pending_registrations_user_id ON pending_registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_pending_registrations_status ON pending_registrations(status);
CREATE INDEX IF NOT EXISTS idx_staff_invitations_email ON staff_invitations(email);
CREATE INDEX IF NOT EXISTS idx_staff_invitations_token ON staff_invitations(invitation_token);
CREATE INDEX IF NOT EXISTS idx_staff_invitations_status ON staff_invitations(status);

-- Enable RLS
ALTER TABLE pending_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_invitations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to make script idempotent)
DROP POLICY IF EXISTS "Admins can view all pending registrations" ON pending_registrations;
DROP POLICY IF EXISTS "Users can view their own registration" ON pending_registrations;
DROP POLICY IF EXISTS "Anyone can insert pending registrations" ON pending_registrations;
DROP POLICY IF EXISTS "Admins can update pending registrations" ON pending_registrations;
DROP POLICY IF EXISTS "Admins can view invitations from their school" ON staff_invitations;
DROP POLICY IF EXISTS "Admins can create invitations" ON staff_invitations;
DROP POLICY IF EXISTS "Admins can update invitations" ON staff_invitations;

-- RLS Policies for pending_registrations
CREATE POLICY "Admins can view all pending registrations"
  ON pending_registrations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Users can view their own registration"
  ON pending_registrations FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Anyone can insert pending registrations"
  ON pending_registrations FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can update pending registrations"
  ON pending_registrations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
    )
  );

-- RLS Policies for staff_invitations
CREATE POLICY "Admins can view invitations from their school"
  ON staff_invitations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
      AND school_id = staff_invitations.school_id
    )
  );

CREATE POLICY "Admins can create invitations"
  ON staff_invitations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Admins can update invitations"
  ON staff_invitations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin')
      AND school_id = staff_invitations.school_id
    )
  );

-- Add pending_approval column to profiles if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'pending_approval'
  ) THEN
    ALTER TABLE profiles ADD COLUMN pending_approval BOOLEAN DEFAULT false;
  END IF;
END $$;

-- Success message
SELECT 'Registration tables created successfully!' as message;
