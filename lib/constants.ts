import type {
  UserRole,
  AttendanceStatus,
  PaymentMode,
  ExamType,
  Grade,
  Gender,
  Category,
  Affiliation,
  Designation,
  SubjectType,
  FeeFrequency,
  AnnouncementType,
  DayOfWeek,
} from '@/types';

export const USER_ROLES: UserRole[] = [
  'super_admin',
  'admin',
  'teacher',
  'student',
  'parent',
  'accountant',
];

export const ATTENDANCE_STATUSES: AttendanceStatus[] = [
  'Present',
  'Absent',
  'Half-day',
  'Leave',
  'Holiday',
];

export const PAYMENT_MODES: PaymentMode[] = ['Cash', 'UPI', 'Card', 'Cheque', 'Online'];

export const EXAM_TYPES: ExamType[] = ['Unit Test', 'Term', 'Annual'];

export const GRADES: Grade[] = ['A+', 'A', 'B+', 'B', 'C', 'D', 'E', 'F'];

export const GENDERS: Gender[] = ['Male', 'Female', 'Other'];

export const CATEGORIES: Category[] = ['General', 'OBC', 'SC', 'ST', 'EWS'];

export const AFFILIATIONS: Affiliation[] = ['CBSE', 'ICSE', 'State Board', 'IB', 'Other'];

export const DESIGNATIONS: Designation[] = [
  'Principal',
  'Vice Principal',
  'Head Teacher',
  'PGT',
  'TGT',
  'PRT',
  'Teacher',
  'Other',
];

export const SUBJECT_TYPES: SubjectType[] = ['Theory', 'Practical', 'Both'];

export const FEE_FREQUENCIES: FeeFrequency[] = ['One-time', 'Monthly', 'Quarterly', 'Annually'];

export const ANNOUNCEMENT_TYPES: AnnouncementType[] = [
  'General',
  'Urgent',
  'Holiday',
  'Event',
  'Exam',
];

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const CLASS_NAMES = [
  'Nursery',
  'LKG',
  'UKG',
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
];

export const SECTIONS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const FEE_TYPES = [
  'Tuition Fee',
  'Admission Fee',
  'Exam Fee',
  'Sports Fee',
  'Computer Fee',
  'Transport Fee',
  'Library Fee',
  'Lab Fee',
  'Development Fee',
  'Annual Charges',
  'Miscellaneous',
];

export const CONCESSION_TYPES = [
  'Scholarship',
  'Sibling Discount',
  'Merit',
  'Sports',
  'Staff Ward',
  'Financial Aid',
  'Other',
];

export const RELATIONS = ['Father', 'Mother', 'Guardian', 'Uncle', 'Aunt', 'Grandfather', 'Grandmother', 'Other'];

export const SUBJECTS = {
  PRIMARY: ['English', 'Hindi', 'Mathematics', 'EVS', 'General Knowledge', 'Computer', 'Art & Craft', 'Physical Education'],
  SECONDARY: [
    'English',
    'Hindi',
    'Mathematics',
    'Science',
    'Social Science',
    'Computer Science',
    'Sanskrit',
    'Physical Education',
    'Art Education',
  ],
  SENIOR_SECONDARY: {
    SCIENCE: [
      'English',
      'Physics',
      'Chemistry',
      'Mathematics',
      'Biology',
      'Computer Science',
      'Physical Education',
      'Information Practices',
    ],
    COMMERCE: [
      'English',
      'Accountancy',
      'Business Studies',
      'Economics',
      'Mathematics',
      'Computer Science',
      'Physical Education',
      'Information Practices',
    ],
    ARTS: [
      'English',
      'Hindi',
      'History',
      'Political Science',
      'Geography',
      'Economics',
      'Sociology',
      'Psychology',
      'Physical Education',
    ],
  },
};

export const ROUTE_PERMISSIONS: Record<string, UserRole[]> = {
  '/dashboard/super-admin': ['super_admin'],
  '/dashboard/admin': ['super_admin', 'admin'],
  '/dashboard/teacher': ['teacher'],
  '/dashboard/student': ['student'],
  '/dashboard/parent': ['parent'],
  '/dashboard/accountant': ['accountant'],
  '/students': ['super_admin', 'admin', 'teacher'],
  '/teachers': ['super_admin', 'admin'],
  '/classes': ['super_admin', 'admin'],
  '/attendance': ['super_admin', 'admin', 'teacher'],
  '/fees': ['super_admin', 'admin', 'accountant'],
  '/exams': ['super_admin', 'admin', 'teacher'],
  '/timetable': ['super_admin', 'admin', 'teacher'],
  '/homework': ['super_admin', 'admin', 'teacher'],
  '/announcements': ['super_admin', 'admin'],
  '/reports': ['super_admin', 'admin', 'accountant'],
  '/settings': ['super_admin'],
};

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
};

export const FILE_UPLOAD = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  ALLOWED_DOCUMENT_TYPES: [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
};

export const ATTENDANCE_COLORS = {
  Present: 'bg-green-100 text-green-800 border-green-200',
  Absent: 'bg-red-100 text-red-800 border-red-200',
  'Half-day': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Leave: 'bg-blue-100 text-blue-800 border-blue-200',
  Holiday: 'bg-gray-100 text-gray-800 border-gray-200',
};

export const ROLE_BADGE_COLORS = {
  super_admin: 'bg-purple-100 text-purple-800 border-purple-200',
  admin: 'bg-blue-100 text-blue-800 border-blue-200',
  teacher: 'bg-green-100 text-green-800 border-green-200',
  student: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  parent: 'bg-orange-100 text-orange-800 border-orange-200',
  accountant: 'bg-amber-100 text-amber-800 border-amber-200',
};

export const STATUS_BADGE_COLORS = {
  active: 'bg-green-100 text-green-800 border-green-200',
  inactive: 'bg-gray-100 text-gray-800 border-gray-200',
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  completed: 'bg-blue-100 text-blue-800 border-blue-200',
  published: 'bg-green-100 text-green-800 border-green-200',
  draft: 'bg-gray-100 text-gray-800 border-gray-200',
};
