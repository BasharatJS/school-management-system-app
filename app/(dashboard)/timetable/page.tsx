"use client";

import { useState } from "react";
import { Calendar, Clock, Plus, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

// Mock timetable data
const mockTimetable = {
  Monday: [
    { period: 1, time: "8:00 - 8:45", subject: "Mathematics", teacher: "Priya Sharma", room: "101" },
    { period: 2, time: "8:45 - 9:30", subject: "English", teacher: "Mohammed Alam", room: "102" },
    { period: 3, time: "9:30 - 10:15", subject: "Physics", teacher: "Rajesh Kumar", room: "Lab 1" },
    { period: 4, time: "10:35 - 11:20", subject: "Chemistry", teacher: "Rajesh Kumar", room: "Lab 2" },
    { period: 5, time: "11:20 - 12:05", subject: "Hindi", teacher: "Kavita Singh", room: "103" },
    { period: 6, time: "12:05 - 12:50", subject: "Computer Science", teacher: "Amit Verma", room: "Computer Lab" },
  ],
  Tuesday: [
    { period: 1, time: "8:00 - 8:45", subject: "Chemistry", teacher: "Rajesh Kumar", room: "Lab 2" },
    { period: 2, time: "8:45 - 9:30", subject: "Mathematics", teacher: "Priya Sharma", room: "101" },
    { period: 3, time: "9:30 - 10:15", subject: "English", teacher: "Mohammed Alam", room: "102" },
    { period: 4, time: "10:35 - 11:20", subject: "Hindi", teacher: "Kavita Singh", room: "103" },
    { period: 5, time: "11:20 - 12:05", subject: "Physics", teacher: "Rajesh Kumar", room: "Lab 1" },
    { period: 6, time: "12:05 - 12:50", subject: "Physical Education", teacher: "Sports Teacher", room: "Ground" },
  ],
  Wednesday: [
    { period: 1, time: "8:00 - 8:45", subject: "English", teacher: "Mohammed Alam", room: "102" },
    { period: 2, time: "8:45 - 9:30", subject: "Physics", teacher: "Rajesh Kumar", room: "Lab 1" },
    { period: 3, time: "9:30 - 10:15", subject: "Mathematics", teacher: "Priya Sharma", room: "101" },
    { period: 4, time: "10:35 - 11:20", subject: "Computer Science", teacher: "Amit Verma", room: "Computer Lab" },
    { period: 5, time: "11:20 - 12:05", subject: "Chemistry", teacher: "Rajesh Kumar", room: "Lab 2" },
    { period: 6, time: "12:05 - 12:50", subject: "Hindi", teacher: "Kavita Singh", room: "103" },
  ],
  Thursday: [
    { period: 1, time: "8:00 - 8:45", subject: "Hindi", teacher: "Kavita Singh", room: "103" },
    { period: 2, time: "8:45 - 9:30", subject: "Chemistry", teacher: "Rajesh Kumar", room: "Lab 2" },
    { period: 3, time: "9:30 - 10:15", subject: "Computer Science", teacher: "Amit Verma", room: "Computer Lab" },
    { period: 4, time: "10:35 - 11:20", subject: "English", teacher: "Mohammed Alam", room: "102" },
    { period: 5, time: "11:20 - 12:05", subject: "Mathematics", teacher: "Priya Sharma", room: "101" },
    { period: 6, time: "12:05 - 12:50", subject: "Physics", teacher: "Rajesh Kumar", room: "Lab 1" },
  ],
  Friday: [
    { period: 1, time: "8:00 - 8:45", subject: "Physics", teacher: "Rajesh Kumar", room: "Lab 1" },
    { period: 2, time: "8:45 - 9:30", subject: "Hindi", teacher: "Kavita Singh", room: "103" },
    { period: 3, time: "9:30 - 10:15", subject: "English", teacher: "Mohammed Alam", room: "102" },
    { period: 4, time: "10:35 - 11:20", subject: "Mathematics", teacher: "Priya Sharma", room: "101" },
    { period: 5, time: "11:20 - 12:05", subject: "Computer Science", teacher: "Amit Verma", room: "Computer Lab" },
    { period: 6, time: "12:05 - 12:50", subject: "Library", teacher: "Librarian", room: "Library" },
  ],
  Saturday: [
    { period: 1, time: "8:00 - 8:45", subject: "Mathematics", teacher: "Priya Sharma", room: "101" },
    { period: 2, time: "8:45 - 9:30", subject: "Physics", teacher: "Rajesh Kumar", room: "Lab 1" },
    { period: 3, time: "9:30 - 10:15", subject: "Chemistry", teacher: "Rajesh Kumar", room: "Lab 2" },
    { period: 4, time: "10:35 - 11:20", subject: "Activity", teacher: "Class Teacher", room: "Classroom" },
  ],
};

const CLASSES = ["Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"];
const SECTIONS = ["A", "B", "C"];

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function TimetablePage() {
  const [selectedClass, setSelectedClass] = useState("Class 10");
  const [selectedSection, setSelectedSection] = useState("A");

  const getSubjectColor = (subject: string) => {
    const colors: { [key: string]: string } = {
      Mathematics: "bg-blue-100 text-blue-800 border-blue-200",
      English: "bg-green-100 text-green-800 border-green-200",
      Physics: "bg-purple-100 text-purple-800 border-purple-200",
      Chemistry: "bg-pink-100 text-pink-800 border-pink-200",
      Hindi: "bg-orange-100 text-orange-800 border-orange-200",
      "Computer Science": "bg-indigo-100 text-indigo-800 border-indigo-200",
      "Physical Education": "bg-emerald-100 text-emerald-800 border-emerald-200",
      Library: "bg-amber-100 text-amber-800 border-amber-200",
      Activity: "bg-rose-100 text-rose-800 border-rose-200",
    };
    return colors[subject] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Timetable</h1>
          <p className="text-gray-500 mt-1">View and manage class schedules</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <Button className="bg-primary hover:bg-primary/90 gap-2">
            <Plus className="h-4 w-4" />
            Create Timetable
          </Button>
        </div>
      </div>

      {/* Class Selection */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  Section {sec}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Timetable Grid */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <h2 className="font-semibold text-gray-900">
            {selectedClass} - Section {selectedSection}
          </h2>
          <p className="text-sm text-gray-600 mt-1">Weekly Schedule</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                  Period
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                  Time
                </th>
                {weekDays.map((day) => (
                  <th
                    key={day}
                    className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[1, 2, 3, 4, 5, 6].map((period) => {
                const firstDayPeriod = mockTimetable.Monday.find((p) => p.period === period);

                return (
                  <tr key={period} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 text-center">
                      {period === 4 ? (
                        <>
                          <div className="text-xs text-gray-500 mb-1">Break</div>
                          <div>{period}</div>
                        </>
                      ) : (
                        period
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {firstDayPeriod?.time || "-"}
                      </div>
                    </td>
                    {weekDays.map((day) => {
                      const periodData = (mockTimetable as any)[day]?.find(
                        (p: any) => p.period === period
                      );

                      return (
                        <td key={day} className="px-2 py-2">
                          {periodData ? (
                            <div
                              className={`p-3 rounded-lg border ${getSubjectColor(
                                periodData.subject
                              )} transition-all hover:shadow-md`}
                            >
                              <div className="font-medium text-sm mb-1">{periodData.subject}</div>
                              <div className="text-xs opacity-75">{periodData.teacher}</div>
                              <div className="text-xs opacity-75 mt-1 flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {periodData.room}
                              </div>
                            </div>
                          ) : (
                            <div className="p-3 text-center text-gray-400 text-sm">-</div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-100 border border-blue-200"></div>
              <span className="text-xs text-gray-600">Mathematics</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-100 border border-green-200"></div>
              <span className="text-xs text-gray-600">English</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-purple-100 border border-purple-200"></div>
              <span className="text-xs text-gray-600">Physics</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-pink-100 border border-pink-200"></div>
              <span className="text-xs text-gray-600">Chemistry</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-orange-100 border border-orange-200"></div>
              <span className="text-xs text-gray-600">Hindi</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-indigo-100 border border-indigo-200"></div>
              <span className="text-xs text-gray-600">Computer Science</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
