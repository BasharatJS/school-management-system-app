"use client";

import { useState } from "react";
import { Settings, School, Users, Bell, Lock, Database, Mail, Smartphone, Palette, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

const settingsCategories = [
  {
    id: "school",
    title: "School Information",
    icon: School,
    description: "Basic school details and contact information",
  },
  {
    id: "users",
    title: "User Management",
    icon: Users,
    description: "Manage user roles and permissions",
  },
  {
    id: "notifications",
    title: "Notifications",
    icon: Bell,
    description: "Configure email and SMS notifications",
  },
  {
    id: "security",
    title: "Security",
    icon: Lock,
    description: "Security settings and password policies",
  },
  {
    id: "database",
    title: "Database",
    icon: Database,
    description: "Database backup and maintenance",
  },
  {
    id: "appearance",
    title: "Appearance",
    icon: Palette,
    description: "Customize theme and branding",
  },
];

export default function SettingsPage() {
  const [activeCategory, setActiveCategory] = useState("school");

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your school system settings and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Navigation */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h2 className="font-semibold text-gray-900 mb-4">Categories</h2>
            <nav className="space-y-1">
              {settingsCategories.map((category) => {
                const Icon = category.icon;
                return (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeCategory === category.id
                        ? "bg-primary/10 text-primary"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {category.title}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            {/* School Information */}
            {activeCategory === "school" && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">School Information</h2>
                <p className="text-sm text-gray-600 mb-6">Update your school's basic information</p>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="school_name">School Name</Label>
                      <Input id="school_name" defaultValue="Delhi Public School" />
                    </div>
                    <div>
                      <Label htmlFor="school_code">School Code</Label>
                      <Input id="school_code" defaultValue="DPS001" />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="address">Address</Label>
                    <textarea
                      id="address"
                      className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px]"
                      defaultValue="123 School Street, New Delhi - 110001"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input id="city" defaultValue="New Delhi" />
                    </div>
                    <div>
                      <Label htmlFor="state">State</Label>
                      <Input id="state" defaultValue="Delhi" />
                    </div>
                    <div>
                      <Label htmlFor="pincode">Pincode</Label>
                      <Input id="pincode" defaultValue="110001" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input id="phone" defaultValue="+91 11 1234 5678" />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" defaultValue="info@dpsdelhi.com" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input id="website" defaultValue="www.dpsdelhi.com" />
                    </div>
                    <div>
                      <Label htmlFor="board">Board Affiliation</Label>
                      <select
                        id="board"
                        className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option>CBSE</option>
                        <option>ICSE</option>
                        <option>State Board</option>
                        <option>IB</option>
                      </select>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-end gap-3">
                    <Button variant="outline">Cancel</Button>
                    <Button className="bg-primary hover:bg-primary/90">Save Changes</Button>
                  </div>
                </div>
              </div>
            )}

            {/* User Management */}
            {activeCategory === "users" && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">User Management</h2>
                <p className="text-sm text-gray-600 mb-6">Configure user roles and permissions</p>

                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">Super Admin</h3>
                    <p className="text-sm text-gray-600 mb-3">Full system access and control</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">2 users</span>
                      <Button variant="outline" size="sm">Manage</Button>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">Admin</h3>
                    <p className="text-sm text-gray-600 mb-3">Administrative access</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">5 users</span>
                      <Button variant="outline" size="sm">Manage</Button>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">Teachers</h3>
                    <p className="text-sm text-gray-600 mb-3">Teaching staff access</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">68 users</span>
                      <Button variant="outline" size="sm">Manage</Button>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">Students</h3>
                    <p className="text-sm text-gray-600 mb-3">Student portal access</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">1,248 users</span>
                      <Button variant="outline" size="sm">Manage</Button>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">Parents</h3>
                    <p className="text-sm text-gray-600 mb-3">Parent portal access</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">1,180 users</span>
                      <Button variant="outline" size="sm">Manage</Button>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">Accountant</h3>
                    <p className="text-sm text-gray-600 mb-3">Financial access</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">3 users</span>
                      <Button variant="outline" size="sm">Manage</Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications */}
            {activeCategory === "notifications" && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Notification Settings</h2>
                <p className="text-sm text-gray-600 mb-6">Configure email and SMS notifications</p>

                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      Email Notifications
                    </h3>

                    <div className="space-y-3">
                      {[
                        "New student admission",
                        "Fee payment received",
                        "Low attendance alert",
                        "Exam results published",
                        "Announcements",
                      ].map((item) => (
                        <div key={item} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-sm text-gray-700">{item}</span>
                          <input
                            type="checkbox"
                            defaultChecked
                            className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                      <Smartphone className="h-5 w-5" />
                      SMS Notifications
                    </h3>

                    <div className="space-y-3">
                      {[
                        "Fee payment reminders",
                        "Attendance alerts",
                        "Exam schedule",
                        "Important announcements",
                      ].map((item) => (
                        <div key={item} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-sm text-gray-700">{item}</span>
                          <input
                            type="checkbox"
                            defaultChecked
                            className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-end gap-3">
                    <Button variant="outline">Cancel</Button>
                    <Button className="bg-primary hover:bg-primary/90">Save Settings</Button>
                  </div>
                </div>
              </div>
            )}

            {/* Other Categories Placeholder */}
            {["security", "database", "appearance"].includes(activeCategory) && (
              <div className="text-center py-12">
                <Settings className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {settingsCategories.find((c) => c.id === activeCategory)?.title}
                </h3>
                <p className="text-gray-600 mb-4">
                  {settingsCategories.find((c) => c.id === activeCategory)?.description}
                </p>
                <p className="text-sm text-gray-500">Settings configuration coming soon</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
