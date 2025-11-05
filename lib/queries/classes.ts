import { createClient } from "@/lib/supabase/client";

/**
 * Get all classes for a school with student counts
 * @param schoolId - School ID
 * @returns Array of classes with student counts
 */
export async function getClasses(schoolId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("classes")
      .select("*")
      .eq("school_id", schoolId)
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("Error fetching classes:", error);
      throw error;
    }

    // Get student count for each class
    const classesWithCounts = await Promise.all(
      (data || []).map(async (classItem) => {
        const { count } = await supabase
          .from("students")
          .select("*", { count: "exact", head: true })
          .eq("school_id", schoolId)
          .eq("class_id", classItem.id)
          .eq("is_active", true);

        return {
          ...classItem,
          studentCount: count || 0,
        };
      })
    );

    return classesWithCounts;
  } catch (error) {
    console.error("Error in getClasses:", error);
    throw error;
  }
}

/**
 * Get a single class by ID
 * @param classId - Class ID
 * @returns Class object
 */
export async function getClassById(classId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("classes")
      .select("*")
      .eq("id", classId)
      .single();

    if (error) {
      console.error("Error fetching class:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in getClassById:", error);
    throw error;
  }
}

/**
 * Create a new class
 * @param schoolId - School ID
 * @param name - Class name
 * @param sections - Array of section names
 * @param displayOrder - Display order
 * @returns Created class
 */
export async function createClass(
  schoolId: string,
  name: string,
  sections: string[] = [],
  displayOrder: number = 0
) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("classes")
      .insert([
        {
          school_id: schoolId,
          name,
          sections,
          display_order: displayOrder,
          is_active: true,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating class:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in createClass:", error);
    throw error;
  }
}

/**
 * Update a class
 * @param classId - Class ID
 * @param updates - Fields to update
 * @returns Updated class
 */
export async function updateClass(
  classId: string,
  updates: {
    name?: string;
    sections?: string[];
    display_order?: number;
    is_active?: boolean;
  }
) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("classes")
      .update(updates)
      .eq("id", classId)
      .select()
      .single();

    if (error) {
      console.error("Error updating class:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in updateClass:", error);
    throw error;
  }
}

/**
 * Delete a class (soft delete)
 * @param classId - Class ID
 * @returns Updated class
 */
export async function deleteClass(classId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("classes")
      .update({ is_active: false })
      .eq("id", classId)
      .select()
      .single();

    if (error) {
      console.error("Error deleting class:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in deleteClass:", error);
    throw error;
  }
}
