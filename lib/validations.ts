import { z } from 'zod';

// Login Form Validation
export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

// Student Form Validation
export const studentSchema = z.object({
  // Personal Details
  first_name: z.string().min(2, 'First name must be at least 2 characters'),
  last_name: z.string().min(2, 'Last name must be at least 2 characters'),
  date_of_birth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['Male', 'Female', 'Other']),
  blood_group: z.string().optional().or(z.literal('')),
  aadhar_number: z
    .string()
    .regex(/^\d{12}$/, 'Aadhar number must be 12 digits')
    .optional()
    .or(z.literal('')),
  category: z.enum(['General', 'OBC', 'SC', 'ST', 'EWS']).optional().or(z.literal('')),
  avatar_url: z.string().optional().or(z.literal('')),

  // Academic Details
  admission_date: z.string().min(1, 'Admission date is required'),
  admission_number: z.string().min(1, 'Admission number is required'),
  class_id: z.string().min(1, 'Class is required'),
  section: z.string().min(1, 'Section is required'),
  roll_number: z.string().optional().or(z.literal('')),
  previous_school: z.string().optional().or(z.literal('')),

  // Parent/Guardian Details
  father_name: z.string().optional().or(z.literal('')),
  father_phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid Indian phone number')
    .optional()
    .or(z.literal('')),
  father_occupation: z.string().optional().or(z.literal('')),
  mother_name: z.string().optional().or(z.literal('')),
  mother_phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid Indian phone number')
    .optional()
    .or(z.literal('')),
  mother_occupation: z.string().optional().or(z.literal('')),
  guardian_name: z.string().optional().or(z.literal('')),
  guardian_relation: z.string().optional().or(z.literal('')),
  guardian_phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid Indian phone number')
    .optional()
    .or(z.literal('')),
  emergency_contact: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid Indian phone number')
    .optional()
    .or(z.literal('')),

  // Address
  permanent_address: z.string().optional().or(z.literal('')),
  current_address: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  state: z.string().optional().or(z.literal('')),
  pincode: z
    .string()
    .regex(/^\d{6}$/, 'Pincode must be 6 digits')
    .optional()
    .or(z.literal('')),

  // Additional Info
  is_transport_user: z.boolean().optional().default(false),
});

// Teacher Form Validation
export const teacherSchema = z.object({
  // Personal Details
  first_name: z.string().min(2, 'First name must be at least 2 characters'),
  last_name: z.string().min(2, 'Last name must be at least 2 characters'),
  date_of_birth: z.string().optional(),
  gender: z.enum(['Male', 'Female', 'Other']).optional(),
  blood_group: z.string().optional(),
  aadhar_number: z
    .string()
    .regex(/^\d{12}$/, 'Aadhar number must be 12 digits')
    .optional()
    .or(z.literal('')),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid Indian phone number')
    .optional()
    .or(z.literal('')),
  email: z.string().email('Please enter a valid email address'),
  avatar_url: z.string().optional(),

  // Professional Details
  employee_id: z.string().min(1, 'Employee ID is required'),
  designation: z.enum(['Principal', 'Vice Principal', 'Head Teacher', 'PGT', 'TGT', 'PRT', 'Teacher', 'Other']),
  qualification: z.string().optional(),
  specialization: z.string().optional(),
  experience_years: z.number().min(0, 'Experience cannot be negative').optional(),
  joining_date: z.string().min(1, 'Joining date is required'),

  // Financial Details
  salary: z.number().min(0, 'Salary cannot be negative').optional(),
  account_number: z.string().optional(),
  ifsc_code: z
    .string()
    .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Please enter a valid IFSC code')
    .optional()
    .or(z.literal('')),
  pan_number: z
    .string()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Please enter a valid PAN number')
    .optional()
    .or(z.literal('')),

  // Class Teacher Details
  is_class_teacher: z.boolean().default(false),
  class_teacher_of: z.string().optional(),
  section: z.string().optional(),

  // Address
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z
    .string()
    .regex(/^\d{6}$/, 'Pincode must be 6 digits')
    .optional()
    .or(z.literal('')),
});

// Fee Payment Form Validation
export const feePaymentSchema = z.object({
  student_id: z.string().min(1, 'Student is required'),
  payment_date: z.string().min(1, 'Payment date is required'),
  academic_year: z.string().min(1, 'Academic year is required'),
  fee_items: z
    .array(
      z.object({
        fee_type: z.string(),
        amount: z.number().min(0),
      })
    )
    .min(1, 'At least one fee item is required'),
  discount: z.number().min(0, 'Discount cannot be negative').default(0),
  late_fee: z.number().min(0, 'Late fee cannot be negative').default(0),
  payment_mode: z.enum(['Cash', 'UPI', 'Card', 'Cheque', 'Online']),
  transaction_id: z.string().optional(),
  remarks: z.string().optional(),
});

// Exam Form Validation
export const examSchema = z.object({
  name: z.string().min(2, 'Exam name must be at least 2 characters'),
  exam_type: z.enum(['Unit Test', 'Term', 'Annual']),
  academic_year: z.string().min(1, 'Academic year is required'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  classes: z.array(z.string()).min(1, 'At least one class must be selected'),
  syllabus: z.string().optional(),
  instructions: z.string().optional(),
});

// Homework Form Validation
export const homeworkSchema = z.object({
  class_id: z.string().min(1, 'Class is required'),
  section: z.string().optional(),
  subject_id: z.string().min(1, 'Subject is required'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  homework_date: z.string().min(1, 'Homework date is required'),
  submission_date: z.string().min(1, 'Submission date is required'),
  total_marks: z.number().min(0, 'Marks cannot be negative').optional(),
});

// Announcement Form Validation
export const announcementSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  announcement_type: z.enum(['General', 'Urgent', 'Holiday', 'Event', 'Exam']),
  target_audience: z.object({
    roles: z.array(z.string()).optional(),
    classes: z.array(z.string()).optional(),
  }),
  published_at: z.string().optional(),
  expires_at: z.string().optional(),
});

// Attendance Form Validation
export const attendanceSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  class_id: z.string().min(1, 'Class is required'),
  section: z.string().min(1, 'Section is required'),
  attendance_records: z
    .array(
      z.object({
        student_id: z.string(),
        status: z.enum(['Present', 'Absent', 'Half-day', 'Leave', 'Holiday']),
        remarks: z.string().optional(),
      })
    )
    .min(1, 'At least one attendance record is required'),
});

// School Settings Form Validation
export const schoolSettingsSchema = z.object({
  name: z.string().min(2, 'School name must be at least 2 characters'),
  logo_url: z.string().optional(),
  udise_code: z.string().optional(),
  affiliation: z.enum(['CBSE', 'ICSE', 'State Board', 'IB', 'Other']).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z
    .string()
    .regex(/^\d{6}$/, 'Pincode must be 6 digits')
    .optional()
    .or(z.literal('')),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid Indian phone number')
    .optional()
    .or(z.literal('')),
  email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  principal_name: z.string().optional(),
  established_year: z.number().min(1800).max(new Date().getFullYear()).optional(),
  current_session: z.string().min(1, 'Current session is required'),
});

// Class Form Validation
export const classSchema = z.object({
  name: z.string().min(1, 'Class name is required'),
  display_order: z.number().min(1, 'Display order must be at least 1'),
  sections: z
    .array(
      z.object({
        name: z.string().min(1, 'Section name is required'),
        capacity: z.number().min(1, 'Capacity must be at least 1'),
      })
    )
    .min(1, 'At least one section is required'),
});

// Subject Form Validation
export const subjectSchema = z.object({
  name: z.string().min(2, 'Subject name must be at least 2 characters'),
  code: z.string().min(1, 'Subject code is required'),
  type: z.enum(['Theory', 'Practical', 'Both']),
});

// Password Reset Validation
export const resetPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

// Change Password Validation
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(6, 'Password must be at least 6 characters'),
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Password must be at least 6 characters'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });
