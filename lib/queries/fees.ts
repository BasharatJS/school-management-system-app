import { createClient } from "@/lib/supabase/client";
// import { createServerClient } from "@/lib/supabase/server";

// Types for Fee data
export type PaymentMode = "Cash" | "Online" | "Cheque" | "Bank Transfer" | "UPI";
export type PaymentStatus = "Paid" | "Pending" | "Partial" | "Overdue";

export interface FeeFilters {
  search?: string;
  class?: string;
  section?: string;
  status?: PaymentStatus;
  paymentMode?: PaymentMode;
  fromDate?: string;
  toDate?: string;
}

export interface CreateFeePaymentData {
  school_id: string;
  student_id: string;
  fee_structure_id: string;
  amount_paid: number;
  discount?: number;
  late_fee?: number;
  payment_mode: PaymentMode;
  payment_date: string;
  transaction_id?: string;
  receipt_number: string;
  remarks?: string;
  collected_by: string;
}

export interface FeeStructureData {
  school_id: string;
  class_id: string;
  fee_type: string;
  amount: number;
  academic_year: string;
  frequency?: string;
  due_day?: number;
  is_mandatory?: boolean;
}

/**
 * Get fee structures for a school
 * @param schoolId - School ID
 * @param classId - Class ID (optional)
 * @returns Array of fee structures
 */
export async function getFeeStructures(schoolId: string, classId?: string) {
  try {
    const supabase = createClient();

    let query = supabase
      .from("fee_structures")
      .select(
        `
        *,
        classes:class_id (
          id,
          name
        )
      `
      )
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false });

    if (classId) {
      query = query.eq("class_id", classId);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching fee structures:", error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error("Error in getFeeStructures:", error);
    throw error;
  }
}

/**
 * Create a new fee structure
 * @param feeStructureData - Fee structure data
 * @returns Created fee structure
 */
export async function createFeeStructure(feeStructureData: FeeStructureData) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("fee_structures")
      .insert([
        {
          ...feeStructureData,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating fee structure:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in createFeeStructure:", error);
    throw error;
  }
}

/**
 * Delete a fee structure
 * @param feeStructureId - Fee structure ID
 * @returns Deleted fee structure
 */
export async function deleteFeeStructure(feeStructureId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("fee_structures")
      .delete()
      .eq("id", feeStructureId)
      .select()
      .single();

    if (error) {
      console.error("Error deleting fee structure:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in deleteFeeStructure:", error);
    throw error;
  }
}

/**
 * Create a new fee payment
 * @param paymentData - Fee payment data
 * @returns Created fee payment
 */
export async function createFeePayment(paymentData: CreateFeePaymentData) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("fee_payments")
      .insert([
        {
          ...paymentData,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating fee payment:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in createFeePayment:", error);
    throw error;
  }
}

/**
 * Get fee payments with filters
 * @param schoolId - School ID
 * @param filters - Fee payment filters
 * @returns Array of fee payments
 */
export async function getFeePayments(
  schoolId: string,
  filters?: FeeFilters
) {
  try {
    const supabase = createClient();

    let query = supabase
      .from("fee_payments")
      .select(
        `
        *,
        students:student_id (
          id,
          first_name,
          last_name,
          student_code,
          roll_number,
          parent_phone,
          classes:class_id (
            id,
            name,
            section
          )
        ),
        fee_structures:fee_structure_id (
          id,
          fee_type,
          amount
        )
      `
      )
      .eq("school_id", schoolId)
      .order("payment_date", { ascending: false });

    if (filters?.fromDate) {
      query = query.gte("payment_date", filters.fromDate);
    }

    if (filters?.toDate) {
      query = query.lte("payment_date", filters.toDate);
    }

    if (filters?.paymentMode) {
      query = query.eq("payment_mode", filters.paymentMode);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching fee payments:", error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error("Error in getFeePayments:", error);
    throw error;
  }
}

/**
 * Get student fee history
 * @param studentId - Student ID
 * @returns Array of fee payments for student
 */
export async function getStudentFeeHistory(studentId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("fee_payments")
      .select(
        `
        *,
        fee_structures:fee_structure_id (
          id,
          fee_type,
          amount,
          due_date
        )
      `
      )
      .eq("student_id", studentId)
      .order("payment_date", { ascending: false });

    if (error) {
      console.error("Error fetching student fee history:", error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error("Error in getStudentFeeHistory:", error);
    throw error;
  }
}

/**
 * Get student fee summary
 * @param studentId - Student ID
 * @param academicYear - Academic year
 * @returns Fee summary with paid and pending amounts
 */
export async function getStudentFeeSummary(
  studentId: string,
  academicYear: string
) {
  try {
    const supabase = createClient();

    // Get student details
    const { data: student, error: studentError } = await supabase
      .from("students")
      .select("*, classes:class_id (id, name)")
      .eq("id", studentId)
      .single();

    if (studentError) throw studentError;

    // Get fee structures for student's class
    const { data: feeStructures, error: structureError } = await supabase
      .from("fee_structures")
      .select("*")
      .eq("class_id", student.class_id)
      .eq("academic_year", academicYear);

    if (structureError) throw structureError;

    // Get fee payments for student
    const { data: payments, error: paymentsError } = await supabase
      .from("fee_payments")
      .select("*")
      .eq("student_id", studentId);

    if (paymentsError) throw paymentsError;

    // Calculate total fee
    const totalFee =
      feeStructures?.reduce((sum, structure) => sum + structure.amount, 0) || 0;

    // Calculate total paid
    const totalPaid =
      payments?.reduce((sum, payment) => sum + payment.amount_paid, 0) || 0;

    // Calculate total discount
    const totalDiscount =
      payments?.reduce((sum, payment) => sum + (payment.discount || 0), 0) || 0;

    // Calculate total late fee
    const totalLateFee =
      payments?.reduce((sum, payment) => sum + (payment.late_fee || 0), 0) || 0;

    // Calculate pending amount
    const pendingAmount = totalFee - totalPaid + totalLateFee - totalDiscount;

    return {
      student,
      feeStructures: feeStructures || [],
      payments: payments || [],
      totalFee,
      totalPaid,
      totalDiscount,
      totalLateFee,
      pendingAmount,
      status:
        pendingAmount <= 0
          ? "Paid"
          : totalPaid > 0
          ? "Partial"
          : "Pending",
    };
  } catch (error) {
    console.error("Error in getStudentFeeSummary:", error);
    throw error;
  }
}

/**
 * Get fee defaulters (students with pending fees)
 * @param schoolId - School ID
 * @param academicYear - Academic year
 * @param minPendingAmount - Minimum pending amount to be considered defaulter
 * @returns Array of defaulter students
 */
export async function getFeeDefaulters(
  schoolId: string,
  academicYear: string,
  minPendingAmount: number = 1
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
          name
        ),
        profiles:user_id (
          first_name,
          last_name
        )
      `
      )
      .eq("school_id", schoolId)
      .eq("is_active", true);

    if (studentsError) throw studentsError;

    // Get all fee structures for the academic year
    const { data: feeStructures, error: structuresError } = await supabase
      .from("fee_structures")
      .select("*")
      .eq("school_id", schoolId)
      .eq("academic_year", academicYear);

    if (structuresError) throw structuresError;

    // Get all fee payments
    const { data: allPayments, error: paymentsError } = await supabase
      .from("fee_payments")
      .select("*")
      .eq("school_id", schoolId);

    if (paymentsError) throw paymentsError;

    // Calculate pending fees for each student
    const defaulters = students
      ?.map((student) => {
        // Get fee structures for student's class
        const studentFeeStructures =
          feeStructures?.filter((fs) => fs.class_id === student.class_id) || [];

        // Calculate total fee
        const totalFee = studentFeeStructures.reduce(
          (sum, structure) => sum + structure.amount,
          0
        );

        // Get payments for this student
        const studentPayments =
          allPayments?.filter((p) => p.student_id === student.id) || [];

        // Calculate total paid
        const totalPaid = studentPayments.reduce(
          (sum, payment) => sum + payment.amount_paid,
          0
        );

        // Calculate total discount
        const totalDiscount = studentPayments.reduce(
          (sum, payment) => sum + (payment.discount || 0),
          0
        );

        // Calculate total late fee
        const totalLateFee = studentPayments.reduce(
          (sum, payment) => sum + (payment.late_fee || 0),
          0
        );

        // Calculate pending amount
        const pendingAmount = totalFee - totalPaid + totalLateFee - totalDiscount;

        // Calculate overdue days (based on oldest unpaid fee structure due date)
        let overdueDays = 0;
        if (pendingAmount > 0 && studentFeeStructures.length > 0) {
          const oldestDueDate = studentFeeStructures
            .filter((fs) => fs.due_date)
            .sort(
              (a, b) =>
                new Date(a.due_date!).getTime() -
                new Date(b.due_date!).getTime()
            )[0]?.due_date;

          if (oldestDueDate) {
            const today = new Date();
            const dueDate = new Date(oldestDueDate);
            const diffTime = today.getTime() - dueDate.getTime();
            overdueDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
          }
        }

        return {
          ...student,
          totalFee,
          totalPaid,
          pendingAmount,
          overdueDays: overdueDays > 0 ? overdueDays : 0,
        };
      })
      .filter((student) => student.pendingAmount >= minPendingAmount)
      .sort((a, b) => b.pendingAmount - a.pendingAmount);

    return defaulters || [];
  } catch (error) {
    console.error("Error in getFeeDefaulters:", error);
    throw error;
  }
}

/**
 * Get fee collection statistics
 * @param schoolId - School ID
 * @param fromDate - From date (optional)
 * @param toDate - To date (optional)
 * @returns Fee collection statistics
 */
export async function getFeeCollectionStats(
  schoolId: string,
  fromDate?: string,
  toDate?: string
) {
  try {
    const supabase = createClient();

    let query = supabase
      .from("fee_payments")
      .select("*")
      .eq("school_id", schoolId);

    if (fromDate) {
      query = query.gte("payment_date", fromDate);
    }

    if (toDate) {
      query = query.lte("payment_date", toDate);
    }

    const { data: payments, error } = await query;

    if (error) throw error;

    // Calculate statistics
    const totalCollection =
      payments?.reduce((sum, p) => sum + p.amount_paid, 0) || 0;

    const totalDiscount =
      payments?.reduce((sum, p) => sum + (p.discount || 0), 0) || 0;

    const totalLateFee =
      payments?.reduce((sum, p) => sum + (p.late_fee || 0), 0) || 0;

    const cashCollection =
      payments
        ?.filter((p) => p.payment_mode === "Cash")
        .reduce((sum, p) => sum + p.amount_paid, 0) || 0;

    const onlineCollection =
      payments
        ?.filter((p) => p.payment_mode === "Online" || p.payment_mode === "UPI")
        .reduce((sum, p) => sum + p.amount_paid, 0) || 0;

    const chequeCollection =
      payments
        ?.filter((p) => p.payment_mode === "Cheque")
        .reduce((sum, p) => sum + p.amount_paid, 0) || 0;

    const bankTransferCollection =
      payments
        ?.filter((p) => p.payment_mode === "Bank Transfer")
        .reduce((sum, p) => sum + p.amount_paid, 0) || 0;

    const totalTransactions = payments?.length || 0;

    return {
      totalCollection,
      totalDiscount,
      totalLateFee,
      netCollection: totalCollection + totalLateFee - totalDiscount,
      cashCollection,
      onlineCollection,
      chequeCollection,
      bankTransferCollection,
      totalTransactions,
      payments: payments || [],
    };
  } catch (error) {
    console.error("Error in getFeeCollectionStats:", error);
    throw error;
  }
}

/**
 * Get next receipt number
 * @param schoolId - School ID
 * @returns Next receipt number
 */
export async function getNextReceiptNumber(schoolId: string) {
  try {
    const supabase = createClient();

    // Get the latest receipt number
    const { data, error } = await supabase
      .from("fee_payments")
      .select("receipt_number")
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false })
      .limit(1);

    if (error) throw error;

    if (!data || data.length === 0) {
      // First receipt
      return "REC-0001";
    }

    // Extract number from last receipt
    const lastReceipt = data[0].receipt_number;
    const match = lastReceipt.match(/\d+$/);

    if (match) {
      const lastNumber = parseInt(match[0]);
      const nextNumber = lastNumber + 1;
      return `REC-${nextNumber.toString().padStart(4, "0")}`;
    }

    return "REC-0001";
  } catch (error) {
    console.error("Error in getNextReceiptNumber:", error);
    throw error;
  }
}

/**
 * Update fee payment
 * @param paymentId - Payment ID
 * @param updateData - Data to update
 * @returns Updated fee payment
 */
export async function updateFeePayment(
  paymentId: string,
  updateData: Partial<CreateFeePaymentData>
) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("fee_payments")
      .update(updateData)
      .eq("id", paymentId)
      .select()
      .single();

    if (error) {
      console.error("Error updating fee payment:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in updateFeePayment:", error);
    throw error;
  }
}

/**
 * Delete fee payment
 * @param paymentId - Payment ID
 * @returns Deleted fee payment
 */
export async function deleteFeePayment(paymentId: string) {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("fee_payments")
      .delete()
      .eq("id", paymentId)
      .select()
      .single();

    if (error) {
      console.error("Error deleting fee payment:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error in deleteFeePayment:", error);
    throw error;
  }
}

/**
 * Get monthly fee collection for charts
 * @param schoolId - School ID
 * @param year - Year
 * @returns Array of monthly collections
 */
export async function getMonthlyFeeCollection(schoolId: string, year: number) {
  try {
    const supabase = createClient();

    const { data: payments, error } = await supabase
      .from("fee_payments")
      .select("*")
      .eq("school_id", schoolId)
      .gte("payment_date", `${year}-01-01`)
      .lte("payment_date", `${year}-12-31`);

    if (error) throw error;

    // Group by month
    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const monthPayments =
        payments?.filter((p) => {
          const paymentMonth = new Date(p.payment_date).getMonth() + 1;
          return paymentMonth === month;
        }) || [];

      const totalAmount = monthPayments.reduce(
        (sum, p) => sum + p.amount_paid,
        0
      );

      return {
        month,
        monthName: new Date(year, i, 1).toLocaleString("default", {
          month: "short",
        }),
        totalAmount,
        transactionCount: monthPayments.length,
      };
    });

    return monthlyData;
  } catch (error) {
    console.error("Error in getMonthlyFeeCollection:", error);
    throw error;
  }
}
