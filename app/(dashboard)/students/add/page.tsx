"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  User,
  GraduationCap,
  Users,
  MapPin,
  FileText,
  ArrowRight,
  ArrowLeft,
  Check,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { studentSchema } from "@/lib/validations";
import { generateAdmissionNumber } from "@/lib/utils";
import { createStudent } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";

type StudentFormData = z.infer<typeof studentSchema>;

const steps = [
  { id: 1, name: "Personal Details", icon: User },
  { id: 2, name: "Academic Details", icon: GraduationCap },
  { id: 3, name: "Parent/Guardian", icon: Users },
  { id: 4, name: "Address", icon: MapPin },
  { id: 5, name: "Additional Info", icon: FileText },
];

export default function AddStudentPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema) as any,
    defaultValues: {
      admission_number: generateAdmissionNumber(),
      admission_date: new Date().toISOString().split("T")[0],
      is_transport_user: false,
    },
  });

  const onSubmit = async (data: StudentFormData) => {
    console.log("onSubmit called, currentStep:", currentStep);
    console.log("Form data:", data);

    // Prevent submission if not on the last step
    if (currentStep < steps.length) {
      nextStep();
      return;
    }

    setIsSubmitting(true);
    try {
      // Get current user and school_id
      const user = await getCurrentUser();
      if (!user?.profile?.school_id) {
        toast.error("School ID not found. Please contact administrator.");
        setIsSubmitting(false);
        return;
      }

      // Map form data to database schema (updated students table with all fields)
      const studentData = {
        school_id: user.profile.school_id,
        // Student Code & Admission
        student_code: data.admission_number,
        admission_number: data.admission_number,
        roll_number: data.roll_number || undefined,
        admission_date: data.admission_date,
        // Personal Information
        first_name: data.first_name,
        last_name: data.last_name,
        date_of_birth: data.date_of_birth,
        gender: data.gender,
        blood_group: data.blood_group || undefined,
        aadhar_number: data.aadhar_number || undefined,
        category: data.category || undefined,
        // Contact Information
        phone: data.father_phone || data.mother_phone || undefined,
        city: data.city || undefined,
        state: data.state || undefined,
        pincode: data.pincode || undefined,
        // Academic Information
        class_id: data.class_id,
        section: data.section,
        previous_school: data.previous_school || undefined,
        // Parent Information
        father_name: data.father_name || undefined,
        father_phone: data.father_phone || undefined,
        father_occupation: data.father_occupation || undefined,
        mother_name: data.mother_name || undefined,
        mother_phone: data.mother_phone || undefined,
        mother_occupation: data.mother_occupation || undefined,
        guardian_name: data.guardian_name || undefined,
        guardian_relation: data.guardian_relation || undefined,
        guardian_phone: data.guardian_phone || undefined,
        emergency_contact: data.emergency_contact || undefined,
        // Address
        permanent_address: data.permanent_address || undefined,
        current_address: data.current_address || undefined,
        // Transport
        is_transport_user: data.is_transport_user || false,
        // Status
        is_active: true,
      };

      // Save to Supabase
      await createStudent(studentData);

      toast.success("Student admitted successfully!");
      router.push("/students");
    } catch (error: any) {
      console.error("Error adding student:", error);
      toast.error(error.message || "Failed to add student");
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Prevent Enter key from submitting form before last step
  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter" && currentStep < steps.length) {
      e.preventDefault();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Add New Student</h1>
        <p className="mt-2 text-gray-600">Fill in the student details to create admission</p>
      </div>

      {/* Progress Steps */}
      <div className="relative">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            const isCompleted = currentStep > step.id;
            const isCurrent = currentStep === step.id;

            return (
              <div key={step.id} className="flex flex-1 items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-full border-2 ${
                      isCompleted
                        ? "border-success bg-success text-white"
                        : isCurrent
                        ? "border-primary bg-primary text-white"
                        : "border-gray-300 bg-white text-gray-400"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-6 w-6" />
                    ) : (
                      <StepIcon className="h-6 w-6" />
                    )}
                  </div>
                  <p
                    className={`mt-2 text-xs font-medium ${
                      isCurrent ? "text-primary" : "text-gray-500"
                    }`}
                  >
                    {step.name}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`mx-4 h-0.5 flex-1 ${
                      isCompleted ? "bg-success" : "bg-gray-300"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} onKeyDown={handleKeyDown}>
        <Card>
          <CardHeader>
            <CardTitle>{steps[currentStep - 1].name}</CardTitle>
            <CardDescription>Step {currentStep} of {steps.length}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Step 1: Personal Details */}
            {currentStep === 1 && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="first_name">
                    First Name <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="first_name"
                    placeholder="Enter first name"
                    {...register("first_name")}
                  />
                  {errors.first_name && (
                    <p className="text-sm text-red-600">{errors.first_name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last_name">
                    Last Name <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="last_name"
                    placeholder="Enter last name"
                    {...register("last_name")}
                  />
                  {errors.last_name && (
                    <p className="text-sm text-red-600">{errors.last_name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date_of_birth">
                    Date of Birth <span className="text-red-600">*</span>
                  </Label>
                  <Input id="date_of_birth" type="date" {...register("date_of_birth")} />
                  {errors.date_of_birth && (
                    <p className="text-sm text-red-600">{errors.date_of_birth.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender">
                    Gender <span className="text-red-600">*</span>
                  </Label>
                  <select
                    id="gender"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    {...register("gender")}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.gender && (
                    <p className="text-sm text-red-600">{errors.gender.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="blood_group">Blood Group</Label>
                  <select
                    id="blood_group"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    {...register("blood_group")}
                  >
                    <option value="">Select blood group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="aadhar_number">Aadhar Number</Label>
                  <Input
                    id="aadhar_number"
                    placeholder="Enter 12-digit Aadhar number"
                    maxLength={12}
                    {...register("aadhar_number")}
                  />
                  {errors.aadhar_number && (
                    <p className="text-sm text-red-600">{errors.aadhar_number.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    {...register("category")}
                  >
                    <option value="">Select category</option>
                    <option value="General">General</option>
                    <option value="OBC">OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="EWS">EWS</option>
                  </select>
                </div>
              </div>
            )}

            {/* Step 2: Academic Details */}
            {currentStep === 2 && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="admission_date">
                    Admission Date <span className="text-red-600">*</span>
                  </Label>
                  <Input id="admission_date" type="date" {...register("admission_date")} />
                  {errors.admission_date && (
                    <p className="text-sm text-red-600">{errors.admission_date.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="admission_number">
                    Admission Number <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="admission_number"
                    placeholder="Auto-generated"
                    {...register("admission_number")}
                    readOnly
                    className="bg-gray-50"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="class_id">
                    Class <span className="text-red-600">*</span>
                  </Label>
                  <select
                    id="class_id"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    {...register("class_id")}
                  >
                    <option value="">Select class</option>
                    <option value="11111111-1111-1111-1111-111111111111">Nursery</option>
                    <option value="22222222-2222-2222-2222-222222222222">LKG</option>
                    <option value="33333333-3333-3333-3333-333333333333">UKG</option>
                    <option value="44444444-4444-4444-4444-444444444444">Class 1</option>
                    <option value="55555555-5555-5555-5555-555555555555">Class 2</option>
                    <option value="66666666-6666-6666-6666-666666666666">Class 3</option>
                    <option value="77777777-7777-7777-7777-777777777777">Class 4</option>
                    <option value="88888888-8888-8888-8888-888888888888">Class 5</option>
                    <option value="99999999-9999-9999-9999-999999999999">Class 6</option>
                    <option value="aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa">Class 7</option>
                    <option value="bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb">Class 8</option>
                    <option value="cccccccc-cccc-cccc-cccc-cccccccccccc">Class 9</option>
                    <option value="dddddddd-dddd-dddd-dddd-dddddddddddd">Class 10</option>
                    <option value="eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee">Class 11</option>
                    <option value="ffffffff-ffff-ffff-ffff-ffffffffffff">Class 12</option>
                  </select>
                  {errors.class_id && (
                    <p className="text-sm text-red-600">{errors.class_id.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="section">
                    Section <span className="text-red-600">*</span>
                  </Label>
                  <select
                    id="section"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    {...register("section")}
                  >
                    <option value="">Select section</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                  {errors.section && (
                    <p className="text-sm text-red-600">{errors.section.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="roll_number">Roll Number</Label>
                  <Input
                    id="roll_number"
                    type="number"
                    placeholder="Enter roll number"
                    {...register("roll_number")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="previous_school">Previous School</Label>
                  <Input
                    id="previous_school"
                    placeholder="Enter previous school name"
                    {...register("previous_school")}
                  />
                </div>
              </div>
            )}

            {/* Step 3: Parent/Guardian Details */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Father's Details</h3>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="father_name">Father's Name</Label>
                      <Input
                        id="father_name"
                        placeholder="Enter father's name"
                        {...register("father_name")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="father_phone">Father's Phone</Label>
                      <Input
                        id="father_phone"
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        {...register("father_phone")}
                      />
                      {errors.father_phone && (
                        <p className="text-sm text-red-600">{errors.father_phone.message}</p>
                      )}
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="father_occupation">Father's Occupation</Label>
                      <Input
                        id="father_occupation"
                        placeholder="Enter father's occupation"
                        {...register("father_occupation")}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Mother's Details</h3>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="mother_name">Mother's Name</Label>
                      <Input
                        id="mother_name"
                        placeholder="Enter mother's name"
                        {...register("mother_name")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="mother_phone">Mother's Phone</Label>
                      <Input
                        id="mother_phone"
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        {...register("mother_phone")}
                      />
                      {errors.mother_phone && (
                        <p className="text-sm text-red-600">{errors.mother_phone.message}</p>
                      )}
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="mother_occupation">Mother's Occupation</Label>
                      <Input
                        id="mother_occupation"
                        placeholder="Enter mother's occupation"
                        {...register("mother_occupation")}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Guardian Details (If Applicable)</h3>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="guardian_name">Guardian's Name</Label>
                      <Input
                        id="guardian_name"
                        placeholder="Enter guardian's name"
                        {...register("guardian_name")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="guardian_relation">Relation</Label>
                      <Input
                        id="guardian_relation"
                        placeholder="e.g., Uncle, Aunt"
                        {...register("guardian_relation")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="guardian_phone">Guardian's Phone</Label>
                      <Input
                        id="guardian_phone"
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        {...register("guardian_phone")}
                      />
                      {errors.guardian_phone && (
                        <p className="text-sm text-red-600">{errors.guardian_phone.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="emergency_contact">Emergency Contact</Label>
                      <Input
                        id="emergency_contact"
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        {...register("emergency_contact")}
                      />
                      {errors.emergency_contact && (
                        <p className="text-sm text-red-600">{errors.emergency_contact.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Address */}
            {currentStep === 4 && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="permanent_address">Permanent Address</Label>
                  <textarea
                    id="permanent_address"
                    rows={3}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="Enter permanent address"
                    {...register("permanent_address")}
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="current_address">Current Address</Label>
                  <textarea
                    id="current_address"
                    rows={3}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="Enter current address (or check same as permanent)"
                    {...register("current_address")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" placeholder="Enter city" {...register("city")} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <select
                    id="state"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    {...register("state")}
                  >
                    <option value="">Select state</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pincode">Pincode</Label>
                  <Input
                    id="pincode"
                    placeholder="Enter 6-digit pincode"
                    maxLength={6}
                    {...register("pincode")}
                  />
                  {errors.pincode && (
                    <p className="text-sm text-red-600">{errors.pincode.message}</p>
                  )}
                </div>
              </div>
            )}

            {/* Step 5: Additional Info */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Transport Information
                  </h3>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="is_transport_user"
                      className="h-4 w-4 rounded border-gray-300 text-primary"
                      {...register("is_transport_user")}
                    />
                    <Label htmlFor="is_transport_user" className="font-normal cursor-pointer">
                      Student requires school transport
                    </Label>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Medical Information</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Please provide any medical conditions, allergies, or medications the student is taking
                  </p>
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">
                      Medical information can be added after admission from the student profile page
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Documents</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Documents can be uploaded after admission
                  </p>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-gray-200 p-3">
                      <p className="text-sm font-medium text-gray-700">Birth Certificate</p>
                      <p className="text-xs text-gray-500 mt-1">Upload from student profile</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-3">
                      <p className="text-sm font-medium text-gray-700">Aadhar Card</p>
                      <p className="text-xs text-gray-500 mt-1">Upload from student profile</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-3">
                      <p className="text-sm font-medium text-gray-700">Transfer Certificate</p>
                      <p className="text-xs text-gray-500 mt-1">Upload from student profile</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-3">
                      <p className="text-sm font-medium text-gray-700">Passport Size Photo</p>
                      <p className="text-xs text-gray-500 mt-1">Upload from student profile</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/students")}
            >
              Cancel
            </Button>

            {currentStep < steps.length ? (
              <Button type="button" onClick={nextStep}>
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : "Admit Student"}
                <Check className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
