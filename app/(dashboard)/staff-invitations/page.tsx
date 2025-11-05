"use client";

import { useEffect, useState } from "react";
import {
  UserPlus,
  Mail,
  Clock,
  CheckCircle,
  XCircle,
  Copy,
  Loader2,
  Send,
  Trash2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "react-hot-toast";
import { getCurrentUser } from "@/lib/auth";
import { sendStaffInvitation } from "@/lib/queries/registration";
import { createClient } from "@/lib/supabase/client";

export default function StaffInvitationsPage() {
  const [loading, setLoading] = useState(true);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [invitations, setInvitations] = useState<any[]>([]);
  const [sending, setSending] = useState(false);
  const [schoolId, setSchoolId] = useState("");
  const [userId, setUserId] = useState("");

  const [inviteForm, setInviteForm] = useState({
    email: "",
    role: "teacher" as "teacher" | "admin" | "accountant",
    firstName: "",
    lastName: "",
    phone: "",
  });

  useEffect(() => {
    loadInvitations();
  }, []);

  const loadInvitations = async () => {
    try {
      setLoading(true);
      const user = await getCurrentUser();
      if (!user?.profile?.school_id) {
        toast.error("School ID not found");
        return;
      }

      setSchoolId(user.profile.school_id);
      setUserId(user.profile.id);

      // Load existing invitations
      const supabase = createClient();
      const { data, error } = await supabase
        .from("staff_invitations")
        .select("*")
        .eq("school_id", user.profile.school_id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading invitations:", error);
      } else {
        setInvitations(data || []);
      }
    } catch (error: any) {
      console.error("Error loading invitations:", error);
      toast.error("Failed to load invitations");
    } finally {
      setLoading(false);
    }
  };

  const handleSendInvitation = async () => {
    // Validation
    if (!inviteForm.email || !inviteForm.firstName || !inviteForm.lastName) {
      toast.error("Please fill all required fields");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteForm.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      setSending(true);

      const result = await sendStaffInvitation({
        email: inviteForm.email,
        role: inviteForm.role,
        firstName: inviteForm.firstName,
        lastName: inviteForm.lastName,
        phone: inviteForm.phone,
        schoolId: schoolId,
        invitedBy: userId,
      });

      toast.success(result.message);

      // Copy invitation link to clipboard
      if (result.invitationLink) {
        navigator.clipboard.writeText(result.invitationLink);
        toast.success("Invitation link copied to clipboard!");
      }

      // Reset form
      setInviteForm({
        email: "",
        role: "teacher",
        firstName: "",
        lastName: "",
        phone: "",
      });

      setShowInviteDialog(false);
      await loadInvitations();
    } catch (error: any) {
      console.error("Invitation error:", error);
      toast.error(error.message || "Failed to send invitation");
    } finally {
      setSending(false);
    }
  };

  const copyInvitationLink = (token: string) => {
    const link = `${window.location.origin}/accept-invitation?token=${token}`;
    navigator.clipboard.writeText(link);
    toast.success("Invitation link copied to clipboard!");
  };

  const getStatusBadge = (invitation: any) => {
    const now = new Date();
    const expiresAt = new Date(invitation.expires_at);

    if (invitation.status === "accepted") {
      return (
        <Badge className="bg-green-500">
          <CheckCircle className="mr-1 h-3 w-3" />
          Accepted
        </Badge>
      );
    }

    if (invitation.status === "revoked") {
      return (
        <Badge variant="destructive">
          <XCircle className="mr-1 h-3 w-3" />
          Revoked
        </Badge>
      );
    }

    if (now > expiresAt) {
      return (
        <Badge variant="outline" className="bg-gray-100">
          <Clock className="mr-1 h-3 w-3" />
          Expired
        </Badge>
      );
    }

    return (
      <Badge variant="outline" className="bg-orange-50 text-orange-700">
        <Mail className="mr-1 h-3 w-3" />
        Pending
      </Badge>
    );
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      teacher: "bg-green-100 text-green-700",
      admin: "bg-blue-100 text-blue-700",
      accountant: "bg-purple-100 text-purple-700",
    };

    return (
      <Badge variant="outline" className={colors[role] || ""}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-gray-600">Loading invitations...</p>
        </div>
      </div>
    );
  }

  const pendingCount = invitations.filter((inv) => inv.status === "pending").length;
  const acceptedCount = invitations.filter((inv) => inv.status === "accepted").length;

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Staff Invitations</h1>
          <p className="text-gray-600 mt-2">
            Invite teachers, admins, and accountants to join your school
          </p>
        </div>
        <Button onClick={() => setShowInviteDialog(true)}>
          <UserPlus className="mr-2 h-4 w-4" />
          Invite Staff Member
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100">
                <Mail className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pending Invitations</p>
                <p className="text-2xl font-bold">{pendingCount}</p>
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
                <p className="text-sm text-gray-600">Accepted</p>
                <p className="text-2xl font-bold">{acceptedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <Send className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Sent</p>
                <p className="text-2xl font-bold">{invitations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invitations List */}
      <Card>
        <CardHeader>
          <CardTitle>Invitation History</CardTitle>
          <CardDescription>View and manage all staff invitations</CardDescription>
        </CardHeader>
        <CardContent>
          {invitations.length === 0 ? (
            <div className="text-center py-12">
              <Mail className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No Invitations Sent</h3>
              <p className="mt-2 text-sm text-gray-600">
                Start by inviting staff members to join your school
              </p>
              <Button className="mt-4" onClick={() => setShowInviteDialog(true)}>
                <UserPlus className="mr-2 h-4 w-4" />
                Send First Invitation
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900">
                        {invitation.first_name} {invitation.last_name}
                      </p>
                      {getRoleBadge(invitation.role)}
                      {getStatusBadge(invitation)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {invitation.email}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Sent {new Date(invitation.created_at).toLocaleDateString()}
                      </span>
                      {invitation.status === "pending" && (
                        <span className="text-xs text-orange-600">
                          Expires {new Date(invitation.expires_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {invitation.status === "pending" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyInvitationLink(invitation.invitation_token)}
                    >
                      <Copy className="mr-2 h-3 w-3" />
                      Copy Link
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invite Dialog */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Invite Staff Member</DialogTitle>
            <DialogDescription>
              Send an invitation to a teacher, admin, or accountant
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Role *</Label>
              <Select
                value={inviteForm.role}
                onValueChange={(value: any) => setInviteForm({ ...inviteForm, role: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="teacher">Teacher</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="accountant">Accountant</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>First Name *</Label>
                <Input
                  value={inviteForm.firstName}
                  onChange={(e) => setInviteForm({ ...inviteForm, firstName: e.target.value })}
                  placeholder="John"
                />
              </div>
              <div className="space-y-2">
                <Label>Last Name *</Label>
                <Input
                  value={inviteForm.lastName}
                  onChange={(e) => setInviteForm({ ...inviteForm, lastName: e.target.value })}
                  placeholder="Doe"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Email Address *</Label>
              <Input
                type="email"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                placeholder="john.doe@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label>Phone Number (Optional)</Label>
              <Input
                type="tel"
                value={inviteForm.phone}
                onChange={(e) => setInviteForm({ ...inviteForm, phone: e.target.value })}
                placeholder="+91 98765 43210"
              />
            </div>

            <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
              <p className="text-xs text-blue-900">
                <strong>Note:</strong> The invitation link will be valid for 7 days. The staff member
                will receive an email with a link to set their password and activate their account.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInviteDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSendInvitation} disabled={sending}>
              {sending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send Invitation
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
