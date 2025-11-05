"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  User,
  BookOpen,
  Calendar,
  ClipboardCheck,
  IndianRupee,
  Upload,
  Edit,
  Printer,
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  Briefcase,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { getTeacherById } from "@/lib/queries";
import toast from "react-hot-toast";

const tabs = [
  { id: "profile", name: "Profile", icon: User },
  { id: "classes", name: "Classes & Subjects", icon: BookOpen },
  { id: "timetable", name: "Timetable", icon: Calendar },
  { id: "attendance", name: "Attendance", icon: ClipboardCheck },
  { id: "salary", name: "Salary & Payments", icon: IndianRupee },
  { id: "documents", name: "Documents", icon: Upload },
];

export default function TeacherProfilePage() {
  const params = useParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("profile");
  const [teacher, setTeacher] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTeacher();
  }, [params.id]);

  const fetchTeacher = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getTeacherById(params.id as string);
      setTeacher(data);
    } catch (err: any) {
      console.error("Error fetching teacher:", err);
      setError(err.message || "Failed to load teacher details");
      toast.error("Failed to load teacher details");
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-gray-600">Loading teacher details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !teacher) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900">Error Loading Teacher</h2>
          <p className="mt-2 text-gray-600">{error || "Teacher not found"}</p>
          <Button onClick={() => router.push("/teachers")} className="mt-4">
            Back to Teachers
          </Button>
        </div>
      </div>
    );
  }

  const fullName = `${teacher.first_name} ${teacher.last_name}`;
  const initials = getInitials(teacher.first_name, teacher.last_name);

  return (
    <div className="p-6">
      {/* Header Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Avatar */}
          <div>
            <Avatar className="h-24 w-24">
              {teacher.profile_picture && <AvatarImage src={teacher.profile_picture} />}
              <AvatarFallback className="bg-primary text-white text-2xl">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Teacher Info */}
          <div className="flex-1">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{fullName}</h1>
                <p className="text-gray-600 mt-1">
                  {teacher.designation || "Teacher"}{teacher.department && ` - ${teacher.department} Department`}
                </p>

                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge className="bg-primary text-white">{teacher.employee_code || teacher.employee_id}</Badge>
                  <Badge className="bg-success text-white">{teacher.is_active ? "Active" : "Inactive"}</Badge>
                  {teacher.blood_group && <Badge variant="outline">{teacher.blood_group}</Badge>}
                  {teacher.is_class_teacher && (
                    <Badge className="bg-secondary text-white">
                      Class Teacher{teacher.class_teacher_of && ` - ${teacher.class_teacher_of}`}
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600">
                  {teacher.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      <span>{teacher.phone}</span>
                    </div>
                  )}
                  {teacher.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span>{teacher.email}</span>
                    </div>
                  )}
                  {teacher.experience_years && (
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4" />
                      <span>{teacher.experience_years} years experience</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Link href={`/teachers/${params.id}/edit`}>
                  <Button variant="outline" className="gap-2">
                    <Edit className="h-4 w-4" />
                    Edit
                  </Button>
                </Link>
                <Button variant="outline" className="gap-2">
                  <Printer className="h-4 w-4" />
                  Print ID Card
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Department</p>
                <p className="text-lg font-bold text-gray-900 mt-1">{teacher.department || "N/A"}</p>
              </div>
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Qualification</p>
                <p className="text-lg font-bold text-gray-900 mt-1">{teacher.qualification || "N/A"}</p>
              </div>
              <GraduationCap className="h-8 w-8 text-success" />
            </div>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Experience</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{teacher.experience_years || 0} yrs</p>
              </div>
              <Briefcase className="h-8 w-8 text-secondary" />
            </div>
          </div>

          <div className="bg-amber-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Monthly Salary</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{teacher.salary ? `₹${teacher.salary.toLocaleString()}` : "N/A"}</p>
              </div>
              <IndianRupee className="h-8 w-8 text-warning" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Profile Tab */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Full Name</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{fullName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Gender</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.gender || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Date of Birth</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">
                      {teacher.date_of_birth ? new Date(teacher.date_of_birth).toLocaleDateString("en-IN") : "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Blood Group</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.blood_group || "N/A"}</p>
                  </div>
                  {teacher.aadhar_number && (
                    <div>
                      <p className="text-sm text-gray-500">Aadhar Number</p>
                      <p className="text-sm font-medium text-gray-900 mt-1">
                        {teacher.aadhar_number.replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3")}
                      </p>
                    </div>
                  )}
                  {teacher.religion && (
                    <div>
                      <p className="text-sm text-gray-500">Religion</p>
                      <p className="text-sm font-medium text-gray-900 mt-1">{teacher.religion}</p>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* Professional Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Professional Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Employee ID</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.employee_code || teacher.employee_id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Joining Date</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">
                      {teacher.joining_date ? new Date(teacher.joining_date).toLocaleDateString("en-IN") : "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Designation</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.designation || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Department</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.department || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Experience</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.experience_years ? `${teacher.experience_years} years` : "N/A"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">Qualification</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.qualification || "N/A"}</p>
                  </div>
                  {teacher.specialization && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">Specialization</p>
                      <p className="text-sm font-medium text-gray-900 mt-1">{teacher.specialization}</p>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* Contact Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Phone Number</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.phone || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.email || "N/A"}</p>
                  </div>
                  {teacher.emergency_phone && (
                    <div>
                      <p className="text-sm text-gray-500">Emergency Contact</p>
                      <p className="text-sm font-medium text-gray-900 mt-1">{teacher.emergency_phone}</p>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* Address */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {teacher.address && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">Address</p>
                      <p className="text-sm font-medium text-gray-900 mt-1">{teacher.address}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-500">City</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.city || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">State</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.state || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Pincode</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teacher.pincode || "N/A"}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Bank Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Bank Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {teacher.bank_account && (
                    <div>
                      <p className="text-sm text-gray-500">Account Number</p>
                      <p className="text-sm font-medium text-gray-900 mt-1">{teacher.bank_account}</p>
                    </div>
                  )}
                  {teacher.ifsc_code && (
                    <div>
                      <p className="text-sm text-gray-500">IFSC Code</p>
                      <p className="text-sm font-medium text-gray-900 mt-1">{teacher.ifsc_code}</p>
                    </div>
                  )}
                  {teacher.pan_number && (
                    <div>
                      <p className="text-sm text-gray-500">PAN Number</p>
                      <p className="text-sm font-medium text-gray-900 mt-1">{teacher.pan_number}</p>
                    </div>
                  )}
                  {teacher.salary && (
                    <div>
                      <p className="text-sm text-gray-500">Monthly Salary</p>
                      <p className="text-sm font-medium text-gray-900 mt-1">₹{teacher.salary.toLocaleString()}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Classes & Subjects Tab */}
          {activeTab === "classes" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Teaching Assignments</h3>

                {/* Class Teacher Info */}
                {teacher.is_class_teacher && (
                  <div className="bg-secondary/10 border border-secondary/20 rounded-lg p-4 mb-6">
                    <div className="flex items-start gap-3">
                      <div className="bg-secondary text-white p-2 rounded-lg">
                        <User className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Class Teacher Responsibilities</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          You are the class teacher{teacher.class_teacher_of && ` for ${teacher.class_teacher_of}`}
                        </p>
                        <ul className="list-disc list-inside text-sm text-gray-600 mt-2 space-y-1">
                          <li>Monitor student attendance and performance</li>
                          <li>Coordinate with parents and subject teachers</li>
                          <li>Handle administrative tasks for the class</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* Subjects Teaching */}
                {teacher.subjects_teaching && Array.isArray(teacher.subjects_teaching) && teacher.subjects_teaching.length > 0 ? (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Subjects Teaching</h4>
                    <div className="flex flex-wrap gap-2">
                      {teacher.subjects_teaching.map((subject: string, idx: number) => (
                        <Badge key={idx} className="bg-primary text-white text-sm px-4 py-2">
                          {subject}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 p-8 rounded-lg text-center">
                    <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No subject assignments yet</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Subject assignments will be displayed here
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Timetable Tab */}
          {activeTab === "timetable" && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Timetable</h3>
              <div className="bg-gray-50 p-8 rounded-lg text-center">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">Timetable feature coming soon</p>
                <p className="text-sm text-gray-500 mt-1">
                  This will display the teacher's weekly schedule
                </p>
              </div>
            </div>
          )}

          {/* Attendance Tab */}
          {activeTab === "attendance" && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Attendance Record</h3>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Present</p>
                  <p className="text-2xl font-bold text-success mt-1">210 days</p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Absent</p>
                  <p className="text-2xl font-bold text-destructive mt-1">10 days</p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Leave</p>
                  <p className="text-2xl font-bold text-warning mt-1">8 days</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Attendance %</p>
                  <p className="text-2xl font-bold text-primary mt-1">95.5%</p>
                </div>
              </div>

              <div className="bg-gray-50 p-8 rounded-lg text-center">
                <ClipboardCheck className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">Attendance calendar coming soon</p>
              </div>
            </div>
          )}

          {/* Salary Tab */}
          {activeTab === "salary" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Salary Information</h3>

                {teacher.salary ? (
                  <>
                    {/* Salary Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm text-gray-600">Monthly Salary</p>
                        <p className="text-2xl font-bold text-primary mt-1">
                          ₹{teacher.salary.toLocaleString()}
                        </p>
                      </div>
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <p className="text-sm text-gray-600">Annual Salary</p>
                        <p className="text-2xl font-bold text-secondary mt-1">
                          ₹{(teacher.salary * 12).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {/* Bank Details */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-3">Bank Account Details</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {teacher.bank_account && (
                          <div>
                            <p className="text-sm text-gray-500">Account Number</p>
                            <p className="text-sm font-medium text-gray-900 mt-1">{teacher.bank_account}</p>
                          </div>
                        )}
                        {teacher.ifsc_code && (
                          <div>
                            <p className="text-sm text-gray-500">IFSC Code</p>
                            <p className="text-sm font-medium text-gray-900 mt-1">{teacher.ifsc_code}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="bg-gray-50 p-8 rounded-lg text-center">
                    <IndianRupee className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No salary information available</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Salary details will be displayed here
                    </p>
                  </div>
                )}

                {/* Payment History Placeholder */}
                <div className="mt-6">
                  <h4 className="font-medium text-gray-900 mb-3">Payment History</h4>
                  <div className="bg-gray-50 p-8 rounded-lg text-center">
                    <IndianRupee className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">Payment history coming soon</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Monthly salary payment records will be displayed here
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === "documents" && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Documents</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: "Aadhar Card", uploaded: true },
                  { name: "PAN Card", uploaded: true },
                  { name: "Degree Certificate", uploaded: true },
                  { name: "B.Ed. Certificate", uploaded: true },
                  { name: "Experience Certificate", uploaded: false },
                  { name: "Police Verification", uploaded: false },
                ].map((doc, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${doc.uploaded ? "bg-green-50" : "bg-gray-50"}`}>
                          <Upload className={`h-5 w-5 ${doc.uploaded ? "text-success" : "text-gray-400"}`} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                          <p className={`text-xs mt-1 ${doc.uploaded ? "text-success" : "text-gray-500"}`}>
                            {doc.uploaded ? "Uploaded" : "Not uploaded"}
                          </p>
                        </div>
                      </div>
                      <Button variant={doc.uploaded ? "outline" : "default"} size="sm">
                        {doc.uploaded ? "View" : "Upload"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
