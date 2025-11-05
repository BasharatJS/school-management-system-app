'use client'

import {
  BarChart3,
  Download,
  Calendar,
  FileText,
  TrendingUp,
  Users,
  IndianRupee,
  ClipboardCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const reportCategories = [
  {
    title: 'Student Reports',
    icon: Users,
    color: 'bg-blue-500',
    reports: [
      {
        name: 'Student List Report',
        description: 'Complete list of all students with details',
      },
      {
        name: 'Admission Report',
        description: 'New admissions with date-wise data',
      },
      {
        name: 'Class-wise Student Report',
        description: 'Students grouped by class and section',
      },
      {
        name: 'Student Performance Report',
        description: 'Academic performance analysis',
      },
    ],
  },
  {
    title: 'Attendance Reports',
    icon: ClipboardCheck,
    color: 'bg-green-500',
    reports: [
      {
        name: 'Daily Attendance Report',
        description: 'Day-wise attendance summary',
      },
      {
        name: 'Monthly Attendance Report',
        description: 'Month-wise attendance statistics',
      },
      {
        name: 'Defaulters Report',
        description: 'Students with low attendance',
      },
      {
        name: 'Class-wise Attendance',
        description: 'Attendance by class and section',
      },
    ],
  },
  {
    title: 'Fee Reports',
    icon: IndianRupee,
    color: 'bg-orange-500',
    reports: [
      {
        name: 'Fee Collection Report',
        description: 'Total fees collected date-wise',
      },
      {
        name: 'Fee Defaulters Report',
        description: 'Students with pending fee payments',
      },
      {
        name: 'Payment Mode Report',
        description: 'Collection by payment method',
      },
      {
        name: 'Monthly Collection Report',
        description: 'Month-wise fee collection summary',
      },
    ],
  },
  {
    title: 'Exam & Results Reports',
    icon: FileText,
    color: 'bg-purple-500',
    reports: [
      { name: 'Exam Results Report', description: 'Student-wise exam results' },
      {
        name: 'Class Performance Report',
        description: 'Overall class performance analysis',
      },
      {
        name: 'Subject-wise Analysis',
        description: 'Performance in individual subjects',
      },
      { name: 'Toppers List', description: 'Top performing students' },
    ],
  },
  {
    title: 'Teacher Reports',
    icon: Users,
    color: 'bg-indigo-500',
    reports: [
      { name: 'Teacher List Report', description: 'All teachers with details' },
      {
        name: 'Teacher Attendance Report',
        description: 'Staff attendance records',
      },
      { name: 'Salary Report', description: 'Teacher salary disbursement' },
      { name: 'Workload Report', description: 'Classes and subjects assigned' },
    ],
  },
  {
    title: 'Analytics Reports',
    icon: TrendingUp,
    color: 'bg-pink-500',
    reports: [
      { name: 'Enrollment Trends', description: 'Admission trends over time' },
      {
        name: 'Financial Overview',
        description: 'Income vs expenses analysis',
      },
      {
        name: 'Attendance Trends',
        description: 'Attendance patterns and trends',
      },
      {
        name: 'Academic Performance Trends',
        description: 'Performance analysis over time',
      },
    ],
  },
]

export default function ReportsPage() {
  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Reports & Analytics
        </h1>
        <p className="text-gray-500 mt-1">
          Generate and download various reports
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 rounded-lg">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">24</p>
              <p className="text-sm text-gray-600">Report Types</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-50 rounded-lg">
              <Download className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">156</p>
              <p className="text-sm text-gray-600">Downloads This Month</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-50 rounded-lg">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">12</p>
              <p className="text-sm text-gray-600">Scheduled Reports</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-50 rounded-lg">
              <TrendingUp className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">8</p>
              <p className="text-sm text-gray-600">Custom Reports</p>
            </div>
          </div>
        </div>
      </div>

      {/* Report Categories */}
      <div className="space-y-6">
        {reportCategories.map((category, index) => {
          const Icon = category.icon

          return (
            <div
              key={index}
              className="bg-white rounded-lg border border-gray-200 overflow-hidden"
            >
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 ${category.color} bg-opacity-10 rounded-lg`}
                  >
                    <Icon
                      className={`h-6 w-6 ${category.color.replace(
                        'bg-',
                        'text-'
                      )}`}
                    />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {category.title}
                  </h2>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {category.reports.map((report, idx) => (
                    <div
                      key={idx}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow hover:border-primary cursor-pointer"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 mb-1">
                            {report.name}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {report.description}
                          </p>
                        </div>
                        <FileText className="h-5 w-5 text-gray-400" />
                      </div>

                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1">
                          <Download className="h-3 w-3 mr-1" />
                          Excel
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1">
                          <Download className="h-3 w-3 mr-1" />
                          PDF
                        </Button>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Custom Report Builder */}
      <div className="mt-8 bg-linear-to-r from-primary/10 to-secondary/10 rounded-lg border-2 border-primary/20 p-8 text-center">
        <BarChart3 className="h-16 w-16 text-primary mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Custom Report Builder
        </h2>
        <p className="text-gray-600 mb-6">
          Create your own custom reports by selecting specific fields and
          filters
        </p>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Create Custom Report
        </Button>
      </div>
    </div>
  )
}

// Import Plus icon
import { Plus } from 'lucide-react'
