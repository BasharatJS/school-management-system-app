"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "react-hot-toast";
import { ArrowLeft } from "lucide-react";

// Form validation schema - same as Add Teacher
const teacherSchema = z.object({
  first_name: z.string().min(2, "First name must be at least 2 characters"),
  last_name: z.string().min(2, "Last name must be at least 2 characters"),
  date_of_birth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["Male", "Female", "Other"]),
  blood_group: z.string().optional(),
  aadhar_number: z.string().regex(/^\d{12}$/, "Aadhar must be 12 digits").optional().or(z.literal("")),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Please enter a valid Indian phone number"),
  email: z.string().email("Please enter a valid email"),
  emergency_contact: z.string().regex(/^[6-9]\d{9}$/, "Please enter a valid Indian phone number"),
  employee_id: z.string().min(1, "Employee ID is required"),
  joining_date: z.string().min(1, "Joining date is required"),
  qualification: z.string().min(1, "Qualification is required"),
  specialization: z.string().min(1, "Specialization is required"),
  experience_years: z.string().min(1, "Experience is required"),
  department: z.string().min(1, "Department is required"),
  employment_type: z.enum(["Permanent", "Contract", "Part-time"]),
  designation: z.string().min(1, "Designation is required"),
  previous_school: z.string().optional(),
  subjects: z.string().min(1, "At least one subject is required"),
  classes_assigned: z.string().min(1, "At least one class is required"),
  is_class_teacher: z.boolean().optional(),
  class_teacher_of: z.string().optional(),
  permanent_address: z.string().min(10, "Address must be at least 10 characters"),
  current_address: z.string().min(10, "Address must be at least 10 characters"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(1, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be 6 digits"),
  bank_name: z.string().min(1, "Bank name is required"),
  account_number: z.string().min(9, "Account number is required"),
  ifsc_code: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code"),
  pan_number: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number").optional().or(z.literal("")),
});

type TeacherFormData = z.infer<typeof teacherSchema>;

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

export default function EditTeacherPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<TeacherFormData>({
    resolver: zodResolver(teacherSchema),
  });

  const watchIsClassTeacher = watch("is_class_teacher");

  useEffect(() => {
    // Fetch teacher data - Replace with Supabase query
    const fetchTeacher = async () => {
      // Mock data - Replace with actual Supabase fetch
      const teacherData = {
        first_name: "Rajesh",
        last_name: "Kumar",
        date_of_birth: "1985-05-15",
        gender: "Male" as const,
        blood_group: "B+",
        aadhar_number: "123456789012",
        phone: "9876543210",
        email: "rajesh.kumar@school.com",
        emergency_contact: "9876543211",
        employee_id: "TCH001",
        joining_date: "2012-04-01",
        qualification: "M.Sc. Physics, B.Ed.",
        specialization: "Physics",
        experience_years: "12",
        department: "Science",
        employment_type: "Permanent" as const,
        designation: "PGT",
        previous_school: "",
        subjects: "Physics, Chemistry",
        classes_assigned: "10-A, 10-B, 11-A",
        is_class_teacher: true,
        class_teacher_of: "10-A",
        permanent_address: "123, MG Road, Sector 15, New Delhi - 110001",
        current_address: "123, MG Road, Sector 15, New Delhi - 110001",
        city: "New Delhi",
        state: "Delhi",
        pincode: "110001",
        bank_name: "State Bank of India",
        account_number: "12345678901",
        ifsc_code: "SBIN0001234",
        pan_number: "ABCDE1234F",
      };

      // Set all form values
      Object.keys(teacherData).forEach((key) => {
        setValue(key as keyof TeacherFormData, (teacherData as any)[key]);
      });

      setLoading(false);
    };

    fetchTeacher();
  }, [params.id, setValue]);

  const onSubmit = async (data: TeacherFormData) => {
    console.log("Updated Teacher Data:", data);
    // TODO: Update in Supabase
    // const { error } = await supabase
    //   .from('teachers')
    //   .update(data)
    //   .eq('id', params.id);

    toast.success("Teacher updated successfully!");
    router.push(`/teachers/${params.id}`);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading teacher data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Teacher</h1>
          <p className="text-gray-500 mt-1">Update teacher information</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Personal Details Card */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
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
              <Input id="email" type="email" {...register("email")} />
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

        {/* Professional Details Card */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Professional Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="employee_id">
                Employee ID <span className="text-destructive">*</span>
              </Label>
              <Input id="employee_id" {...register("employee_id")} readOnly className="bg-gray-50" />
              <p className="text-xs text-gray-500 mt-1">Cannot be changed</p>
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
              <Input id="qualification" {...register("qualification")} />
              {errors.qualification && (
                <p className="text-destructive text-sm mt-1">{errors.qualification.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="specialization">
                Specialization <span className="text-destructive">*</span>
              </Label>
              <Input id="specialization" {...register("specialization")} />
              {errors.specialization && (
                <p className="text-destructive text-sm mt-1">{errors.specialization.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="experience_years">
                Total Experience (Years) <span className="text-destructive">*</span>
              </Label>
              <Input id="experience_years" type="number" {...register("experience_years")} />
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
              <Input id="designation" {...register("designation")} />
              {errors.designation && (
                <p className="text-destructive text-sm mt-1">{errors.designation.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="previous_school">Previous School/Organization</Label>
              <Input id="previous_school" {...register("previous_school")} />
            </div>
          </div>
        </div>

        {/* Subjects & Classes Card */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Subject & Class Assignment</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="subjects">
                Subjects to Teach <span className="text-destructive">*</span>
              </Label>
              <Input id="subjects" {...register("subjects")} />
              <p className="text-xs text-gray-500 mt-1">Enter subjects separated by commas</p>
              {errors.subjects && (
                <p className="text-destructive text-sm mt-1">{errors.subjects.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="classes_assigned">
                Classes Assigned <span className="text-destructive">*</span>
              </Label>
              <Input id="classes_assigned" {...register("classes_assigned")} />
              <p className="text-xs text-gray-500 mt-1">Enter class-sections separated by commas</p>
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
                <Input id="class_teacher_of" placeholder="e.g., 10-A" {...register("class_teacher_of")} />
              </div>
            )}
          </div>
        </div>

        {/* Address Card */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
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
                <Input id="pincode" maxLength={6} {...register("pincode")} />
                {errors.pincode && <p className="text-destructive text-sm mt-1">{errors.pincode.message}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Bank Details Card */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Bank Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="bank_name">
                Bank Name <span className="text-destructive">*</span>
              </Label>
              <Input id="bank_name" {...register("bank_name")} />
              {errors.bank_name && (
                <p className="text-destructive text-sm mt-1">{errors.bank_name.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="account_number">
                Account Number <span className="text-destructive">*</span>
              </Label>
              <Input id="account_number" {...register("account_number")} />
              {errors.account_number && (
                <p className="text-destructive text-sm mt-1">{errors.account_number.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="ifsc_code">
                IFSC Code <span className="text-destructive">*</span>
              </Label>
              <Input id="ifsc_code" maxLength={11} {...register("ifsc_code")} />
              {errors.ifsc_code && (
                <p className="text-destructive text-sm mt-1">{errors.ifsc_code.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="pan_number">PAN Number</Label>
              <Input id="pan_number" maxLength={10} {...register("pan_number")} />
              {errors.pan_number && (
                <p className="text-destructive text-sm mt-1">{errors.pan_number.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 bg-white rounded-lg border border-gray-200 p-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            Cancel
          </Button>
          <Button type="submit" className="bg-primary hover:bg-primary/90">
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
