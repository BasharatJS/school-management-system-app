# 🔐 Three-Tier Authentication System - Setup Guide

## ✅ What's Been Implemented

### **Phase 1 & 2: Complete ✓**

1. ✅ **Login Page with Demo Credentials**
   - All 6 roles (Super Admin, Admin, Teacher, Student, Parent, Accountant)
   - Expandable credentials section
   - "Create Account" button

2. ✅ **Registration System**
   - Role selection page
   - Parent self-registration
   - Student self-registration (with approval)
   - Staff invitation notice

3. ✅ **Backend API Functions**
   - Parent registration
   - Student registration (pending approval)
   - Staff invitation system
   - Approval/rejection workflows

## 🗄️ Database Setup Required

### **Step 1: Create Registration Tables**

Run the following SQL file in your Supabase SQL Editor:

**File:** `CREATE_REGISTRATION_TABLES.sql`

This creates:
- `pending_registrations` table
- `staff_invitations` table
- Necessary indexes and RLS policies

### **Step 2: Create Demo User Accounts in Supabase**

Go to **Supabase Dashboard → Authentication → Users** and create these accounts:

#### 1. Super Admin
```
Email: superadmin@school.com
Password: Super@123
```
After creating, go to **Database → profiles** table and set:
- `role` = `super_admin`
- `school_id` = (your school ID)
- `is_active` = `true`

#### 2. Admin
```
Email: admin@school.com
Password: Admin@123
```
Set in profiles:
- `role` = `admin`
- `school_id` = (your school ID)
- `is_active` = `true`

#### 3. Teacher
```
Email: teacher@school.com
Password: Teacher@123
```
Set in profiles:
- `role` = `teacher`
- `school_id` = (your school ID)
- `is_active` = `true`

#### 4. Student
```
Email: student@school.com
Password: Student@123
```
Set in profiles:
- `role` = `student`
- `school_id` = (your school ID)
- `is_active` = `true`

Also create a student record in the `students` table linked to this user.

#### 5. Parent
```
Email: parent@school.com
Password: Parent@123
```
Set in profiles:
- `role` = `parent`
- `school_id` = (your school ID)
- `is_active` = `true`

#### 6. Accountant
```
Email: accountant@school.com
Password: Account@123
```
Set in profiles:
- `role` = `accountant`
- `school_id` = (your school ID)
- `is_active` = `true`

## 🎯 How The System Works

### **Tier 1: Public Self-Registration**

#### **Parents:**
1. Go to `/register`
2. Select "I'm a Parent"
3. Fill registration form
4. Account created immediately
5. Can login and link to child later

#### **Students:**
1. Go to `/register`
2. Select "I'm a Student"
3. Fill registration form (includes admission number)
4. Account created with `pending_approval = true`
5. Cannot login until admin approves
6. Appears in admin's approval dashboard

### **Tier 2: Staff Invitation (Admins Only)**

#### **For Teachers/Accountants/Admins:**
1. Super Admin/Admin logs in
2. Goes to Staff Management section
3. Clicks "Invite Staff Member"
4. Enters: Email, Role, Name, Phone
5. System generates invitation link
6. Staff member receives email with link
7. Clicks link, sets password, account created

### **Tier 3: System Created**

**Super Admin** - Created manually in Supabase (already done above)

## 📋 What's Left to Implement

### **Phase 3: Admin Panels (Next Step)**

#### 1. **Student Approval Dashboard**
Location: `/dashboard/super-admin` or `/dashboard/admin`

Features needed:
- Show all pending student registrations
- View student details
- Approve button
- Reject button (with reason)
- Send approval/rejection emails

#### 2. **Staff Invitation Panel**
Location: `/dashboard/super-admin` or `/dashboard/admin`

Features needed:
- Form to invite staff
- List of sent invitations
- Resend invitation option
- Revoke invitation option

#### 3. **Accept Invitation Page**
Location: `/accept-invitation?token=xxx`

Features needed:
- Verify invitation token
- Show role being invited for
- Set password form
- Create staff account

#### 4. **Parent-Student Linking**
Location: Parent Dashboard

Features needed:
- Search student by admission number
- Request link to student
- Admin approves link
- View linked students

## 🧪 Testing Flow

### **Test Parent Registration:**
1. Go to `/login`
2. Click "Create New Account"
3. Select "I'm a Parent"
4. Fill form and submit
5. Check Supabase → Authentication → Users (new user created)
6. Check Database → profiles (new profile with role = parent)
7. Try logging in with new credentials

### **Test Student Registration:**
1. Go to `/register`
2. Select "I'm a Student"
3. Fill form and submit
4. Check Supabase → pending_registrations (new record)
5. Check profiles (pending_approval = true, is_active = false)
6. Try logging in (should fail - pending approval)

### **Test Demo Login:**
1. Go to `/login`
2. Click "Demo Credentials"
3. Copy any demo email/password
4. Login
5. Should redirect to role-specific dashboard

## 🔒 Security Features

✅ **Email Verification** - Supabase handles this automatically
✅ **Password Strength** - Minimum 6 characters enforced
✅ **Pending Approval** - Students can't access until approved
✅ **Invitation Expiry** - Staff invitations expire in 7 days
✅ **RLS Policies** - Row-level security on all tables
✅ **Role-Based Access** - Different dashboards per role

## 📊 Database Schema

### **pending_registrations**
```sql
- id (uuid)
- user_id (uuid) → auth.users
- email
- first_name
- last_name
- admission_number (for students)
- class, section
- date_of_birth
- registration_type (student/parent)
- status (pending/approved/rejected)
- rejection_reason
- timestamps
```

### **staff_invitations**
```sql
- id (uuid)
- email
- role (teacher/admin/accountant)
- first_name, last_name
- phone
- school_id → schools
- invited_by → auth.users
- invitation_token (unique)
- expires_at
- status (pending/accepted/expired/revoked)
- timestamps
```

### **profiles** (updated)
```sql
+ pending_approval (boolean)
```

## 🚀 Next Steps

1. **Run SQL File** - Create registration tables
2. **Create Demo Users** - In Supabase Auth
3. **Test Registration** - Try parent and student registration
4. **Build Admin Panels** - Approval dashboard and invitation system
5. **Email Integration** - Add SendGrid/Mailgun for emails

## 💡 Future Enhancements

- Email verification required for parents
- SMS OTP for phone verification
- Forgot password flow
- Profile completion wizard
- Parent-student linking approval
- Bulk staff invitation
- Custom invitation email templates

---

**Status:** Phase 1 & 2 Complete ✓
**Next:** Phase 3 - Admin Approval Panels & Staff Invitation System
