"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { User, GraduationCap, BookOpen, MapPin, FileText, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "react-hot-toast";
import { generateEmployeeId } from "@/lib/utils";
import { createTeacher } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";

// Form validation schema
const teacherSchema = z.object({
  // Step 1: Personal Details
  first_name: z.string().min(2, "First name must be at least 2 characters"),
  last_name: z.string().min(2, "Last name must be at least 2 characters"),
  date_of_birth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["Male", "Female", "Other"]),
  blood_group: z.string().optional(),
  aadhar_number: z.string().regex(/^\d{12}$/, "Aadhar must be 12 digits").optional().or(z.literal("")),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Please enter a valid Indian phone number"),
  email: z.string().email("Please enter a valid email"),
  emergency_contact: z.string().regex(/^[6-9]\d{9}$/, "Please enter a valid Indian phone number"),

  // Step 2: Professional Details
  employee_id: z.string().min(1, "Employee ID is required"),
  joining_date: z.string().min(1, "Joining date is required"),
  qualification: z.string().min(1, "Qualification is required"),
  specialization: z.string().min(1, "Specialization is required"),
  experience_years: z.string().min(1, "Experience is required"),
  department: z.string().min(1, "Department is required"),
  employment_type: z.enum(["Permanent", "Contract", "Part-time"]),
  designation: z.string().min(1, "Designation is required"),
  previous_school: z.string().optional(),

  // Step 3: Subjects & Classes
  subjects: z.string().min(1, "At least one subject is required"),
  classes_assigned: z.string().min(1, "At least one class is required"),
  is_class_teacher: z.boolean().optional(),
  class_teacher_of: z.string().optional(),

  // Step 4: Address
  permanent_address: z.string().min(10, "Address must be at least 10 characters"),
  current_address: z.string().min(10, "Address must be at least 10 characters"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(1, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be 6 digits"),

  // Step 5: Bank & Documents
  bank_name: z.string().min(1, "Bank name is required"),
  account_number: z.string().min(9, "Account number is required"),
  ifsc_code: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code"),
  pan_number: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number").optional().or(z.literal("")),
});

type TeacherFormData = z.infer<typeof teacherSchema>;

const steps = [
  { id: 1, name: "Personal Details", icon: User },
  { id: 2, name: "Professional", icon: GraduationCap },
  { id: 3, name: "Subjects & Classes", icon: BookOpen },
  { id: 4, name: "Address", icon: MapPin },
  { id: 5, name: "Bank & Documents", icon: FileText },
];

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu and Kashmir", "Ladakh"
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const DEPARTMENTS = ["Science", "Mathematics", "English", "Hindi", "Social Science", "Computer Science", "Commerce", "Languages", "Arts", "Physical Education"];
const SUBJECTS = ["Physics", "Chemistry", "Biology", "Mathematics", "English", "Hindi", "History", "Geography", "Computer Science", "Economics", "Accountancy", "Business Studies", "Physical Education"];
const CLASSES = ["Nursery", "LKG", "UKG", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"];

export default function AddTeacherPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
    setValue,
    watch,
  } = useForm<TeacherFormData>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      employee_id: generateEmployeeId(),
      is_class_teacher: false,
    },
  });

  const watchIsClassTeacher = watch("is_class_teacher");

  const onSubmit = async (data: TeacherFormData) => {
    try {
      setIsSubmitting(true);

      // Get current user and school_id
      const user = await getCurrentUser();
      if (!user?.profile?.school_id) {
        toast.error("School ID not found. Please contact administrator.");
        return;
      }

      const schoolId = user.profile.school_id;

      // Transform form data to match database schema
      const teacherData = {
        school_id: schoolId,
        employee_id: data.employee_id,  // Original field (required by database)
        employee_code: data.employee_id,  // New field (for consistency)
        first_name: data.first_name,
        last_name: data.last_name,
        date_of_birth: data.date_of_birth,
        gender: data.gender,
        blood_group: data.blood_group || undefined,
        aadhar_number: data.aadhar_number || undefined,
        phone: data.phone,
        email: data.email,
        emergency_phone: data.emergency_contact,
        qualification: data.qualification,
        specialization: data.specialization,
        experience_years: parseInt(data.experience_years),
        department: data.department,
        designation: data.designation,
        joining_date: data.joining_date,
        address: data.permanent_address,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        bank_account: data.account_number,
        ifsc_code: data.ifsc_code,
        is_active: true,
      };

      // Save to Supabase
      await createTeacher(teacherData);

      toast.success("Teacher added successfully!");
      router.push("/teachers");
    } catch (error: any) {
      console.error("Error adding teacher:", error);
      toast.error(error.message || "Failed to add teacher. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = async () => {
    let fieldsToValidate: (keyof TeacherFormData)[] = [];

    switch (currentStep) {
      case 1:
        fieldsToValidate = ["first_name", "last_name", "date_of_birth", "gender", "phone", "email", "emergency_contact"];
        break;
      case 2:
        fieldsToValidate = ["employee_id", "joining_date", "qualification", "specialization", "experience_years", "department", "employment_type", "designation"];
        break;
      case 3:
        fieldsToValidate = ["subjects", "classes_assigned"];
        break;
      case 4:
        fieldsToValidate = ["permanent_address", "current_address", "city", "state", "pincode"];
        break;
    }

    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Add New Teacher</h1>
        <p className="text-gray-500 mt-1">Fill in the teacher information in multiple steps</p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                    currentStep > step.id
                      ? "bg-success border-success text-white"
                      : currentStep === step.id
                      ? "bg-primary border-primary text-white"
                      : "bg-white border-gray-300 text-gray-400"
                  }`}
                >
                  {currentStep > step.id ? (
                    <Check className="h-6 w-6" />
                  ) : (
                    <step.icon className="h-6 w-6" />
                  )}
                </div>
                <div
                  className={`mt-2 text-sm font-medium ${
                    currentStep >= step.id ? "text-gray-900" : "text-gray-400"
                  }`}
                >
                  {step.name}
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-1 mx-2 transition-all ${
                    currentStep > step.id ? "bg-success" : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg border border-gray-200 p-6">
        {/* Step 1: Personal Details */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Personal Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="first_name">
                  First Name <span className="text-destructive">*</span>
                </Label>
                <Input id="first_name" {...register("first_name")} />
                {errors.first_name && (
                  <p className="text-destructive text-sm mt-1">{errors.first_name.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="last_name">
                  Last Name <span className="text-destructive">*</span>
                </Label>
                <Input id="last_name" {...register("last_name")} />
                {errors.last_name && (
                  <p className="text-destructive text-sm mt-1">{errors.last_name.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="date_of_birth">
                  Date of Birth <span className="text-destructive">*</span>
                </Label>
                <Input id="date_of_birth" type="date" {...register("date_of_birth")} />
                {errors.date_of_birth && (
                  <p className="text-destructive text-sm mt-1">{errors.date_of_birth.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="gender">
                  Gender <span className="text-destructive">*</span>
                </Label>
                <select
                  id="gender"
                  {...register("gender")}
                  className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {errors.gender && (
                  <p className="text-destructive text-sm mt-1">{errors.gender.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="blood_group">Blood Group</Label>
                <select
                  id="blood_group"
                  {...register("blood_group")}
                  className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select Blood Group</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="aadhar_number">Aadhar Number</Label>
                <Input
                  id="aadhar_number"
                  placeholder="123456789012"
                  maxLength={12}
                  {...register("aadhar_number")}
                />
                {errors.aadhar_number && (
                  <p className="text-destructive text-sm mt-1">{errors.aadhar_number.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="phone">
                  Phone Number <span className="text-destructive">*</span>
                </Label>
                <Input id="phone" placeholder="9876543210" maxLength={10} {...register("phone")} />
                {errors.phone && <p className="text-destructive text-sm mt-1">{errors.phone.message}</p>}
              </div>

              <div>
                <Label htmlFor="email">
                  Email <span className="text-destructive">*</span>
                </Label>
                <Input id="email" type="email" placeholder="teacher@school.com" {...register("email")} />
                {errors.email && <p className="text-destructive text-sm mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <Label htmlFor="emergency_contact">
                  Emergency Contact <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="emergency_contact"
                  placeholder="9876543210"
                  maxLength={10}
                  {...register("emergency_contact")}
                />
                {errors.emergency_contact && (
                  <p className="text-destructive text-sm mt-1">{errors.emergency_contact.message}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Professional Details */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Professional Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="employee_id">
                  Employee ID <span className="text-destructive">*</span>
                </Label>
                <Input id="employee_id" {...register("employee_id")} readOnly className="bg-gray-50" />
                <p className="text-xs text-gray-500 mt-1">Auto-generated</p>
              </div>

              <div>
                <Label htmlFor="joining_date">
                  Joining Date <span className="text-destructive">*</span>
                </Label>
                <Input id="joining_date" type="date" {...register("joining_date")} />
                {errors.joining_date && (
                  <p className="text-destructive text-sm mt-1">{errors.joining_date.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="qualification">
                  Highest Qualification <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="qualification"
                  placeholder="e.g., M.Sc. Physics, B.Ed."
                  {...register("qualification")}
                />
                {errors.qualification && (
                  <p className="text-destructive text-sm mt-1">{errors.qualification.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="specialization">
                  Specialization <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="specialization"
                  placeholder="e.g., Physics, Mathematics"
                  {...register("specialization")}
                />
                {errors.specialization && (
                  <p className="text-destructive text-sm mt-1">{errors.specialization.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="experience_years">
                  Total Experience (Years) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="experience_years"
                  type="number"
                  min="0"
                  placeholder="e.g., 5"
                  {...register("experience_years")}
                />
                {errors.experience_years && (
                  <p className="text-destructive text-sm mt-1">{errors.experience_years.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="department">
                  Department <span className="text-destructive">*</span>
                </Label>
                <select
                  id="department"
                  {...register("department")}
                  className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {errors.department && (
                  <p className="text-destructive text-sm mt-1">{errors.department.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="employment_type">
                  Employment Type <span className="text-destructive">*</span>
                </Label>
                <select
                  id="employment_type"
                  {...register("employment_type")}
                  className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select Type</option>
                  <option value="Permanent">Permanent</option>
                  <option value="Contract">Contract</option>
                  <option value="Part-time">Part-time</option>
                </select>
                {errors.employment_type && (
                  <p className="text-destructive text-sm mt-1">{errors.employment_type.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="designation">
                  Designation <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="designation"
                  placeholder="e.g., PGT, TGT, PRT, Vice Principal"
                  {...register("designation")}
                />
                {errors.designation && (
                  <p className="text-destructive text-sm mt-1">{errors.designation.message}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="previous_school">Previous School/Organization</Label>
                <Input
                  id="previous_school"
                  placeholder="Previous employment (if any)"
                  {...register("previous_school")}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Subjects & Classes */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Subject & Class Assignment</h2>

            <div className="space-y-4">
              <div>
                <Label htmlFor="subjects">
                  Subjects to Teach <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="subjects"
                  placeholder="e.g., Physics, Chemistry (comma separated)"
                  {...register("subjects")}
                />
                <p className="text-xs text-gray-500 mt-1">Enter subjects separated by commas</p>
                {errors.subjects && (
                  <p className="text-destructive text-sm mt-1">{errors.subjects.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="classes_assigned">
                  Classes Assigned <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="classes_assigned"
                  placeholder="e.g., 10-A, 10-B, 11-A (comma separated)"
                  {...register("classes_assigned")}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter class-sections separated by commas (e.g., 10-A, 11-B)
                </p>
                {errors.classes_assigned && (
                  <p className="text-destructive text-sm mt-1">{errors.classes_assigned.message}</p>
                )}
              </div>

              <div className="flex items-center gap-2 p-4 bg-gray-50 rounded-md">
                <input
                  type="checkbox"
                  id="is_class_teacher"
                  {...register("is_class_teacher")}
                  className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
                <Label htmlFor="is_class_teacher" className="cursor-pointer mb-0">
                  Is Class Teacher?
                </Label>
              </div>

              {watchIsClassTeacher && (
                <div>
                  <Label htmlFor="class_teacher_of">Class Teacher Of</Label>
                  <select
                    id="class_teacher_of"
                    {...register("class_teacher_of")}
                    className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">Select Class-Section</option>
                    {CLASSES.map((cls) =>
                      ["A", "B", "C"].map((sec) => (
                        <option key={`${cls}-${sec}`} value={`${cls}-${sec}`}>
                          {cls}-{sec}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 4: Address */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Address Information</h2>

            <div className="space-y-4">
              <div>
                <Label htmlFor="permanent_address">
                  Permanent Address <span className="text-destructive">*</span>
                </Label>
                <textarea
                  id="permanent_address"
                  {...register("permanent_address")}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px]"
                  placeholder="Enter full permanent address"
                />
                {errors.permanent_address && (
                  <p className="text-destructive text-sm mt-1">{errors.permanent_address.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="current_address">
                  Current Address <span className="text-destructive">*</span>
                </Label>
                <textarea
                  id="current_address"
                  {...register("current_address")}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px]"
                  placeholder="Enter current residential address"
                />
                {errors.current_address && (
                  <p className="text-destructive text-sm mt-1">{errors.current_address.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city">
                    City <span className="text-destructive">*</span>
                  </Label>
                  <Input id="city" {...register("city")} />
                  {errors.city && <p className="text-destructive text-sm mt-1">{errors.city.message}</p>}
                </div>

                <div>
                  <Label htmlFor="state">
                    State <span className="text-destructive">*</span>
                  </Label>
                  <select
                    id="state"
                    {...register("state")}
                    className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">Select State</option>
                    {INDIAN_STATES.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                  {errors.state && <p className="text-destructive text-sm mt-1">{errors.state.message}</p>}
                </div>

                <div>
                  <Label htmlFor="pincode">
                    Pincode <span className="text-destructive">*</span>
                  </Label>
                  <Input id="pincode" placeholder="123456" maxLength={6} {...register("pincode")} />
                  {errors.pincode && <p className="text-destructive text-sm mt-1">{errors.pincode.message}</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Bank & Documents */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Bank Details & Documents</h2>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bank_name">
                    Bank Name <span className="text-destructive">*</span>
                  </Label>
                  <Input id="bank_name" placeholder="e.g., State Bank of India" {...register("bank_name")} />
                  {errors.bank_name && (
                    <p className="text-destructive text-sm mt-1">{errors.bank_name.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="account_number">
                    Account Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="account_number"
                    placeholder="Account number"
                    {...register("account_number")}
                  />
                  {errors.account_number && (
                    <p className="text-destructive text-sm mt-1">{errors.account_number.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="ifsc_code">
                    IFSC Code <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="ifsc_code"
                    placeholder="e.g., SBIN0001234"
                    maxLength={11}
                    {...register("ifsc_code")}
                  />
                  {errors.ifsc_code && (
                    <p className="text-destructive text-sm mt-1">{errors.ifsc_code.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="pan_number">PAN Number</Label>
                  <Input
                    id="pan_number"
                    placeholder="e.g., ABCDE1234F"
                    maxLength={10}
                    {...register("pan_number")}
                  />
                  {errors.pan_number && (
                    <p className="text-destructive text-sm mt-1">{errors.pan_number.message}</p>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                <h3 className="font-medium text-gray-900 mb-3">Required Documents</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Aadhar Card (Uploaded in documents section)</li>
                  <li>• PAN Card (If applicable)</li>
                  <li>• Educational Certificates (Degree, B.Ed., etc.)</li>
                  <li>• Experience Certificates (Previous schools)</li>
                  <li>• Passport Size Photo</li>
                  <li>• Police Verification Certificate</li>
                </ul>
                <p className="text-xs text-gray-500 mt-3">
                  Documents can be uploaded after teacher creation from the profile page.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
          <div>
            {currentStep > 1 && (
              <Button type="button" variant="outline" onClick={prevStep}>
                Previous
              </Button>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/teachers")}
            >
              Cancel
            </Button>

            {currentStep < 5 ? (
              <Button type="button" onClick={nextStep} className="bg-primary hover:bg-primary/90">
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                className="bg-success hover:bg-success/90"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Adding Teacher..." : "Add Teacher"}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
