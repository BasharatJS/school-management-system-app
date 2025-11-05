"use client";

import { useState, useEffect } from "react";
import { Search, IndianRupee, Printer, Check, Loader2, AlertTriangle, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { toast } from "react-hot-toast";
import { getCurrentUser } from "@/lib/auth";
import {
  getFeeStructures,
  createFeePayment,
  getNextReceiptNumber,
  getStudentFeeSummary,
  createFeeStructure
} from "@/lib/queries/fees";
import { createClient } from "@/lib/supabase/client";

interface FeeItem {
  id: string;
  name: string;
  amount: number;
  selected: boolean;
}

export default function FeeCollectionPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [studentLoaded, setStudentLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Student data
  const [student, setStudent] = useState<any>(null);
  const [feeSummary, setFeeSummary] = useState<any>(null);

  // Fee items
  const [feeItems, setFeeItems] = useState<FeeItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [lateFee, setLateFee] = useState(0);
  const [paymentMode, setPaymentMode] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [remarks, setRemarks] = useState("");

  // Add Fee Structure Modal state
  const [showFeeModal, setShowFeeModal] = useState(false);
  const [newFeeType, setNewFeeType] = useState("");
  const [newFeeAmount, setNewFeeAmount] = useState("");
  const [newFeeFrequency, setNewFeeFrequency] = useState("One-time");
  const [newFeeDueDay, setNewFeeDueDay] = useState("");
  const [newFeeIsMandatory, setNewFeeIsMandatory] = useState(true);
  const [addingFee, setAddingFee] = useState(false);

  // Dropdown state for fee type
  const [showFeeTypeDropdown, setShowFeeTypeDropdown] = useState(false);
  const [feeTypeSearch, setFeeTypeSearch] = useState("");

  // Common fee types
  const commonFeeTypes = [
    "Tuition Fee",
    "Admission Fee",
    "Transport Fee",
    "Lab Fee",
    "Library Fee",
    "Sports Fee",
    "Exam Fee",
    "Computer Fee",
    "Activity Fee",
    "Development Fee",
    "Annual Fee",
    "Registration Fee",
    "Uniform Fee",
    "Book Fee",
    "Hostel Fee",
    "Mess Fee",
    "Medical Fee",
    "Insurance Fee",
  ];

  // Get filtered fee types based on search
  const filteredFeeTypes = commonFeeTypes.filter((type) =>
    type.toLowerCase().includes(feeTypeSearch.toLowerCase())
  );

  useEffect(() => {
    initializeUser();
  }, []);

  const initializeUser = async () => {
    try {
      const user = await getCurrentUser();
      if (user?.profile?.school_id) {
        setSchoolId(user.profile.school_id);
        setCurrentUserId(user.id);
      }
    } catch (error) {
      console.error("Error initializing user:", error);
      toast.error("Failed to load user data");
    }
  };

  const loadStudent = async () => {
    if (!searchTerm.trim()) {
      toast.error("Please enter admission number or student code");
      return;
    }

    if (!schoolId) {
      toast.error("School ID not found");
      return;
    }

    try {
      setLoading(true);
      const supabase = createClient();

      // Search for student by admission number or name
      let students: any[] | null = null;
      let error = null;

      // First try: Search by admission number
      const { data: admissionSearch, error: admissionError } = await supabase
        .from("students")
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
        .eq("is_active", true)
        .eq("admission_number", searchTerm)
        .limit(1);

      if (admissionSearch && admissionSearch.length > 0) {
        // Fetch profile data if user_id exists
        if (admissionSearch[0].user_id) {
          const { data: profileData } = await supabase
            .from("profiles")
            .select("first_name, last_name")
            .eq("id", admissionSearch[0].user_id)
            .single();

          admissionSearch[0].profiles = profileData;
        }
        students = admissionSearch;
      } else {
        // Second try: Search by student name directly in students table
        const { data: studentsByName } = await supabase
          .from("students")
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
          .eq("is_active", true)
          .or(`first_name.ilike.%${searchTerm}%,last_name.ilike.%${searchTerm}%`)
          .limit(1);

        if (studentsByName && studentsByName.length > 0) {
          // Fetch profile data if user_id exists
          if (studentsByName[0].user_id) {
            const { data: profileData } = await supabase
              .from("profiles")
              .select("first_name, last_name")
              .eq("id", studentsByName[0].user_id)
              .single();

            studentsByName[0].profiles = profileData;
          }
          students = studentsByName;
        }
      }

      if (admissionError) error = admissionError;

      if (!students || students.length === 0) {
        toast.error("Student not found");
        return;
      }

      const foundStudent = students[0];
      setStudent(foundStudent);

      // Get current academic year (you can make this dynamic)
      const currentYear = new Date().getFullYear();
      const academicYear = `${currentYear}-${currentYear + 1}`;

      // Get fee summary for student
      const summary = await getStudentFeeSummary(foundStudent.id, academicYear);
      setFeeSummary(summary);

      // Convert fee structures to fee items
      const items: FeeItem[] = summary.feeStructures.map((fs: any) => {
        // Check if already paid
        const alreadyPaid = summary.payments.some(
          (p: any) => p.fee_structure_id === fs.id
        );

        return {
          id: fs.id,
          name: fs.fee_type,
          amount: fs.amount,
          selected: false,
        };
      });

      setFeeItems(items);
      setStudentLoaded(true);

      if (items.length === 0) {
        toast.error("No fee structures found for this student's class");
      } else {
        toast.success("Student loaded successfully");
      }
    } catch (error: any) {
      console.error("Error loading student:", error);
      toast.error(error.message || "Failed to load student");
    } finally {
      setLoading(false);
    }
  };

  const toggleFeeItem = (id: string) => {
    setFeeItems(feeItems.map(item =>
      item.id === id ? { ...item, selected: !item.selected } : item
    ));
  };

  const selectedTotal = feeItems
    .filter(item => item.selected)
    .reduce((sum, item) => sum + item.amount, 0);

  const finalAmount = selectedTotal + lateFee - discount;

  const collectFee = async () => {
    if (selectedTotal === 0) {
      toast.error("Please select at least one fee item");
      return;
    }

    if (!paymentMode) {
      toast.error("Please select payment mode");
      return;
    }

    if (!schoolId || !currentUserId || !student) {
      toast.error("Required data not found");
      return;
    }

    try {
      setSubmitting(true);

      // Get next receipt number
      const receiptNo = await getNextReceiptNumber(schoolId);

      // Get selected fee items
      const selectedFees = feeItems.filter(item => item.selected);

      // Create fee payment records for each selected fee
      for (const fee of selectedFees) {
        const paymentData = {
          school_id: schoolId,
          student_id: student.id,
          fee_structure_id: fee.id,
          amount_paid: fee.amount,
          discount: discount / selectedFees.length, // Distribute discount equally
          late_fee: lateFee / selectedFees.length, // Distribute late fee equally
          payment_mode: paymentMode as any,
          payment_date: new Date().toISOString().split('T')[0],
          transaction_id: transactionId || undefined,
          receipt_number: receiptNo,
          remarks: remarks || undefined,
          collected_by: currentUserId,
        };

        await createFeePayment(paymentData);
      }

      toast.success(`Fee collected successfully! Receipt No: ${receiptNo}`);

      // Reset form
      setFeeItems(feeItems.map(item => ({ ...item, selected: false })));
      setDiscount(0);
      setLateFee(0);
      setPaymentMode("");
      setTransactionId("");
      setRemarks("");

      // Reload student fee summary
      const currentYear = new Date().getFullYear();
      const academicYear = `${currentYear}-${currentYear + 1}`;
      const summary = await getStudentFeeSummary(student.id, academicYear);
      setFeeSummary(summary);
    } catch (error: any) {
      console.error("Error collecting fee:", error);
      toast.error(error.message || "Failed to collect fee");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddFeeStructure = async () => {
    if (!newFeeType.trim()) {
      toast.error("Please enter fee type");
      return;
    }

    if (!newFeeAmount || parseFloat(newFeeAmount) <= 0) {
      toast.error("Please enter valid amount");
      return;
    }

    if (!schoolId || !student?.class_id) {
      toast.error("Required data not found");
      return;
    }

    try {
      setAddingFee(true);

      const currentYear = new Date().getFullYear();
      const academicYear = `${currentYear}-${currentYear + 1}`;

      await createFeeStructure({
        school_id: schoolId,
        class_id: student.class_id,
        fee_type: newFeeType,
        amount: parseFloat(newFeeAmount),
        academic_year: academicYear,
        frequency: newFeeFrequency,
        due_day: newFeeDueDay ? parseInt(newFeeDueDay) : undefined,
        is_mandatory: newFeeIsMandatory,
      });

      toast.success("Fee structure added successfully!");

      // Reset form
      setNewFeeType("");
      setFeeTypeSearch("");
      setNewFeeAmount("");
      setNewFeeFrequency("One-time");
      setNewFeeDueDay("");
      setNewFeeIsMandatory(true);
      setShowFeeModal(false);

      // Reload student fee summary
      const summary = await getStudentFeeSummary(student.id, academicYear);
      setFeeSummary(summary);

      // Reload fee items
      const items: FeeItem[] = summary.feeStructures.map((fs: any) => ({
        id: fs.id,
        name: fs.fee_type,
        amount: fs.amount,
        selected: false,
      }));

      setFeeItems(items);
    } catch (error: any) {
      console.error("Error adding fee structure:", error);
      toast.error(error.message || "Failed to add fee structure");
    } finally {
      setAddingFee(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Fee Collection</h1>
        <p className="text-gray-500 mt-1">Collect fees from students and generate receipts</p>
      </div>

      {/* Search Student */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <Label htmlFor="search" className="mb-2 block">
          Search Student
        </Label>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              id="search"
              type="text"
              placeholder="Enter admission number or student code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && !loading && loadStudent()}
              className="pl-10"
              disabled={loading}
            />
          </div>
          <Button onClick={loadStudent} className="bg-primary hover:bg-primary/90" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
            {loading ? "Searching..." : "Search"}
          </Button>
        </div>
      </div>

      {/* Student Info & Fee Collection */}
      {studentLoaded && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Student Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Student Information</h3>

              <div className="flex items-center gap-4 mb-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-primary text-white text-xl">
                    {(() => {
                      // Try to get name from profiles first, then from student directly
                      const firstName = student.profiles?.first_name || student.first_name || "";
                      const lastName = student.profiles?.last_name || student.last_name || "";
                      return getInitials(`${firstName} ${lastName}`.trim() || student.admission_number);
                    })()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-gray-900">
                    {(() => {
                      // Try to get name from profiles first, then from student directly
                      const firstName = student.profiles?.first_name || student.first_name || "";
                      const lastName = student.profiles?.last_name || student.last_name || "";
                      return `${firstName} ${lastName}`.trim() || student.admission_number;
                    })()}
                  </p>
                  <p className="text-sm text-gray-500">{student.admission_number}</p>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500">Class-Section</p>
                  <p className="text-sm font-medium text-gray-900">
                    {student.classes?.name || "N/A"}-{student.section || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Roll Number</p>
                  <p className="text-sm font-medium text-gray-900">{student.roll_number || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Father's Name</p>
                  <p className="text-sm font-medium text-gray-900">{student.father_name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Phone Number</p>
                  <p className="text-sm font-medium text-gray-900">{student.father_phone || "N/A"}</p>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-gray-600">Total Fees</p>
                  <p className="text-sm font-medium text-gray-900">
                    ₹{feeSummary?.totalFee?.toLocaleString() || 0}
                  </p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm text-gray-600">Paid</p>
                  <p className="text-sm font-medium text-success">
                    ₹{feeSummary?.totalPaid?.toLocaleString() || 0}
                  </p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-semibold text-gray-900">Pending</p>
                  <p className="text-sm font-semibold text-destructive">
                    ₹{feeSummary?.pendingAmount?.toLocaleString() || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Fee Collection */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Fee Details</h3>
                {studentLoaded && (
                  <Button
                    onClick={() => setShowFeeModal(true)}
                    size="sm"
                    variant="outline"
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add Fee
                  </Button>
                )}
              </div>

              {/* Fee Items */}
              <div className="space-y-2 mb-6">
                {feeItems.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                    <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600 font-medium mb-2">No Fee Structures Found</p>
                    <p className="text-sm text-gray-500 mb-4">
                      Please add fee structures for {student.classes?.name || "this class"} first
                    </p>
                    <Button onClick={() => setShowFeeModal(true)} size="sm" className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add Fee Structure for {student.classes?.name || "this class"}
                    </Button>
                  </div>
                ) : (
                  feeItems.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${
                        item.selected
                          ? "border-primary bg-primary/5"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => toggleFeeItem(item.id)}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                            item.selected
                              ? "border-primary bg-primary"
                              : "border-gray-300"
                          }`}
                        >
                          {item.selected && <Check className="h-3 w-3 text-white" />}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{item.name}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        ₹{item.amount.toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <Separator className="my-4" />

              {/* Discount and Late Fee */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label htmlFor="discount">Discount (₹)</Label>
                  <Input
                    id="discount"
                    type="number"
                    min="0"
                    value={discount || ""}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="lateFee">Late Fee (₹)</Label>
                  <Input
                    id="lateFee"
                    type="number"
                    min="0"
                    value={lateFee || ""}
                    onChange={(e) => setLateFee(Number(e.target.value))}
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Payment Details */}
              <div className="space-y-4 mb-6">
                <div>
                  <Label htmlFor="paymentMode">
                    Payment Mode <span className="text-destructive">*</span>
                  </Label>
                  <select
                    id="paymentMode"
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">Select Payment Mode</option>
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Online">Online</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>

                {(paymentMode === "UPI" || paymentMode === "Online" || paymentMode === "Bank Transfer" || paymentMode === "Cheque") && (
                  <div>
                    <Label htmlFor="transactionId">Transaction/Cheque Number</Label>
                    <Input
                      id="transactionId"
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="Enter transaction or cheque number"
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="remarks">Remarks (Optional)</Label>
                  <textarea
                    id="remarks"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Add any remarks or notes..."
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary min-h-[60px]"
                  />
                </div>
              </div>

              <Separator className="my-4" />

              {/* Summary */}
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-600">Selected Fees</p>
                    <p className="text-sm font-medium text-gray-900">
                      ₹{selectedTotal.toLocaleString()}
                    </p>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-600">Discount (-)</p>
                      <p className="text-sm font-medium text-success">
                        ₹{discount.toLocaleString()}
                      </p>
                    </div>
                  )}
                  {lateFee > 0 && (
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-600">Late Fee (+)</p>
                      <p className="text-sm font-medium text-destructive">
                        ₹{lateFee.toLocaleString()}
                      </p>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between items-center">
                    <p className="text-base font-semibold text-gray-900">Total Amount</p>
                    <p className="text-xl font-bold text-primary">
                      ₹{finalAmount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  onClick={collectFee}
                  disabled={selectedTotal === 0 || submitting}
                  className="flex-1 bg-success hover:bg-success/90"
                >
                  {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <IndianRupee className="h-4 w-4 mr-2" />}
                  {submitting ? "Processing..." : "Collect Fee & Generate Receipt"}
                </Button>
                <Button variant="outline" disabled>
                  <Printer className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!studentLoaded && (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <IndianRupee className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Student Selected</h3>
          <p className="text-gray-600">
            Please search for a student using admission number or name to collect fees
          </p>
        </div>
      )}

      {/* Add Fee Structure Modal */}
      {showFeeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Add Fee Structure</h2>
                <p className="text-sm text-gray-500 mt-1">
                  For {student?.classes?.name || "this class"} - Academic Year {new Date().getFullYear()}-{new Date().getFullYear() + 1}
                </p>
              </div>
              <button
                onClick={() => setShowFeeModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="relative">
                <Label htmlFor="feeType">
                  Fee Type <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="feeType"
                  placeholder="Search or type fee type..."
                  value={feeTypeSearch}
                  onChange={(e) => {
                    setFeeTypeSearch(e.target.value);
                    setNewFeeType(e.target.value);
                    setShowFeeTypeDropdown(true);
                  }}
                  onFocus={() => setShowFeeTypeDropdown(true)}
                  disabled={addingFee}
                  autoComplete="off"
                />

                {/* Dropdown */}
                {showFeeTypeDropdown && !addingFee && (
                  <>
                    {/* Backdrop to close dropdown */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowFeeTypeDropdown(false)}
                    />

                    <div className="absolute z-20 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                      {filteredFeeTypes.length > 0 ? (
                        <>
                          {filteredFeeTypes.map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => {
                                setNewFeeType(type);
                                setFeeTypeSearch(type);
                                setShowFeeTypeDropdown(false);
                              }}
                              className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm transition-colors"
                            >
                              {type}
                            </button>
                          ))}
                          {feeTypeSearch && !commonFeeTypes.includes(feeTypeSearch) && (
                            <>
                              <div className="border-t border-gray-200 my-1"></div>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewFeeType(feeTypeSearch);
                                  setShowFeeTypeDropdown(false);
                                }}
                                className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-primary font-medium transition-colors"
                              >
                                + Add "{feeTypeSearch}"
                              </button>
                            </>
                          )}
                        </>
                      ) : (
                        <div className="px-4 py-3 text-sm text-gray-500 text-center">
                          {feeTypeSearch ? (
                            <button
                              type="button"
                              onClick={() => {
                                setNewFeeType(feeTypeSearch);
                                setShowFeeTypeDropdown(false);
                              }}
                              className="text-primary font-medium hover:underline"
                            >
                              + Add "{feeTypeSearch}" as custom fee type
                            </button>
                          ) : (
                            "Start typing to search or add custom fee type"
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              <div>
                <Label htmlFor="feeAmount">
                  Amount (₹) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="feeAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g., 5000"
                  value={newFeeAmount}
                  onChange={(e) => setNewFeeAmount(e.target.value)}
                  disabled={addingFee}
                />
              </div>

              <div>
                <Label htmlFor="feeFrequency">Frequency</Label>
                <select
                  id="feeFrequency"
                  value={newFeeFrequency}
                  onChange={(e) => setNewFeeFrequency(e.target.value)}
                  disabled={addingFee}
                  className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="One-time">One-time</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Annually">Annually</option>
                </select>
              </div>

              <div>
                <Label htmlFor="feeDueDay">Due Day of Month (Optional)</Label>
                <Input
                  id="feeDueDay"
                  type="number"
                  min="1"
                  max="31"
                  placeholder="e.g., 10 (for 10th of every month)"
                  value={newFeeDueDay}
                  onChange={(e) => setNewFeeDueDay(e.target.value)}
                  disabled={addingFee}
                />
                <p className="text-xs text-gray-500 mt-1">Enter day of month (1-31) when fee is due</p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="feeIsMandatory"
                  checked={newFeeIsMandatory}
                  onChange={(e) => setNewFeeIsMandatory(e.target.checked)}
                  disabled={addingFee}
                  className="w-4 h-4 text-primary rounded focus:ring-2 focus:ring-primary"
                />
                <Label htmlFor="feeIsMandatory" className="cursor-pointer">
                  This fee is mandatory
                </Label>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 p-6 border-t border-gray-200">
              <Button
                onClick={handleAddFeeStructure}
                disabled={addingFee}
                className="flex-1"
              >
                {addingFee ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Fee Structure
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowFeeModal(false)}
                disabled={addingFee}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
