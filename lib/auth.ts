import { createClient } from './supabase/client';
import type { UserRole } from '@/types';

export async function signIn(email: string, password: string) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function signOut() {
  const supabase = createClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}

export async function resetPassword(email: string) {
  const supabase = createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
  });

  if (error) {
    throw error;
  }
}

export async function updatePassword(newPassword: string) {
  const supabase = createClient();

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    throw error;
  }
}

export async function getCurrentUser() {
  const supabase = createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  if (!user) {
    return null;
  }

  // Get user profile with role
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError) {
    throw profileError;
  }

  return {
    ...user,
    profile,
  };
}

export async function getUserRole(): Promise<UserRole | null> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  return profile?.role || null;
}

export function hasPermission(userRole: UserRole, allowedRoles: UserRole[]): boolean {
  return allowedRoles.includes(userRole);
}

export function isSuperAdmin(userRole: UserRole): boolean {
  return userRole === 'super_admin';
}

export function isAdmin(userRole: UserRole): boolean {
  return userRole === 'admin' || userRole === 'super_admin';
}

export function isTeacher(userRole: UserRole): boolean {
  return userRole === 'teacher';
}

export function isStudent(userRole: UserRole): boolean {
  return userRole === 'student';
}

export function isParent(userRole: UserRole): boolean {
  return userRole === 'parent';
}

export function isAccountant(userRole: UserRole): boolean {
  return userRole === 'accountant';
}
