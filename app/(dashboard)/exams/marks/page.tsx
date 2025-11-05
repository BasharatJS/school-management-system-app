'use client'

import { useState, useEffect } from 'react'
import {
  Save,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  RotateCcw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { toast } from 'react-hot-toast'
import { getCurrentUser } from '@/lib/auth'
import {
  getExams,
  getClassExamResults,
  saveExamResult,
  calculateGrade,
} from '@/lib/queries/exams'
import { getClasses } from '@/lib/queries/classes'
import { getSubjects } from '@/lib/queries/subjects'
import { useRouter } from 'next/navigation'

interface StudentMarks {
  id: string
  name: string
  rollNumber: number
  admissionNo: string
  theoryMarks: string
  practicalMarks: string
  totalMarks: number
  maxMarks: number
  isPassed: boolean
}

export default function MarksEntryPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [schoolId, setSchoolId] = useState<string | null>(null)
  const [exams, setExams] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [subjects, setSubjects] = useState<any[]>([])
  const [selectedExam, setSelectedExam] = useState('')
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedSection, setSelectedSection] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [students, setStudents] = useState<StudentMarks[]>([])
  const [marksLoaded, setMarksLoaded] = useState(false)
  const [marksSubmitted, setMarksSubmitted] = useState(false)
  const [theoryMax, setTheoryMax] = useState(70)
  const [practicalMax, setPracticalMax] = useState(30)
  const [passingMarks, setPassingMarks] = useState(33)

  useEffect(() => {
    initializePage()
  }, [])

  const initializePage = async () => {
    try {
      setLoading(true)
      const user = await getCurrentUser()
      if (!user?.profile?.school_id) {
        toast.error('School ID not found')
        return
      }

      setSchoolId(user.profile.school_id)

      // Load exams, classes, and subjects
      const [examsData, classesData, subjectsData] = await Promise.all([
        getExams(user.profile.school_id),
        getClasses(user.profile.school_id),
        getSubjects(user.profile.school_id),
      ])

      setExams(examsData)
      setClasses(classesData)
      setSubjects(subjectsData)
    } catch (error: any) {
      console.error('Error initializing page:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const loadStudents = async () => {
    if (!selectedExam || !selectedClass || !selectedSubject) {
      toast.error('Please select all fields')
      return
    }

    try {
      setLoading(true)

      // Load students for the selected class (without subject filter as it expects UUID)
      const studentsWithResults = await getClassExamResults(
        selectedExam,
        selectedClass
      )

      // Format students for marks entry
      const formattedStudents: StudentMarks[] = studentsWithResults.map(
        (student: any) => {
          // Find existing result for this subject
          const existingResult = student.results?.find(
            (r: any) => r.subject_id === selectedSubject
          )

          return {
            id: student.id,
            name:
              `${student.first_name || ''} ${student.last_name || ''}`.trim() ||
              student.admission_number,
            rollNumber: student.roll_number || 0,
            admissionNo: student.admission_number,
            theoryMarks: existingResult?.theory_marks?.toString() || '',
            practicalMarks: existingResult?.practical_marks?.toString() || '',
            totalMarks: existingResult?.total_marks || 0,
            maxMarks: theoryMax + practicalMax,
            isPassed: existingResult?.is_passed || false,
          }
        }
      )

      setStudents(formattedStudents)
      setMarksLoaded(true)
      toast.success(`Loaded ${formattedStudents.length} students`)
    } catch (error: any) {
      console.error('Error loading students:', error)
      toast.error('Failed to load students')
    } finally {
      setLoading(false)
    }
  }

  const updateMarks = (
    studentId: string,
    field: 'theoryMarks' | 'practicalMarks',
    value: string
  ) => {
    setStudents(
      students.map((student) => {
        if (student.id === studentId) {
          const updatedStudent = { ...student, [field]: value }
          const theory = Number(updatedStudent.theoryMarks) || 0
          const practical = Number(updatedStudent.practicalMarks) || 0
          const total = theory + practical
          const isPassed = total >= passingMarks

          return {
            ...updatedStudent,
            totalMarks: total,
            isPassed,
          }
        }
        return student
      })
    )
  }

  const submitMarks = async () => {
    if (!schoolId) {
      toast.error('School ID not found')
      return
    }

    // Validate all marks are entered
    const incomplete = students.filter(
      (s) => !s.theoryMarks || (practicalMax > 0 && !s.practicalMarks)
    )
    if (incomplete.length > 0) {
      toast.error(
        `Please enter marks for all students (${incomplete.length} pending)`
      )
      return
    }

    // Validate marks are within range
    const invalidTheory = students.filter(
      (s) => Number(s.theoryMarks) > theoryMax
    )
    const invalidPractical = students.filter(
      (s) => Number(s.practicalMarks) > practicalMax
    )

    if (invalidTheory.length > 0) {
      toast.error(`Theory marks cannot exceed ${theoryMax}`)
      return
    }

    if (invalidPractical.length > 0) {
      toast.error(`Practical marks cannot exceed ${practicalMax}`)
      return
    }

    try {
      setSaving(true)

      // Save marks for each student
      const savePromises = students.map(async (student) => {
        const theoryMarks = Number(student.theoryMarks) || 0
        const practicalMarks = Number(student.practicalMarks) || 0
        const totalMarks = theoryMarks + practicalMarks
        const maxMarks = theoryMax + practicalMax
        const isPassed = totalMarks >= passingMarks
        const percentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0
        const grade = calculateGrade(percentage)

        return saveExamResult({
          school_id: schoolId,
          student_id: student.id,
          exam_id: selectedExam,
          subject_id: selectedSubject,
          theory_marks: theoryMarks,
          practical_marks: practicalMarks,
          total_marks: totalMarks,
          max_marks: maxMarks,
          passing_marks: passingMarks,
          is_passed: isPassed,
          grade,
        })
      })

      await Promise.all(savePromises)

      toast.success('Marks submitted successfully!')

      // Reload students to show updated data
      await loadStudents()

      // Show success message with action buttons
      setMarksSubmitted(true)
    } catch (error: any) {
      console.error('Error submitting marks:', error)
      toast.error(error.message || 'Failed to submit marks')
    } finally {
      setSaving(false)
    }
  }

  const resetForm = () => {
    setStudents([])
    setMarksLoaded(false)
    setMarksSubmitted(false)
    setSelectedExam('')
    setSelectedClass('')
    setSelectedSection('')
    setSelectedSubject('')
    setTheoryMax(70)
    setPracticalMax(30)
    setPassingMarks(33)
  }

  const viewResults = () => {
    router.push('/exams/results')
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
  }

  const passedCount = students.filter((s) => s.isPassed).length
  const failedCount = students.filter(
    (s) => !s.isPassed && s.totalMarks > 0
  ).length
  const avgMarks =
    students.length > 0
      ? (
          students.reduce((sum, s) => sum + s.totalMarks, 0) /
            students.filter((s) => s.totalMarks > 0).length || 0
        ).toFixed(2)
      : 0

  // Initial loading state
  if (loading && !exams.length) {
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
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Enter Marks</h1>
        <p className="text-gray-500 mt-1">Enter exam marks for students</p>
      </div>

      {/* Selection Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-4">
          <div>
            <Label htmlFor="exam">
              Exam <span className="text-destructive">*</span>
            </Label>
            <select
              id="exam"
              value={selectedExam}
              onChange={(e) => {
                setSelectedExam(e.target.value)
                setMarksLoaded(false)
              }}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select Exam</option>
              {exams.map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.name} ({exam.exam_type})
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="class">
              Class <span className="text-destructive">*</span>
            </Label>
            <select
              id="class"
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value)
                setSelectedSection('')
                setMarksLoaded(false)
              }}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select Class</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {typeof cls.name === 'string'
                    ? cls.name
                    : cls.name?.name || 'Unknown Class'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="section">Section</Label>
            <select
              id="section"
              value={selectedSection}
              onChange={(e) => {
                setSelectedSection(e.target.value)
                setMarksLoaded(false)
              }}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All Sections</option>
              {selectedClass &&
                classes
                  .find((c) => c.id === selectedClass)
                  ?.sections?.map((sec: any, index: number) => {
                    const sectionValue =
                      typeof sec === 'string' ? sec : sec?.name || sec
                    return (
                      <option
                        key={`section-${index}-${sectionValue}`}
                        value={sectionValue}
                      >
                        Section {sectionValue}
                      </option>
                    )
                  })}
            </select>
          </div>

          <div>
            <Label htmlFor="subject">
              Subject <span className="text-destructive">*</span>
            </Label>
            <select
              id="subject"
              value={selectedSubject}
              onChange={(e) => {
                const subjectId = e.target.value
                setSelectedSubject(subjectId)
                setMarksLoaded(false)

                // Update theory and practical max marks based on selected subject
                const subject = subjects.find((s) => s.id === subjectId)
                if (subject) {
                  setTheoryMax(subject.theory_max_marks || 0)
                  setPracticalMax(subject.practical_max_marks || 0)
                }
              }}
              className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select Subject</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="theoryMax">Theory Max</Label>
            <Input
              id="theoryMax"
              type="number"
              value={theoryMax}
              onChange={(e) => setTheoryMax(Number(e.target.value))}
              min="0"
            />
          </div>

          <div>
            <Label htmlFor="practicalMax">Practical Max</Label>
            <Input
              id="practicalMax"
              type="number"
              value={practicalMax}
              onChange={(e) => setPracticalMax(Number(e.target.value))}
              min="0"
            />
          </div>
        </div>

        <div className="flex items-end gap-4">
          <div className="flex-1">
            <Label htmlFor="passingMarks">Passing Marks</Label>
            <Input
              id="passingMarks"
              type="number"
              value={passingMarks}
              onChange={(e) => setPassingMarks(Number(e.target.value))}
              min="0"
              max={theoryMax + practicalMax}
            />
          </div>
          <Button
            onClick={loadStudents}
            className="bg-primary hover:bg-primary/90"
          >
            <Search className="h-4 w-4 mr-2" />
            Load Students
          </Button>
        </div>
      </div>

      {/* Marks Entry */}
      {marksLoaded && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {students.length}
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">Passed</p>
              <p className="text-2xl font-bold text-success mt-1">
                {passedCount}
              </p>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">Failed</p>
              <p className="text-2xl font-bold text-destructive mt-1">
                {failedCount}
              </p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">Average Marks</p>
              <p className="text-2xl font-bold text-primary mt-1">{avgMarks}</p>
            </div>
          </div>

          {/* Students Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-6">
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <h3 className="font-medium text-gray-900">
                {(() => {
                  const selectedClassObj = classes.find(
                    (c) => c.id === selectedClass
                  )
                  const className = selectedClassObj
                    ? typeof selectedClassObj.name === 'string'
                      ? selectedClassObj.name
                      : selectedClassObj.name?.name || selectedClass
                    : selectedClass
                  const selectedSubjectObj = subjects.find(
                    (s) => s.id === selectedSubject
                  )
                  const subjectName =
                    selectedSubjectObj?.name || selectedSubject
                  return `${className}${
                    selectedSection ? `-${selectedSection}` : ''
                  } - ${subjectName}`
                })()}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Total Marks: {theoryMax + practicalMax} | Passing Marks:{' '}
                {passingMarks}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Roll No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Student
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      Theory (/{theoryMax})
                    </th>
                    {practicalMax > 0 && (
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        Practical (/{practicalMax})
                      </th>
                    )}
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      Total
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      Result
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {students.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <Badge variant="outline">{student.rollNumber}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary text-white text-xs">
                              {getInitials(student.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {student.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {student.admissionNo}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <Input
                          type="number"
                          min="0"
                          max={theoryMax}
                          value={student.theoryMarks}
                          onChange={(e) =>
                            updateMarks(
                              student.id,
                              'theoryMarks',
                              e.target.value
                            )
                          }
                          className="w-24 text-center"
                          placeholder="0"
                        />
                      </td>
                      {practicalMax > 0 && (
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <Input
                            type="number"
                            min="0"
                            max={practicalMax}
                            value={student.practicalMarks}
                            onChange={(e) =>
                              updateMarks(
                                student.id,
                                'practicalMarks',
                                e.target.value
                              )
                            }
                            className="w-24 text-center"
                            placeholder="0"
                          />
                        </td>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className="text-sm font-bold text-gray-900">
                          {student.totalMarks}
                        </span>
                        <span className="text-xs text-gray-500">
                          /{theoryMax + practicalMax}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {student.totalMarks > 0 &&
                          (student.isPassed ? (
                            <Badge className="bg-success text-white gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Pass
                            </Badge>
                          ) : (
                            <Badge className="bg-destructive text-white gap-1">
                              <AlertCircle className="h-3 w-3" />
                              Fail
                            </Badge>
                          ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Submit Button */}
          {!marksSubmitted ? (
            <div className="flex justify-end">
              <Button
                onClick={submitMarks}
                className="bg-success hover:bg-success/90"
                size="lg"
                disabled={saving || loading}
              >
                {saving ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5 mr-2" />
                    Submit Marks
                  </>
                )}
              </Button>
            </div>
          ) : (
            /* Success Card with Action Buttons */
            <div className="bg-linear-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-8 shadow-lg">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-success rounded-full mb-4">
                  <CheckCircle2 className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Marks Saved Successfully!
                </h3>
                <p className="text-gray-600">
                  All student marks have been submitted and saved to the
                  database.
                </p>
              </div>

              {/* Stats Summary */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-lg p-4 text-center shadow-sm">
                  <p className="text-sm text-gray-600 mb-1">Total Students</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {students.length}
                  </p>
                </div>
                <div className="bg-white rounded-lg p-4 text-center shadow-sm">
                  <p className="text-sm text-gray-600 mb-1">Passed</p>
                  <p className="text-3xl font-bold text-success">
                    {passedCount}
                  </p>
                </div>
                <div className="bg-white rounded-lg p-4 text-center shadow-sm">
                  <p className="text-sm text-gray-600 mb-1">Failed</p>
                  <p className="text-3xl font-bold text-destructive">
                    {failedCount}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 text-center shadow-sm mb-6">
                <p className="text-sm text-gray-600 mb-1">Average Marks</p>
                <p className="text-3xl font-bold text-primary">{avgMarks}%</p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 justify-center">
                <Button
                  onClick={resetForm}
                  variant="outline"
                  size="lg"
                  className="gap-2"
                >
                  <RotateCcw className="h-5 w-5" />
                  Enter More Marks
                </Button>
                <Button
                  onClick={viewResults}
                  className="bg-primary hover:bg-primary/90 gap-2"
                  size="lg"
                >
                  View Results
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
