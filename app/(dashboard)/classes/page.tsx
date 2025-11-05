"use client";

import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Users, Loader2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
import { getClasses, createClass, deleteClass } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";

export default function ClassesPage() {
  const [classes, setClasses] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [schoolId, setSchoolId] = useState<string | null>(null);

  // Form state
  const [className, setClassName] = useState("");
  const [displayOrder, setDisplayOrder] = useState("");
  const [sections, setSections] = useState<string[]>(["A", "B"]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      setError(null);

      const user = await getCurrentUser();
      if (!user?.profile?.school_id) {
        setError("School ID not found");
        return;
      }

      setSchoolId(user.profile.school_id);

      const data = await getClasses(user.profile.school_id);
      setClasses(data);
    } catch (err: any) {
      console.error("Error fetching classes:", err);
      setError(err.message || "Failed to load classes");
      toast.error("Failed to load classes");
    } finally {
      setLoading(false);
    }
  };

  const handleAddClass = async () => {
    if (!className.trim()) {
      toast.error("Please enter class name");
      return;
    }

    if (!displayOrder) {
      toast.error("Please enter display order");
      return;
    }

    if (!schoolId) {
      toast.error("School ID not found");
      return;
    }

    try {
      setSubmitting(true);

      await createClass(
        schoolId,
        className,
        sections,
        parseInt(displayOrder)
      );

      toast.success("Class added successfully!");

      // Reset form
      setClassName("");
      setDisplayOrder("");
      setSections(["A", "B"]);
      setShowAddForm(false);

      // Reload classes
      await fetchClasses();
    } catch (err: any) {
      console.error("Error adding class:", err);
      toast.error("Failed to add class");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClass = async (classId: string, className: string) => {
    if (!confirm(`Are you sure you want to delete ${className}?`)) {
      return;
    }

    try {
      await deleteClass(classId);
      toast.success("Class deleted successfully");
      await fetchClasses();
    } catch (err: any) {
      console.error("Error deleting class:", err);
      toast.error("Failed to delete class");
    }
  };

  const handleAddSection = () => {
    const nextLetter = String.fromCharCode(65 + sections.length); // A=65, B=66, etc.
    setSections([...sections, nextLetter]);
  };

  const handleRemoveSection = (index: number) => {
    if (sections.length > 1) {
      setSections(sections.filter((_, i) => i !== index));
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-gray-600">Loading classes...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900">Error Loading Classes</h2>
          <p className="mt-2 text-gray-600">{error}</p>
          <Button onClick={fetchClasses} className="mt-4">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Class Management</h1>
          <p className="mt-2 text-gray-600">
            Manage classes, sections, and student capacity
          </p>
        </div>
        <Button onClick={() => setShowAddForm(true)} disabled={showAddForm}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Class
        </Button>
      </div>

      {/* Add Class Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Class</CardTitle>
            <CardDescription>Create a new class with sections</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="className">Class Name <span className="text-red-500">*</span></Label>
                <Input
                  id="className"
                  placeholder="e.g., Class 6"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="displayOrder">Display Order <span className="text-red-500">*</span></Label>
                <Input
                  id="displayOrder"
                  type="number"
                  placeholder="e.g., 6"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                />
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <Label>Sections <span className="text-red-500">*</span></Label>
              <div className="flex flex-wrap gap-3">
                {sections.map((section, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Badge variant="outline" className="px-4 py-2 text-sm">
                      Section {section}
                    </Badge>
                    {sections.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveSection(index)}
                        className="h-6 w-6 p-0 text-red-500"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={handleAddSection}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Section
                </Button>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Button onClick={handleAddClass} disabled={submitting}>
                {submitting ? "Adding..." : "Add Class"}
              </Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)} disabled={submitting}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Classes Grid */}
      {classes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Classes Found</h3>
            <p className="text-gray-600 text-center mb-4">
              Get started by adding your first class
            </p>
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add New Class
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((classItem) => (
            <Card key={classItem.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">{classItem.name}</CardTitle>
                  <Badge variant="outline">{classItem.studentCount} students</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Sections */}
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Sections</p>
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(classItem.sections) && classItem.sections.length > 0 ? (
                        classItem.sections.map((section: any, idx: number) => {
                          // Handle both string and object formats
                          const sectionName = typeof section === 'string' ? section : section?.name || '';

                          return (
                            <div
                              key={idx}
                              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2"
                            >
                              <Users className="h-4 w-4 text-gray-600" />
                              <span className="text-sm font-medium">Section {sectionName}</span>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-sm text-gray-500">No sections</p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Edit2 className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDeleteClass(classItem.id, classItem.name)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
