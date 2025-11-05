'use client'

import { useState } from 'react'
import {
  Megaphone,
  Plus,
  Calendar,
  Users,
  Pin,
  Edit,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

// Mock announcements data
const mockAnnouncements = [
  {
    id: '1',
    title: 'Annual Sports Day - 15th November 2024',
    content:
      'We are excited to announce our Annual Sports Day on 15th November 2024. All students are required to participate in various sports activities. Parents are cordially invited to attend the event.',
    category: 'Event',
    targetAudience: 'All',
    postedBy: 'Admin',
    postedDate: '2024-10-27',
    isPinned: true,
    priority: 'High',
  },
  {
    id: '2',
    title: 'Parent-Teacher Meeting - 20th November',
    content:
      'Parent-Teacher Meeting is scheduled for 20th November 2024 from 9 AM to 1 PM. Parents are requested to meet respective class teachers to discuss student performance.',
    category: 'Meeting',
    targetAudience: 'Parents',
    postedBy: 'Principal',
    postedDate: '2024-10-26',
    isPinned: true,
    priority: 'High',
  },
  {
    id: '3',
    title: 'Final Term Examination Schedule Released',
    content:
      'The Final Term Examination for all classes will begin from 1st December 2024. Students can check the detailed schedule in the Exams section.',
    category: 'Exam',
    targetAudience: 'Students',
    postedBy: 'Examination Cell',
    postedDate: '2024-10-25',
    isPinned: false,
    priority: 'High',
  },
  {
    id: '4',
    title: 'Fee Payment Reminder',
    content:
      'This is a reminder to all parents to clear pending fee payments by 31st October 2024. Late fee will be charged after the due date.',
    category: 'Fee',
    targetAudience: 'Parents',
    postedBy: 'Accounts Department',
    postedDate: '2024-10-24',
    isPinned: false,
    priority: 'Medium',
  },
  {
    id: '5',
    title: 'Holiday Notice - Diwali Break',
    content:
      'School will remain closed from 30th October to 3rd November on account of Diwali. Classes will resume on 4th November 2024.',
    category: 'Holiday',
    targetAudience: 'All',
    postedBy: 'Admin',
    postedDate: '2024-10-20',
    isPinned: false,
    priority: 'Medium',
  },
  {
    id: '6',
    title: 'Science Exhibition',
    content:
      'Annual Science Exhibition will be organized on 25th November. Students of Class 8-12 are encouraged to participate with their innovative projects.',
    category: 'Event',
    targetAudience: 'Students',
    postedBy: 'Science Department',
    postedDate: '2024-10-18',
    isPinned: false,
    priority: 'Low',
  },
]

const CATEGORIES = [
  'All',
  'Event',
  'Meeting',
  'Exam',
  'Fee',
  'Holiday',
  'General',
]
const PRIORITIES = ['All', 'High', 'Medium', 'Low']

export default function AnnouncementsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedPriority, setSelectedPriority] = useState('All')

  const filteredAnnouncements = mockAnnouncements.filter((announcement) => {
    const matchesCategory =
      selectedCategory === 'All' || announcement.category === selectedCategory
    const matchesPriority =
      selectedPriority === 'All' || announcement.priority === selectedPriority
    return matchesCategory && matchesPriority
  })

  // Separate pinned and unpinned
  const pinnedAnnouncements = filteredAnnouncements.filter((a) => a.isPinned)
  const unpinnedAnnouncements = filteredAnnouncements.filter((a) => !a.isPinned)

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      Event: 'bg-blue-100 text-blue-800',
      Meeting: 'bg-purple-100 text-purple-800',
      Exam: 'bg-red-100 text-red-800',
      Fee: 'bg-orange-100 text-orange-800',
      Holiday: 'bg-green-100 text-green-800',
      General: 'bg-gray-100 text-gray-800',
    }
    return colors[category] || 'bg-gray-100 text-gray-800'
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'bg-destructive text-white'
      case 'Medium':
        return 'bg-warning text-white'
      case 'Low':
        return 'bg-success text-white'
      default:
        return 'bg-gray-500 text-white'
    }
  }

  const getAudienceIcon = (audience: string) => {
    if (audience === 'All') return '🌐'
    if (audience === 'Parents') return '👨‍👩‍👧‍👦'
    if (audience === 'Students') return '🎓'
    if (audience === 'Teachers') return '👨‍🏫'
    return '📢'
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Announcements</h1>
          <p className="text-gray-500 mt-1">
            View and manage school announcements
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 gap-2">
          <Plus className="h-4 w-4" />
          Create Announcement
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Priority
            </label>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Pinned Announcements */}
      {pinnedAnnouncements.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Pin className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-gray-900">
              Pinned Announcements
            </h2>
          </div>

          <div className="space-y-4">
            {pinnedAnnouncements.map((announcement) => (
              <div
                key={announcement.id}
                className="bg-linear-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-primary p-6 relative"
              >
                <div className="absolute top-4 right-4">
                  <Pin className="h-5 w-5 text-primary" />
                </div>

                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <Megaphone className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge
                        className={getCategoryColor(announcement.category)}
                      >
                        {announcement.category}
                      </Badge>
                      <Badge
                        className={getPriorityBadge(announcement.priority)}
                      >
                        {announcement.priority}
                      </Badge>
                      <span className="text-2xl">
                        {getAudienceIcon(announcement.targetAudience)}
                      </span>
                      <span className="text-sm text-gray-600">
                        {announcement.targetAudience}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {announcement.title}
                    </h3>
                    <p className="text-gray-700 mb-4">{announcement.content}</p>

                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center gap-4">
                        <span>Posted by: {announcement.postedBy}</span>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(announcement.postedDate).toLocaleDateString(
                            'en-IN'
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Regular Announcements */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          All Announcements
        </h2>

        <div className="space-y-4">
          {unpinnedAnnouncements.map((announcement) => (
            <div
              key={announcement.id}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gray-100 rounded-lg">
                  <Megaphone className="h-6 w-6 text-gray-600" />
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className={getCategoryColor(announcement.category)}>
                      {announcement.category}
                    </Badge>
                    <Badge
                      className={getPriorityBadge(announcement.priority)}
                      variant="outline"
                    >
                      {announcement.priority}
                    </Badge>
                    <span className="text-xl">
                      {getAudienceIcon(announcement.targetAudience)}
                    </span>
                    <span className="text-sm text-gray-600">
                      {announcement.targetAudience}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {announcement.title}
                  </h3>
                  <p className="text-gray-700 mb-4">{announcement.content}</p>

                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center gap-4">
                      <span>Posted by: {announcement.postedBy}</span>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(announcement.postedDate).toLocaleDateString(
                          'en-IN'
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">
                        <Pin className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredAnnouncements.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Megaphone className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Announcements Found
          </h3>
          <p className="text-gray-600 mb-4">
            No announcements match your selected filters
          </p>
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="h-4 w-4 mr-2" />
            Create Announcement
          </Button>
        </div>
      )}
    </div>
  )
}
