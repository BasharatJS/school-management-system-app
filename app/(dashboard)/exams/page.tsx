"use client";

import { useState, useEffect } from "react";
import { Calendar, Plus, Edit, Eye, Trash2, FileText, ClipboardCheck, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import toast from "react-hot-toast";
import { getCurrentUser } from "@/lib/auth";
import { getExams, ExamStatus } from "@/lib/queries/exams";

export default function ExamsPage() {
  const [loading, setLoading] = useState(true);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [exams, setExams] = useState<any[]>([]);
  const [filter, setFilter] = useState<ExamStatus | "all">("all");

  useEffect(() => {
    initializePage();
  }, []);

  useEffect(() => {
    if (schoolId) {
      loadExams();
    }
  }, [schoolId, filter]);

  const initializePage = async () => {
    try {
      setLoading(true);
      const user = await getCurrentUser();
      if (!user?.profile?.school_id) {
        toast.error("School ID not found");
        return;
      }

      setSchoolId(user.profile.school_id);
    } catch (error: any) {
      console.error("Error initializing page:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const loadExams = async () => {
    if (!schoolId) return;

    try {
      setLoading(true);
      const filters = filter !== "all" ? { status: filter } : undefined;
      const data = await getExams(schoolId, filters);
      setExams(data);
    } catch (error: any) {
      console.error("Error loading exams:", error);
      toast.error("Failed to load exams");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Upcoming":
        return "bg-blue-500 text-white";
      case "Ongoing":
        return "bg-warning text-white";
      case "Completed":
        return "bg-success text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "Unit Test":
        return "bg-purple-500 text-white";
      case "Term":
        return "bg-primary text-white";
      case "Annual":
        return "bg-secondary text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  // Loading state
  if (loading && !exams.length) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-gray-600">Loading exams...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Exams</h1>
          <p className="text-gray-500 mt-1">Manage examinations and view results</p>
        </div>
        <Link href="/exams/create">
          <Button className="bg-primary hover:bg-primary/90 gap-2">
            <Plus className="h-4 w-4" />
            Create New Exam
          </Button>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Link href="/exams/create">
          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Create Exam</h3>
                <p className="text-sm text-gray-600">Set up new examination</p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/exams/marks">
          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-success/10 rounded-lg">
                <ClipboardCheck className="h-6 w-6 text-success" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Enter Marks</h3>
                <p className="text-sm text-gray-600">Add student marks</p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/exams/results">
          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-secondary/10 rounded-lg">
                <FileText className="h-6 w-6 text-secondary" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">View Results</h3>
                <p className="text-sm text-gray-600">See exam results</p>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex gap-2">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("all")}
          >
            All Exams
          </Button>
          <Button
            variant={filter === "Upcoming" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("Upcoming")}
          >
            Upcoming
          </Button>
          <Button
            variant={filter === "Ongoing" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("Ongoing")}
          >
            Ongoing
          </Button>
          <Button
            variant={filter === "Completed" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("Completed")}
          >
            Completed
          </Button>
        </div>
      </div>

      {/* Exams List */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">
            {filter === "all" ? "All Examinations" : `${filter} Exams`} ({exams.length})
          </h2>
        </div>

        {exams.length === 0 ? (
          <div className="p-12 text-center">
            <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Exams Found</h3>
            <p className="text-gray-600 mb-4">Get started by creating your first exam</p>
            <Link href="/exams/create">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create New Exam
              </Button>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {exams.map((exam) => (
              <div key={exam.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-medium text-gray-900">{exam.name}</h3>
                      <Badge className={getTypeBadge(exam.exam_type)}>{exam.exam_type}</Badge>
                      <Badge className={getStatusBadge(exam.status)}>{exam.status}</Badge>
                      {exam.is_published && (
                        <Badge variant="outline" className="text-success border-success">
                          Published
                        </Badge>
                      )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-3">
                      <div>
                        <p className="text-xs text-gray-500">Academic Year</p>
                        <p className="text-sm font-medium text-gray-900">{exam.academic_year}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Start Date</p>
                        <p className="text-sm font-medium text-gray-900">
                          {new Date(exam.start_date).toLocaleDateString("en-IN")}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">End Date</p>
                        <p className="text-sm font-medium text-gray-900">
                          {new Date(exam.end_date).toLocaleDateString("en-IN")}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link href="/exams/results">
                      <Button variant="outline" size="sm" className="gap-2">
                        <Eye className="h-4 w-4" />
                        Results
                      </Button>
                    </Link>
                    {!exam.marksEntered && (
                      <Link href="/exams/marks">
                        <Button variant="outline" size="sm" className="gap-2">
                          <ClipboardCheck className="h-4 w-4" />
                          Enter Marks
                        </Button>
                      </Link>
                    )}
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
