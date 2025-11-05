"use client";

import { useState, useEffect } from "react";
import { Search, Download, Phone, Mail, IndianRupee, AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import toast from "react-hot-toast";
import { getCurrentUser } from "@/lib/auth";
import { getFeeDefaulters } from "@/lib/queries/fees";

const SECTIONS = ["All", "A", "B", "C"];

export default function FeeDefaultersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");
  const [selectedSection, setSelectedSection] = useState("All");
  const [minAmount, setMinAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [classes, setClasses] = useState<any[]>([]);
  const [allDefaulters, setAllDefaulters] = useState<any[]>([]);

  useEffect(() => {
    initializePage();
  }, []);

  const initializePage = async () => {
    try {
      setLoading(true);
      const user = await getCurrentUser();
      if (!user?.profile?.school_id) {
        toast.error("School ID not found");
        return;
      }

      setSchoolId(user.profile.school_id);

      // Load defaulters
      await loadDefaulters(user.profile.school_id);
    } catch (error: any) {
      console.error("Error initializing page:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const loadDefaulters = async (school_id: string) => {
    try {
      // Get current academic year
      const currentYear = new Date().getFullYear();
      const academicYear = `${currentYear}-${currentYear + 1}`;

      const data = await getFeeDefaulters(school_id, academicYear, 1);
      setAllDefaulters(data);
    } catch (error: any) {
      console.error("Error loading defaulters:", error);
      toast.error("Failed to load defaulters");
    }
  };

  // Filter defaulters
  const filteredDefaulters = allDefaulters.filter((defaulter) => {
    const fullName = `${defaulter.profiles?.first_name || ""} ${defaulter.profiles?.last_name || ""}`.toLowerCase();
    const matchesSearch =
      fullName.includes(searchTerm.toLowerCase()) ||
      (defaulter.admission_number || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (defaulter.father_phone || "").includes(searchTerm);

    const matchesClass = selectedClass === "All" || defaulter.classes?.name === selectedClass;
    const matchesSection = selectedSection === "All" || defaulter.section === selectedSection;
    const matchesAmount = !minAmount || defaulter.pendingAmount >= Number(minAmount);

    return matchesSearch && matchesClass && matchesSection && matchesAmount;
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const getOverdueBadge = (days: number) => {
    if (days > 60) return "bg-destructive text-white";
    if (days > 30) return "bg-warning text-white";
    return "bg-gray-500 text-white";
  };

  const totalPending = filteredDefaulters.reduce((sum, d) => sum + d.pendingAmount, 0);

  // Get unique classes from defaulters
  const uniqueClasses = ["All", ...Array.from(new Set(allDefaulters.map(d => d.classes?.name).filter(Boolean)))];

  // Loading state
  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-gray-600">Loading defaulters...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            Fee Defaulters
          </h1>
          <p className="text-gray-500 mt-1">Students with pending fee payments</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2">
            <Mail className="h-4 w-4" />
            Send Reminders
          </Button>
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export to Excel
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <Label htmlFor="search">Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id="search"
                type="text"
                placeholder="Name, Admission No, Phone"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Class Filter */}
          <div>
            <Label htmlFor="class">Class</Label>
            <select
              id="class"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {uniqueClasses.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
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
              {SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec === "All" ? "All Sections" : `Section ${sec}`}
                </option>
              ))}
            </select>
          </div>

          {/* Min Amount Filter */}
          <div>
            <Label htmlFor="minAmount">Min Pending Amount</Label>
            <Input
              id="minAmount"
              type="number"
              placeholder="e.g., 10000"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Defaulters</p>
              <p className="text-2xl font-bold text-destructive mt-1">{filteredDefaulters.length}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Pending Amount</p>
              <p className="text-2xl font-bold text-warning mt-1">₹{totalPending.toLocaleString()}</p>
            </div>
            <IndianRupee className="h-8 w-8 text-warning" />
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Critical (60+ days)</p>
              <p className="text-2xl font-bold text-warning mt-1">
                {filteredDefaulters.filter(d => d.overdueDays > 60).length}
              </p>
            </div>
            <AlertTriangle className="h-8 w-8 text-warning" />
          </div>
        </div>
      </div>

      {/* Defaulters Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Class-Section
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Parent Contact
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Fees
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paid
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pending
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Payment
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Overdue
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDefaulters.map((defaulter) => {
                const fullName = `${defaulter.profiles?.first_name || ""} ${defaulter.profiles?.last_name || ""}`;
                return (
                  <tr key={defaulter.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-destructive text-white">
                            {getInitials(fullName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{fullName}</div>
                          <div className="text-sm text-gray-500">
                            Roll {defaulter.roll_number || "N/A"} | {defaulter.admission_number}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {defaulter.classes?.name || "N/A"}-{defaulter.section || "N/A"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{defaulter.father_name || "N/A"}</div>
                      <div className="text-sm text-gray-500 flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {defaulter.father_phone || "N/A"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm text-gray-900">₹{defaulter.totalFee?.toLocaleString() || 0}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm font-medium text-success">
                        ₹{defaulter.totalPaid?.toLocaleString() || 0}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm font-bold text-destructive">
                        ₹{defaulter.pendingAmount?.toLocaleString() || 0}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="text-sm text-gray-900">
                        {defaulter.created_at ? new Date(defaulter.created_at).toLocaleDateString("en-IN") : "N/A"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <Badge className={getOverdueBadge(defaulter.overdueDays || 0)}>
                        {defaulter.overdueDays || 0} days
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link href="/fees">
                          <Button size="sm" className="bg-primary hover:bg-primary/90">
                            <IndianRupee className="h-4 w-4 mr-1" />
                            Collect
                          </Button>
                        </Link>
                        <Button size="sm" variant="outline">
                          <Phone className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredDefaulters.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No defaulters found matching your criteria.</p>
          </div>
        )}

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing <span className="font-medium">{filteredDefaulters.length}</span> of{" "}
            <span className="font-medium">{allDefaulters.length}</span> defaulters
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled>
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
