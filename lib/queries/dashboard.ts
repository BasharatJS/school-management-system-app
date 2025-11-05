import { createClient } from "@/lib/supabase/client";

// =============================================
// TYPE DEFINITIONS
// =============================================

interface Activity {
  activity: string;
  details: string;
  time: string;
  timestamp: number;
}

// =============================================
// SUPER ADMIN & ADMIN DASHBOARD QUERIES
// =============================================

export async function getSuperAdminStats(schoolId: string) {
  try {
    const supabase = createClient();

    // Get total students
    const { count: totalStudents } = await supabase
      .from("students")
      .select("*", { count: "exact", head: true })
      .eq("school_id", schoolId)
      .eq("is_active", true);

    // Get total teachers
    const { count: totalTeachers } = await supabase
      .from("teachers")
      .select("*", { count: "exact", head: true })
      .eq("school_id", schoolId)
      .eq("is_active", true);

    // Get total classes
    const { count: totalClasses } = await supabase
      .from("classes")
      .select("*", { count: "exact", head: true })
      .eq("school_id", schoolId)
      .eq("is_active", true);

    // Get fee collection for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { data: todayFees } = await supabase
      .from("fee_payments")
      .select("amount")
      .eq("school_id", schoolId)
      .gte("payment_date", today.toISOString());

    const feeCollectionToday = todayFees?.reduce((sum, payment) => sum + payment.amount, 0) || 0;

    // Get fee collection for this month
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const { data: monthFees } = await supabase
      .from("fee_payments")
      .select("amount")
      .eq("school_id", schoolId)
      .gte("payment_date", firstDayOfMonth.toISOString());

    const feeCollectionMonth = monthFees?.reduce((sum, payment) => sum + payment.amount, 0) || 0;

    // Get pending fees (total expected - total collected)
    const { data: allStudents } = await supabase
      .from("students")
      .select("id, fee_structure_id, fee_structures(total_annual_fee)")
      .eq("school_id", schoolId)
      .eq("is_active", true);

    const totalExpected = allStudents?.reduce((sum, student: any) => {
      return sum + (student.fee_structures?.total_annual_fee || 0);
    }, 0) || 0;

    const { data: allPayments } = await supabase
      .from("fee_payments")
      .select("amount")
      .eq("school_id", schoolId);

    const totalCollected = allPayments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;
    const pendingFees = totalExpected - totalCollected;

    // Get today's attendance percentage
    const { data: attendanceRecords } = await supabase
      .from("attendance")
      .select("status")
      .eq("school_id", schoolId)
      .gte("date", today.toISOString());

    const presentCount = attendanceRecords?.filter(record => record.status === "Present").length || 0;
    const totalRecords = attendanceRecords?.length || 1;
    const todayAttendance = ((presentCount / totalRecords) * 100).toFixed(1);

    return {
      totalStudents: totalStudents || 0,
      totalTeachers: totalTeachers || 0,
      totalClasses: totalClasses || 0,
      todayAttendance: parseFloat(todayAttendance),
      feeCollectionToday,
      feeCollectionMonth,
      pendingFees,
    };
  } catch (error) {
    console.error("Error fetching super admin stats:", error);
    throw error;
  }
}

export async function getRecentActivities(schoolId: string, limit = 10) {
  try {
    const supabase = createClient();

    // Get recent student admissions
    const { data: recentStudents } = await supabase
      .from("students")
      .select("name, admission_number, created_at, classes(name)")
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false })
      .limit(3);

    // Get recent fee payments
    const { data: recentPayments } = await supabase
      .from("fee_payments")
      .select("amount, payment_date, students(name, classes(name))")
      .eq("school_id", schoolId)
      .order("payment_date", { ascending: false })
      .limit(3);

    // Get recent teacher additions
    const { data: recentTeachers } = await supabase
      .from("teachers")
      .select("name, subject, created_at")
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false })
      .limit(2);

    // Combine and format activities
    const activities: Activity[] = [];

    recentStudents?.forEach(student => {
      const className = typeof student.classes === 'object' && student.classes !== null
        ? (student.classes as any).name
        : 'Unknown Class';
      activities.push({
        activity: "New student admission",
        details: `${student.name} admitted to ${className}`,
        time: getTimeAgo(student.created_at),
        timestamp: new Date(student.created_at).getTime(),
      });
    });

    recentPayments?.forEach((payment: any) => {
      const studentName = payment.students?.name || 'Unknown Student';
      const className = payment.students?.classes?.name || 'Unknown Class';
      activities.push({
        activity: "Fee payment received",
        details: `₹${payment.amount.toLocaleString('en-IN')} from ${studentName} (${className})`,
        time: getTimeAgo(payment.payment_date),
        timestamp: new Date(payment.payment_date).getTime(),
      });
    });

    recentTeachers?.forEach(teacher => {
      activities.push({
        activity: "Teacher joined",
        details: `${teacher.name} as ${teacher.subject} Teacher`,
        time: getTimeAgo(teacher.created_at),
        timestamp: new Date(teacher.created_at).getTime(),
      });
    });

    // Sort by timestamp and return top activities
    return activities
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit)
      .map(({ timestamp, ...rest }) => rest);
  } catch (error) {
    console.error("Error fetching recent activities:", error);
    return [];
  }
}

// =============================================
// TEACHER DASHBOARD QUERIES
// =============================================

export async function getTeacherStats(teacherId: string, schoolId: string) {
  try {
    const supabase = createClient();

    // Get teacher's assigned classes
    const { data: teacher } = await supabase
      .from("teachers")
      .select("assigned_classes")
      .eq("id", teacherId)
      .single();

    const myClasses = teacher?.assigned_classes?.length || 0;

    // Get total students in teacher's classes
    let totalStudents = 0;
    if (teacher?.assigned_classes && teacher.assigned_classes.length > 0) {
      const { count } = await supabase
        .from("students")
        .select("*", { count: "exact", head: true })
        .eq("school_id", schoolId)
        .in("class_id", teacher.assigned_classes)
        .eq("is_active", true);

      totalStudents = count || 0;
    }

    // Get pending homework assignments
    const { count: pendingHomework } = await supabase
      .from("homework")
      .select("*", { count: "exact", head: true })
      .eq("school_id", schoolId)
      .eq("teacher_id", teacherId)
      .eq("status", "pending");

    // Get today's classes from timetable
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const { count: todayClasses } = await supabase
      .from("timetable")
      .select("*", { count: "exact", head: true })
      .eq("school_id", schoolId)
      .eq("teacher_id", teacherId)
      .eq("day", today);

    return {
      myClasses,
      totalStudents,
      pendingHomework: pendingHomework || 0,
      todayClasses: todayClasses || 0,
    };
  } catch (error) {
    console.error("Error fetching teacher stats:", error);
    throw error;
  }
}

// =============================================
// STUDENT DASHBOARD QUERIES
// =============================================

export async function getStudentStats(studentId: string, schoolId: string) {
  try {
    const supabase = createClient();

    // Get student info with class
    const { data: student } = await supabase
      .from("students")
      .select("class_id, section, classes(name)")
      .eq("id", studentId)
      .single();

    // Get total subjects
    const { count: totalSubjects } = await supabase
      .from("subjects")
      .select("*", { count: "exact", head: true })
      .eq("school_id", schoolId)
      .eq("is_active", true);

    // Get pending homework
    const { count: pendingHomework } = await supabase
      .from("homework")
      .select("*", { count: "exact", head: true })
      .eq("school_id", schoolId)
      .eq("class_id", student?.class_id)
      .eq("status", "pending");

    // Get student's attendance percentage
    const { data: attendanceRecords } = await supabase
      .from("attendance")
      .select("status")
      .eq("school_id", schoolId)
      .eq("student_id", studentId);

    const presentCount = attendanceRecords?.filter(record => record.status === "Present").length || 0;
    const totalRecords = attendanceRecords?.length || 1;
    const attendancePercentage = ((presentCount / totalRecords) * 100).toFixed(1);

    // Get pending fees
    const { data: studentData } = await supabase
      .from("students")
      .select("fee_structure_id, fee_structures(total_annual_fee)")
      .eq("id", studentId)
      .single();

    const totalFee = (studentData?.fee_structures as any)?.total_annual_fee || 0;

    const { data: payments } = await supabase
      .from("fee_payments")
      .select("amount")
      .eq("student_id", studentId);

    const paidAmount = payments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;
    const pendingFees = totalFee - paidAmount;

    return {
      totalSubjects: totalSubjects || 0,
      pendingHomework: pendingHomework || 0,
      attendancePercentage: parseFloat(attendancePercentage),
      pendingFees,
    };
  } catch (error) {
    console.error("Error fetching student stats:", error);
    throw error;
  }
}

export async function getStudentRecentMarks(studentId: string, schoolId: string, limit = 5) {
  try {
    const supabase = createClient();

    const { data: marks } = await supabase
      .from("exam_marks")
      .select(`
        total_marks,
        max_marks,
        grade,
        obtained_percentage,
        exams(name, exam_type),
        subjects(name)
      `)
      .eq("school_id", schoolId)
      .eq("student_id", studentId)
      .order("created_at", { ascending: false })
      .limit(limit);

    return marks || [];
  } catch (error) {
    console.error("Error fetching student recent marks:", error);
    return [];
  }
}

// =============================================
// PARENT DASHBOARD QUERIES
// =============================================

export async function getParentChildStats(studentId: string, schoolId: string) {
  // Parent dashboard uses same stats as student dashboard
  return getStudentStats(studentId, schoolId);
}

// =============================================
// ACCOUNTANT DASHBOARD QUERIES
// =============================================

export async function getAccountantStats(schoolId: string) {
  try {
    const supabase = createClient();

    // Get today's fee collection
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { data: todayPayments } = await supabase
      .from("fee_payments")
      .select("amount")
      .eq("school_id", schoolId)
      .gte("payment_date", today.toISOString());

    const todayCollection = todayPayments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;

    // Get this month's collection
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const { data: monthPayments } = await supabase
      .from("fee_payments")
      .select("amount")
      .eq("school_id", schoolId)
      .gte("payment_date", firstDayOfMonth.toISOString());

    const monthCollection = monthPayments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;

    // Get pending fees count
    const { data: allStudents } = await supabase
      .from("students")
      .select("id, fee_structure_id, fee_structures(total_annual_fee)")
      .eq("school_id", schoolId)
      .eq("is_active", true);

    let pendingCount = 0;
    let totalPending = 0;

    for (const student of allStudents || []) {
      const expectedFee = (student.fee_structures as any)?.total_annual_fee || 0;

      const { data: payments } = await supabase
        .from("fee_payments")
        .select("amount")
        .eq("student_id", student.id);

      const paid = payments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;

      if (paid < expectedFee) {
        pendingCount++;
        totalPending += (expectedFee - paid);
      }
    }

    // Get total students
    const { count: totalStudents } = await supabase
      .from("students")
      .select("*", { count: "exact", head: true })
      .eq("school_id", schoolId)
      .eq("is_active", true);

    return {
      todayCollection,
      monthCollection,
      pendingCount,
      totalPending,
      totalStudents: totalStudents || 0,
    };
  } catch (error) {
    console.error("Error fetching accountant stats:", error);
    throw error;
  }
}

// =============================================
// HELPER FUNCTIONS
// =============================================

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60,
  };

  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / secondsInUnit);
    if (interval >= 1) {
      return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
    }
  }

  return 'just now';
}
