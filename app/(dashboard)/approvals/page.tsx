"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  UserCheck,
  Mail,
  Calendar,
  BookOpen,
  Users,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "react-hot-toast";
import { getCurrentUser } from "@/lib/auth";
import {
  getPendingRegistrations,
  approveStudentRegistration,
  rejectStudentRegistration,
} from "@/lib/queries/registration";

export default function ApprovalsPage() {
  const [loading, setLoading] = useState(true);
  const [pendingRegistrations, setPendingRegistrations] = useState<any[]>([]);
  const [selectedRegistration, setSelectedRegistration] = useState<any>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [processing, setProcessing] = useState(false);
  const [schoolId, setSchoolId] = useState<string>("");

  useEffect(() => {
    loadPendingRegistrations();
  }, []);

  const loadPendingRegistrations = async () => {
    try {
      setLoading(true);
      const user = await getCurrentUser();
      if (!user?.profile?.school_id) {
        toast.error("School ID not found");
        return;
      }

      setSchoolId(user.profile.school_id);

      const data = await getPendingRegistrations(user.profile.school_id);
      setPendingRegistrations(data);
    } catch (error: any) {
      console.error("Error loading pending registrations:", error);
      toast.error("Failed to load pending registrations");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (registration: any) => {
    try {
      setProcessing(true);
      await approveStudentRegistration(registration.user_id, schoolId);
      toast.success(`${registration.first_name} ${registration.last_name}'s registration approved!`);
      await loadPendingRegistrations();
    } catch (error: any) {
      console.error("Approval error:", error);
      toast.error(error.message || "Failed to approve registration");
    } finally {
      setProcessing(false);
    }
  };

  const handleRejectClick = (registration: any) => {
    setSelectedRegistration(registration);
    setRejectionReason("");
    setShowRejectDialog(true);
  };

  const handleRejectConfirm = async () => {
    if (!selectedRegistration) return;

    if (!rejectionReason.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }

    try {
      setProcessing(true);
      await rejectStudentRegistration(selectedRegistration.user_id, rejectionReason);
      toast.success("Registration rejected");
      setShowRejectDialog(false);
      await loadPendingRegistrations();
    } catch (error: any) {
      console.error("Rejection error:", error);
      toast.error(error.message || "Failed to reject registration");
    } finally {
      setProcessing(false);
    }
  };

  const getInitials = (firstName: string | null, lastName: string | null) => {
    const first = firstName && firstName.length > 0 ? firstName.charAt(0) : '';
    const last = lastName && lastName.length > 0 ? lastName.charAt(0) : '';
    return `${first}${last}`.toUpperCase() || '??';
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-gray-600">Loading pending registrations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Student Approvals</h1>
        <p className="text-gray-600 mt-2">
          Review and approve pending student registrations
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pending Approvals</p>
                <p className="text-2xl font-bold">{pendingRegistrations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Approved Today</p>
                <p className="text-2xl font-bold">0</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Rejected Today</p>
                <p className="text-2xl font-bold">0</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Registrations List */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Student Registrations</CardTitle>
          <CardDescription>
            Review student information and approve or reject their registration
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pendingRegistrations.length === 0 ? (
            <div className="text-center py-12">
              <UserCheck className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No Pending Registrations</h3>
              <p className="mt-2 text-sm text-gray-600">
                All student registrations have been processed
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRegistrations.map((registration) => (
                <div
                  key={registration.id}
                  className="flex items-start gap-4 rounded-lg border border-gray-200 p-4 hover:bg-gray-50 transition-colors"
                >
                  {/* Avatar */}
                  <Avatar className="h-14 w-14">
                    <AvatarFallback className="bg-primary text-white">
                      {getInitials(registration.first_name, registration.last_name)}
                    </AvatarFallback>
                  </Avatar>

                  {/* Student Info */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {registration.first_name} {registration.last_name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Mail className="h-4 w-4" />
                            {registration.email}
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-orange-50 text-orange-700">
                        <Clock className="mr-1 h-3 w-3" />
                        Pending
                      </Badge>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                      <div className="flex items-center gap-2 text-sm">
                        <BookOpen className="h-4 w-4 text-gray-500" />
                        <div>
                          <p className="text-xs text-gray-500">Admission No</p>
                          <p className="font-medium">{registration.admission_number}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-gray-500" />
                        <div>
                          <p className="text-xs text-gray-500">Class & Section</p>
                          <p className="font-medium">
                            {registration.class}-{registration.section}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <div>
                          <p className="text-xs text-gray-500">Date of Birth</p>
                          <p className="font-medium">
                            {new Date(registration.date_of_birth).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <div>
                          <p className="text-xs text-gray-500">Registered</p>
                          <p className="font-medium">
                            {new Date(registration.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => handleApprove(registration)}
                        disabled={processing}
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRejectClick(registration)}
                        disabled={processing}
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rejection Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Student Registration</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this registration. The student will be notified.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedRegistration && (
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-sm font-medium">
                  {selectedRegistration.first_name} {selectedRegistration.last_name}
                </p>
                <p className="text-xs text-gray-600">{selectedRegistration.email}</p>
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium">Rejection Reason</label>
              <Textarea
                placeholder="e.g., Invalid admission number, incorrect class information..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRejectConfirm}
              disabled={processing || !rejectionReason.trim()}
            >
              {processing ? "Rejecting..." : "Reject Registration"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
