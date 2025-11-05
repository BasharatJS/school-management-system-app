"use client";

import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, BookOpen } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    // TODO: Fetch from Supabase
    setSubjects([
      { id: "1", name: "English", code: "ENG", type: "Theory" },
      { id: "2", name: "Hindi", code: "HIN", type: "Theory" },
      { id: "3", name: "Mathematics", code: "MATH", type: "Theory" },
      { id: "4", name: "Science", code: "SCI", type: "Both" },
      { id: "5", name: "Social Science", code: "SST", type: "Theory" },
      { id: "6", name: "Computer Science", code: "CS", type: "Both" },
      { id: "7", name: "Physical Education", code: "PE", type: "Practical" },
      { id: "8", name: "Art & Craft", code: "ART", type: "Practical" },
    ]);
  }, []);

  const handleAddSubject = () => {
    toast.success("Subject added successfully!");
    setShowAddForm(false);
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case "Theory":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Practical":
        return "bg-green-100 text-green-800 border-green-200";
      case "Both":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Subject Management</h1>
          <p className="mt-2 text-gray-600">Manage subjects taught in your school</p>
        </div>
        <Button onClick={() => setShowAddForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Subject
        </Button>
      </div>

      {/* Add Subject Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Subject</CardTitle>
            <CardDescription>Create a new subject</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="subjectName">Subject Name</Label>
                <Input id="subjectName" placeholder="e.g., Mathematics" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subjectCode">Subject Code</Label>
                <Input id="subjectCode" placeholder="e.g., MATH" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subjectType">Subject Type</Label>
                <select
                  id="subjectType"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="Theory">Theory</option>
                  <option value="Practical">Practical</option>
                  <option value="Both">Both</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Button onClick={handleAddSubject}>Add Subject</Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subjects Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {subjects.map((subject) => (
          <Card key={subject.id}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{subject.name}</h3>
                    <p className="text-sm text-gray-500">Code: {subject.code}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm">
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="mt-4">
                <Badge className={getTypeBadgeColor(subject.type)}>{subject.type}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
