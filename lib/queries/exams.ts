import { createClient } from "@/lib/supabase/client";
// import { createServerClient } from "@/lib/supabase/server";

// Types for Exam data - matching database schema
export type ExamType = "Unit Test" | "Term" | "Annual";
export type ExamStatus = "Upcoming" | "Ongoing" | "Completed";

export interface ExamFilters {
  search?: string;
  examType?: ExamType;
  status?: ExamStatus;
  class?: string;
  academicYear?: string;
}

export interface CreateExamData {
  school_id: string;
  name: string;  // Changed from exam_name to name
  exam_type: ExamType;
  academic_year: string;
  start_date: string;
  end_date: string;
  classes?: any[];  // JSONB array of classes
  syllabus?: string;
  instructions?: string;
  created_by?: string;
  is_published?: boolean;
}

export interface CreateExamSubjectData {
  exam_id: string;
  subject_id: string;
  class_id: string;
  max_marks: number;
  passing_marks: number;
  exam_date: string;
  duration_minutes: number;
  theory_marks?: number;
  practical_marks?: number;
}

export interface CreateExamResultData {
  school_id: string;
  student_id: string;
  exam_id: string;
  subject_id: string;
  theory_marks?: number;
  practical_marks?: number;
  total_marks: number;
  max_marks: number;
  passing_marks?: number;
  is_passed?: boolean;
  grade?: string;
  remarks?: string;
}

/**
 * Get all exams with optional filtering
 * @param schoolId - School ID
 * @param filters - Exam filters
 * @returns Array of exams
 */
export async function getExams(schoolId: string, filters?: ExamFilters) {
  try {
    const supabase = createClient();

    let query = supabase
      .from("exams")
      .select("*")
      .eq("school_id", schoolId)
      .order("start_date", { ascending: false });

    if (filters?.search) {
      query = query.ilike("name", `%${filters.search}%`);
    }

    if (filters?.examType) {
      query = query.eq("exam_type", filters.examType);
    }

    if (filters?.academicYear) {
      query = query.eq("academic_year", filters.academicYear);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching exams:", error);
      throw error;
    }

    // Determine status based on dates
    const today = new Date();
    const examsWithStatus = data?.map((exam) => {
      const startDate = new Date(exam.start_date);
      const endDate = new Date(exam.end_date);

      let status: ExamStatus = "Upcoming";
      if (today >= startDate && today <= endDate) {
        status = "Ongoing";
      } else if (today > endDate) {
        status = "Completed";
      }

      return { ...exam, status };
    });

    // Apply status filter if provided
    if (filters?.status) {
      return examsWithStatus?.filter((exam) => exam.status === filters.status) || [];
    }

    return examsWithStatus || [];
  } catch (error) {
    console.error("Error in getExams:", error);
    throw error;
  }
}

/**
 * Get a single exam by ID
 * @param examId - Exam ID
 * @returns Exam object
 */
export async function getExamById(examId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("exams")
      .select("*")
      .eq("id", examId)
      .single();

    if (error) {
      console.error("Error fetching exam:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in getExamById:", error);
    throw error;
  }
}

/**
 * Create a new exam
 * @param examData - Exam data
 * @returns Created exam
 */
export async function createExam(examData: CreateExamData) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("exams")
      .insert([
        {
          ...examData,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating exam:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in createExam:", error);
    throw error;
  }
}

/**
 * Update an exam
 * @param examId - Exam ID
 * @param examData - Exam data to update
 * @returns Updated exam
 */
export async function updateExam(
  examId: string,
  examData: Partial<CreateExamData>
) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("exams")
      .update({
        ...examData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", examId)
      .select()
      .single();

    if (error) {
      console.error("Error updating exam:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in updateExam:", error);
    throw error;
  }
}

/**
 * Delete an exam
 * @param examId - Exam ID
 * @returns Deleted exam
 */
export async function deleteExam(examId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("exams")
      .delete()
      .eq("id", examId)
      .select()
      .single();

    if (error) {
      console.error("Error deleting exam:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in deleteExam:", error);
    throw error;
  }
}

/**
 * Get exam subjects (subjects configured for an exam)
 * @param examId - Exam ID
 * @param classId - Class ID (optional)
 * @returns Array of exam subjects
 */
export async function getExamSubjects(examId: string, classId?: string) {
  try {
    const supabase = createClient();

    let query = supabase
      .from("exam_subjects")
      .select("*")
      .eq("exam_id", examId);

    if (classId) {
      query = query.eq("class_id", classId);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching exam subjects:", error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error("Error in getExamSubjects:", error);
    throw error;
  }
}

/**
 * Create exam subject configuration
 * @param subjectData - Exam subject data
 * @returns Created exam subject
 */
export async function createExamSubject(subjectData: CreateExamSubjectData) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("exam_subjects")
      .insert([
        {
          ...subjectData,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating exam subject:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in createExamSubject:", error);
    throw error;
  }
}

/**
 * Get exam results for a student
 * @param studentId - Student ID
 * @param examId - Exam ID (optional)
 * @returns Array of exam results
 */
export async function getStudentExamResults(
  studentId: string,
  examId?: string
) {
  try {
    const supabase = createClient();

    let query = supabase
      .from("exam_marks")
      .select(
        `
        *,
        exams:exam_id (
          id,
          name,
          exam_type,
          academic_year
        )
      `
      )
      .eq("student_id", studentId)
      .order("created_at", { ascending: false });

    if (examId) {
      query = query.eq("exam_id", examId);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching student exam results:", error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error("Error in getStudentExamResults:", error);
    throw error;
  }
}

/**
 * Get exam results for a class
 * @param examId - Exam ID
 * @param classId - Class ID
 * @param subjectId - Subject ID (optional)
 * @returns Array of exam results
 */
export async function getClassExamResults(
  examId: string,
  classId: string,
  subjectId?: string
) {
  try {
    const supabase = createClient();

    // Get students for this class
    const { data: students, error: studentsError } = await supabase
      .from("students")
      .select("*")
      .eq("class_id", classId)
      .eq("is_active", true)
      .order("roll_number", { ascending: true });

    if (studentsError) throw studentsError;

    // Get exam results
    let resultsQuery = supabase
      .from("exam_marks")
      .select("*")
      .eq("exam_id", examId);

    if (subjectId) {
      resultsQuery = resultsQuery.eq("subject_id", subjectId);
    }

    const { data: results, error: resultsError } = await resultsQuery;

    if (resultsError) throw resultsError;

    // Merge students with their results
    const studentsWithResults = students?.map((student) => {
      const studentResults = results?.filter((r) => r.student_id === student.id);

      return {
        ...student,
        results: studentResults || [],
      };
    });

    return studentsWithResults || [];
  } catch (error) {
    console.error("Error in getClassExamResults:", error);
    throw error;
  }
}

/**
 * Create or update exam result
 * @param resultData - Exam result data
 * @returns Created/updated exam result
 */
export async function saveExamResult(resultData: CreateExamResultData) {
  try {
    const supabase = createClient();

    // Check if result already exists
    const { data: existing } = await supabase
      .from("exam_marks")
      .select("id")
      .eq("student_id", resultData.student_id)
      .eq("exam_id", resultData.exam_id)
      .eq("subject_id", resultData.subject_id)
      .single();

    // Calculate percentage and grade
    const percentage = resultData.max_marks > 0
      ? (resultData.total_marks / resultData.max_marks) * 100
      : 0;

    const markData = {
      school_id: resultData.school_id,
      exam_id: resultData.exam_id,
      student_id: resultData.student_id,
      subject_id: resultData.subject_id,
      theory_marks: resultData.theory_marks || 0,
      practical_marks: resultData.practical_marks || 0,
      total_marks: resultData.total_marks,
      max_marks: resultData.max_marks,
      obtained_percentage: percentage,
      grade: resultData.grade,
      is_passed: resultData.is_passed,
      remarks: resultData.remarks,
    };

    if (existing) {
      // Update existing result
      const { data, error } = await supabase
        .from("exam_marks")
        .update({
          ...markData,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
        .select()
        .single();

      if (error) {
        console.error("Error updating exam result:", error);
        throw error;
      }

      return data;
    } else {
      // Create new result
      const { data, error } = await supabase
        .from("exam_marks")
        .insert([markData])
        .select()
        .single();

      if (error) {
        console.error("Error creating exam result:", error);
        throw error;
      }

      return data;
    }
  } catch (error) {
    console.error("Error in saveExamResult:", error);
    throw error;
  }
}

/**
 * Calculate grade based on percentage
 * @param percentage - Percentage obtained
 * @returns Grade (A+, A, B+, B, C, D, F)
 */
export function calculateGrade(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 40) return "D";
  return "F";
}

/**
 * Get student exam summary (overall performance)
 * @param studentId - Student ID
 * @param examId - Exam ID
 * @returns Exam summary with total marks, percentage, grade, rank
 */
export async function getStudentExamSummary(
  studentId: string,
  examId: string
) {
  try {
    const supabase = createClient();

    // Get student results for this exam
    const { data: results, error: resultsError } = await supabase
      .from("exam_marks")
      .select("*")
      .eq("student_id", studentId)
      .eq("exam_id", examId);

    if (resultsError) throw resultsError;

    // Calculate totals
    const totalMarksObtained = results?.reduce((sum, r) => sum + r.total_marks, 0) || 0;
    const totalMaxMarks = results?.reduce((sum, r) => sum + r.max_marks, 0) || 0;
    const percentage = totalMaxMarks > 0 ? (totalMarksObtained / totalMaxMarks) * 100 : 0;
    const grade = calculateGrade(percentage);
    const isPassed = results?.every((r) => r.is_passed) || false;

    // Get rank (by comparing with other students in same class)
    const { data: student } = await supabase
      .from("students")
      .select("class_id")
      .eq("id", studentId)
      .single();

    let rank = null;
    if (student) {
      // Get all students in the same class
      const { data: classStudents } = await supabase
        .from("students")
        .select("id")
        .eq("class_id", student.class_id)
        .eq("is_active", true);

      if (classStudents) {
        // Calculate percentage for each student
        const studentPercentages = await Promise.all(
          classStudents.map(async (s) => {
            const { data: sResults } = await supabase
              .from("exam_marks")
              .select("total_marks, max_marks")
              .eq("student_id", s.id)
              .eq("exam_id", examId);

            const sTotal = sResults?.reduce((sum, r) => sum + r.total_marks, 0) || 0;
            const sMax = sResults?.reduce((sum, r) => sum + r.max_marks, 0) || 0;
            const sPerc = sMax > 0 ? (sTotal / sMax) * 100 : 0;

            return { studentId: s.id, percentage: sPerc };
          })
        );

        // Sort by percentage descending
        studentPercentages.sort((a, b) => b.percentage - a.percentage);

        // Find rank
        rank = studentPercentages.findIndex((s) => s.studentId === studentId) + 1;
      }
    }

    return {
      results: results || [],
      totalMarksObtained,
      totalMaxMarks,
      percentage: parseFloat(percentage.toFixed(2)),
      grade,
      isPassed,
      rank,
    };
  } catch (error) {
    console.error("Error in getStudentExamSummary:", error);
    throw error;
  }
}

/**
 * Get exam statistics for dashboard
 * @param schoolId - School ID
 * @param examId - Exam ID (optional)
 * @returns Exam statistics
 */
export async function getExamStats(schoolId: string, examId?: string) {
  try {
    const supabase = createClient();

    // Get total exams
    let examsQuery = supabase
      .from("exams")
      .select("*", { count: "exact", head: true })
      .eq("school_id", schoolId);

    const { count: totalExams, error: examsError } = await examsQuery;

    if (examsError) throw examsError;

    // Get ongoing exams
    const today = new Date().toISOString().split("T")[0];
    const { count: ongoingExams, error: ongoingError } = await supabase
      .from("exams")
      .select("*", { count: "exact", head: true })
      .eq("school_id", schoolId)
      .lte("start_date", today)
      .gte("end_date", today);

    if (ongoingError) throw ongoingError;

    // Get results count for specific exam if provided
    let resultsCount = 0;
    if (examId) {
      const { count, error: resultsError } = await supabase
        .from("exam_marks")
        .select("*", { count: "exact", head: true })
        .eq("exam_id", examId);

      if (resultsError) throw resultsError;
      resultsCount = count || 0;
    }

    return {
      totalExams: totalExams || 0,
      ongoingExams: ongoingExams || 0,
      resultsCount,
    };
  } catch (error) {
    console.error("Error in getExamStats:", error);
    throw error;
  }
}

/**
 * Get class toppers for an exam
 * @param examId - Exam ID
 * @param classId - Class ID
 * @param limit - Number of toppers (default 10)
 * @returns Array of top students
 */
export async function getClassToppers(
  examId: string,
  classId: string,
  limit: number = 10
) {
  try {
    const supabase = createClient();

    // Get all students in the class
    const { data: students, error: studentsError } = await supabase
      .from("students")
      .select("*")
      .eq("class_id", classId)
      .eq("is_active", true);

    if (studentsError) throw studentsError;

    // Calculate percentage for each student
    const studentResults = await Promise.all(
      students?.map(async (student) => {
        const { data: results } = await supabase
          .from("exam_marks")
          .select("total_marks, max_marks, is_passed")
          .eq("student_id", student.id)
          .eq("exam_id", examId);

        const totalMarks = results?.reduce((sum, r) => sum + r.total_marks, 0) || 0;
        const maxMarks = results?.reduce((sum, r) => sum + r.max_marks, 0) || 0;
        const percentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
        const isPassed = results?.every((r) => r.is_passed) || false;

        return {
          ...student,
          totalMarks,
          maxMarks,
          percentage: parseFloat(percentage.toFixed(2)),
          grade: calculateGrade(percentage),
          isPassed,
        };
      }) || []
    );

    // Sort by percentage descending and take top N
    const toppers = studentResults
      .filter((s) => s.isPassed)
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, limit)
      .map((student, index) => ({
        ...student,
        rank: index + 1,
      }));

    return toppers;
  } catch (error) {
    console.error("Error in getClassToppers:", error);
    throw error;
  }
}

/**
 * Delete exam result
 * @param resultId - Result ID
 * @returns Deleted result
 */
export async function deleteExamResult(resultId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("exam_marks")
      .delete()
      .eq("id", resultId)
      .select()
      .single();

    if (error) {
      console.error("Error deleting exam result:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in deleteExamResult:", error);
    throw error;
  }
}
