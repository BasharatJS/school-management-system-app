"use client";

import { useState, useEffect } from "react";
import { Calendar, Users, Check, X, Clock, UserMinus, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "react-hot-toast";
import { getClassAttendance, markBulkAttendance, getClasses, type AttendanceStatus } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";

interface Student {
  id: string;
  first_name: string;
  last_name: string;
  roll_number: number;
  student_code: string;
  attendance_status: AttendanceStatus | null;
  attendance_id: string | null;
  attendance_remarks: string | null;
}

const SECTIONS = ["A", "B", "C"];

export default function MarkAttendancePage() {
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [attendanceLoaded, setAttendanceLoaded] = useState(false);
  const [classes, setClasses] = useState<any[]>([]);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    fetchClassesAndUser();
  }, []);

  const fetchClassesAndUser = async () => {
    try {
      const user = await getCurrentUser();
      if (!user?.profile?.school_id) {
        toast.error("School ID not found");
        return;
      }

      setSchoolId(user.profile.school_id);
      setUserId(user.id);

      const classesData = await getClasses(user.profile.school_id);
      setClasses(classesData);
    } catch (error: any) {
      console.error("Error fetching classes:", error);
      toast.error("Failed to load classes");
    }
  };

  const loadStudents = async (showToast: boolean = true) => {
    if (!selectedClass || !selectedSection) {
      toast.error("Please select class and section");
      return;
    }

    if (!schoolId) {
      toast.error("School ID not found");
      return;
    }

    try {
      setLoading(true);

      const data = await getClassAttendance(
        schoolId,
        selectedClass,
        selectedDate,
        selectedSection
      );

      // Transform data to set default status as "Present"
      const studentsWithStatus = data.map((student: any) => ({
        ...student,
        attendance_status: student.attendance_status || "Present" as AttendanceStatus,
      }));

      setStudents(studentsWithStatus);
      setAttendanceLoaded(true);

      if (showToast) {
        if (studentsWithStatus.length === 0) {
          toast.error(`No students found in Section ${selectedSection}`);
        } else {
          toast.success(`Loaded ${studentsWithStatus.length} students from Section ${selectedSection}`);
        }
      }
    } catch (error: any) {
      console.error("Error loading students:", error);
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = (studentId: string, status: AttendanceStatus) => {
    setStudents(students.map(s => s.id === studentId ? { ...s, attendance_status: status } : s));
  };

  const markAllPresent = () => {
    setStudents(students.map(s => ({ ...s, attendance_status: "Present" as AttendanceStatus })));
    toast.success("Marked all students as Present");
  };

  const markAllAbsent = () => {
    setStudents(students.map(s => ({ ...s, attendance_status: "Absent" as AttendanceStatus })));
    toast.success("Marked all students as Absent");
  };

  const submitAttendance = async () => {
    if (!schoolId || !userId) {
      toast.error("Missing school or user information");
      return;
    }

    try {
      setSubmitting(true);

      await markBulkAttendance({
        school_id: schoolId,
        class_id: selectedClass,
        section: selectedSection,
        date: selectedDate,
        marked_by: userId,
        attendances: students.map((s) => ({
          student_id: s.id,
          status: s.attendance_status || "Present",
          remarks: s.attendance_remarks || undefined,
        })),
      });

      toast.success("Attendance submitted successfully!");

      // Reload students to show updated attendance (without showing load toast)
      await loadStudents(false);
    } catch (error: any) {
      console.error("Error submitting attendance:", error);
      toast.error("Failed to submit attendance. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const getInitials = (firstName: string | null, lastName: string | null) => {
    const first = firstName && firstName.length > 0 ? firstName[0] : '';
    const last = lastName && lastName.length > 0 ? lastName[0] : '';
    return `${first}${last}`.toUpperCase() || '??';
  };

  const getStatusColor = (status: AttendanceStatus | null) => {
    switch (status) {
      case "Present": return "bg-success text-white";
      case "Absent": return "bg-destructive text-white";
      case "Half-day": return "bg-warning text-white";
      case "Leave": return "bg-gray-500 text-white";
      default: return "bg-success text-white";
    }
  };

  const getStatusIcon = (status: AttendanceStatus | null) => {
    switch (status) {
      case "Present": return <Check className="h-4 w-4" />;
      case "Absent": return <X className="h-4 w-4" />;
      case "Half-day": return <Clock className="h-4 w-4" />;
      case "Leave": return <UserMinus className="h-4 w-4" />;
      default: return <Check className="h-4 w-4" />;
    }
  };

  const presentCount = students.filter(s => s.attendance_status === "Present").length;
  const absentCount = students.filter(s => s.attendance_status === "Absent").length;
  const halfDayCount = students.filter(s => s.attendance_status === "Half-day").length;
  const leaveCount = students.filter(s => s.attendance_status === "Leave").length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Mark Attendance</h1>
        <p className="text-gray-500 mt-1">Mark daily attendance for students</p>
      </div>

      {/* Selection Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="class">
              Class <span className="text-destructive">*</span>
            </Label>
            <select
              id="class"
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setAttendanceLoaded(false);
              }}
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

          <div>
            <Label htmlFor="section">
              Section <span className="text-destructive">*</span>
            </Label>
            <select
              id="section"
              value={selectedSection}
              onChange={(e) => {
                setSelectedSection(e.target.value);
                setAttendanceLoaded(false);
              }}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select Section</option>
              {SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="date">
              Date <span className="text-destructive">*</span>
            </Label>
            <Input
              id="date"
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setAttendanceLoaded(false);
              }}
            />
          </div>

          <div className="flex items-end">
            <Button
              onClick={() => loadStudents()}
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90"
            >
              <Users className="h-4 w-4 mr-2" />
              {loading ? "Loading..." : "Load Students"}
            </Button>
          </div>
        </div>
      </div>

      {/* Attendance Section */}
      {attendanceLoaded && students.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Students Found</h3>
          <p className="text-gray-600">
            There are no students in {classes.find(c => c.id === selectedClass)?.name || selectedClass} - Section {selectedSection}.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Please add students to this class first or select a different class/section.
          </p>
        </div>
      )}

      {attendanceLoaded && students.length > 0 && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{students.length}</p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">Present</p>
              <p className="text-2xl font-bold text-success mt-1">{presentCount}</p>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">Absent</p>
              <p className="text-2xl font-bold text-destructive mt-1">{absentCount}</p>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">Half-day</p>
              <p className="text-2xl font-bold text-warning mt-1">{halfDayCount}</p>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">On Leave</p>
              <p className="text-2xl font-bold text-gray-700 mt-1">{leaveCount}</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-gray-900">Quick Actions</h3>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={markAllPresent} className="gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Mark All Present
                </Button>
                <Button variant="outline" size="sm" onClick={markAllAbsent} className="gap-2 text-destructive">
                  <X className="h-4 w-4" />
                  Mark All Absent
                </Button>
              </div>
            </div>
          </div>

          {/* Students List */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-6">
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <h3 className="font-medium text-gray-900">
                {classes.find(c => c.id === selectedClass)?.name || selectedClass} - Section {selectedSection} - {new Date(selectedDate).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric"
                })}
              </h3>
              <p className="text-sm text-gray-600 mt-1">Mark attendance for each student</p>
            </div>

            <div className="divide-y divide-gray-200">
              {students.map((student) => {
                const fullName = `${student.first_name} ${student.last_name}`;
                const initials = getInitials(student.first_name, student.last_name);

                return (
                  <div key={student.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      {/* Student Info */}
                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary text-white">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-gray-900">{fullName}</p>
                          <p className="text-sm text-gray-500">
                            Roll No: {student.roll_number || "N/A"} | {student.student_code}
                          </p>
                        </div>
                      </div>

                      {/* Status Buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateStatus(student.id, "Present")}
                          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                            student.attendance_status === "Present"
                              ? "bg-success text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          <Check className="h-4 w-4 inline mr-1" />
                          Present
                        </button>
                        <button
                          onClick={() => updateStatus(student.id, "Absent")}
                          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                            student.attendance_status === "Absent"
                              ? "bg-destructive text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          <X className="h-4 w-4 inline mr-1" />
                          Absent
                        </button>
                        <button
                          onClick={() => updateStatus(student.id, "Half-day")}
                          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                            student.attendance_status === "Half-day"
                              ? "bg-warning text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          <Clock className="h-4 w-4 inline mr-1" />
                          Half-day
                        </button>
                        <button
                          onClick={() => updateStatus(student.id, "Leave")}
                          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                            student.attendance_status === "Leave"
                              ? "bg-gray-500 text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          <UserMinus className="h-4 w-4 inline mr-1" />
                          Leave
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setAttendanceLoaded(false);
                setStudents([]);
              }}
              disabled={submitting}
              size="lg"
            >
              Cancel
            </Button>
            <Button
              onClick={submitAttendance}
              disabled={submitting || students.length === 0}
              className="bg-success hover:bg-success/90 gap-2"
              size="lg"
            >
              <CheckCircle2 className="h-5 w-5" />
              {submitting ? "Submitting..." : "Submit Attendance"}
            </Button>
          </div>
        </>
      )}

      {/* Empty State */}
      {!attendanceLoaded && (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Students Loaded</h3>
          <p className="text-gray-600">
            Please select class, section, and date, then click "Load Students" to mark attendance
          </p>
        </div>
      )}
    </div>
  );
}
