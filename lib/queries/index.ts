/**
 * Supabase Query Functions - Central Export
 *
 * This file exports all query functions for easy import throughout the application.
 *
 * Usage:
 * import { getStudents, createStudent } from "@/lib/queries";
 *
 * Or import specific modules:
 * import * as studentQueries from "@/lib/queries/students";
 */

// Export all student queries
export * from "./students";

// Export all teacher queries
export * from "./teachers";

// Export all class queries
export * from "./classes";

// Export all attendance queries
export * from "./attendance";

// Export all fee queries
export * from "./fees";

// Export all exam queries
export * from "./exams";
