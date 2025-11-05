"use client";

import { useEffect, useState } from "react";
import {
  IndianRupee,
  TrendingUp,
  AlertTriangle,
  Users,
  Calendar,
  FileText,
  CreditCard,
  Wallet,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getAccountantStats } from "@/lib/queries/dashboard";
import { toast } from "react-hot-toast";

export default function AccountantDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayCollection: 0,
    monthCollection: 0,
    pendingCount: 0,
    totalPending: 0,
    totalStudents: 0,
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

      const statsData = await getAccountantStats(user.profile.school_id);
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
        <h1 className="text-3xl font-bold text-gray-900">Accountant Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Manage fee collection, payments, and financial reports
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Today's Collection"
          value={`₹${(stats.todayCollection / 1000).toFixed(0)}K`}
          icon={IndianRupee}
          description="Collected today"
        />
        <StatsCard
          title="Monthly Collection"
          value={`₹${(stats.monthCollection / 100000).toFixed(1)}L`}
          icon={TrendingUp}
          description="This month"
        />
        <StatsCard
          title="Pending Amount"
          value={`₹${(stats.totalPending / 100000).toFixed(1)}L`}
          icon={Wallet}
          description="Outstanding fees"
        />
        <StatsCard
          title="Fee Defaulters"
          value={stats.pendingCount}
          icon={AlertTriangle}
          description="Students with pending fees"
        />
      </div>

      {/* Fee Collection Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Fee Collection Progress</CardTitle>
          <CardDescription>Collection vs Target for this month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Target Amount</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{((stats.monthCollection + stats.totalPending) / 100000).toFixed(2)}L
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-600">Collected</p>
                <p className="text-2xl font-bold text-success">
                  ₹{(stats.monthCollection / 100000).toFixed(2)}L
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-red-600">
                  ₹{(stats.totalPending / 100000).toFixed(2)}L
                </p>
              </div>
            </div>
            <div>
              <div className="h-4 w-full rounded-full bg-gray-200">
                <div
                  className="h-4 rounded-full bg-success"
                  style={{
                    width: `${(stats.monthCollection / (stats.monthCollection + stats.totalPending)) * 100}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-sm text-gray-600">
                {((stats.monthCollection / (stats.monthCollection + stats.totalPending)) * 100).toFixed(1)}% collected
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Today's Collections & Fee Defaulters */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5" />
              Today's Collections
            </CardTitle>
            <CardDescription>Recent fee payments received</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  receiptNo: "REC202410001",
                  name: "Priya Verma",
                  class: "Class 9-A",
                  amount: 15000,
                  time: "10:30 AM",
                  mode: "UPI",
                },
                {
                  receiptNo: "REC202410002",
                  name: "Arjun Singh",
                  class: "Class 7-B",
                  amount: 12000,
                  time: "11:15 AM",
                  mode: "Cash",
                },
                {
                  receiptNo: "REC202410003",
                  name: "Ananya Reddy",
                  class: "Class 11-C",
                  amount: 18000,
                  time: "12:00 PM",
                  mode: "Card",
                },
                {
                  receiptNo: "REC202410004",
                  name: "Karan Mehta",
                  class: "Class 6-A",
                  amount: 10000,
                  time: "01:45 PM",
                  mode: "Online",
                },
              ].map((payment, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                      <IndianRupee className="h-5 w-5 text-success" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{payment.name}</p>
                      <p className="text-xs text-gray-500">
                        {payment.class} • {payment.receiptNo}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-success">
                      ₹{payment.amount.toLocaleString("en-IN")}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {payment.mode}
                      </Badge>
                      <p className="text-xs text-gray-400">{payment.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/fees">
              <Button className="mt-4 w-full" variant="outline">
                View All Collections
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Fee Defaulters
            </CardTitle>
            <CardDescription>Students with pending fee payments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  name: "Rahul Kumar",
                  class: "Class 10-A",
                  admissionNo: "STU20240145",
                  pendingAmount: 35000,
                  dueDate: "15 Oct 2024",
                  overdueDays: 12,
                },
                {
                  name: "Sneha Gupta",
                  class: "Class 8-B",
                  admissionNo: "STU20240098",
                  pendingAmount: 28000,
                  dueDate: "20 Oct 2024",
                  overdueDays: 7,
                },
                {
                  name: "Vikram Sharma",
                  class: "Class 12-A",
                  admissionNo: "STU20240201",
                  pendingAmount: 42000,
                  dueDate: "10 Oct 2024",
                  overdueDays: 17,
                },
              ].map((defaulter, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-900">{defaulter.name}</p>
                      {defaulter.overdueDays > 15 && (
                        <Badge variant="destructive" className="text-xs">
                          Critical
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {defaulter.class} • {defaulter.admissionNo}
                    </p>
                    <p className="text-xs text-red-600 mt-1">
                      Due: {defaulter.dueDate} ({defaulter.overdueDays} days overdue)
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-red-600">
                      ₹{defaulter.pendingAmount.toLocaleString("en-IN")}
                    </p>
                    <Link href={`/fees?student=${defaulter.admissionNo}`}>
                      <Button size="sm" variant="outline" className="mt-2">
                        Collect
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/fees/defaulters">
              <Button className="mt-4 w-full" variant="outline">
                View All Defaulters ({stats.pendingCount})
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Payment Mode Distribution & Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Mode Distribution (This Month)
            </CardTitle>
            <CardDescription>Collection by payment method</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { mode: "UPI", amount: 1200000, percentage: 42, color: "bg-blue-600" },
                { mode: "Cash", amount: 850000, percentage: 30, color: "bg-green-600" },
                { mode: "Online", amount: 550000, percentage: 19, color: "bg-purple-600" },
                { mode: "Card", amount: 200000, percentage: 7, color: "bg-orange-600" },
                { mode: "Cheque", amount: 50000, percentage: 2, color: "bg-gray-600" },
              ].map((payment, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700">{payment.mode}</p>
                    <div className="flex items-center gap-3">
                      <p className="text-sm font-semibold text-gray-900">
                        ₹{(payment.amount / 1000).toFixed(0)}K
                      </p>
                      <p className="text-sm text-gray-500">{payment.percentage}%</p>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200">
                    <div
                      className={`h-2 rounded-full ${payment.color}`}
                      style={{ width: `${payment.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <Link href="/fees">
                <Button className="w-full justify-start" variant="outline">
                  <IndianRupee className="mr-2 h-4 w-4" />
                  Collect Fee Payment
                </Button>
              </Link>
              <Link href="/fees/receipts">
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="mr-2 h-4 w-4" />
                  View All Receipts
                </Button>
              </Link>
              <Link href="/fees/defaulters">
                <Button className="w-full justify-start" variant="outline">
                  <AlertTriangle className="mr-2 h-4 w-4" />
                  Fee Defaulters List
                </Button>
              </Link>
              <Link href="/reports">
                <Button className="w-full justify-start" variant="outline">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Generate Financial Report
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
