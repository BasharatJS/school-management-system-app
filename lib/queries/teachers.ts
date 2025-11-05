import { createClient } from '@/lib/supabase/client'
// import { createServerClient } from "@/lib/supabase/server";

// Types for Teacher data
export interface TeacherFilters {
  search?: string
  department?: string
  is_active?: boolean
  gender?: string
  qualification?: string
}

export interface CreateTeacherData {
  school_id: string
  employee_id: string  // Original field (required by database)
  employee_code: string  // New field (for consistency)
  first_name: string
  last_name: string
  date_of_birth: string
  gender: string
  blood_group?: string
  religion?: string
  aadhar_number?: string
  address?: string
  city?: string
  state?: string
  pincode?: string
  phone: string
  email: string
  emergency_contact?: string
  emergency_phone?: string
  qualification: string
  experience_years?: number
  specialization?: string
  department?: string
  designation: string
  joining_date: string
  salary?: number
  bank_account?: string
  ifsc_code?: string
  is_active?: boolean
  profile_picture?: string
  documents?: any
}

export interface UpdateTeacherData extends Partial<CreateTeacherData> {
  updated_at?: string
}

/**
 * Get all teachers with optional filtering
 * @param schoolId - School ID to filter teachers
 * @param filters - Optional filters for search, department, status, etc.
 * @returns Array of teachers
 */
export async function getTeachers(schoolId: string, filters?: TeacherFilters) {
  try {
    const supabase = createClient()

    let query = supabase
      .from('teachers')
      .select(`
        *,
        profiles!inner(
          first_name,
          last_name,
          email,
          phone
        )
      `)
      .eq('school_id', schoolId)
      .order('created_at', { ascending: false })

    // Apply filters
    if (filters?.search) {
      query = query.or(
        `profiles.first_name.ilike.%${filters.search}%,profiles.last_name.ilike.%${filters.search}%,employee_id.ilike.%${filters.search}%`
      )
    }

    if (filters?.department) {
      query = query.eq('department', filters.department)
    }

    if (filters?.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active)
    }

    if (filters?.gender) {
      query = query.eq('gender', filters.gender)
    }

    if (filters?.qualification) {
      query = query.eq('qualification', filters.qualification)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching teachers:', error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error('Error in getTeachers:', error)
    throw error
  }
}

/**
 * Get a single teacher by ID with full details
 * @param teacherId - Teacher ID
 * @returns Teacher object
 */
export async function getTeacherById(teacherId: string) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('teachers')
      .select('*')
      .eq('id', teacherId)
      .single()

    if (error) {
      console.error('Error fetching teacher:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in getTeacherById:', error)
    throw error
  }
}

/**
 * Get teacher by employee code
 * @param schoolId - School ID
 * @param employeeCode - Employee code
 * @returns Teacher object
 */
export async function getTeacherByCode(schoolId: string, employeeCode: string) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('teachers')
      .select('*')
      .eq('school_id', schoolId)
      .eq('employee_code', employeeCode)
      .single()

    if (error) {
      console.error('Error fetching teacher by code:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in getTeacherByCode:', error)
    throw error
  }
}

/**
 * Create a new teacher
 * @param teacherData - Teacher data to create
 * @returns Created teacher object
 */
export async function createTeacher(teacherData: CreateTeacherData) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('teachers')
      .insert([
        {
          ...teacherData,
          is_active:
            teacherData.is_active !== undefined ? teacherData.is_active : true,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) {
      console.error('Error creating teacher:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in createTeacher:', error)
    throw error
  }
}

/**
 * Update an existing teacher
 * @param teacherId - Teacher ID to update
 * @param teacherData - Teacher data to update
 * @returns Updated teacher object
 */
export async function updateTeacher(
  teacherId: string,
  teacherData: UpdateTeacherData
) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('teachers')
      .update({
        ...teacherData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', teacherId)
      .select()
      .single()

    if (error) {
      console.error('Error updating teacher:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in updateTeacher:', error)
    throw error
  }
}

/**
 * Delete a teacher (soft delete by setting is_active to false)
 * @param teacherId - Teacher ID to delete
 * @returns Updated teacher object
 */
export async function deleteTeacher(teacherId: string) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('teachers')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', teacherId)
      .select()
      .single()

    if (error) {
      console.error('Error deleting teacher:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in deleteTeacher:', error)
    throw error
  }
}

/**
 * Get teacher's assigned classes
 * @param teacherId - Teacher ID
 * @returns Array of assigned classes
 */
export async function getTeacherClasses(teacherId: string) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('teacher_subjects')
      .select(
        `
        *,
        classes:class_id (
          id,
          name,
          section
        ),
        subjects:subject_id (
          id,
          subject_name,
          subject_code
        )
      `
      )
      .eq('teacher_id', teacherId)

    if (error) {
      console.error('Error fetching teacher classes:', error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error('Error in getTeacherClasses:', error)
    throw error
  }
}

/**
 * Get teacher attendance records
 * @param teacherId - Teacher ID
 * @param startDate - Optional start date
 * @param endDate - Optional end date
 * @returns Array of attendance records
 */
export async function getTeacherAttendance(
  teacherId: string,
  startDate?: string,
  endDate?: string
) {
  try {
    const supabase = createClient()

    let query = supabase
      .from('teacher_attendance')
      .select('*')
      .eq('teacher_id', teacherId)
      .order('attendance_date', { ascending: false })

    if (startDate) {
      query = query.gte('attendance_date', startDate)
    }

    if (endDate) {
      query = query.lte('attendance_date', endDate)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching teacher attendance:', error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error('Error in getTeacherAttendance:', error)
    throw error
  }
}

/**
 * Get teacher salary records
 * @param teacherId - Teacher ID
 * @returns Array of salary payment records
 */
export async function getTeacherSalary(teacherId: string) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('salary_payments')
      .select('*')
      .eq('teacher_id', teacherId)
      .order('payment_date', { ascending: false })

    if (error) {
      console.error('Error fetching teacher salary:', error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error('Error in getTeacherSalary:', error)
    throw error
  }
}

/**
 * Get teachers count by filters
 * @param schoolId - School ID
 * @param filters - Optional filters
 * @returns Total count of teachers
 */
export async function getTeachersCount(
  schoolId: string,
  filters?: TeacherFilters
) {
  try {
    const supabase = createClient()

    let query = supabase
      .from('teachers')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)

    if (filters?.department) {
      query = query.eq('department', filters.department)
    }

    if (filters?.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active)
    }

    const { count, error } = await query

    if (error) {
      console.error('Error fetching teachers count:', error)
      throw error
    }

    return count || 0
  } catch (error) {
    console.error('Error in getTeachersCount:', error)
    throw error
  }
}

/**
 * Get teachers by department
 * @param schoolId - School ID
 * @param department - Department name
 * @returns Array of teachers
 */
export async function getTeachersByDepartment(
  schoolId: string,
  department: string
) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('teachers')
      .select('*')
      .eq('school_id', schoolId)
      .eq('department', department)
      .eq('is_active', true)
      .order('first_name', { ascending: true })

    if (error) {
      console.error('Error fetching teachers by department:', error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error('Error in getTeachersByDepartment:', error)
    throw error
  }
}

/**
 * Check if employee code already exists
 * @param schoolId - School ID
 * @param employeeCode - Employee code to check
 * @param excludeTeacherId - Optional teacher ID to exclude (for updates)
 * @returns Boolean indicating if code exists
 */
export async function checkEmployeeCodeExists(
  schoolId: string,
  employeeCode: string,
  excludeTeacherId?: string
) {
  try {
    const supabase = createClient()

    let query = supabase
      .from('teachers')
      .select('id')
      .eq('school_id', schoolId)
      .eq('employee_code', employeeCode)

    if (excludeTeacherId) {
      query = query.neq('id', excludeTeacherId)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error checking employee code:', error)
      throw error
    }

    return data && data.length > 0
  } catch (error) {
    console.error('Error in checkEmployeeCodeExists:', error)
    throw error
  }
}

/**
 * Get teachers statistics for dashboard
 * @param schoolId - School ID
 * @returns Statistics object
 */
export async function getTeachersStats(schoolId: string) {
  try {
    const supabase = createClient()

    // Get total active teachers
    const { count: totalTeachers, error: totalError } = await supabase
      .from('teachers')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true)

    if (totalError) throw totalError

    // Get male teachers count
    const { count: maleCount, error: maleError } = await supabase
      .from('teachers')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .eq('gender', 'Male')

    if (maleError) throw maleError

    // Get female teachers count
    const { count: femaleCount, error: femaleError } = await supabase
      .from('teachers')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .eq('gender', 'Female')

    if (femaleError) throw femaleError

    // Get new joinings this month
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const { count: newJoinings, error: joiningsError } = await supabase
      .from('teachers')
      .select('*', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .gte('joining_date', startOfMonth.toISOString())

    if (joiningsError) throw joiningsError

    // Get teachers on leave today
    const today = new Date().toISOString().split('T')[0]
    const { count: onLeave, error: leaveError } = await supabase
      .from('teacher_attendance')
      .select('*', { count: 'exact', head: true })
      .eq('attendance_date', today)
      .eq('status', 'Absent')

    if (leaveError) throw leaveError

    return {
      totalTeachers: totalTeachers || 0,
      maleCount: maleCount || 0,
      femaleCount: femaleCount || 0,
      newJoinings: newJoinings || 0,
      onLeave: onLeave || 0,
    }
  } catch (error) {
    console.error('Error in getTeachersStats:', error)
    throw error
  }
}

/**
 * Assign subject to teacher
 * @param teacherId - Teacher ID
 * @param classId - Class ID
 * @param subjectId - Subject ID
 * @param schoolId - School ID
 * @returns Created assignment
 */
export async function assignSubjectToTeacher(
  teacherId: string,
  classId: string,
  subjectId: string,
  schoolId: string
) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('teacher_subjects')
      .insert([
        {
          teacher_id: teacherId,
          class_id: classId,
          subject_id: subjectId,
          school_id: schoolId,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) {
      console.error('Error assigning subject to teacher:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in assignSubjectToTeacher:', error)
    throw error
  }
}

/**
 * Remove subject assignment from teacher
 * @param assignmentId - Assignment ID
 * @returns Deleted assignment
 */
export async function removeSubjectFromTeacher(assignmentId: string) {
  try {
    const supabase = createClient()

    const { data, error } = await supabase
      .from('teacher_subjects')
      .delete()
      .eq('id', assignmentId)
      .select()
      .single()

    if (error) {
      console.error('Error removing subject from teacher:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in removeSubjectFromTeacher:', error)
    throw error
  }
}
