/**
 * Seed Demo Users Script
 *
 * This script creates demo users for all 6 roles in the system.
 * Run this once after setting up your Supabase project.
 *
 * Usage:
 * 1. Make sure your .env.local has NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
 * 2. Run: npx tsx scripts/seed-demo-users.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// Load .env.local file manually
function loadEnv() {
  const envPath = path.join(process.cwd(), '.env.local');

  if (!fs.existsSync(envPath)) {
    console.error('❌ .env.local file not found!');
    process.exit(1);
  }

  const envContent = fs.readFileSync(envPath, 'utf-8');
  const lines = envContent.split('\n');

  lines.forEach((line) => {
    line = line.trim();

    // Skip comments and empty lines
    if (line.startsWith('#') || !line) return;

    const [key, ...valueParts] = line.split('=');
    const value = valueParts.join('=').trim();

    if (key && value) {
      process.env[key] = value;
    }
  });
}

// Load environment variables from .env.local
loadEnv();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing environment variables!');
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create Supabase client with service role key (bypasses RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const demoUsers = [
  {
    email: 'superadmin@school.com',
    password: 'Super@123',
    role: 'super_admin',
    firstName: 'Super',
    lastName: 'Admin',
    phone: '+91 98765 00001',
  },
  {
    email: 'admin@school.com',
    password: 'Admin@123',
    role: 'admin',
    firstName: 'School',
    lastName: 'Admin',
    phone: '+91 98765 00002',
  },
  {
    email: 'teacher@school.com',
    password: 'Teacher@123',
    role: 'teacher',
    firstName: 'Demo',
    lastName: 'Teacher',
    phone: '+91 98765 00003',
    subject: 'Mathematics',
  },
  {
    email: 'student@school.com',
    password: 'Student@123',
    role: 'student',
    firstName: 'Demo',
    lastName: 'Student',
    phone: '+91 98765 00004',
    admissionNumber: 'STD2024001',
    className: '10',
    section: 'A',
    dateOfBirth: '2008-01-15',
  },
  {
    email: 'parent@school.com',
    password: 'Parent@123',
    role: 'parent',
    firstName: 'Demo',
    lastName: 'Parent',
    phone: '+91 98765 00005',
  },
  {
    email: 'accountant@school.com',
    password: 'Account@123',
    role: 'accountant',
    firstName: 'Demo',
    lastName: 'Accountant',
    phone: '+91 98765 00006',
  },
];

async function getOrCreateSchool() {
  console.log('🏫 Checking for demo school...');

  // Check if school exists
  const { data: existingSchool } = await supabase
    .from('schools')
    .select('id, name')
    .eq('name', 'Demo School')
    .single();

  if (existingSchool) {
    console.log('✅ Demo school already exists:', existingSchool.id);
    return existingSchool.id;
  }

  // Create new school
  const { data: newSchool, error } = await supabase
    .from('schools')
    .insert({
      name: 'Demo School',
      address: '123 Demo Street, Demo City',
      phone: '+91 98765 43210',
      email: 'demo@school.com',
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    console.error('❌ Error creating school:', error);
    throw error;
  }

  console.log('✅ Created demo school:', newSchool.id);
  return newSchool.id;
}

async function createDemoUser(user: any, schoolId: string) {
  console.log(`\n👤 Creating ${user.role}: ${user.email}...`);

  try {
    // 1. Check if user already exists
    const { data: existingUser } = await supabase.auth.admin.listUsers();
    const userExists = existingUser.users.find((u) => u.email === user.email);

    let userId: string;

    if (userExists) {
      console.log('⚠️  User already exists in auth, using existing user');
      userId = userExists.id;
    } else {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true,
        user_metadata: {
          first_name: user.firstName,
          last_name: user.lastName,
          role: user.role,
        },
      });

      if (authError) {
        console.error(`❌ Error creating auth user:`, authError.message);
        return;
      }

      userId = authData.user.id;
      console.log('✅ Auth user created');
    }

    // 2. Create/Update profile
    const { error: profileError } = await supabase.from('profiles').upsert({
      id: userId,
      email: user.email,
      first_name: user.firstName,
      last_name: user.lastName,
      phone: user.phone,
      role: user.role,
      school_id: schoolId,
      is_active: true,
      pending_approval: false,
    });

    if (profileError) {
      console.error('❌ Error creating profile:', profileError.message);
    } else {
      console.log('✅ Profile created');
    }

    // 3. Create role-specific records
    if (user.role === 'teacher') {
      const { error: teacherError } = await supabase.from('teachers').upsert({
        school_id: schoolId,
        user_id: userId,
        first_name: user.firstName,
        last_name: user.lastName,
        email: user.email,
        phone: user.phone,
        subject: user.subject,
        is_active: true,
      }, {
        onConflict: 'user_id',
      });

      if (teacherError) {
        console.error('❌ Error creating teacher record:', teacherError.message);
      } else {
        console.log('✅ Teacher record created');
      }
    }

    if (user.role === 'student') {
      const { error: studentError } = await supabase.from('students').upsert({
        school_id: schoolId,
        user_id: userId,
        admission_number: user.admissionNumber,
        first_name: user.firstName,
        last_name: user.lastName,
        email: user.email,
        phone: user.phone,
        date_of_birth: user.dateOfBirth,
        class_name: user.className,
        section: user.section,
        is_active: true,
      }, {
        onConflict: 'user_id',
      });

      if (studentError) {
        console.error('❌ Error creating student record:', studentError.message);
      } else {
        console.log('✅ Student record created');
      }
    }

    console.log(`✅ ${user.role} created successfully!`);
  } catch (error: any) {
    console.error(`❌ Error creating ${user.role}:`, error.message);
  }
}

async function main() {
  console.log('🚀 Starting demo users seed script...\n');

  try {
    // Get or create school
    const schoolId = await getOrCreateSchool();

    // Create all demo users
    for (const user of demoUsers) {
      await createDemoUser(user, schoolId);
    }

    console.log('\n✅ Demo users seed completed successfully!');
    console.log('\n📋 Demo Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    demoUsers.forEach((user) => {
      console.log(`${user.role.toUpperCase().padEnd(15)} | ${user.email.padEnd(30)} | ${user.password}`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  } catch (error: any) {
    console.error('\n❌ Seed script failed:', error.message);
    process.exit(1);
  }
}

main();
