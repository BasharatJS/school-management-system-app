-- =====================================================
-- INSERT DEFAULT CLASSES
-- Create default classes with proper UUIDs
-- =====================================================

-- First, get your school_id
-- Replace 'YOUR_SCHOOL_ID_HERE' with actual school_id from schools table
-- You can get it by running: SELECT id FROM schools LIMIT 1;

-- Insert default classes (update school_id before running)
INSERT INTO classes (id, school_id, name, display_order, sections, is_active)
VALUES
  -- Pre-Primary Classes
  ('11111111-1111-1111-1111-111111111111', (SELECT id FROM schools LIMIT 1), 'Nursery', 1, '[{"name": "A", "capacity": 30}, {"name": "B", "capacity": 30}]'::jsonb, true),
  ('22222222-2222-2222-2222-222222222222', (SELECT id FROM schools LIMIT 1), 'LKG', 2, '[{"name": "A", "capacity": 30}, {"name": "B", "capacity": 30}]'::jsonb, true),
  ('33333333-3333-3333-3333-333333333333', (SELECT id FROM schools LIMIT 1), 'UKG', 3, '[{"name": "A", "capacity": 30}, {"name": "B", "capacity": 30}]'::jsonb, true),

  -- Primary Classes
  ('44444444-4444-4444-4444-444444444444', (SELECT id FROM schools LIMIT 1), 'Class 1', 4, '[{"name": "A", "capacity": 35}, {"name": "B", "capacity": 35}, {"name": "C", "capacity": 35}]'::jsonb, true),
  ('55555555-5555-5555-5555-555555555555', (SELECT id FROM schools LIMIT 1), 'Class 2', 5, '[{"name": "A", "capacity": 35}, {"name": "B", "capacity": 35}, {"name": "C", "capacity": 35}]'::jsonb, true),
  ('66666666-6666-6666-6666-666666666666', (SELECT id FROM schools LIMIT 1), 'Class 3', 6, '[{"name": "A", "capacity": 35}, {"name": "B", "capacity": 35}, {"name": "C", "capacity": 35}]'::jsonb, true),
  ('77777777-7777-7777-7777-777777777777', (SELECT id FROM schools LIMIT 1), 'Class 4', 7, '[{"name": "A", "capacity": 35}, {"name": "B", "capacity": 35}, {"name": "C", "capacity": 35}]'::jsonb, true),
  ('88888888-8888-8888-8888-888888888888', (SELECT id FROM schools LIMIT 1), 'Class 5', 8, '[{"name": "A", "capacity": 35}, {"name": "B", "capacity": 35}, {"name": "C", "capacity": 35}]'::jsonb, true),

  -- Middle School
  ('99999999-9999-9999-9999-999999999999', (SELECT id FROM schools LIMIT 1), 'Class 6', 9, '[{"name": "A", "capacity": 40}, {"name": "B", "capacity": 40}, {"name": "C", "capacity": 40}]'::jsonb, true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', (SELECT id FROM schools LIMIT 1), 'Class 7', 10, '[{"name": "A", "capacity": 40}, {"name": "B", "capacity": 40}, {"name": "C", "capacity": 40}]'::jsonb, true),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', (SELECT id FROM schools LIMIT 1), 'Class 8', 11, '[{"name": "A", "capacity": 40}, {"name": "B", "capacity": 40}, {"name": "C", "capacity": 40}]'::jsonb, true),

  -- High School
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', (SELECT id FROM schools LIMIT 1), 'Class 9', 12, '[{"name": "A", "capacity": 40}, {"name": "B", "capacity": 40}, {"name": "C", "capacity": 40}]'::jsonb, true),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', (SELECT id FROM schools LIMIT 1), 'Class 10', 13, '[{"name": "A", "capacity": 40}, {"name": "B", "capacity": 40}, {"name": "C", "capacity": 40}]'::jsonb, true),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', (SELECT id FROM schools LIMIT 1), 'Class 11', 14, '[{"name": "A", "capacity": 35}, {"name": "B", "capacity": 35}]'::jsonb, true),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', (SELECT id FROM schools LIMIT 1), 'Class 12', 15, '[{"name": "A", "capacity": 35}, {"name": "B", "capacity": 35}]'::jsonb, true)
ON CONFLICT (id) DO NOTHING;

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Default classes created successfully!';
    RAISE NOTICE 'Classes: Nursery, LKG, UKG, Class 1-12 with sections A, B, C';
END $$;
