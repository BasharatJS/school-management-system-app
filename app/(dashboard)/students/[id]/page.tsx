"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  User,
  ClipboardCheck,
  IndianRupee,
  FileText,
  BookMarked,
  Upload,
  Edit2,
  Printer,
  Calendar as CalendarIcon,
  Phone,
  Mail,
  MapPin,
  Award,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { getStudentById } from "@/lib/queries";
import toast from "react-hot-toast";

export default function StudentProfilePage() {
  const params = useParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("profile");
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStudentData();
  }, [params.id]);

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getStudentById(params.id as string);

      if (!data) {
        setError("Student not found");
        toast.error("Student not found");
        return;
      }

      setStudent(data);
    } catch (err: any) {
      console.error("Error fetching student:", err);
      setError(err.message || "Failed to load student data");
      toast.error("Failed to load student data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-gray-600">Loading student data...</p>
        </div>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900">Error Loading Student</h2>
          <p className="mt-2 text-gray-600">{error || "Student not found"}</p>
          <Button onClick={() => router.push("/students")} className="mt-4">
            Back to Students
          </Button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "profile", name: "Profile", icon: User },
    { id: "attendance", name: "Attendance", icon: ClipboardCheck },
    { id: "fees", name: "Fee Details", icon: IndianRupee },
    { id: "results", name: "Exam Results", icon: FileText },
    { id: "homework", name: "Homework", icon: BookMarked },
    { id: "documents", name: "Documents", icon: Upload },
  ];

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="flex gap-6">
              <Avatar className="h-24 w-24">
                {student.profile_picture && <AvatarImage src={student.profile_picture} />}
                <AvatarFallback className="bg-primary text-white text-2xl">
                  {student.first_name?.[0] || "S"}{student.last_name?.[0] || "T"}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-3">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {student.first_name} {student.last_name}
                  </h2>
                  <p className="text-gray-600">
                    {student.classes?.name || "N/A"}-{student.section} • Roll No: {student.roll_number || "N/A"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                    {student.student_code || student.admission_number}
                  </Badge>
                  <Badge
                    className={
                      student.is_active
                        ? "bg-green-100 text-green-800 border-green-200"
                        : "bg-gray-100 text-gray-800 border-gray-200"
                    }
                  >
                    {student.is_active ? "Active" : "Inactive"}
                  </Badge>
                  {student.category && <Badge variant="outline">{student.category}</Badge>}
                  {student.blood_group && <Badge variant="outline">Blood Group: {student.blood_group}</Badge>}
                </div>

                <div className="flex gap-4 text-sm text-gray-600">
                  {student.date_of_birth && (
                    <div className="flex items-center gap-1">
                      <CalendarIcon className="h-4 w-4" />
                      <span>DOB: {new Date(student.date_of_birth).toLocaleDateString("en-IN")}</span>
                    </div>
                  )}
                  {(student.father_phone || student.phone) && (
                    <div className="flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      <span>{student.father_phone || student.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Link href={`/students/${student.id}/edit`}>
                <Button variant="outline">
                  <Edit2 className="mr-2 h-4 w-4" />
                  Edit
                </Button>
              </Link>
              <Button variant="outline">
                <Printer className="mr-2 h-4 w-4" />
                Print ID Card
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <ClipboardCheck className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Attendance</p>
                <p className="text-2xl font-bold text-gray-900">N/A</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                <Award className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Last Exam</p>
                <p className="text-2xl font-bold text-gray-900">N/A</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100">
                <IndianRupee className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Fee Pending</p>
                <p className="text-2xl font-bold text-gray-900">N/A</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 border-b-2 px-1 py-4 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                }`}
              >
                <TabIcon className="h-5 w-5" />
                {tab.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Full Name</p>
                    <p className="mt-1 text-sm text-gray-900">
                      {student.first_name} {student.last_name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Gender</p>
                    <p className="mt-1 text-sm text-gray-900">{student.gender || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Date of Birth</p>
                    <p className="mt-1 text-sm text-gray-900">
                      {student.date_of_birth ? new Date(student.date_of_birth).toLocaleDateString("en-IN") : "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Blood Group</p>
                    <p className="mt-1 text-sm text-gray-900">{student.blood_group || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Category</p>
                    <p className="mt-1 text-sm text-gray-900">{student.category || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Aadhar Number</p>
                    <p className="mt-1 text-sm text-gray-900">{student.aadhar_number || "N/A"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Academic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Admission No</p>
                    <p className="mt-1 text-sm text-gray-900">{student.student_code || student.admission_number}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Admission Date</p>
                    <p className="mt-1 text-sm text-gray-900">
                      {student.admission_date ? new Date(student.admission_date).toLocaleDateString("en-IN") : "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Class</p>
                    <p className="mt-1 text-sm text-gray-900">
                      {student.classes?.name || "N/A"}-{student.section || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Roll Number</p>
                    <p className="mt-1 text-sm text-gray-900">{student.roll_number || "N/A"}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm font-medium text-gray-500">Previous School</p>
                    <p className="mt-1 text-sm text-gray-900">{student.previous_school || "N/A"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Parent/Guardian Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {student.father_name && (
                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">Father</p>
                    <Separator className="my-2" />
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-900">{student.father_name}</p>
                      {student.father_phone && (
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Phone className="h-4 w-4" />
                          {student.father_phone}
                        </div>
                      )}
                      {student.father_occupation && (
                        <p className="text-sm text-gray-600">Occupation: {student.father_occupation}</p>
                      )}
                    </div>
                  </div>
                )}

                {student.mother_name && (
                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">Mother</p>
                    <Separator className="my-2" />
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-900">{student.mother_name}</p>
                      {student.mother_phone && (
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Phone className="h-4 w-4" />
                          {student.mother_phone}
                        </div>
                      )}
                      {student.mother_occupation && (
                        <p className="text-sm text-gray-600">Occupation: {student.mother_occupation}</p>
                      )}
                    </div>
                  </div>
                )}

                {student.guardian_name && (
                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">Guardian</p>
                    <Separator className="my-2" />
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-900">{student.guardian_name}</p>
                      {student.guardian_phone && (
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Phone className="h-4 w-4" />
                          {student.guardian_phone}
                        </div>
                      )}
                      {student.guardian_relation && (
                        <p className="text-sm text-gray-600">Relation: {student.guardian_relation}</p>
                      )}
                    </div>
                  </div>
                )}

                {student.emergency_contact && (
                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">Emergency Contact</p>
                    <Separator className="my-2" />
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Phone className="h-4 w-4" />
                      {student.emergency_contact}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Address</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {student.permanent_address && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Permanent Address</p>
                    <p className="mt-1 text-sm text-gray-900">{student.permanent_address}</p>
                  </div>
                )}
                {student.current_address && (
                  <>
                    {student.permanent_address && <Separator />}
                    <div>
                      <p className="text-sm font-medium text-gray-500">Current Address</p>
                      <p className="mt-1 text-sm text-gray-900">{student.current_address}</p>
                      {(student.city || student.state || student.pincode) && (
                        <p className="mt-1 text-sm text-gray-600">
                          {[student.city, student.state, student.pincode].filter(Boolean).join(", ")}
                        </p>
                      )}
                    </div>
                  </>
                )}
                {!student.current_address && (student.city || student.state || student.pincode) && (
                  <>
                    {student.permanent_address && <Separator />}
                    <div>
                      <p className="text-sm font-medium text-gray-500">City, State, Pincode</p>
                      <p className="mt-1 text-sm text-gray-900">
                        {[student.city, student.state, student.pincode].filter(Boolean).join(", ")}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Attendance Tab */}
        {activeTab === "attendance" && (
          <Card>
            <CardHeader>
              <CardTitle>Attendance Records</CardTitle>
              <CardDescription>Monthly attendance tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Summary */}
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="rounded-lg border border-gray-200 bg-green-50 p-4">
                    <p className="text-sm font-medium text-gray-600">Present</p>
                    <p className="mt-2 text-2xl font-bold text-green-600">185</p>
                  </div>
                  <div className="rounded-lg border border-gray-200 bg-red-50 p-4">
                    <p className="text-sm font-medium text-gray-600">Absent</p>
                    <p className="mt-2 text-2xl font-bold text-red-600">15</p>
                  </div>
                  <div className="rounded-lg border border-gray-200 bg-yellow-50 p-4">
                    <p className="text-sm font-medium text-gray-600">Half Day</p>
                    <p className="mt-2 text-2xl font-bold text-yellow-600">0</p>
                  </div>
                  <div className="rounded-lg border border-gray-200 bg-blue-50 p-4">
                    <p className="text-sm font-medium text-gray-600">Percentage</p>
                    <p className="mt-2 text-2xl font-bold text-blue-600">{student.attendance}%</p>
                  </div>
                </div>

                {/* Calendar placeholder */}
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center">
                  <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-600">
                    Attendance calendar will be displayed here
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Fee Details Tab */}
        {activeTab === "fees" && (
          <Card>
            <CardHeader>
              <CardTitle>Fee Details</CardTitle>
              <CardDescription>Payment history and pending fees</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Fee Summary */}
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-lg border border-gray-200 p-4">
                    <p className="text-sm font-medium text-gray-600">Total Fees</p>
                    <p className="mt-2 text-2xl font-bold text-gray-900">
                      ₹{student.totalFees.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="rounded-lg border border-gray-200 bg-green-50 p-4">
                    <p className="text-sm font-medium text-gray-600">Paid</p>
                    <p className="mt-2 text-2xl font-bold text-green-600">
                      ₹{(student.totalFees - student.pendingFees).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="rounded-lg border border-gray-200 bg-red-50 p-4">
                    <p className="text-sm font-medium text-gray-600">Pending</p>
                    <p className="mt-2 text-2xl font-bold text-red-600">
                      ₹{student.pendingFees.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                {/* Payment History */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment History</h3>
                  <div className="rounded-lg border border-gray-200">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                            Receipt No
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                            Fee Type
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                            Amount
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                            Mode
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        <tr>
                          <td className="px-6 py-4 text-sm text-gray-900">REC202410001</td>
                          <td className="px-6 py-4 text-sm text-gray-900">15 Oct 2024</td>
                          <td className="px-6 py-4 text-sm text-gray-900">Tuition Fee</td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">₹20,000</td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            <Badge variant="outline">UPI</Badge>
                          </td>
                        </tr>
                        <tr>
                          <td className="px-6 py-4 text-sm text-gray-900">REC202409001</td>
                          <td className="px-6 py-4 text-sm text-gray-900">10 Sep 2024</td>
                          <td className="px-6 py-4 text-sm text-gray-900">Exam Fee</td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">₹5,000</td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            <Badge variant="outline">Cash</Badge>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <Button>
                  <IndianRupee className="mr-2 h-4 w-4" />
                  Pay Pending Fees
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Tab */}
        {activeTab === "results" && (
          <Card>
            <CardHeader>
              <CardTitle>Exam Results</CardTitle>
              <CardDescription>Academic performance and grades</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {[
                  {
                    exam: "Mid-term Examination 2024",
                    date: "October 2024",
                    total: 500,
                    obtained: 425,
                    percentage: 85,
                    grade: "A",
                    rank: 5,
                  },
                  {
                    exam: "Unit Test 2",
                    date: "September 2024",
                    total: 100,
                    obtained: 88,
                    percentage: 88,
                    grade: "A",
                    rank: 3,
                  },
                ].map((result, index) => (
                  <div key={index} className="rounded-lg border border-gray-200 p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{result.exam}</h3>
                        <p className="text-sm text-gray-500">{result.date}</p>

                        <div className="mt-4 grid gap-4 md:grid-cols-5">
                          <div>
                            <p className="text-xs font-medium text-gray-500">Total Marks</p>
                            <p className="mt-1 text-lg font-semibold text-gray-900">
                              {result.total}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500">Marks Obtained</p>
                            <p className="mt-1 text-lg font-semibold text-gray-900">
                              {result.obtained}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500">Percentage</p>
                            <p className="mt-1 text-lg font-semibold text-gray-900">
                              {result.percentage}%
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500">Grade</p>
                            <Badge className="mt-1 bg-success text-white">{result.grade}</Badge>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500">Class Rank</p>
                            <p className="mt-1 text-lg font-semibold text-gray-900">
                              {result.rank}
                            </p>
                          </div>
                        </div>
                      </div>

                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Homework Tab */}
        {activeTab === "homework" && (
          <Card>
            <CardHeader>
              <CardTitle>Homework & Assignments</CardTitle>
              <CardDescription>Pending and completed homework</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    subject: "Mathematics",
                    title: "Chapter 5 - Quadratic Equations",
                    dueDate: "Tomorrow",
                    status: "pending",
                  },
                  {
                    subject: "Science",
                    title: "Experiment Report - Chemical Reactions",
                    dueDate: "In 2 days",
                    status: "pending",
                  },
                  {
                    subject: "English",
                    title: "Essay Writing - Environmental Conservation",
                    dueDate: "Completed",
                    status: "completed",
                    marks: "18/20",
                  },
                ].map((homework, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{homework.subject}</Badge>
                        {homework.status === "pending" ? (
                          <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                            Pending
                          </Badge>
                        ) : (
                          <Badge className="bg-green-100 text-green-800 border-green-200">
                            Completed
                          </Badge>
                        )}
                      </div>
                      <p className="mt-2 font-medium text-gray-900">{homework.title}</p>
                      <p className="text-sm text-gray-600">
                        Due: {homework.dueDate}
                        {homework.marks && ` • Marks: ${homework.marks}`}
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      {homework.status === "pending" ? "Submit" : "View"}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Documents Tab */}
        {activeTab === "documents" && (
          <Card>
            <CardHeader>
              <CardTitle>Documents</CardTitle>
              <CardDescription>Student documents and certificates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  { name: "Birth Certificate", uploaded: true },
                  { name: "Aadhar Card", uploaded: true },
                  { name: "Transfer Certificate", uploaded: false },
                  { name: "Passport Size Photo", uploaded: true },
                  { name: "Caste Certificate", uploaded: false },
                  { name: "Income Certificate", uploaded: false },
                ].map((doc, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                        <Upload className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{doc.name}</p>
                        <p className="text-xs text-gray-500">
                          {doc.uploaded ? "Uploaded" : "Not uploaded"}
                        </p>
                      </div>
                    </div>
                    {doc.uploaded ? (
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    ) : (
                      <Button size="sm">Upload</Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
