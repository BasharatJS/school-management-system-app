// User Roles
export type UserRole = 'super_admin' | 'admin' | 'teacher' | 'student' | 'parent' | 'accountant';

// Attendance Status
export type AttendanceStatus = 'Present' | 'Absent' | 'Half-day' | 'Leave' | 'Holiday';

// Payment Modes
export type PaymentMode = 'Cash' | 'UPI' | 'Card' | 'Cheque' | 'Online';

// Exam Types
export type ExamType = 'Unit Test' | 'Term' | 'Annual';

// Grades
export type Grade = 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'E' | 'F';

// Gender
export type Gender = 'Male' | 'Female' | 'Other';

// Category
export type Category = 'General' | 'OBC' | 'SC' | 'ST' | 'EWS';

// Affiliation
export type Affiliation = 'CBSE' | 'ICSE' | 'State Board' | 'IB' | 'Other';

// Designation
export type Designation = 'Principal' | 'Vice Principal' | 'Head Teacher' | 'PGT' | 'TGT' | 'PRT' | 'Teacher' | 'Other';

// Subject Type
export type SubjectType = 'Theory' | 'Practical' | 'Both';

// Fee Frequency
export type FeeFrequency = 'One-time' | 'Monthly' | 'Quarterly' | 'Annually';

// Announcement Type
export type AnnouncementType = 'General' | 'Urgent' | 'Holiday' | 'Event' | 'Exam';

// Notification Type
export type NotificationType = 'info' | 'success' | 'warning' | 'error';

// Day of Week
export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

// School Interface
export interface School {
  id: string;
  name: string;
  logo_url?: string;
  udise_code?: string;
  affiliation?: Affiliation;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  email?: string;
  website?: string;
  principal_name?: string;
  established_year?: number;
  current_session: string;
  working_days?: Record<string, boolean>;
  school_timing?: {
    start: string;
    end: string;
  };
  created_at: string;
  updated_at: string;
}

// Profile Interface (extends Supabase auth.users)
export interface Profile {
  id: string;
  school_id: string;
  role: UserRole;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  date_of_birth?: string;
  gender?: Gender;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  aadhar_number?: string;
  blood_group?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Class Interface
export interface Class {
  id: string;
  school_id: string;
  name: string;
  display_order: number;
  sections: Array<{
    name: string;
    capacity: number;
  }>;
  is_active: boolean;
  created_at: string;
}

// Subject Interface
export interface Subject {
  id: string;
  school_id: string;
  name: string;
  code: string;
  type: SubjectType;
  is_active: boolean;
  created_at: string;
}

// Class-Subject Mapping
export interface ClassSubject {
  id: string;
  school_id: string;
  class_id: string;
  subject_id: string;
  teacher_id?: string;
  max_marks: number;
  pass_marks: number;
  created_at: string;
}

// Student Interface
export interface Student {
  id: string;
  school_id: string;
  user_id: string;
  admission_number: string;
  roll_number?: string;
  class_id: string;
  section: string;
  admission_date: string;
  previous_school?: string;
  category?: Category;
  is_transport_user: boolean;
  bus_route_id?: string;
  father_name?: string;
  father_phone?: string;
  father_occupation?: string;
  mother_name?: string;
  mother_phone?: string;
  mother_occupation?: string;
  guardian_name?: string;
  guardian_relation?: string;
  guardian_phone?: string;
  emergency_contact?: string;
  permanent_address?: string;
  current_address?: string;
  documents?: Record<string, string>;
  medical_info?: {
    allergies?: string[];
    medications?: string[];
    conditions?: string[];
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Parent-Student Mapping
export interface ParentStudent {
  id: string;
  parent_id: string;
  student_id: string;
  relation: string;
  is_primary: boolean;
  created_at: string;
}

// Teacher Interface
export interface Teacher {
  id: string;
  school_id: string;
  user_id: string;
  employee_id: string;
  designation: Designation;
  qualification?: string;
  specialization?: string;
  experience_years?: number;
  joining_date: string;
  salary?: number;
  account_number?: string;
  ifsc_code?: string;
  pan_number?: string;
  is_class_teacher: boolean;
  class_teacher_of?: string;
  section?: string;
  subjects_teaching?: Array<{
    class_id: string;
    subject_id: string;
  }>;
  documents?: Record<string, string>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Attendance Interface
export interface Attendance {
  id: string;
  school_id: string;
  student_id: string;
  class_id: string;
  section: string;
  date: string;
  status: AttendanceStatus;
  marked_by: string;
  remarks?: string;
  created_at: string;
}

// Fee Structure Interface
export interface FeeStructure {
  id: string;
  school_id: string;
  class_id: string;
  academic_year: string;
  fee_type: string;
  amount: number;
  frequency: FeeFrequency;
  due_day?: number;
  is_mandatory: boolean;
  created_at: string;
}

// Fee Payment Interface
export interface FeePayment {
  id: string;
  school_id: string;
  student_id: string;
  receipt_number: string;
  payment_date: string;
  academic_year: string;
  fee_items: Array<{
    fee_type: string;
    amount: number;
  }>;
  subtotal: number;
  discount: number;
  late_fee: number;
  total_amount: number;
  payment_mode: PaymentMode;
  transaction_id?: string;
  collected_by: string;
  remarks?: string;
  created_at: string;
}

// Fee Concession Interface
export interface FeeConcession {
  id: string;
  school_id: string;
  student_id: string;
  concession_type: string;
  discount_type: 'Percentage' | 'Flat';
  discount_value: number;
  applicable_fees?: string[];
  valid_from: string;
  valid_until?: string;
  remarks?: string;
  approved_by?: string;
  is_active: boolean;
  created_at: string;
}

// Exam Interface
export interface Exam {
  id: string;
  school_id: string;
  name: string;
  exam_type: ExamType;
  academic_year: string;
  start_date: string;
  end_date: string;
  classes?: string[];
  syllabus?: string;
  instructions?: string;
  created_by: string;
  is_published: boolean;
  created_at: string;
}

// Exam Schedule Interface
export interface ExamSchedule {
  id: string;
  school_id: string;
  exam_id: string;
  class_id: string;
  subject_id: string;
  exam_date: string;
  start_time: string;
  end_time: string;
  duration?: number;
  max_marks: number;
  pass_marks: number;
  room_number?: string;
  invigilator_id?: string;
  created_at: string;
}

// Exam Marks Interface
export interface ExamMarks {
  id: string;
  school_id: string;
  exam_id: string;
  student_id: string;
  class_id: string;
  subject_id: string;
  marks_obtained?: number;
  max_marks: number;
  grade?: Grade;
  remarks?: string;
  is_absent: boolean;
  entered_by: string;
  entered_at: string;
  updated_at: string;
}

// Timetable Interface
export interface Timetable {
  id: string;
  school_id: string;
  class_id: string;
  section: string;
  day_of_week: DayOfWeek;
  period_number: number;
  subject_id?: string;
  teacher_id?: string;
  start_time: string;
  end_time: string;
  room_number?: string;
  is_active: boolean;
  created_at: string;
}

// Homework Interface
export interface Homework {
  id: string;
  school_id: string;
  class_id: string;
  section?: string;
  subject_id: string;
  title: string;
  description?: string;
  homework_date: string;
  submission_date: string;
  attachment_urls?: string[];
  created_by: string;
  total_marks?: number;
  is_active: boolean;
  created_at: string;
}

// Homework Submission Interface
export interface HomeworkSubmission {
  id: string;
  homework_id: string;
  student_id: string;
  submission_date?: string;
  attachment_urls?: string[];
  status: 'pending' | 'submitted' | 'evaluated';
  marks_obtained?: number;
  feedback?: string;
  evaluated_by?: string;
  evaluated_at?: string;
  created_at: string;
}

// Announcement Interface
export interface Announcement {
  id: string;
  school_id: string;
  title: string;
  content: string;
  announcement_type: AnnouncementType;
  target_audience?: {
    roles?: UserRole[];
    classes?: string[];
  };
  attachment_urls?: string[];
  published_by: string;
  is_published: boolean;
  published_at?: string;
  expires_at?: string;
  created_at: string;
}

// Notification Interface
export interface Notification {
  id: string;
  school_id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  reference_type?: string;
  reference_id?: string;
  is_read: boolean;
  created_at: string;
}

// Extended interfaces with relations
export interface StudentWithProfile extends Student {
  profile: Profile;
  class: Class;
}

export interface TeacherWithProfile extends Teacher {
  profile: Profile;
}

export interface ExamMarksWithDetails extends ExamMarks {
  student: Student;
  subject: Subject;
  exam: Exam;
}

export interface AttendanceWithStudent extends Attendance {
  student: StudentWithProfile;
}

export interface FeePaymentWithStudent extends FeePayment {
  student: StudentWithProfile;
}

// Form Data Types
export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface StudentFormData {
  // Personal Details
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: Gender;
  blood_group?: string;
  aadhar_number?: string;
  category?: Category;
  avatar_url?: string;

  // Academic Details
  admission_date: string;
  admission_number: string;
  class_id: string;
  section: string;
  roll_number?: string;
  previous_school?: string;

  // Parent/Guardian Details
  father_name?: string;
  father_phone?: string;
  father_occupation?: string;
  mother_name?: string;
  mother_phone?: string;
  mother_occupation?: string;
  guardian_name?: string;
  guardian_relation?: string;
  guardian_phone?: string;
  emergency_contact?: string;

  // Address
  permanent_address?: string;
  current_address?: string;
  city?: string;
  state?: string;
  pincode?: string;

  // Additional Info
  is_transport_user: boolean;
  medical_info?: {
    allergies?: string[];
    medications?: string[];
    conditions?: string[];
  };
}

export interface TeacherFormData {
  // Personal Details
  first_name: string;
  last_name: string;
  date_of_birth?: string;
  gender?: Gender;
  blood_group?: string;
  aadhar_number?: string;
  phone?: string;
  email: string;
  avatar_url?: string;

  // Professional Details
  employee_id: string;
  designation: Designation;
  qualification?: string;
  specialization?: string;
  experience_years?: number;
  joining_date: string;

  // Financial Details
  salary?: number;
  account_number?: string;
  ifsc_code?: string;
  pan_number?: string;

  // Class Teacher Details
  is_class_teacher: boolean;
  class_teacher_of?: string;
  section?: string;

  // Address
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface AttendanceFormData {
  date: string;
  class_id: string;
  section: string;
  attendance_records: Array<{
    student_id: string;
    status: AttendanceStatus;
    remarks?: string;
  }>;
}

export interface FeePaymentFormData {
  student_id: string;
  payment_date: string;
  academic_year: string;
  fee_items: Array<{
    fee_type: string;
    amount: number;
  }>;
  discount: number;
  late_fee: number;
  payment_mode: PaymentMode;
  transaction_id?: string;
  remarks?: string;
}

export interface ExamFormData {
  name: string;
  exam_type: ExamType;
  academic_year: string;
  start_date: string;
  end_date: string;
  classes: string[];
  syllabus?: string;
  instructions?: string;
}

export interface HomeworkFormData {
  class_id: string;
  section?: string;
  subject_id: string;
  title: string;
  description?: string;
  homework_date: string;
  submission_date: string;
  total_marks?: number;
  attachment_urls?: string[];
}

export interface AnnouncementFormData {
  title: string;
  content: string;
  announcement_type: AnnouncementType;
  target_audience: {
    roles?: UserRole[];
    classes?: string[];
  };
  attachment_urls?: string[];
  published_at?: string;
  expires_at?: string;
}

// Dashboard Stats Types
export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  todayAttendance: number;
  feeCollectionToday: number;
  feeCollectionMonth: number;
  pendingFees: number;
  upcomingExams: number;
  pendingHomework: number;
}

// Chart Data Types
export interface AttendanceChartData {
  date: string;
  present: number;
  absent: number;
  percentage: number;
}

export interface FeeCollectionChartData {
  month: string;
  collected: number;
  pending: number;
}

export interface ClassDistributionData {
  class: string;
  count: number;
}

// Filter Types
export interface StudentFilters {
  search?: string;
  class_id?: string;
  section?: string;
  category?: Category;
  is_active?: boolean;
}

export interface TeacherFilters {
  search?: string;
  designation?: Designation;
  is_class_teacher?: boolean;
  is_active?: boolean;
}

export interface AttendanceFilters {
  date_from?: string;
  date_to?: string;
  class_id?: string;
  section?: string;
  status?: AttendanceStatus;
}

export interface FeeFilters {
  academic_year?: string;
  payment_mode?: PaymentMode;
  date_from?: string;
  date_to?: string;
  class_id?: string;
}
