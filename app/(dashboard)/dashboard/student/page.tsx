"use client";

import { useEffect, useState } from "react";
import {
  User,
  ClipboardCheck,
  FileText,
  BookMarked,
  IndianRupee,
  Calendar,
  Award,
  Bell,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getStudentStats, getStudentRecentMarks } from "@/lib/queries/dashboard";
import { toast } from "react-hot-toast";

export default function StudentDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSubjects: 0,
    pendingHomework: 0,
    attendancePercentage: 0,
    pendingFees: 0,
  });
  const [recentMarks, setRecentMarks] = useState<any[]>([]);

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

      const studentId = user.profile.student_id || user.profile.id;

      const [statsData, marksData] = await Promise.all([
        getStudentStats(studentId, user.profile.school_id),
        getStudentRecentMarks(studentId, user.profile.school_id, 5),
      ]);

      setStats(statsData);
      setRecentMarks(marksData);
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
        <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Welcome back! Here's your academic progress and upcoming activities
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Attendance"
          value={`${stats.attendancePercentage}%`}
          icon={ClipboardCheck}
          description="Overall attendance"
        />
        <StatsCard
          title="Total Subjects"
          value={stats.totalSubjects}
          icon={FileText}
          description="Subjects enrolled"
        />
        <StatsCard
          title="Pending Homework"
          value={stats.pendingHomework}
          icon={BookMarked}
          description="To be submitted"
        />
        <StatsCard
          title="Fee Pending"
          value={`₹${(stats.pendingFees / 1000).toFixed(0)}K`}
          icon={IndianRupee}
          description="To be paid"
        />
      </div>

      {/* Today's Timetable & Pending Homework */}
      <div className="grid gap-6 md:grid-cols-2">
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
                  subject: "Mathematics",
                  teacher: "Mr. Sharma",
                  room: "Room 201",
                },
                {
                  period: "Period 2",
                  time: "08:45 - 09:30",
                  subject: "English",
                  teacher: "Mrs. Gupta",
                  room: "Room 105",
                },
                {
                  period: "Period 3",
                  time: "09:35 - 10:20",
                  subject: "Science",
                  teacher: "Mr. Patel",
                  room: "Lab 1",
                },
                {
                  period: "Period 4",
                  time: "10:20 - 11:05",
                  subject: "Social Science",
                  teacher: "Mrs. Verma",
                  room: "Room 203",
                },
              ].map((period, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-lg border border-gray-200 p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {period.period} • {period.subject}
                    </p>
                    <p className="text-xs text-gray-500">
                      {period.time} • {period.teacher} • {period.room}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/timetable">
              <Button className="mt-4 w-full" variant="outline">
                View Full Timetable
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookMarked className="h-5 w-5" />
              Pending Homework
            </CardTitle>
            <CardDescription>Assignments to be submitted</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  subject: "Mathematics",
                  title: "Chapter 5 - Quadratic Equations",
                  dueDate: "Tomorrow",
                  priority: "high",
                },
                {
                  subject: "Science",
                  title: "Experiment Report - Chemical Reactions",
                  dueDate: "In 2 days",
                  priority: "medium",
                },
                {
                  subject: "English",
                  title: "Essay - My Favorite Book",
                  dueDate: "In 3 days",
                  priority: "low",
                },
              ].map((homework, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-900">{homework.subject}</p>
                      {homework.priority === "high" && (
                        <Badge variant="destructive" className="text-xs">
                          Urgent
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{homework.title}</p>
                    <p className="text-xs text-gray-500 mt-1">Due: {homework.dueDate}</p>
                  </div>
                  <Link href="/homework">
                    <Button size="sm" variant="outline">
                      Submit
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
            <Link href="/homework">
              <Button className="mt-4 w-full" variant="outline">
                View All Homework
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent Results & Announcements */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Recent Exam Results
            </CardTitle>
            <CardDescription>Your latest academic performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  exam: "Mid-term Examination",
                  totalMarks: 500,
                  obtained: 425,
                  percentage: 85,
                  grade: "A",
                  rank: 5,
                },
                {
                  exam: "Unit Test 2",
                  totalMarks: 100,
                  obtained: 88,
                  percentage: 88,
                  grade: "A",
                  rank: 3,
                },
              ].map((result, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{result.exam}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {result.obtained}/{result.totalMarks} marks
                      </p>
                    </div>
                    <Badge className="bg-success text-white">{result.grade}</Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Percentage</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {result.percentage}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Class Rank</p>
                      <p className="text-sm font-semibold text-gray-900">{result.rank}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/exams/results">
              <Button className="mt-4 w-full" variant="outline">
                View All Results
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Announcements
            </CardTitle>
            <CardDescription>Important updates and notices</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  title: "Annual Sports Day",
                  content: "Annual sports day will be held on 15th November.",
                  date: "2 days ago",
                  type: "event",
                },
                {
                  title: "Parent-Teacher Meeting",
                  content: "PTM scheduled for 20th November at 10:00 AM.",
                  date: "3 days ago",
                  type: "meeting",
                },
                {
                  title: "Final Exams Schedule",
                  content: "Final examinations will begin from 1st December.",
                  date: "5 days ago",
                  type: "exam",
                },
              ].map((announcement, index) => (
                <div
                  key={index}
                  className="border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {announcement.title}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">{announcement.content}</p>
                      <p className="text-xs text-gray-400 mt-2">{announcement.date}</p>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {announcement.type}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/announcements">
              <Button className="mt-4 w-full" variant="outline">
                View All Announcements
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
