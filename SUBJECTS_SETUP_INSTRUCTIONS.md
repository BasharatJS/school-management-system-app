# Subjects Table Setup Instructions

## Step-by-Step Guide to Create Subjects Table

### Step 1: Open Supabase SQL Editor
1. Go to your Supabase Dashboard: https://app.supabase.com
2. Select your project
3. Click on **"SQL Editor"** in the left sidebar
4. Click **"New query"**

### Step 2: Create Subjects Table
1. Copy the content from `CREATE_SUBJECTS_TABLE.sql`
2. Paste it in the SQL Editor
3. Click **"Run"** button (or press Ctrl+Enter)
4. You should see: **"Success. No rows returned"**

### Step 3: Insert Default Subjects
1. Create a new query in SQL Editor
2. Copy the content from `INSERT_DEFAULT_SUBJECTS.sql`
3. Paste it in the SQL Editor
4. Click **"Run"** button
5. You should see a result showing all inserted subjects with your school name

### Step 4: Verify Installation
Run this query to check if subjects are created:
```sql
SELECT
  s.name,
  s.code,
  s.theory_max_marks,
  s.practical_max_marks,
  sc.name as school_name
FROM subjects s
JOIN schools sc ON s.school_id = sc.id
ORDER BY s.name;
```

You should see 15 subjects listed!

### Step 5: Test in Application
1. Go to `/exams/marks` page
2. Select Exam and Class
3. You should now see subjects loaded from database in the Subject dropdown
4. Theory Max and Practical Max will auto-update based on selected subject

## What This Gives You

✅ **Professional Database Design** - Subjects stored properly in database
✅ **Flexible Subject Management** - Each school can have different subjects
✅ **Auto Theory/Practical Max** - Marks automatically set based on subject
✅ **Easy to Manage** - Add/edit subjects from admin panel (we can build this later)
✅ **No More Errors** - Proper UUID handling for subject IDs

## Default Subjects Included

1. Mathematics (100 marks, Theory only)
2. Physics (70 Theory + 30 Practical)
3. Chemistry (70 Theory + 30 Practical)
4. Biology (70 Theory + 30 Practical)
5. English (100 marks, Theory only)
6. Hindi (100 marks, Theory only)
7. Computer Science (70 Theory + 30 Practical)
8. History (100 marks, Theory only)
9. Geography (100 marks, Theory only)
10. Economics (100 marks, Theory only)
11. Political Science (100 marks, Theory only)
12. Sanskrit (100 marks, Theory only)
13. Physical Education (100 marks, Practical only)
14. Art (100 marks, Practical only)
15. Music (100 marks, Practical only)

## Impact on Other Modules

✅ **Students Module** - NO IMPACT (doesn't use subjects)
✅ **Teachers Module** - NO IMPACT (doesn't use subjects)
✅ **Fees Module** - NO IMPACT (doesn't use subjects)
✅ **Exams Module** - IMPROVED (now uses proper subject IDs)

## Troubleshooting

### If subjects don't appear:
1. Check if table was created: `SELECT * FROM subjects LIMIT 1;`
2. Check if your school_id is correct: `SELECT id FROM schools;`
3. Check RLS policies: Make sure your user has access

### If you get permission errors:
Run this to check your role:
```sql
SELECT role FROM profiles WHERE id = auth.uid();
```

You should have 'super_admin' or 'admin' role.

## Next Steps (Optional - Can do later)

1. **Subjects Management Page** - Create UI to add/edit/delete subjects
2. **Class-Subject Mapping** - Assign specific subjects to specific classes
3. **Teacher-Subject Assignment** - Assign teachers to subjects

## Questions?

If you face any issues:
1. Check Supabase logs
2. Make sure you're logged in as admin
3. Verify school_id exists in schools table
