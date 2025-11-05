"use client";

import { useState, useEffect } from "react";
import { Search, Download, Award, TrendingUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getGrade } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth";
import { getExams, getStudentExamSummary } from "@/lib/queries/exams";
import { getClasses } from "@/lib/queries/classes";
import toast from "react-hot-toast";

interface Subject {
  name: string;
  theory: number;
  practical: number;
  total: number;
  maxMarks: number;
}

interface StudentResult {
  id: string;
  name: string;
  admissionNo: string;
  class: string;
  section: string;
  rollNumber: string;
  rank: number;
  percentage: number;
  totalObtained: number;
  totalMax: number;
  subjects: Subject[];
}

export default function ExamResultsPage() {
  const [loading, setLoading] = useState(true);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [exams, setExams] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [results, setResults] = useState<StudentResult[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedExam, setSelectedExam] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");

  useEffect(() => {
    initializePage();
  }, []);

  useEffect(() => {
    if (selectedExam && selectedClass) {
      loadResults();
    }
  }, [selectedExam, selectedClass, selectedSection]);

  const initializePage = async () => {
    try {
      setLoading(true);
      const user = await getCurrentUser();
      if (!user?.profile?.school_id) {
        toast.error("School ID not found");
        return;
      }

      setSchoolId(user.profile.school_id);

      // Load exams and classes
      const [examsData, classesData] = await Promise.all([
        getExams(user.profile.school_id),
        getClasses(user.profile.school_id),
      ]);

      setExams(examsData);
      setClasses(classesData);
    } catch (error: any) {
      console.error("Error initializing page:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const loadResults = async () => {
    // For now, this is a placeholder
    // In a real implementation, you would fetch all student results for the exam/class
    // and calculate rankings, etc.
    setResults([]);
  };

  // Filter results
  const filteredResults = results.filter((result) => {
    const matchesSearch =
      result.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.admissionNo?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const getGradeBadge = (grade: string) => {
    if (grade === "A+" || grade === "A") return "bg-success text-white";
    if (grade === "B+" || grade === "B") return "bg-primary text-white";
    if (grade === "C") return "bg-warning text-white";
    return "bg-destructive text-white";
  };

  const avgPercentage = filteredResults.length > 0
    ? (filteredResults.reduce((sum, r) => sum + r.percentage, 0) / filteredResults.length).toFixed(2)
    : 0;

  const topperPercentage = filteredResults.length > 0
    ? Math.max(...filteredResults.map(r => r.percentage)).toFixed(2)
    : 0;

  const passCount = filteredResults.filter(r => r.percentage >= 33).length;

  // Initial loading state
  if (loading && !exams.length) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Exam Results</h1>
          <p className="text-gray-500 mt-1">View student performance and rankings</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Export Results
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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

          {/* Exam Filter */}
          <div>
            <Label htmlFor="exam">Exam</Label>
            <select
              id="exam"
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select Exam</option>
              {exams.map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.name} ({exam.exam_type})
                </option>
              ))}
            </select>
          </div>

          {/* Class Filter */}
          <div>
            <Label htmlFor="class">Class</Label>
            <select
              id="class"
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setSelectedSection("");
              }}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select Class</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {typeof cls.name === 'string' ? cls.name : cls.name?.name || 'Unknown Class'}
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
              <option value="">All Sections</option>
              {selectedClass && classes.find(c => c.id === selectedClass)?.sections?.map((sec: any, index: number) => {
                const sectionValue = typeof sec === 'string' ? sec : (sec?.name || sec);
                return (
                  <option key={`section-${index}-${sectionValue}`} value={sectionValue}>
                    Section {sectionValue}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{filteredResults.length}</p>
            </div>
            <Award className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Average %</p>
              <p className="text-2xl font-bold text-success mt-1">{avgPercentage}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-success" />
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Topper %</p>
              <p className="text-2xl font-bold text-primary mt-1">{topperPercentage}%</p>
            </div>
            <Award className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pass Count</p>
              <p className="text-2xl font-bold text-secondary mt-1">{passCount}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-secondary" />
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="space-y-4">
        {filteredResults.map((result) => {
          const grade = getGrade(result.percentage);

          return (
            <div key={result.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {/* Student Header */}
              <div className="bg-gray-50 p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary text-white">
                      {getInitials(result.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-gray-900">{result.name}</h3>
                    <p className="text-sm text-gray-600">
                      {result.class}-{result.section} | Roll No: {result.rollNumber} | {result.admissionNo}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge className="bg-primary text-white">Rank: {result.rank}</Badge>
                    <Badge className={getGradeBadge(grade)}>Grade: {grade}</Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    <span className="font-bold text-lg text-gray-900">{result.percentage}%</span>
                    <span className="text-gray-500 ml-2">
                      ({result.totalObtained}/{result.totalMax})
                    </span>
                  </p>
                </div>
              </div>

              {/* Subject-wise Marks */}
              <div className="p-4">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Subject
                        </th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">
                          Theory
                        </th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">
                          Practical
                        </th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">
                          Total
                        </th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">
                          Percentage
                        </th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">
                          Grade
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {result.subjects.map((subject, idx) => {
                        const subjectPercentage = ((subject.total / subject.maxMarks) * 100).toFixed(1);
                        const subjectGrade = getGrade(Number(subjectPercentage));

                        return (
                          <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                              {subject.name}
                            </td>
                            <td className="px-4 py-3 text-sm text-center text-gray-900">
                              {subject.theory}
                            </td>
                            <td className="px-4 py-3 text-sm text-center text-gray-900">
                              {subject.practical}
                            </td>
                            <td className="px-4 py-3 text-sm text-center font-medium text-gray-900">
                              {subject.total}/{subject.maxMarks}
                            </td>
                            <td className="px-4 py-3 text-sm text-center text-gray-900">
                              {subjectPercentage}%
                            </td>
                            <td className="px-4 py-3 text-center">
                              <Badge className={getGradeBadge(subjectGrade)} variant="outline">
                                {subjectGrade}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-gray-50 border-t-2 border-gray-300">
                      <tr>
                        <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-gray-900">
                          Total
                        </td>
                        <td className="px-4 py-3 text-sm text-center font-bold text-gray-900">
                          {result.totalObtained}/{result.totalMax}
                        </td>
                        <td className="px-4 py-3 text-sm text-center font-bold text-primary">
                          {result.percentage}%
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Badge className={`${getGradeBadge(grade)} font-bold`}>
                            {grade}
                          </Badge>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredResults.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Award className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Results Found</h3>
          <p className="text-gray-600">
            No exam results found matching your criteria
          </p>
        </div>
      )}
    </div>
  );
}
