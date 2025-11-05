import { createClient } from '@/lib/supabase/client'
// import { createServerClient } from "@/lib/supabase/server";

// Types for Student data
export interface StudentFilters {
  search?: string
  class?: string
  section?: string
  is_active?: boolean
  gender?: string
}

export interface CreateStudentData {
  school_id: string
  user_id?: string
  // Student Code & Admission
  student_code: string
  admission_number: string
  roll_number?: string
  admission_date: string
  // Personal Information
  first_name: string
  last_name: string
  date_of_birth: string
  gender: string
  blood_group?: string
  religion?: string
  aadhar_number?: string
  category?: string
  // Contact Information
  phone?: string
  email?: string
  city?: string
  state?: string
  pincode?: string
  // Academic Information
  class_id: string
  section: string
  previous_school?: string
  // Parent Information
  father_name?: string
  father_phone?: string
  father_occupation?: string
  mother_name?: string
  mother_phone?: string
  mother_occupation?: string
  guardian_name?: string
  guardian_relation?: string
  guardian_phone?: string
  emergency_contact?: string
  parent_email?: string
  // Address
  permanent_address?: string
  current_address?: string
  // Transport
  is_transport_user?: boolean
  bus_route_id?: string
  // Others
  profile_picture?: string
  documents?: any
  medical_info?: any
  is_active?: boolean
}

export interface UpdateStudentData extends Partial<CreateStudentData> {
  updated_at?: string
}

/**
 * Get all students with optional filtering
 * @param schoolId - School ID to filter students
 * @param filters - Optional filters for search, class, section, status, gender
 * @returns Array of students
 */
export async function getStudents(schoolId: string, filters?: StudentFilters) {
  try {
    const supabase = createClient()

    let query = supabase
      .from('students')
      .select(
        `
        *,
        classes:class_id (
          id,
          name
        )
      `
      )
      .eq('school_id', schoolId)
      .order('created_at', { ascending: false })

    // Apply filters
    if (filters?.search) {
      query = query.or(
        `first_name.ilike.%${filters.search}%,last_name.ilike.%${filters.search}%,student_code.ilike.%${filters.search}%,admission_number.ilike.%${filters.search}%,father_name.ilike.%${filters.search}%,mother_name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%,father_phone.ilike.%${filters.search}%,mother_phone.ilike.%${filters.search}%`
      )
    }

    if (filters?.class) {
      query = query.eq('class_id', filters.class)
    }

    if (filters?.section) {
      query = query.eq('section', filters.section)
    }

    if (filters?.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching students:', error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error('Error in getStudents:', error)
    throw error
  }
}

/**
 * Get a single student by ID with full details
 * @param studentId - Student ID
 * @returns Student object with related data
 */
export async function getStudentById(studentId: string) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('students')
      .select(
        `
        *,
        classes:class_id (
          id,
          name
        )
      `
      )
      .eq('id', studentId)
      .single()

    if (error) {
      console.error('Error fetching student:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in getStudentById:', error)
    throw error
  }
}

/**
 * Get student by student code
 * @param schoolId - School ID
 * @param studentCode - Student code
 * @returns Student object
 */
export async function getStudentByCode(schoolId: string, studentCode: string) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('school_id', schoolId)
      .eq('student_code', studentCode)
      .single()

    if (error) {
      console.error('Error fetching student by code:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in getStudentByCode:', error)
    throw error
  }
}

/**
 * Create a new student
 * @param studentData - Student data to create
 * @returns Created student object
 */
export async function createStudent(studentData: CreateStudentData) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('students')
      .insert([
        {
          ...studentData,
          is_active:
            studentData.is_active !== undefined ? studentData.is_active : true,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) {
      console.error('Error creating student:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in createStudent:', error)
    throw error
  }
}

/**
 * Update an existing student
 * @param studentId - Student ID to update
 * @param studentData - Student data to update
 * @returns Updated student object
 */
export async function updateStudent(
  studentId: string,
  studentData: UpdateStudentData
) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('students')
      .update({
        ...studentData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', studentId)
      .select()
      .single()

    if (error) {
      console.error('Error updating student:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in updateStudent:', error)
    throw error
  }
}

/**
 * Delete a student (soft delete by setting is_active to false)
 * @param studentId - Student ID to delete
 * @returns Updated student object
 */
export async function deleteStudent(studentId: string) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('students')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', studentId)
      .select()
      .single()

    if (error) {
      console.error('Error deleting student:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in deleteStudent:', error)
    throw error
  }
}

/**
 * Get student attendance records
 * @param studentId - Student ID
 * @param startDate - Optional start date
 * @param endDate - Optional end date
 * @returns Array of attendance records
 */
export async function getStudentAttendance(
  studentId: string,
  startDate?: string,
  endDate?: string
) {
  try {
    const supabase = createClient()

    let query = supabase
      .from('attendance')
      .select('*')
      .eq('student_id', studentId)
      .order('attendance_date', { ascending: false })

    if (startDate) {
      query = query.gte('attendance_date', startDate)
    }

    if (endDate) {
      query = query.lte('attendance_date', endDate)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching student attendance:', error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error('Error in getStudentAttendance:', error)
    throw error
  }
}

/**
 * Get student fee records
 * @param studentId - Student ID
 * @returns Array of fee payment records
 */
export async function getStudentFees(studentId: string) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('fee_payments')
      .select(
        `
        *,
        fee_structures:fee_structure_id (
          id,
          fee_type,
          amount
        )
      `
      )
      .eq('student_id', studentId)
      .order('payment_date', { ascending: false })

    if (error) {
      console.error('Error fetching student fees:', error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error('Error in getStudentFees:', error)
    throw error
  }
}

/**
 * Get student exam results
 * @param studentId - Student ID
 * @returns Array of exam results
 */
export async function getStudentExams(studentId: string) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('exam_results')
      .select(
        `
        *,
        exams:exam_id (
          id,
          exam_name,
          exam_type,
          start_date,
          end_date
        ),
        subjects:subject_id (
          id,
          subject_name,
          subject_code
        )
      `
      )
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching student exams:', error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error('Error in getStudentExams:', error)
    throw error
  }
}

/**
 * Get students count by filters
 * @param schoolId - School ID
 * @param filters - Optional filters
 * @returns Total count of students
 */
export async function getStudentsCount(
  schoolId: string,
  filters?: StudentFilters
) {
  try {
    const supabase = createClient()

    let query = supabase
      .from('students')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)

    if (filters?.class) {
      query = query.eq('class_id', filters.class)
    }

    if (filters?.section) {
      query = query.eq('section', filters.section)
    }

    if (filters?.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active)
    }

    const { count, error } = await query

    if (error) {
      console.error('Error fetching students count:', error)
      throw error
    }

    return count || 0
  } catch (error) {
    console.error('Error in getStudentsCount:', error)
    throw error
  }
}

/**
 * Get students by class and section
 * @param schoolId - School ID
 * @param classId - Class ID
 * @param section - Section
 * @returns Array of students
 */
export async function getStudentsByClass(
  schoolId: string,
  classId: string,
  section?: string
) {
  try {
    const supabase = createClient()

    let query = supabase
      .from('students')
      .select('*')
      .eq('school_id', schoolId)
      .eq('class_id', classId)
      .eq('is_active', true)
      .order('roll_number', { ascending: true })

    if (section) {
      query = query.eq('section', section)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching students by class:', error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error('Error in getStudentsByClass:', error)
    throw error
  }
}

/**
 * Check if student code already exists
 * @param schoolId - School ID
 * @param studentCode - Student code to check
 * @param excludeStudentId - Optional student ID to exclude (for updates)
 * @returns Boolean indicating if code exists
 */
export async function checkStudentCodeExists(
  schoolId: string,
  studentCode: string,
  excludeStudentId?: string
) {
  try {
    const supabase = createClient()

    let query = supabase
      .from('students')
      .select('id')
      .eq('school_id', schoolId)
      .eq('student_code', studentCode)

    if (excludeStudentId) {
      query = query.neq('id', excludeStudentId)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error checking student code:', error)
      throw error
    }

    return data && data.length > 0
  } catch (error) {
    console.error('Error in checkStudentCodeExists:', error)
    throw error
  }
}

/**
 * Get students statistics for dashboard
 * @param schoolId - School ID
 * @returns Statistics object
 */
export async function getStudentsStats(schoolId: string) {
  try {
    const supabase = createClient()

    // Get total active students
    const { count: totalStudents, error: totalError } = await supabase
      .from('students')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true)

    if (totalError) throw totalError

    // Note: Gender info is not in students table, it's in profiles
    // For now, we'll return 0 for boys/girls count
    const boysCount = 0
    const girlsCount = 0

    // Get new admissions this month
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const { count: newAdmissions, error: admissionsError } = await supabase
      .from('students')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .gte('admission_date', startOfMonth.toISOString())

    if (admissionsError) throw admissionsError

    return {
      totalStudents: totalStudents || 0,
      boysCount: boysCount || 0,
      girlsCount: girlsCount || 0,
      newAdmissions: newAdmissions || 0,
    }
  } catch (error) {
    console.error('Error in getStudentsStats:', error)
    throw error
  }
}
