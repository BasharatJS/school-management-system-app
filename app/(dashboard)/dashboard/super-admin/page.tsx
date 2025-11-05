"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserCog,
  ClipboardCheck,
  IndianRupee,
  BookOpen,
  TrendingUp,
  Calendar,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getSuperAdminStats, getRecentActivities } from "@/lib/queries/dashboard";
import { toast } from "react-hot-toast";

export default function SuperAdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalClasses: 0,
    todayAttendance: 0,
    feeCollectionToday: 0,
    feeCollectionMonth: 0,
    pendingFees: 0,
  });
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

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

      const [statsData, activitiesData] = await Promise.all([
        getSuperAdminStats(user.profile.school_id),
        getRecentActivities(user.profile.school_id, 4),
      ]);

      setStats(statsData);
      setRecentActivities(activitiesData);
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
        <h1 className="text-3xl font-bold text-gray-900">Super Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Welcome back! Here's what's happening with your school today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Students"
          value={stats.totalStudents}
          icon={Users}
          description="Active students"
        />
        <StatsCard
          title="Total Teachers"
          value={stats.totalTeachers}
          icon={UserCog}
          description="Active teachers"
        />
        <StatsCard
          title="Total Classes"
          value={stats.totalClasses}
          icon={BookOpen}
          description="Active classes"
        />
        <StatsCard
          title="Today's Attendance"
          value={`${stats.todayAttendance}%`}
          icon={ClipboardCheck}
          description="Students present"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5" />
              Fee Collection This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900">
              ₹{(stats.feeCollectionMonth / 100000).toFixed(2)}L
            </p>
            <p className="mt-2 text-sm text-gray-600">
              Pending: ₹{(stats.pendingFees / 100000).toFixed(2)}L
            </p>
            <div className="mt-4">
              <div className="h-2 w-full rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-primary"
                  style={{
                    width: `${(stats.feeCollectionMonth / (stats.feeCollectionMonth + stats.pendingFees)) * 100}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-xs text-gray-500">
                {((stats.feeCollectionMonth / (stats.feeCollectionMonth + stats.pendingFees)) * 100).toFixed(1)}% collected
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <Link href="/students/add">
                <Button className="w-full justify-start" variant="outline">
                  <Users className="mr-2 h-4 w-4" />
                  Add New Student
                </Button>
              </Link>
              <Link href="/attendance">
                <Button className="w-full justify-start" variant="outline">
                  <ClipboardCheck className="mr-2 h-4 w-4" />
                  Mark Attendance
                </Button>
              </Link>
              <Link href="/fees">
                <Button className="w-full justify-start" variant="outline">
                  <IndianRupee className="mr-2 h-4 w-4" />
                  Collect Fee
                </Button>
              </Link>
              <Link href="/announcements/create">
                <Button className="w-full justify-start" variant="outline">
                  <AlertCircle className="mr-2 h-4 w-4" />
                  Create Announcement
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities and Upcoming Events */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>Latest updates in your school</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.length > 0 ? (
                recentActivities.map((item, index) => (
                  <div key={index} className="flex items-start gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.activity}</p>
                      <p className="text-sm text-gray-600">{item.details}</p>
                      <p className="text-xs text-gray-400 mt-1">{item.time}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">No recent activities</p>
              )}
            </div>
          </CardContent>
        </Card>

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
                  title: "Annual Sports Day",
                  date: "15 Nov 2024",
                  type: "event",
                },
                {
                  title: "Parent-Teacher Meeting",
                  date: "20 Nov 2024",
                  type: "meeting",
                },
                {
                  title: "Final Exams Begin",
                  date: "1 Dec 2024",
                  type: "exam",
                },
                {
                  title: "Winter Break Starts",
                  date: "20 Dec 2024",
                  type: "holiday",
                },
              ].map((event, index) => (
                <div key={index} className="flex items-center justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{event.title}</p>
                    <p className="text-xs text-gray-500">{event.date}</p>
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {event.type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
