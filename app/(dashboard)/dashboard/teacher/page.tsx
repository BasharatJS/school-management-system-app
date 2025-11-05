"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  ClipboardCheck,
  FileText,
  BookMarked,
  Users,
  Clock,
  Calendar,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getTeacherStats } from "@/lib/queries/dashboard";
import { toast } from "react-hot-toast";

export default function TeacherDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    myClasses: 0,
    totalStudents: 0,
    pendingHomework: 0,
    todayClasses: 0,
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const user = await getCurrentUser();
      if (!user?.profile?.school_id) {
        toast.error("School ID not found");
        return;
      }

      // Get teacher ID from profiles or teachers table
      const teacherId = user.profile.teacher_id || user.profile.id;

      const statsData = await getTeacherStats(teacherId, user.profile.school_id);
      setStats(statsData);
    } catch (error: any) {
      console.error("Error loading dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Welcome back! Here's your teaching schedule and tasks for today
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="My Classes"
          value={stats.myClasses}
          icon={BookOpen}
          description="Classes assigned"
        />
        <StatsCard
          title="Total Students"
          value={stats.totalStudents}
          icon={Users}
          description="Across all classes"
        />
        <StatsCard
          title="Today's Classes"
          value={stats.todayClasses}
          icon={Clock}
          description="Scheduled today"
        />
        <StatsCard
          title="Pending Homework"
          value={stats.pendingHomework}
          icon={BookMarked}
          description="To be evaluated"
        />
      </div>

      {/* My Classes & Today's Timetable */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>My Classes</CardTitle>
            <CardDescription>Classes you are teaching</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  class: "Class 10-A",
                  subject: "Mathematics",
                  students: 40,
                  isClassTeacher: true,
                },
                {
                  class: "Class 10-B",
                  subject: "Mathematics",
                  students: 38,
                  isClassTeacher: false,
                },
                {
                  class: "Class 9-A",
                  subject: "Mathematics",
                  students: 42,
                  isClassTeacher: false,
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-900">{item.class}</p>
                        {item.isClassTeacher && (
                          <Badge variant="default" className="text-xs">
                            Class Teacher
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        {item.subject} • {item.students} students
                      </p>
                    </div>
                  </div>
                  <Link href={`/students?class=${item.class}`}>
                    <Button size="sm" variant="outline">
                      View
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Today's Timetable
            </CardTitle>
            <CardDescription>Your classes for today</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                {
                  period: "Period 1",
                  time: "08:00 - 08:45",
                  class: "Class 10-A",
                  subject: "Mathematics",
                  room: "Room 201",
                  completed: true,
                },
                {
                  period: "Period 3",
                  time: "09:35 - 10:20",
                  class: "Class 10-B",
                  subject: "Mathematics",
                  room: "Room 202",
                  completed: true,
                },
                {
                  period: "Period 5",
                  time: "11:10 - 11:55",
                  class: "Class 9-A",
                  subject: "Mathematics",
                  room: "Room 105",
                  completed: false,
                },
                {
                  period: "Period 7",
                  time: "13:00 - 13:45",
                  class: "Class 10-A",
                  subject: "Mathematics",
                  room: "Room 201",
                  completed: false,
                },
              ].map((period, index) => (
                <div
                  key={index}
                  className={`flex items-center justify-between rounded-lg border p-3 ${
                    period.completed ? "border-gray-200 bg-gray-50" : "border-primary bg-primary/5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {period.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-success" />
                    ) : (
                      <Clock className="h-5 w-5 text-primary" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {period.period} • {period.class}
                      </p>
                      <p className="text-xs text-gray-500">
                        {period.time} • {period.room}
                      </p>
                    </div>
                  </div>
                  {period.completed && (
                    <Badge variant="outline" className="bg-white">
                      Completed
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Pending Tasks */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <Link href="/attendance">
                <Button className="w-full justify-start" variant="outline">
                  <ClipboardCheck className="mr-2 h-4 w-4" />
                  Mark Attendance
                </Button>
              </Link>
              <Link href="/homework/create">
                <Button className="w-full justify-start" variant="outline">
                  <BookMarked className="mr-2 h-4 w-4" />
                  Create Homework
                </Button>
              </Link>
              <Link href="/exams">
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="mr-2 h-4 w-4" />
                  Enter Exam Marks
                </Button>
              </Link>
              <Link href="/timetable">
                <Button className="w-full justify-start" variant="outline">
                  <Calendar className="mr-2 h-4 w-4" />
                  View Full Timetable
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pending Homework Evaluation</CardTitle>
            <CardDescription>Submissions waiting for your review</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  title: "Chapter 5 - Quadratic Equations",
                  class: "Class 10-A",
                  submissions: 35,
                  total: 40,
                  dueDate: "Yesterday",
                },
                {
                  title: "Trigonometry Practice Problems",
                  class: "Class 10-B",
                  submissions: 30,
                  total: 38,
                  dueDate: "2 days ago",
                },
                {
                  title: "Algebra Worksheet",
                  class: "Class 9-A",
                  submissions: 38,
                  total: 42,
                  dueDate: "3 days ago",
                },
              ].map((homework, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{homework.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{homework.class}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-2 flex-1 rounded-full bg-gray-200">
                        <div
                          className="h-2 rounded-full bg-primary"
                          style={{
                            width: `${(homework.submissions / homework.total) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-gray-500">
                        {homework.submissions}/{homework.total}
                      </span>
                    </div>
                  </div>
                  <Link href="/homework">
                    <Button size="sm" variant="outline">
                      Evaluate
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
