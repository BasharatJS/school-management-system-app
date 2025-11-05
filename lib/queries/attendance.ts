import { createClient } from "@/lib/supabase/client";
// import { createServerClient } from "@/lib/supabase/server";

// Types for Attendance data
export type AttendanceStatus = "Present" | "Absent" | "Half-day" | "Leave";

export interface AttendanceFilters {
  search?: string;
  class?: string;
  section?: string;
  date?: string;
  status?: AttendanceStatus;
  lowAttendance?: boolean;
}

export interface MarkAttendanceData {
  school_id: string;
  student_id: string;
  class_id: string;
  section: string;
  date: string;
  status: AttendanceStatus;
  marked_by: string;
  remarks?: string;
}

export interface BulkAttendanceData {
  school_id: string;
  class_id: string;
  section: string;
  date: string;
  marked_by: string;
  attendances: Array<{
    student_id: string;
    status: AttendanceStatus;
    remarks?: string;
  }>;
}

/**
 * Mark attendance for a single student
 * @param attendanceData - Attendance data
 * @returns Created attendance record
 */
export async function markAttendance(attendanceData: MarkAttendanceData) {
  try {
    const supabase = createClient();

    // Check if attendance already exists for this date
    const { data: existing } = await supabase
      .from("attendance")
      .select("id")
      .eq("student_id", attendanceData.student_id)
      .eq("date", attendanceData.date)
      .single();

    if (existing) {
      // Update existing attendance
      const { data, error } = await supabase
        .from("attendance")
        .update({
          status: attendanceData.status,
          remarks: attendanceData.remarks,
          marked_by: attendanceData.marked_by,
        })
        .eq("id", existing.id)
        .select()
        .single();

      if (error) {
        console.error("Error updating attendance:", error);
        throw error;
      }

      return data;
    } else {
      // Create new attendance
      const { data, error } = await supabase
        .from("attendance")
        .insert([
          {
            ...attendanceData,
            created_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) {
        console.error("Error marking attendance:", error);
        throw error;
      }

      return data;
    }
  } catch (error) {
    console.error("Error in markAttendance:", error);
    throw error;
  }
}

/**
 * Mark bulk attendance for multiple students
 * @param bulkData - Bulk attendance data
 * @returns Array of created/updated attendance records
 */
export async function markBulkAttendance(bulkData: BulkAttendanceData) {
  try {
    const supabase = createClient();

    // First, check if attendance already exists for this class and date
    const { data: existingRecords } = await supabase
      .from("attendance")
      .select("*")
      .eq("class_id", bulkData.class_id)
      .eq("date", bulkData.date);

    const results = [];

    for (const attendance of bulkData.attendances) {
      const existing = existingRecords?.find(
        (r) => r.student_id === attendance.student_id
      );

      if (existing) {
        // Update existing
        const { data, error } = await supabase
          .from("attendance")
          .update({
            status: attendance.status,
            remarks: attendance.remarks,
            marked_by: bulkData.marked_by,
          })
          .eq("id", existing.id)
          .select()
          .single();

        if (error) throw error;
        results.push(data);
      } else {
        // Create new
        const { data, error } = await supabase
          .from("attendance")
          .insert([
            {
              school_id: bulkData.school_id,
              student_id: attendance.student_id,
              class_id: bulkData.class_id,
              section: bulkData.section,
              date: bulkData.date,
              status: attendance.status,
              marked_by: bulkData.marked_by,
              remarks: attendance.remarks,
              created_at: new Date().toISOString(),
            },
          ])
          .select()
          .single();

        if (error) throw error;
        results.push(data);
      }
    }

    return results;
  } catch (error) {
    console.error("Error in markBulkAttendance:", error);
    throw error;
  }
}

/**
 * Get attendance records with filters
 * @param schoolId - School ID
 * @param filters - Attendance filters
 * @returns Array of attendance records
 */
export async function getAttendance(
  schoolId: string,
  filters?: AttendanceFilters
) {
  try {
    const supabase = createClient();

    let query = supabase
      .from("attendance")
      .select(
        `
        *,
        students:student_id (
          id,
          first_name,
          last_name,
          student_code,
          roll_number
        ),
        classes:class_id (
          id,
          name,
          section
        )
      `
      )
      .eq("school_id", schoolId)
      .order("date", { ascending: false });

    if (filters?.class) {
      query = query.eq("class_id", filters.class);
    }

    if (filters?.date) {
      query = query.eq("date", filters.date);
    }

    if (filters?.status) {
      query = query.eq("status", filters.status);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching attendance:", error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error("Error in getAttendance:", error);
    throw error;
  }
}

/**
 * Get attendance for a specific class and date
 * @param schoolId - School ID
 * @param classId - Class ID
 * @param date - Attendance date
 * @param section - Section (optional)
 * @returns Array of attendance records
 */
export async function getClassAttendance(
  schoolId: string,
  classId: string,
  date: string,
  section?: string
) {
  try {
    const supabase = createClient();

    // Get all students for this class
    let studentsQuery = supabase
      .from("students")
      .select("*")
      .eq("school_id", schoolId)
      .eq("class_id", classId)
      .eq("is_active", true)
      .order("roll_number", { ascending: true });

    if (section) {
      studentsQuery = studentsQuery.eq("section", section);
    }

    const { data: students, error: studentsError } = await studentsQuery;

    if (studentsError) throw studentsError;

    // Get attendance records for this date
    const { data: attendanceRecords, error: attendanceError } = await supabase
      .from("attendance")
      .select("*")
      .eq("class_id", classId)
      .eq("date", date);

    if (attendanceError) throw attendanceError;

    // Merge students with their attendance status
    const result = students?.map((student) => {
      const attendance = attendanceRecords?.find(
        (a) => a.student_id === student.id
      );

      return {
        ...student,
        attendance_status: attendance?.status || null,
        attendance_id: attendance?.id || null,
        attendance_remarks: attendance?.remarks || null,
      };
    });

    return result || [];
  } catch (error) {
    console.error("Error in getClassAttendance:", error);
    throw error;
  }
}

/**
 * Get student attendance summary
 * @param studentId - Student ID
 * @param startDate - Start date (optional)
 * @param endDate - End date (optional)
 * @returns Attendance summary with percentage
 */
export async function getStudentAttendanceSummary(
  studentId: string,
  startDate?: string,
  endDate?: string
) {
  try {
    const supabase = createClient();

    let query = supabase
      .from("attendance")
      .select("*")
      .eq("student_id", studentId);

    if (startDate) {
      query = query.gte("date", startDate);
    }

    if (endDate) {
      query = query.lte("date", endDate);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching student attendance summary:", error);
      throw error;
    }

    const totalDays = data?.length || 0;
    const presentDays =
      data?.filter(
        (a) => a.status === "Present" || a.status === "Half-day"
      ).length || 0;
    const absentDays = data?.filter((a) => a.status === "Absent").length || 0;
    const leaveDays = data?.filter((a) => a.status === "Leave").length || 0;
    const halfDays = data?.filter((a) => a.status === "Half-day").length || 0;

    const percentage =
      totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(2) : "0";

    return {
      totalDays,
      presentDays,
      absentDays,
      leaveDays,
      halfDays,
      percentage: parseFloat(percentage),
      records: data || [],
    };
  } catch (error) {
    console.error("Error in getStudentAttendanceSummary:", error);
    throw error;
  }
}

/**
 * Get class attendance summary for a date range
 * @param schoolId - School ID
 * @param classId - Class ID
 * @param startDate - Start date
 * @param endDate - End date
 * @param section - Section (optional)
 * @returns Array of student attendance summaries
 */
export async function getClassAttendanceSummary(
  schoolId: string,
  classId: string,
  startDate: string,
  endDate: string,
  section?: string
) {
  try {
    const supabase = createClient();

    // Get all students for this class
    let studentsQuery = supabase
      .from("students")
      .select("*")
      .eq("school_id", schoolId)
      .eq("class_id", classId)
      .eq("is_active", true);

    if (section) {
      studentsQuery = studentsQuery.eq("section", section);
    }

    const { data: students, error: studentsError } = await studentsQuery;

    if (studentsError) throw studentsError;

    // Get attendance records for this class and date range
    let attendanceQuery = supabase
      .from("attendance")
      .select("*")
      .eq("class_id", classId)
      .gte("date", startDate)
      .lte("date", endDate);

    const { data: attendanceRecords, error: attendanceError } =
      await attendanceQuery;

    if (attendanceError) throw attendanceError;

    // Calculate summary for each student
    const summaries = students?.map((student) => {
      const studentAttendance = attendanceRecords?.filter(
        (a) => a.student_id === student.id
      );

      const totalDays = studentAttendance?.length || 0;
      const presentDays =
        studentAttendance?.filter(
          (a) => a.status === "Present" || a.status === "Half-day"
        ).length || 0;
      const absentDays =
        studentAttendance?.filter((a) => a.status === "Absent").length || 0;
      const leaveDays =
        studentAttendance?.filter((a) => a.status === "Leave").length || 0;

      const percentage =
        totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(2) : "0";

      return {
        student_id: student.id,
        student_name: `${student.first_name} ${student.last_name}`,
        student_code: student.student_code,
        roll_number: student.roll_number,
        totalDays,
        presentDays,
        absentDays,
        leaveDays,
        percentage: parseFloat(percentage),
      };
    });

    return summaries || [];
  } catch (error) {
    console.error("Error in getClassAttendanceSummary:", error);
    throw error;
  }
}

/**
 * Get attendance statistics for dashboard
 * @param schoolId - School ID
 * @param date - Date (optional, defaults to today)
 * @returns Attendance statistics
 */
export async function getAttendanceStats(schoolId: string, date?: string) {
  try {
    const supabase = createClient();

    const targetDate = date || new Date().toISOString().split("T")[0];

    // Get total active students
    const { count: totalStudents, error: totalError } = await supabase
      .from("students")
      .select("*", { count: "exact", head: true })
      .eq("school_id", schoolId)
      .eq("is_active", true);

    if (totalError) throw totalError;

    // Get attendance for today
    const { data: todayAttendance, error: attendanceError } = await supabase
      .from("attendance")
      .select("*")
      .eq("school_id", schoolId)
      .eq("date", targetDate);

    if (attendanceError) throw attendanceError;

    const presentCount =
      todayAttendance?.filter((a) => a.status === "Present").length || 0;
    const absentCount =
      todayAttendance?.filter((a) => a.status === "Absent").length || 0;
    const leaveCount =
      todayAttendance?.filter((a) => a.status === "Leave").length || 0;
    const halfDayCount =
      todayAttendance?.filter((a) => a.status === "Half-day").length || 0;

    const percentage =
      totalStudents && totalStudents > 0
        ? ((presentCount / totalStudents) * 100).toFixed(2)
        : "0";

    return {
      totalStudents: totalStudents || 0,
      presentCount,
      absentCount,
      leaveCount,
      halfDayCount,
      percentage: parseFloat(percentage),
      markedCount: todayAttendance?.length || 0,
      unmarkedCount: (totalStudents || 0) - (todayAttendance?.length || 0),
    };
  } catch (error) {
    console.error("Error in getAttendanceStats:", error);
    throw error;
  }
}

/**
 * Get students with low attendance
 * @param schoolId - School ID
 * @param threshold - Attendance percentage threshold (default 75)
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Array of students with low attendance
 */
export async function getLowAttendanceStudents(
  schoolId: string,
  threshold: number = 75,
  startDate: string,
  endDate: string
) {
  try {
    const supabase = createClient();

    // Get all active students
    const { data: students, error: studentsError } = await supabase
      .from("students")
      .select(
        `
        *,
        classes:class_id (
          id,
          name,
          section
        )
      `
      )
      .eq("school_id", schoolId)
      .eq("is_active", true);

    if (studentsError) throw studentsError;

    // Get attendance records for date range
    const { data: attendanceRecords, error: attendanceError } = await supabase
      .from("attendance")
      .select("*")
      .eq("school_id", schoolId)
      .gte("date", startDate)
      .lte("date", endDate);

    if (attendanceError) throw attendanceError;

    // Calculate attendance percentage for each student
    const studentsWithAttendance = students
      ?.map((student) => {
        const studentAttendance = attendanceRecords?.filter(
          (a) => a.student_id === student.id
        );

        const totalDays = studentAttendance?.length || 0;
        const presentDays =
          studentAttendance?.filter(
            (a) => a.status === "Present" || a.status === "Half-day"
          ).length || 0;

        const percentage =
          totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

        return {
          ...student,
          totalDays,
          presentDays,
          percentage: parseFloat(percentage.toFixed(2)),
        };
      })
      .filter((student) => student.percentage < threshold);

    return studentsWithAttendance || [];
  } catch (error) {
    console.error("Error in getLowAttendanceStudents:", error);
    throw error;
  }
}

/**
 * Delete attendance record
 * @param attendanceId - Attendance ID
 * @returns Deleted attendance record
 */
export async function deleteAttendance(attendanceId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("attendance")
      .delete()
      .eq("id", attendanceId)
      .select()
      .single();

    if (error) {
      console.error("Error deleting attendance:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in deleteAttendance:", error);
    throw error;
  }
}

/**
 * Get attendance dates for a class (to check which dates have attendance marked)
 * @param schoolId - School ID
 * @param classId - Class ID
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Array of dates with attendance marked
 */
export async function getAttendanceDates(
  schoolId: string,
  classId: string,
  startDate: string,
  endDate: string
) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("attendance")
      .select("date")
      .eq("school_id", schoolId)
      .eq("class_id", classId)
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date", { ascending: false });

    if (error) {
      console.error("Error fetching attendance dates:", error);
      throw error;
    }

    // Get unique dates
    const uniqueDates = [
      ...new Set(data?.map((record) => record.date)),
    ];

    return uniqueDates || [];
  } catch (error) {
    console.error("Error in getAttendanceDates:", error);
    throw error;
  }
}
