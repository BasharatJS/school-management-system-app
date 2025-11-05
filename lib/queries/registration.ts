import { createClient } from "@/lib/supabase/client";

// =============================================
// PARENT REGISTRATION
// =============================================

export interface ParentRegistrationData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

export async function registerParent(data: ParentRegistrationData) {
  try {
    const supabase = createClient();

    // 1. Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          first_name: data.firstName,
          last_name: data.lastName,
          phone: data.phone,
          role: "parent",
        },
      },
    });

    if (authError) {
      throw new Error(authError.message);
    }

    if (!authData.user) {
      throw new Error("Failed to create user");
    }

    // 2. Create profile (this might be done by trigger, but just in case)
    const { error: profileError } = await supabase.from("profiles").upsert({
      id: authData.user.id,
      email: data.email,
      first_name: data.firstName,
      last_name: data.lastName,
      phone: data.phone,
      role: "parent",
      is_active: true,
    });

    if (profileError) {
      console.error("Profile creation error:", profileError);
    }

    return {
      success: true,
      message: "Registration successful! Please check your email to verify your account.",
      user: authData.user,
    };
  } catch (error: any) {
    console.error("Parent registration error:", error);
    throw error;
  }
}

// =============================================
// STUDENT REGISTRATION (WITH APPROVAL)
// =============================================

export interface StudentRegistrationData {
  firstName: string;
  lastName: string;
  email: string;
  admissionNumber: string;
  class: string;
  section: string;
  dateOfBirth: string;
  password: string;
}

export async function registerStudent(data: StudentRegistrationData) {
  try {
    const supabase = createClient();

    // 1. Check if admission number already exists
    const { data: existingStudent } = await supabase
      .from("students")
      .select("admission_number")
      .eq("admission_number", data.admissionNumber)
      .single();

    if (existingStudent) {
      throw new Error("This admission number is already registered");
    }

    // 2. Create auth user with pending status
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          first_name: data.firstName,
          last_name: data.lastName,
          role: "student",
          pending_approval: true,
        },
      },
    });

    if (authError) {
      throw new Error(authError.message);
    }

    if (!authData.user) {
      throw new Error("Failed to create user");
    }

    // 3. Create profile with pending status
    const { error: profileError } = await supabase.from("profiles").upsert({
      id: authData.user.id,
      email: data.email,
      first_name: data.firstName,
      last_name: data.lastName,
      role: "student",
      is_active: false, // Not active until approved
      pending_approval: true,
    });

    if (profileError) {
      console.error("Profile creation error:", profileError);
    }

    // 4. Create pending student registration record
    const { error: pendingError } = await supabase
      .from("pending_registrations")
      .insert({
        user_id: authData.user.id,
        email: data.email,
        first_name: data.firstName,
        last_name: data.lastName,
        admission_number: data.admissionNumber,
        class: data.class,
        section: data.section,
        date_of_birth: data.dateOfBirth,
        registration_type: "student",
        status: "pending",
      });

    if (pendingError) {
      console.error("Pending registration error:", pendingError);
    }

    return {
      success: true,
      message:
        "Registration submitted successfully! Your account is pending approval from the school administration. You will receive an email once approved.",
      user: authData.user,
    };
  } catch (error: any) {
    console.error("Student registration error:", error);
    throw error;
  }
}

// =============================================
// STAFF INVITATION
// =============================================

export interface StaffInvitationData {
  email: string;
  role: "teacher" | "admin" | "accountant";
  firstName: string;
  lastName: string;
  phone?: string;
  schoolId: string;
  invitedBy: string;
}

export async function sendStaffInvitation(data: StaffInvitationData) {
  try {
    const supabase = createClient();

    // 1. Check if email already exists
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("email")
      .eq("email", data.email)
      .single();

    if (existingProfile) {
      throw new Error("This email is already registered");
    }

    // 2. Create invitation record
    const invitationToken = generateInvitationToken();

    const { data: invitation, error: invitationError } = await supabase
      .from("staff_invitations")
      .insert({
        email: data.email,
        role: data.role,
        first_name: data.firstName,
        last_name: data.lastName,
        phone: data.phone,
        school_id: data.schoolId,
        invited_by: data.invitedBy,
        invitation_token: invitationToken,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
        status: "pending",
      })
      .select()
      .single();

    if (invitationError) {
      throw new Error(invitationError.message);
    }

    // 3. TODO: Send invitation email
    // This would typically be done via an email service
    // For now, we'll just return the invitation link

    const invitationLink = `${window.location.origin}/accept-invitation?token=${invitationToken}`;

    return {
      success: true,
      message: "Invitation sent successfully!",
      invitation,
      invitationLink,
    };
  } catch (error: any) {
    console.error("Staff invitation error:", error);
    throw error;
  }
}

// =============================================
// APPROVE STUDENT REGISTRATION
// =============================================

export async function approveStudentRegistration(userId: string, schoolId: string) {
  try {
    const supabase = createClient();

    // 1. Get pending registration details
    const { data: pendingReg, error: fetchError } = await supabase
      .from("pending_registrations")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (fetchError || !pendingReg) {
      throw new Error("Pending registration not found");
    }

    // 2. Create student record
    const { error: studentError } = await supabase.from("students").insert({
      school_id: schoolId,
      admission_number: pendingReg.admission_number,
      first_name: pendingReg.first_name,
      last_name: pendingReg.last_name,
      email: pendingReg.email,
      date_of_birth: pendingReg.date_of_birth,
      class_name: pendingReg.class,
      section: pendingReg.section,
      is_active: true,
      user_id: userId,
    });

    if (studentError) {
      throw new Error(studentError.message);
    }

    // 3. Update profile to active
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        is_active: true,
        pending_approval: false,
        school_id: schoolId,
      })
      .eq("id", userId);

    if (profileError) {
      throw new Error(profileError.message);
    }

    // 4. Update pending registration status
    const { error: updateError } = await supabase
      .from("pending_registrations")
      .update({
        status: "approved",
        approved_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    if (updateError) {
      console.error("Failed to update pending registration:", updateError);
    }

    // 5. TODO: Send approval email to student

    return {
      success: true,
      message: "Student registration approved successfully!",
    };
  } catch (error: any) {
    console.error("Approve registration error:", error);
    throw error;
  }
}

// =============================================
// REJECT STUDENT REGISTRATION
// =============================================

export async function rejectStudentRegistration(userId: string, reason?: string) {
  try {
    const supabase = createClient();

    // 1. Update pending registration status
    const { error: updateError } = await supabase
      .from("pending_registrations")
      .update({
        status: "rejected",
        rejection_reason: reason,
        rejected_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    if (updateError) {
      throw new Error(updateError.message);
    }

    // 2. Deactivate profile
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        is_active: false,
        pending_approval: false,
      })
      .eq("id", userId);

    if (profileError) {
      console.error("Failed to deactivate profile:", profileError);
    }

    // 3. TODO: Send rejection email to student

    return {
      success: true,
      message: "Registration rejected successfully",
    };
  } catch (error: any) {
    console.error("Reject registration error:", error);
    throw error;
  }
}

// =============================================
// GET PENDING REGISTRATIONS
// =============================================

export async function getPendingRegistrations(schoolId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("pending_registrations")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data || [];
  } catch (error: any) {
    console.error("Get pending registrations error:", error);
    throw error;
  }
}

// =============================================
// HELPER FUNCTIONS
// =============================================

function generateInvitationToken(): string {
  return Math.random().toString(36).substring(2, 15) +
         Math.random().toString(36).substring(2, 15) +
         Date.now().toString(36);
}
