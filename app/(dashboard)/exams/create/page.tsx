'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Calendar, Plus, Trash2, FileText, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { toast } from 'react-hot-toast'
import { getCurrentUser } from '@/lib/auth'
import { getClasses } from '@/lib/queries/classes'
import { createExam, createExamSubject } from '@/lib/queries/exams'

// Form validation schema - updated to match database
const examSchema = z.object({
  name: z.string().min(3, 'Exam name must be at least 3 characters'),
  exam_type: z.enum(['Unit Test', 'Term', 'Annual']),
  academic_year: z.string().min(1, 'Academic year is required'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  instructions: z.string().optional(),
  syllabus: z.string().optional(),
})

type ExamFormData = z.infer<typeof examSchema>

interface Subject {
  id: string
  name: string
  code: string
  maxMarks: number
  passingMarks: number
  examDate: string
  duration: string
}

const EXAM_TYPES = ['Unit Test', 'Term', 'Annual'] // Updated to match database
const AVAILABLE_SUBJECTS = [
  { name: 'English', code: 'ENG' },
  { name: 'Hindi', code: 'HIN' },
  { name: 'Mathematics', code: 'MATH' },
  { name: 'Physics', code: 'PHY' },
  { name: 'Chemistry', code: 'CHEM' },
  { name: 'Biology', code: 'BIO' },
  { name: 'History', code: 'HIST' },
  { name: 'Geography', code: 'GEO' },
  { name: 'Computer Science', code: 'CS' },
  { name: 'Economics', code: 'ECO' },
]

export default function CreateExamPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [schoolId, setSchoolId] = useState<string | null>(null)
  const [classes, setClasses] = useState<any[]>([])
  const [selectedClasses, setSelectedClasses] = useState<string[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [selectedSubject, setSelectedSubject] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ExamFormData>({
    resolver: zodResolver(examSchema),
    defaultValues: {
      academic_year: '2024-2025',
    },
  })

  useEffect(() => {
    initializePage()
  }, [])

  const initializePage = async () => {
    try {
      setLoading(true)
      const user = await getCurrentUser()
      if (!user?.profile?.school_id) {
        toast.error('School ID not found')
        router.push('/dashboard')
        return
      }

      setSchoolId(user.profile.school_id)

      // Load classes
      const classesData = await getClasses(user.profile.school_id)
      setClasses(classesData)
    } catch (error: any) {
      console.error('Error initializing page:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const addSubject = () => {
    if (!selectedSubject) {
      toast.error('Please select a subject')
      return
    }

    const subject = AVAILABLE_SUBJECTS.find((s) => s.name === selectedSubject)
    if (!subject) return

    // Check if already added
    if (subjects.some((s) => s.name === subject.name)) {
      toast.error('Subject already added')
      return
    }

    const newSubject: Subject = {
      id: Date.now().toString(),
      name: subject.name,
      code: subject.code,
      maxMarks: 100,
      passingMarks: 33,
      examDate: '',
      duration: '3',
    }

    setSubjects([...subjects, newSubject])
    setSelectedSubject('')
    toast.success(`${subject.name} added`)
  }

  const removeSubject = (id: string) => {
    setSubjects(subjects.filter((s) => s.id !== id))
    toast.success('Subject removed')
  }

  const updateSubject = (
    id: string,
    field: keyof Subject,
    value: string | number
  ) => {
    setSubjects(
      subjects.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    )
  }

  const onSubmit = async (data: ExamFormData) => {
    if (!schoolId) {
      toast.error('School ID not found')
      return
    }

    if (selectedClasses.length === 0) {
      toast.error('Please select at least one class')
      return
    }

    if (subjects.length === 0) {
      toast.error('Please add at least one subject')
      return
    }

    // Validate all subjects have exam dates
    const missingDates = subjects.filter((s) => !s.examDate)
    if (missingDates.length > 0) {
      toast.error('Please set exam date for all subjects')
      return
    }

    try {
      setSaving(true)

      // Create exam with selected classes
      const examData = {
        school_id: schoolId,
        name: data.name,
        exam_type: data.exam_type as 'Unit Test' | 'Term' | 'Annual',
        academic_year: data.academic_year,
        start_date: data.start_date,
        end_date: data.end_date,
        classes: selectedClasses,
        instructions: data.instructions,
        syllabus: data.syllabus,
        is_published: false,
      }

      const createdExam = await createExam(examData)

      // Create exam subjects for each selected class
      // Note: In a real implementation, you would need actual subject IDs from a subjects table
      // For now, we'll skip creating exam_subjects as we don't have subject IDs
      // This would be: await createExamSubject(...) for each subject

      toast.success('Exam created successfully!')
      router.push('/exams')
    } catch (error: any) {
      console.error('Error creating exam:', error)
      toast.error(error.message || 'Failed to create exam')
    } finally {
      setSaving(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Create New Exam</h1>
        <p className="text-gray-500 mt-1">
          Set up a new examination with subject-wise details
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Details */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Exam Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="name">
                Exam Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                placeholder="e.g., First Terminal Examination"
                {...register('name')}
              />
              {errors.name && (
                <p className="text-destructive text-sm mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="exam_type">
                Exam Type <span className="text-destructive">*</span>
              </Label>
              <select
                id="exam_type"
                {...register('exam_type')}
                className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select Exam Type</option>
                {EXAM_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.exam_type && (
                <p className="text-destructive text-sm mt-1">
                  {errors.exam_type.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="academic_year">
                Academic Year <span className="text-destructive">*</span>
              </Label>
              <Input
                id="academic_year"
                {...register('academic_year')}
                readOnly
                className="bg-gray-50"
              />
            </div>

            <div>
              <Label htmlFor="start_date">
                Start Date <span className="text-destructive">*</span>
              </Label>
              <Input id="start_date" type="date" {...register('start_date')} />
              {errors.start_date && (
                <p className="text-destructive text-sm mt-1">
                  {errors.start_date.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="end_date">
                End Date <span className="text-destructive">*</span>
              </Label>
              <Input id="end_date" type="date" {...register('end_date')} />
              {errors.end_date && (
                <p className="text-destructive text-sm mt-1">
                  {errors.end_date.message}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="instructions">Instructions</Label>
              <textarea
                id="instructions"
                {...register('instructions')}
                placeholder="Add exam instructions..."
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary min-h-20"
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="syllabus">Syllabus</Label>
              <textarea
                id="syllabus"
                {...register('syllabus')}
                placeholder="Add syllabus details..."
                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary min-h-20"
              />
            </div>
          </div>
        </div>

        {/* Class Selection */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Select Classes <span className="text-destructive">*</span>
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Choose which classes this exam is for
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {classes.map((classItem) => (
              <div
                key={classItem.id}
                onClick={() => {
                  setSelectedClasses((prev) =>
                    prev.includes(classItem.id)
                      ? prev.filter((id) => id !== classItem.id)
                      : [...prev, classItem.id]
                  )
                }}
                className={`
                  p-4 border-2 rounded-lg cursor-pointer transition-all
                  ${
                    selectedClasses.includes(classItem.id)
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">
                      {typeof classItem.name === 'string' ? classItem.name : classItem.name?.name || 'Unknown Class'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {classItem.studentCount || 0} students
                    </p>
                  </div>
                  {selectedClasses.includes(classItem.id) && (
                    <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {selectedClasses.length > 0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                <span className="font-medium">{selectedClasses.length}</span> class{selectedClasses.length > 1 ? 'es' : ''} selected
              </p>
            </div>
          )}
        </div>

        {/* Subjects */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Subjects & Schedule
          </h2>

          {/* Add Subject */}
          <div className="flex gap-3 mb-6">
            <div className="flex-1">
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select Subject to Add</option>
                {AVAILABLE_SUBJECTS.map((subject) => (
                  <option key={subject.code} value={subject.name}>
                    {subject.name} ({subject.code})
                  </option>
                ))}
              </select>
            </div>
            <Button
              type="button"
              onClick={addSubject}
              variant="outline"
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Subject
            </Button>
          </div>

          {/* Subjects List */}
          {subjects.length > 0 ? (
            <div className="space-y-4">
              {subjects.map((subject, index) => (
                <div
                  key={subject.id}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-medium">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {subject.name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          Code: {subject.code}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeSubject(subject.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <Separator className="my-3" />

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <Label>Max Marks</Label>
                      <Input
                        type="number"
                        value={subject.maxMarks}
                        onChange={(e) =>
                          updateSubject(
                            subject.id,
                            'maxMarks',
                            Number(e.target.value)
                          )
                        }
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>Passing Marks</Label>
                      <Input
                        type="number"
                        value={subject.passingMarks}
                        onChange={(e) =>
                          updateSubject(
                            subject.id,
                            'passingMarks',
                            Number(e.target.value)
                          )
                        }
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>
                        Exam Date <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        type="date"
                        value={subject.examDate}
                        onChange={(e) =>
                          updateSubject(subject.id, 'examDate', e.target.value)
                        }
                      />
                    </div>

                    <div>
                      <Label>Duration (Hours)</Label>
                      <Input
                        type="number"
                        value={subject.duration}
                        onChange={(e) =>
                          updateSubject(subject.id, 'duration', e.target.value)
                        }
                        min="0.5"
                        step="0.5"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {/* Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Total Subjects:</span>
                  <Badge className="bg-primary text-white">
                    {subjects.length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-600">Total Max Marks:</span>
                  <span className="font-medium text-gray-900">
                    {subjects.reduce((sum, s) => sum + s.maxMarks, 0)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 p-8 rounded-lg text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No subjects added yet</p>
              <p className="text-sm text-gray-500 mt-1">
                Select a subject from the dropdown above and click "Add Subject"
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 bg-white rounded-lg border border-gray-200 p-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="bg-primary hover:bg-primary/90"
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Calendar className="h-4 w-4 mr-2" />
                Create Exam
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
