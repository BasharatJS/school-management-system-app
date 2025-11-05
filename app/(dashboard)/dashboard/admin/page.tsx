"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  ClipboardCheck,
  IndianRupee,
  AlertTriangle,
  TrendingUp,
  FileText,
  Calendar,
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

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    todayAttendance: 0,
    pendingFees: 0,
    feeCollectionMonth: 0,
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
        getRecentActivities(user.profile.school_id, 5),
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
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Manage students, admissions, fees, and daily operations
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
          icon={UserPlus}
          description="Active teachers"
        />
        <StatsCard
          title="Today's Attendance"
          value={`${stats.todayAttendance}%`}
          icon={ClipboardCheck}
          description="Students present"
        />
        <StatsCard
          title="Pending Fees"
          value={`₹${(stats.pendingFees / 100000).toFixed(1)}L`}
          icon={IndianRupee}
          description="To be collected"
        />
      </div>

      {/* Quick Actions & Alerts */}
      <div className="grid gap-6 md:grid-cols-2">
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
                  <UserPlus className="mr-2 h-4 w-4" />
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
              <Link href="/students">
                <Button className="w-full justify-start" variant="outline">
                  <Users className="mr-2 h-4 w-4" />
                  View All Students
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Pending Tasks
            </CardTitle>
            <CardDescription>Items requiring immediate attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-gray-100 pb-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Pending Fees
                  </p>
                  <p className="text-xs text-gray-500">
                    ₹{(stats.pendingFees / 100000).toFixed(2)}L to be collected
                  </p>
                </div>
                <Badge variant="destructive">High</Badge>
              </div>
              <div className="flex items-start justify-between border-b border-gray-100 pb-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Monthly Collection
                  </p>
                  <p className="text-xs text-gray-500">This month's fee collection</p>
                </div>
                <Badge className="bg-green-600">₹{(stats.feeCollectionMonth / 100000).toFixed(1)}L</Badge>
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Today's Attendance
                  </p>
                  <p className="text-xs text-gray-500">Student attendance rate</p>
                </div>
                <Badge className="bg-blue-600">{stats.todayAttendance}%</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Admissions & Fee Collection */}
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
                  <div
                    key={index}
                    className="flex items-start gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                  >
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
              <IndianRupee className="h-5 w-5" />
              Today's Fee Collection
            </CardTitle>
            <CardDescription>Recent fee payments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  name: "Priya Verma",
                  class: "Class 9-A",
                  amount: 15000,
                  time: "10:30 AM",
                },
                {
                  name: "Arjun Singh",
                  class: "Class 7-B",
                  amount: 12000,
                  time: "11:15 AM",
                },
                {
                  name: "Ananya Reddy",
                  class: "Class 11-C",
                  amount: 18000,
                  time: "12:00 PM",
                },
              ].map((payment, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/10">
                      <IndianRupee className="h-5 w-5 text-success" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{payment.name}</p>
                      <p className="text-xs text-gray-500">{payment.class}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-success">
                      ₹{payment.amount.toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs text-gray-400">{payment.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
