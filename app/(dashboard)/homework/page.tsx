"use client";

import { useState } from "react";
import { BookMarked, Plus, Calendar, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";

// Mock homework data
const mockHomework = [
  {
    id: "1",
    title: "Chapter 5: Quadratic Equations - Exercise 5.1",
    subject: "Mathematics",
    class: "Class 10",
    section: "A",
    assignedDate: "2024-10-25",
    dueDate: "2024-10-28",
    description: "Solve all questions from Exercise 5.1 (Q1 to Q15)",
    totalStudents: 30,
    submitted: 18,
    status: "Ongoing",
  },
  {
    id: "2",
    title: "Essay on Global Warming",
    subject: "English",
    class: "Class 10",
    section: "B",
    assignedDate: "2024-10-24",
    dueDate: "2024-10-27",
    description: "Write a 500-word essay on Global Warming and its effects",
    totalStudents: 28,
    submitted: 28,
    status: "Completed",
  },
  {
    id: "3",
    title: "Experiment: Verification of Ohm's Law",
    subject: "Physics",
    class: "Class 10",
    section: "A",
    assignedDate: "2024-10-26",
    dueDate: "2024-10-29",
    description: "Perform experiment and submit lab report",
    totalStudents: 30,
    submitted: 5,
    status: "Ongoing",
  },
  {
    id: "4",
    title: "Chemical Reactions - Worksheet",
    subject: "Chemistry",
    class: "Class 10",
    section: "B",
    assignedDate: "2024-10-20",
    dueDate: "2024-10-26",
    description: "Complete worksheet on types of chemical reactions",
    totalStudents: 28,
    submitted: 15,
    status: "Overdue",
  },
  {
    id: "5",
    title: "Hindi Poetry Recitation",
    subject: "Hindi",
    class: "Class 10",
    section: "A",
    assignedDate: "2024-10-27",
    dueDate: "2024-11-02",
    description: "Learn and recite any poem from Chapter 3",
    totalStudents: 30,
    submitted: 0,
    status: "Ongoing",
  },
];

const CLASSES = ["All", "Class 9", "Class 10", "Class 11", "Class 12"];
const SECTIONS = ["All", "A", "B", "C"];
const STATUS_FILTER = ["All", "Ongoing", "Completed", "Overdue"];

export default function HomeworkPage() {
  const [selectedClass, setSelectedClass] = useState("All");
  const [selectedSection, setSelectedSection] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredHomework = mockHomework.filter((hw) => {
    const matchesClass = selectedClass === "All" || hw.class === selectedClass;
    const matchesSection = selectedSection === "All" || hw.section === selectedSection;
    const matchesStatus = statusFilter === "All" || hw.status === statusFilter;
    return matchesClass && matchesSection && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Ongoing":
        return "bg-primary text-white";
      case "Completed":
        return "bg-success text-white";
      case "Overdue":
        return "bg-destructive text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Ongoing":
        return <Clock className="h-4 w-4" />;
      case "Completed":
        return <CheckCircle2 className="h-4 w-4" />;
      case "Overdue":
        return <AlertCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getSubjectColor = (subject: string) => {
    const colors: { [key: string]: string } = {
      Mathematics: "text-blue-600 bg-blue-50",
      English: "text-green-600 bg-green-50",
      Physics: "text-purple-600 bg-purple-50",
      Chemistry: "text-pink-600 bg-pink-50",
      Hindi: "text-orange-600 bg-orange-50",
    };
    return colors[subject] || "text-gray-600 bg-gray-50";
  };

  const submissionPercentage = (submitted: number, total: number) => {
    return ((submitted / total) * 100).toFixed(0);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Homework</h1>
          <p className="text-gray-500 mt-1">Assign and track homework submissions</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 gap-2">
          <Plus className="h-4 w-4" />
          Assign Homework
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

          <div>
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {STATUS_FILTER.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-600">Total Homework</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{filteredHomework.length}</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-gray-600">Ongoing</p>
          <p className="text-2xl font-bold text-primary mt-1">
            {filteredHomework.filter((hw) => hw.status === "Ongoing").length}
          </p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-gray-600">Completed</p>
          <p className="text-2xl font-bold text-success mt-1">
            {filteredHomework.filter((hw) => hw.status === "Completed").length}
          </p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-gray-600">Overdue</p>
          <p className="text-2xl font-bold text-destructive mt-1">
            {filteredHomework.filter((hw) => hw.status === "Overdue").length}
          </p>
        </div>
      </div>

      {/* Homework List */}
      <div className="space-y-4">
        {filteredHomework.map((hw) => {
          const percentage = submissionPercentage(hw.submitted, hw.totalStudents);

          return (
            <div key={hw.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge className={getSubjectColor(hw.subject)}>{hw.subject}</Badge>
                    <Badge className={getStatusBadge(hw.status)} variant="outline">
                      {getStatusIcon(hw.status)}
                      <span className="ml-1">{hw.status}</span>
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{hw.title}</h3>
                  <p className="text-sm text-gray-600 mb-3">{hw.description}</p>

                  <div className="flex items-center gap-6 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <BookMarked className="h-4 w-4" />
                      <span>
                        {hw.class} - {hw.section}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>Assigned: {new Date(hw.assignedDate).toLocaleDateString("en-IN")}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span className={hw.status === "Overdue" ? "text-destructive font-medium" : ""}>
                        Due: {new Date(hw.dueDate).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm text-gray-600 mb-2">Submissions</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {hw.submitted}/{hw.totalStudents}
                  </div>
                  <div className="text-sm text-gray-600">{percentage}%</div>
                </div>
              </div>

              {/* Submission Progress Bar */}
              <div className="mb-3">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      hw.status === "Completed"
                        ? "bg-success"
                        : hw.status === "Overdue"
                        ? "bg-destructive"
                        : "bg-primary"
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  View Submissions
                </Button>
                <Button variant="outline" size="sm">
                  Edit
                </Button>
                {hw.status !== "Completed" && (
                  <Button variant="outline" size="sm">
                    Send Reminder
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredHomework.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <BookMarked className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Homework Found</h3>
          <p className="text-gray-600 mb-4">No homework assignments match your selected filters</p>
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="h-4 w-4 mr-2" />
            Assign Homework
          </Button>
        </div>
      )}
    </div>
  );
}
