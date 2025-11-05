# Demo Users Setup Guide

Yeh guide aapko batayegi ki demo users kaise create karein Supabase mein.

## 🎯 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@school.com | Super@123 |
| Admin | admin@school.com | Admin@123 |
| Teacher | teacher@school.com | Teacher@123 |
| Student | student@school.com | Student@123 |
| Parent | parent@school.com | Parent@123 |
| Accountant | accountant@school.com | Account@123 |

## 📋 Prerequisites

1. Supabase project setup ho gaya ho
2. Tables create ho gaye hon (schools, profiles, students, teachers, etc.)
3. `.env.local` file mein environment variables set hon

## 🚀 Quick Setup (Automatic - Recommended)

### Step 1: Service Role Key Lena

1. Supabase Dashboard kholo: https://app.supabase.com
2. Apna project select karo
3. Left sidebar mein **Settings** → **API** pe jao
4. Neeche scroll karke **Service Role Key** copy karo ⚠️ **Secret hai, kisi ko mat batana!**

### Step 2: Environment Variable Add Karo

`.env.local` file mein yeh add karo:

```bash
# Existing variables
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Add this new variable
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### Step 3: Dependencies Install Karo

```bash
npm install tsx @supabase/supabase-js
```

### Step 4: Seed Script Run Karo

```bash
npx tsx scripts/seed-demo-users.ts
```

✅ Done! Sabhi demo users create ho jayenge.

---

## 🛠️ Manual Setup (Alternative)

Agar automatic script kaam nahi kar raha, to manually create kar sakte ho:

### Step 1: Supabase Dashboard se Users Create Karo

1. Supabase Dashboard → **Authentication** → **Users** pe jao
2. **Add User** button click karo
3. Har user ke liye:
   - Email enter karo (upar table se)
   - Password enter karo
   - **Auto Confirm User** checkbox check karo
   - **Create User** click karo

### Step 2: SQL Script Run Karo

Supabase SQL Editor mein yeh script run karo:

```sql
-- 1. Create Demo School
INSERT INTO schools (name, address, phone, email, is_active)
VALUES ('Demo School', '123 Demo Street, Demo City', '+91 98765 43210', 'demo@school.com', true)
ON CONFLICT (name) DO NOTHING
RETURNING id;

-- 2. Get school ID (replace with actual ID from step 1)
-- Find the school_id by running: SELECT id FROM schools WHERE name = 'Demo School';

-- 3. Update profiles for each user (replace USER_ID and SCHOOL_ID)
-- Get user IDs from: SELECT id, email FROM auth.users;

-- Super Admin Profile
UPDATE profiles SET
  first_name = 'Super',
  last_name = 'Admin',
  phone = '+91 98765 00001',
  role = 'super_admin',
  school_id = 'YOUR_SCHOOL_ID',
  is_active = true
WHERE email = 'superadmin@school.com';

-- Admin Profile
UPDATE profiles SET
  first_name = 'School',
  last_name = 'Admin',
  phone = '+91 98765 00002',
  role = 'admin',
  school_id = 'YOUR_SCHOOL_ID',
  is_active = true
WHERE email = 'admin@school.com';

-- Teacher Profile
UPDATE profiles SET
  first_name = 'Demo',
  last_name = 'Teacher',
  phone = '+91 98765 00003',
  role = 'teacher',
  school_id = 'YOUR_SCHOOL_ID',
  is_active = true
WHERE email = 'teacher@school.com';

-- Student Profile
UPDATE profiles SET
  first_name = 'Demo',
  last_name = 'Student',
  phone = '+91 98765 00004',
  role = 'student',
  school_id = 'YOUR_SCHOOL_ID',
  is_active = true
WHERE email = 'student@school.com';

-- Parent Profile
UPDATE profiles SET
  first_name = 'Demo',
  last_name = 'Parent',
  phone = '+91 98765 00005',
  role = 'parent',
  school_id = 'YOUR_SCHOOL_ID',
  is_active = true
WHERE email = 'parent@school.com';

-- Accountant Profile
UPDATE profiles SET
  first_name = 'Demo',
  last_name = 'Accountant',
  phone = '+91 98765 00006',
  role = 'accountant',
  school_id = 'YOUR_SCHOOL_ID',
  is_active = true
WHERE email = 'accountant@school.com';

-- 4. Create Teacher Record
INSERT INTO teachers (school_id, first_name, last_name, email, phone, subject, is_active, user_id)
SELECT
  'YOUR_SCHOOL_ID',
  'Demo',
  'Teacher',
  'teacher@school.com',
  '+91 98765 00003',
  'Mathematics',
  true,
  id
FROM auth.users WHERE email = 'teacher@school.com'
ON CONFLICT (user_id) DO NOTHING;

-- 5. Create Student Record
INSERT INTO students (school_id, admission_number, first_name, last_name, email, phone, date_of_birth, class_name, section, is_active, user_id)
SELECT
  'YOUR_SCHOOL_ID',
  'STD2024001',
  'Demo',
  'Student',
  'student@school.com',
  '+91 98765 00004',
  '2008-01-15',
  '10',
  'A',
  true,
  id
FROM auth.users WHERE email = 'student@school.com'
ON CONFLICT (user_id) DO NOTHING;
```

---

## ✅ Verification

Login page pe jao aur kisi bhi demo credential se login karo:
- http://localhost:3000/login

Demo credentials dropdown kholo aur test karo!

---

## 🔒 Security Note

⚠️ **Important:**
- Service Role Key ko **NEVER** commit mat karna Git mein
- Production mein demo users **delete** kar dena
- `.env.local` file already `.gitignore` mein hai

---

## 🐛 Troubleshooting

### Error: "Invalid login credentials"
- Check karo user Supabase mein create hua ya nahi
- Email confirm ho gaya hai ya nahi check karo
- Password exact same hai ya nahi verify karo

### Error: "School ID not found"
- SQL Editor mein check karo: `SELECT * FROM schools;`
- Agar school nahi hai to seed script dobara run karo

### Error: "Missing environment variables"
- `.env.local` file check karo
- Service Role Key sahi copy hua hai ya nahi verify karo
- Development server restart karo: `npm run dev`

---

## 📞 Need Help?

Agar koi issue aa raha hai to:
1. Console logs check karo
2. Supabase Dashboard → Logs check karo
3. Network tab mein errors dekho

Happy Testing! 🎉
