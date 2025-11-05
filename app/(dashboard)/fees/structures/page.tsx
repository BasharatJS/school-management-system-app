"use client";

import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Copy, IndianRupee, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import toast from "react-hot-toast";
import { getCurrentUser } from "@/lib/auth";
import { getFeeStructures, createFeeStructure, deleteFeeStructure } from "@/lib/queries/fees";
import { getClasses } from "@/lib/queries/classes";

interface FeeStructure {
  id: string;
  school_id: string;
  class_id: string;
  academic_year: string;
  fee_type: string;
  amount: number;
  frequency: string;
  due_day: number | null;
  is_mandatory: boolean;
  created_at: string;
  classes?: {
    id: string;
    name: string;
  };
}

export default function FeeStructuresPage() {
  const [loading, setLoading] = useState(true);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [classes, setClasses] = useState<any[]>([]);
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [formClassId, setFormClassId] = useState("");
  const [formFeeType, setFormFeeType] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formFrequency, setFormFrequency] = useState("One-time");
  const [formDueDay, setFormDueDay] = useState("");
  const [formIsMandatory, setFormIsMandatory] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Dropdown state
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
    initializePage();
  }, []);

  useEffect(() => {
    if (schoolId) {
      loadFeeStructures();
    }
  }, [schoolId, selectedClass]);

  const initializePage = async () => {
    try {
      setLoading(true);
      const user = await getCurrentUser();
      if (!user?.profile?.school_id) {
        toast.error("School ID not found");
        return;
      }

      setSchoolId(user.profile.school_id);

      // Load classes
      const classesData = await getClasses(user.profile.school_id);
      setClasses(classesData);
    } catch (error: any) {
      console.error("Error initializing page:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const loadFeeStructures = async () => {
    if (!schoolId) return;

    try {
      const classId = selectedClass === "all" ? undefined : selectedClass;
      const data = await getFeeStructures(schoolId, classId);
      setFeeStructures(data);
    } catch (error: any) {
      console.error("Error loading fee structures:", error);
      toast.error("Failed to load fee structures");
    }
  };

  const handleAddFeeStructure = async () => {
    if (!formFeeType.trim()) {
      toast.error("Please enter fee type");
      return;
    }

    if (!formAmount || parseFloat(formAmount) <= 0) {
      toast.error("Please enter valid amount");
      return;
    }

    if (!formClassId) {
      toast.error("Please select a class");
      return;
    }

    try {
      setSubmitting(true);

      const currentYear = new Date().getFullYear();
      const academicYear = `${currentYear}-${currentYear + 1}`;

      await createFeeStructure({
        school_id: schoolId!,
        class_id: formClassId,
        fee_type: formFeeType,
        amount: parseFloat(formAmount),
        academic_year: academicYear,
        frequency: formFrequency,
        due_day: formDueDay ? parseInt(formDueDay) : undefined,
        is_mandatory: formIsMandatory,
      });

      toast.success("Fee structure added successfully!");

      // Reset form
      setFormClassId("");
      setFormFeeType("");
      setFeeTypeSearch("");
      setFormAmount("");
      setFormFrequency("One-time");
      setFormDueDay("");
      setFormIsMandatory(true);
      setShowAddModal(false);

      // Reload
      await loadFeeStructures();
    } catch (error: any) {
      console.error("Error adding fee structure:", error);
      toast.error(error.message || "Failed to add fee structure");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteFeeStructure = async (id: string, feeType: string) => {
    if (!confirm(`Are you sure you want to delete ${feeType}?`)) {
      return;
    }

    try {
      await deleteFeeStructure(id);
      toast.success("Fee structure deleted successfully");
      await loadFeeStructures();
    } catch (error: any) {
      console.error("Error deleting fee structure:", error);
      toast.error("Failed to delete fee structure");
    }
  };

  // Group fee structures by class
  const groupedFees = feeStructures.reduce((acc, fee) => {
    const className = fee.classes?.name || "Unknown";
    if (!acc[className]) {
      acc[className] = [];
    }
    acc[className].push(fee);
    return acc;
  }, {} as Record<string, FeeStructure[]>);

  // Loading state
  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-gray-600">Loading fee structures...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Fee Structures</h1>
          <p className="text-gray-500 mt-1">Manage fee structures for all classes</p>
        </div>
        <Button onClick={() => setShowAddModal(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Fee Structure
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex items-center gap-4">
          <Label>Filter by Class:</Label>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-3 py-2 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Classes</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name}
              </option>
            ))}
          </select>
          <Badge variant="outline" className="ml-auto">
            {feeStructures.length} fee structure(s)
          </Badge>
        </div>
      </div>

      {/* Fee Structures by Class */}
      {Object.keys(groupedFees).length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Fee Structures Found</h3>
          <p className="text-gray-600 mb-4">Get started by adding your first fee structure</p>
          <Button onClick={() => setShowAddModal(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Fee Structure
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedFees).map(([className, fees]) => (
            <div key={className} className="bg-white rounded-lg border border-gray-200">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-900">{className}</h2>
                <p className="text-sm text-gray-500">{fees.length} fee structure(s)</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fee Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Frequency
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Due Day
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mandatory
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {fees.map((fee) => (
                      <tr key={fee.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{fee.fee_type}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">₹{fee.amount.toLocaleString()}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant="outline">{fee.frequency}</Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{fee.due_day || "N/A"}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {fee.is_mandatory ? (
                            <Badge className="bg-green-100 text-green-800">Yes</Badge>
                          ) : (
                            <Badge variant="outline">No</Badge>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost">
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDeleteFeeStructure(fee.id, fee.fee_type)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Fee Structure Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Add Fee Structure</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Academic Year {new Date().getFullYear()}-{new Date().getFullYear() + 1}
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Plus className="h-5 w-5 rotate-45" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div>
                <Label htmlFor="classId">
                  Class <span className="text-red-500">*</span>
                </Label>
                <select
                  id="classId"
                  value={formClassId}
                  onChange={(e) => setFormClassId(e.target.value)}
                  disabled={submitting}
                  className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select Class</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>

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
                    setFormFeeType(e.target.value);
                    setShowFeeTypeDropdown(true);
                  }}
                  onFocus={() => setShowFeeTypeDropdown(true)}
                  disabled={submitting}
                  autoComplete="off"
                />

                {/* Dropdown */}
                {showFeeTypeDropdown && !submitting && (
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
                                setFormFeeType(type);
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
                                  setFormFeeType(feeTypeSearch);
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
                                setFormFeeType(feeTypeSearch);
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
                <Label htmlFor="amount">
                  Amount (₹) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g., 5000"
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div>
                <Label htmlFor="frequency">Frequency</Label>
                <select
                  id="frequency"
                  value={formFrequency}
                  onChange={(e) => setFormFrequency(e.target.value)}
                  disabled={submitting}
                  className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="One-time">One-time</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Annually">Annually</option>
                </select>
              </div>

              <div>
                <Label htmlFor="dueDay">Due Day of Month (Optional)</Label>
                <Input
                  id="dueDay"
                  type="number"
                  min="1"
                  max="31"
                  placeholder="e.g., 10 (for 10th of every month)"
                  value={formDueDay}
                  onChange={(e) => setFormDueDay(e.target.value)}
                  disabled={submitting}
                />
                <p className="text-xs text-gray-500 mt-1">Enter day of month (1-31) when fee is due</p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isMandatory"
                  checked={formIsMandatory}
                  onChange={(e) => setFormIsMandatory(e.target.checked)}
                  disabled={submitting}
                  className="w-4 h-4 text-primary rounded focus:ring-2 focus:ring-primary"
                />
                <Label htmlFor="isMandatory" className="cursor-pointer">
                  This fee is mandatory
                </Label>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 p-6 border-t border-gray-200">
              <Button onClick={handleAddFeeStructure} disabled={submitting} className="flex-1">
                {submitting ? (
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
              <Button variant="outline" onClick={() => setShowAddModal(false)} disabled={submitting}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
