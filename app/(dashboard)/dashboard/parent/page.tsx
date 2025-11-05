"use client";

import { useEffect, useState } from "react";
import {
  Users,
  ClipboardCheck,
  FileText,
  BookMarked,
  IndianRupee,
  Award,
  Bell,
  Calendar,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatsCard } from "@/components/dashboard/stats-card";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getParentChildStats } from "@/lib/queries/dashboard";
import { toast } from "react-hot-toast";

export default function ParentDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSubjects: 0,
    pendingHomework: 0,
    attendancePercentage: 0,
    pendingFees: 0,
  });
  const [children, setChildren] = useState<any[]>([]);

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

      // Get child's student ID from parent profile
      const childId = user.profile.child_id || user.profile.student_id;

      if (!childId) {
        toast.error("Child information not linked");
        return;
      }

      const statsData = await getParentChildStats(childId, user.profile.school_id);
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
        <h1 className="text-3xl font-bold text-gray-900">Parent Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Track your child's academic progress and activities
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

      {/* Children Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {children.map((child) => (
          <Card key={child.id}>
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-primary text-white text-lg">
                    {child.name
                      .split(" ")
                      .map((n: string) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{child.name}</h3>
                  <p className="text-sm text-gray-600">
                    {child.class} • Roll No: {child.rollNo}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Admission No: {child.admissionNo}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-blue-50 p-3">
                    <div className="flex items-center gap-2">
                      <ClipboardCheck className="h-4 w-4 text-primary" />
                      <p className="text-xs font-medium text-gray-600">Attendance</p>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-gray-900">
                      {child.attendance}%
                    </p>
                  </div>
                  <div className="rounded-lg bg-green-50 p-3">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-success" />
                      <p className="text-xs font-medium text-gray-600">Last Exam</p>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-gray-900">
                      {child.lastExamPercentage}%
                    </p>
                  </div>
                </div>

                {/* Pending Items */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between rounded-lg border border-gray-200 p-3">
                    <div className="flex items-center gap-2">
                      <BookMarked className="h-4 w-4 text-orange-600" />
                      <p className="text-sm text-gray-700">Pending Homework</p>
                    </div>
                    <Badge>{child.pendingHomework}</Badge>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-gray-200 p-3">
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-4 w-4 text-red-600" />
                      <p className="text-sm text-gray-700">Fee Pending</p>
                    </div>
                    <Badge variant="destructive">
                      ₹{child.feePending.toLocaleString("en-IN")}
                    </Badge>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Link href={`/students/${child.id}`} className="flex-1">
                    <Button variant="outline" className="w-full" size="sm">
                      View Profile
                    </Button>
                  </Link>
                  <Link href="/fees" className="flex-1">
                    <Button className="w-full" size="sm">
                      Pay Fees
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Upcoming Events & Recent Updates */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Events
            </CardTitle>
            <CardDescription>Important dates and events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  title: "Parent-Teacher Meeting",
                  date: "20 Nov 2024",
                  time: "10:00 AM",
                  type: "meeting",
                },
                {
                  title: "Annual Sports Day",
                  date: "15 Nov 2024",
                  time: "09:00 AM",
                  type: "event",
                },
                {
                  title: "Final Exams Begin",
                  date: "1 Dec 2024",
                  time: "All Day",
                  type: "exam",
                },
                {
                  title: "Winter Break Starts",
                  date: "20 Dec 2024",
                  time: "All Day",
                  type: "holiday",
                },
              ].map((event, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{event.title}</p>
                      <p className="text-xs text-gray-500">
                        {event.date} • {event.time}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {event.type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Recent Updates
            </CardTitle>
            <CardDescription>Latest notifications and announcements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  title: "Homework Assigned - Mathematics",
                  student: "Rahul Sharma",
                  content: "Chapter 5 - Quadratic Equations due tomorrow",
                  time: "2 hours ago",
                  type: "homework",
                },
                {
                  title: "Attendance Alert",
                  student: "Rahul Sharma",
                  content: "Absent today in Mathematics class",
                  time: "5 hours ago",
                  type: "attendance",
                },
                {
                  title: "Exam Result Published",
                  student: "Priya Sharma",
                  content: "Mid-term exam results are now available",
                  time: "1 day ago",
                  type: "result",
                },
                {
                  title: "Fee Payment Reminder",
                  student: "Both Children",
                  content: "Monthly fee payment due in 3 days",
                  time: "2 days ago",
                  type: "fee",
                },
              ].map((update, index) => (
                <div
                  key={index}
                  className="border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{update.title}</p>
                      <p className="text-xs text-gray-600 mt-1">
                        {update.student} • {update.content}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{update.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-4">
          <Link href="/fees">
            <Button className="w-full justify-start" variant="outline">
              <IndianRupee className="mr-2 h-4 w-4" />
              Pay Fees
            </Button>
          </Link>
          <Link href="/homework">
            <Button className="w-full justify-start" variant="outline">
              <BookMarked className="mr-2 h-4 w-4" />
              View Homework
            </Button>
          </Link>
          <Link href="/exams/results">
            <Button className="w-full justify-start" variant="outline">
              <FileText className="mr-2 h-4 w-4" />
              View Results
            </Button>
          </Link>
          <Link href="/timetable">
            <Button className="w-full justify-start" variant="outline">
              <Calendar className="mr-2 h-4 w-4" />
              View Timetable
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
