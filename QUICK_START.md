# 🚀 Quick Start - Demo Users Setup

## Step-by-Step Setup (5 Minutes)

### 1️⃣ Get Service Role Key from Supabase

```
1. Visit: https://app.supabase.com
2. Select your project
3. Settings → API → Copy "Service Role Key" (secret)
```

### 2️⃣ Add to .env.local

```bash
# .env.local file mein add karo
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### 3️⃣ Install Dependencies

```bash
npm install
```

### 4️⃣ Run Seed Script

```bash
npm run seed:demo
```

✅ Done! Demo users create ho gaye!

---

## 🎭 Login Karo

Visit: http://localhost:3000/login

### Demo Credentials:

| Role | Email | Password |
|------|-------|----------|
| 🔮 Super Admin | superadmin@school.com | Super@123 |
| 👨‍💼 Admin | admin@school.com | Admin@123 |
| 👩‍🏫 Teacher | teacher@school.com | Teacher@123 |
| 🎓 Student | student@school.com | Student@123 |
| 👨‍👩‍👧 Parent | parent@school.com | Parent@123 |
| 💰 Accountant | accountant@school.com | Account@123 |

---

## 📝 What Gets Created?

The seed script automatically creates:

✅ 1 Demo School
✅ 6 Auth Users (with confirmed emails)
✅ 6 User Profiles (with roles)
✅ 1 Teacher Record
✅ 1 Student Record

---

## ⚠️ Important Notes

- **Service Role Key** kabhi Git mein commit mat karna
- Production mein demo users **delete** kar dena
- Passwords simple rakhe hain testing ke liye

---

## 🐛 Troubleshoot

### Script Run Nahi Ho Raha?
```bash
# Directly run karo
npx tsx scripts/seed-demo-users.ts
```

### Environment Variable Nahi Mil Raha?
```bash
# Check karo .env.local file exists hai
cat .env.local

# Development server restart karo
npm run dev
```

### Login Nahi Ho Raha?
1. Supabase Dashboard → Authentication → Users check karo
2. User confirmed hai ya nahi dekho
3. Email/Password exact same hai ya nahi verify karo

---

Need detailed instructions? Check **DEMO_USERS_SETUP.md**
