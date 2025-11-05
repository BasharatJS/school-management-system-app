"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Save, X } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { studentSchema } from "@/lib/validations";

type StudentFormData = z.infer<typeof studentSchema>;

export default function EditStudentPage() {
  const params = useParams();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      is_transport_user: false,
    },
  });

  useEffect(() => {
    // TODO: Fetch student data from Supabase
    const fetchStudent = async () => {
      try {
        // Mock data - replace with actual Supabase fetch
        const studentData = {
          first_name: "Rahul",
          last_name: "Sharma",
          date_of_birth: "2010-01-15",
          gender: "Male" as const,
          blood_group: "O+",
          aadhar_number: "123456789012",
          category: "General" as const,
          admission_date: "2024-04-01",
          admission_number: "STU20240145",
          class_id: "10",
          section: "A",
          roll_number: "15",
          previous_school: "ABC Public School",
          father_name: "Mr. Ramesh Sharma",
          father_phone: "9876543210",
          father_occupation: "Business",
          mother_name: "Mrs. Sunita Sharma",
          mother_phone: "9876543211",
          mother_occupation: "Teacher",
          permanent_address: "123, Sector 45, New Delhi",
          current_address: "123, Sector 45, New Delhi",
          city: "New Delhi",
          state: "Delhi",
          pincode: "110001",
          is_transport_user: false,
        };

        // Set form values
        Object.keys(studentData).forEach((key) => {
          setValue(key as any, (studentData as any)[key]);
        });

        setIsLoading(false);
      } catch (error) {
        toast.error("Failed to load student data");
        setIsLoading(false);
      }
    };

    fetchStudent();
  }, [params.id, setValue]);

  const onSubmit = async (data: StudentFormData) => {
    setIsSubmitting(true);
    try {
      // TODO: Update in Supabase
      console.log("Updated Student Data:", data);

      toast.success("Student updated successfully!");
      router.push(`/students/${params.id}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to update student");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-gray-500">Loading student data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Student</h1>
          <p className="mt-2 text-gray-600">Update student information</p>
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          <X className="mr-2 h-4 w-4" />
          Cancel
        </Button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Personal Details */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Details</CardTitle>
            <CardDescription>Basic information about the student</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="first_name">
                  First Name <span className="text-red-600">*</span>
                </Label>
                <Input id="first_name" {...register("first_name")} />
                {errors.first_name && (
                  <p className="text-sm text-red-600">{errors.first_name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="last_name">
                  Last Name <span className="text-red-600">*</span>
                </Label>
                <Input id="last_name" {...register("last_name")} />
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
          </CardContent>
        </Card>

        {/* Academic Details */}
        <Card>
          <CardHeader>
            <CardTitle>Academic Details</CardTitle>
            <CardDescription>Class and admission information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="admission_number">
                  Admission Number <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="admission_number"
                  {...register("admission_number")}
                  readOnly
                  className="bg-gray-50"
                />
              </div>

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
                <Label htmlFor="class_id">
                  Class <span className="text-red-600">*</span>
                </Label>
                <select
                  id="class_id"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  {...register("class_id")}
                >
                  <option value="">Select class</option>
                  <option value="nursery">Nursery</option>
                  <option value="lkg">LKG</option>
                  <option value="ukg">UKG</option>
                  <option value="1">Class 1</option>
                  <option value="10">Class 10</option>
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
                <Input id="roll_number" {...register("roll_number")} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="previous_school">Previous School</Label>
                <Input id="previous_school" {...register("previous_school")} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Parent/Guardian Details */}
        <Card>
          <CardHeader>
            <CardTitle>Parent/Guardian Details</CardTitle>
            <CardDescription>Contact information of parents/guardians</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Father's Details</h3>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="father_name">Name</Label>
                  <Input id="father_name" {...register("father_name")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="father_phone">Phone</Label>
                  <Input id="father_phone" maxLength={10} {...register("father_phone")} />
                  {errors.father_phone && (
                    <p className="text-sm text-red-600">{errors.father_phone.message}</p>
                  )}
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="father_occupation">Occupation</Label>
                  <Input id="father_occupation" {...register("father_occupation")} />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Mother's Details</h3>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="mother_name">Name</Label>
                  <Input id="mother_name" {...register("mother_name")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mother_phone">Phone</Label>
                  <Input id="mother_phone" maxLength={10} {...register("mother_phone")} />
                  {errors.mother_phone && (
                    <p className="text-sm text-red-600">{errors.mother_phone.message}</p>
                  )}
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="mother_occupation">Occupation</Label>
                  <Input id="mother_occupation" {...register("mother_occupation")} />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Guardian Details</h3>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="guardian_name">Name</Label>
                  <Input id="guardian_name" {...register("guardian_name")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guardian_relation">Relation</Label>
                  <Input id="guardian_relation" {...register("guardian_relation")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guardian_phone">Phone</Label>
                  <Input id="guardian_phone" maxLength={10} {...register("guardian_phone")} />
                  {errors.guardian_phone && (
                    <p className="text-sm text-red-600">{errors.guardian_phone.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergency_contact">Emergency Contact</Label>
                  <Input id="emergency_contact" maxLength={10} {...register("emergency_contact")} />
                  {errors.emergency_contact && (
                    <p className="text-sm text-red-600">{errors.emergency_contact.message}</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card>
          <CardHeader>
            <CardTitle>Address</CardTitle>
            <CardDescription>Residential address details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="permanent_address">Permanent Address</Label>
                <textarea
                  id="permanent_address"
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  {...register("permanent_address")}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="current_address">Current Address</Label>
                <textarea
                  id="current_address"
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  {...register("current_address")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" {...register("city")} />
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
                <Input id="pincode" maxLength={6} {...register("pincode")} />
                {errors.pincode && (
                  <p className="text-sm text-red-600">{errors.pincode.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Additional Settings</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            <Save className="mr-2 h-4 w-4" />
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
