import { createClient } from "@/lib/supabase/client";

export interface Subject {
  id: string;
  school_id: string;
  name: string;
  code: string;
  description?: string;
  is_theory: boolean;
  is_practical: boolean;
  theory_max_marks: number;
  practical_max_marks: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateSubjectData {
  school_id: string;
  name: string;
  code: string;
  description?: string;
  is_theory?: boolean;
  is_practical?: boolean;
  theory_max_marks?: number;
  practical_max_marks?: number;
}

/**
 * Get all subjects for a school
 */
export async function getSubjects(schoolId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .eq("school_id", schoolId)
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) {
      console.error("Error fetching subjects:", error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error("Error in getSubjects:", error);
    throw error;
  }
}

/**
 * Get a single subject by ID
 */
export async function getSubject(subjectId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .eq("id", subjectId)
      .single();

    if (error) {
      console.error("Error fetching subject:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in getSubject:", error);
    throw error;
  }
}

/**
 * Create a new subject
 */
export async function createSubject(subjectData: CreateSubjectData) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("subjects")
      .insert([subjectData])
      .select()
      .single();

    if (error) {
      console.error("Error creating subject:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in createSubject:", error);
    throw error;
  }
}

/**
 * Update a subject
 */
export async function updateSubject(subjectId: string, subjectData: Partial<CreateSubjectData>) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("subjects")
      .update(subjectData)
      .eq("id", subjectId)
      .select()
      .single();

    if (error) {
      console.error("Error updating subject:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in updateSubject:", error);
    throw error;
  }
}

/**
 * Delete a subject (soft delete)
 */
export async function deleteSubject(subjectId: string) {
  try {
    const supabase = createClient();

    const { error } = await supabase
      .from("subjects")
      .update({ is_active: false })
      .eq("id", subjectId);

    if (error) {
      console.error("Error deleting subject:", error);
      throw error;
    }

    return true;
  } catch (error) {
    console.error("Error in deleteSubject:", error);
    throw error;
  }
}
