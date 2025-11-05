"use client";

import { useState } from "react";
import { Calendar, Download, Search, Filter, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// Mock attendance data
const mockAttendanceData = [
  {
    id: "1",
    name: "Rahul Sharma",
    rollNumber: 1,
    admissionNo: "STU20240001",
    class: "Class 10",
    section: "A",
    totalDays: 220,
    presentDays: 205,
    absentDays: 10,
    halfDays: 3,
    leaveDays: 2,
    percentage: 93.2,
  },
  {
    id: "2",
    name: "Priya Verma",
    rollNumber: 2,
    admissionNo: "STU20240002",
    class: "Class 9",
    section: "A",
    totalDays: 220,
    presentDays: 198,
    absentDays: 18,
    halfDays: 2,
    leaveDays: 2,
    percentage: 90.0,
  },
  {
    id: "3",
    name: "Aarav Kumar",
    rollNumber: 3,
    admissionNo: "STU20240003",
    class: "Class 10",
    section: "B",
    totalDays: 220,
    presentDays: 210,
    absentDays: 7,
    halfDays: 2,
    leaveDays: 1,
    percentage: 95.5,
  },
  {
    id: "4",
    name: "Diya Patel",
    rollNumber: 4,
    admissionNo: "STU20240004",
    class: "Class 8",
    section: "A",
    totalDays: 220,
    presentDays: 195,
    absentDays: 20,
    halfDays: 3,
    leaveDays: 2,
    percentage: 88.6,
  },
  {
    id: "5",
    name: "Arjun Singh",
    rollNumber: 5,
    admissionNo: "STU20240005",
    class: "Class 10",
    section: "A",
    totalDays: 220,
    presentDays: 160,
    absentDays: 50,
    halfDays: 5,
    leaveDays: 5,
    percentage: 72.7,
  },
];

const CLASSES = ["All", "Nursery", "LKG", "UKG", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"];
const SECTIONS = ["All", "A", "B", "C"];

export default function AttendanceReportsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");
  const [selectedSection, setSelectedSection] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showLowAttendance, setShowLowAttendance] = useState(false);

  // Filter data
  const filteredData = mockAttendanceData.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.admissionNo.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesClass = selectedClass === "All" || student.class === selectedClass;
    const matchesSection = selectedSection === "All" || student.section === selectedSection;
    const matchesAttendance = !showLowAttendance || student.percentage < 75;

    return matchesSearch && matchesClass && matchesSection && matchesAttendance;
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const getAttendanceColor = (percentage: number) => {
    if (percentage >= 90) return "text-success";
    if (percentage >= 75) return "text-warning";
    return "text-destructive";
  };

  const getAttendanceBadge = (percentage: number) => {
    if (percentage >= 90) return "bg-success text-white";
    if (percentage >= 75) return "bg-warning text-white";
    return "bg-destructive text-white";
  };

  // Calculate summary stats
  const totalStudents = filteredData.length;
  const avgAttendance = filteredData.length > 0
    ? (filteredData.reduce((sum, s) => sum + s.percentage, 0) / filteredData.length).toFixed(1)
    : 0;
  const lowAttendanceCount = filteredData.filter(s => s.percentage < 75).length;
  const excellentAttendanceCount = filteredData.filter(s => s.percentage >= 90).length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Attendance Reports</h1>
          <p className="text-gray-500 mt-1">View and analyze student attendance records</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Export to Excel
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Search */}
          <div>
            <Label htmlFor="search">Search Student</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id="search"
                type="text"
                placeholder="Name or Admission No"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Class Filter */}
          <div>
            <Label htmlFor="class">Class</Label>
            <select
              id="class"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          {/* Section Filter */}
          <div>
            <Label htmlFor="section">Section</Label>
            <select
              id="section"
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec === "All" ? "All Sections" : `Section ${sec}`}
                </option>
              ))}
            </select>
          </div>

          {/* Date From */}
          <div>
            <Label htmlFor="dateFrom">From Date</Label>
            <Input
              id="dateFrom"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>

          {/* Date To */}
          <div>
            <Label htmlFor="dateTo">To Date</Label>
            <Input
              id="dateTo"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>

        {/* Low Attendance Filter */}
        <div className="mt-4 flex items-center gap-2">
          <input
            type="checkbox"
            id="lowAttendance"
            checked={showLowAttendance}
            onChange={(e) => setShowLowAttendance(e.target.checked)}
            className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
          />
          <Label htmlFor="lowAttendance" className="cursor-pointer mb-0">
            Show only students with attendance below 75% (Defaulters)
          </Label>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{totalStudents}</p>
            </div>
            <Calendar className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Average Attendance</p>
              <p className="text-2xl font-bold text-primary mt-1">{avgAttendance}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Excellent (≥90%)</p>
              <p className="text-2xl font-bold text-success mt-1">{excellentAttendanceCount}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-success" />
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Low Attendance (&lt;75%)</p>
              <p className="text-2xl font-bold text-destructive mt-1">{lowAttendanceCount}</p>
            </div>
            <TrendingDown className="h-8 w-8 text-destructive" />
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Class-Section
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Days
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Present
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Absent
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Half-day
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Leave
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Percentage
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary text-white">
                          {getInitials(student.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{student.name}</div>
                        <div className="text-sm text-gray-500">
                          Roll {student.rollNumber} | {student.admissionNo}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {student.class}-{student.section}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="text-sm font-medium text-gray-900">{student.totalDays}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="text-sm font-medium text-success">{student.presentDays}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="text-sm font-medium text-destructive">{student.absentDays}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="text-sm font-medium text-warning">{student.halfDays}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="text-sm font-medium text-gray-700">{student.leaveDays}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            student.percentage >= 90
                              ? "bg-success"
                              : student.percentage >= 75
                              ? "bg-warning"
                              : "bg-destructive"
                          }`}
                          style={{ width: `${student.percentage}%` }}
                        />
                      </div>
                      <span className={`text-sm font-medium ${getAttendanceColor(student.percentage)}`}>
                        {student.percentage}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <Badge className={getAttendanceBadge(student.percentage)}>
                      {student.percentage >= 90
                        ? "Excellent"
                        : student.percentage >= 75
                        ? "Good"
                        : "Low"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredData.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No attendance records found matching your criteria.</p>
          </div>
        )}

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing <span className="font-medium">{filteredData.length}</span> of{" "}
            <span className="font-medium">{mockAttendanceData.length}</span> students
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled>
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
