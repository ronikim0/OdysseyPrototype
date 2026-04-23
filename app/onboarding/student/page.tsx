'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { StepShell } from '@/components/onboarding/StepShell'
import { FormField } from '@/components/onboarding/FormField'
import { DistrictSearch } from '@/components/onboarding/DistrictSearch'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { studentSchema, type StudentFormData } from '@/lib/validations'
import { useOnboardingStore } from '@/lib/store'
import { useState } from 'react'

const GRADES = [
  'Pre-K', 'Kindergarten', '1st Grade', '2nd Grade', '3rd Grade', '4th Grade',
  '5th Grade', '6th Grade', '7th Grade', '8th Grade', '9th Grade', '10th Grade',
  '11th Grade', '12th Grade',
]

// Typical age range (min, max) for each grade
const GRADE_AGE_RANGE: Record<string, [number, number]> = {
  'Pre-K': [3, 5], 'Kindergarten': [5, 7], '1st Grade': [6, 8], '2nd Grade': [7, 9],
  '3rd Grade': [8, 10], '4th Grade': [9, 11], '5th Grade': [10, 12], '6th Grade': [11, 13],
  '7th Grade': [12, 14], '8th Grade': [13, 15], '9th Grade': [14, 16], '10th Grade': [15, 17],
  '11th Grade': [16, 18], '12th Grade': [17, 20],
}

function getAgeFromDob(dob: string): number | null {
  if (!dob) return null
  const birth = new Date(dob)
  if (isNaN(birth.getTime())) return null
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

export default function StudentPage() {
  const router = useRouter()
  const { applicationId, student, eligibility, setStudent } = useOnboardingStore()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [district, setDistrict] = useState(student?.district || '')

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting, touchedFields } } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    mode: 'onBlur',
    defaultValues: student || {
      hasIEP: eligibility?.specialEdStatus === 'iep',
      grade: eligibility?.gradeLevel || '',
    },
  })

  const hasIEP = watch('hasIEP')
  const dobValue = watch('dob')
  const gradeValue = watch('grade')
  const firstTimeEnrollment = watch('firstTimeEnrollment')

  // Age-grade mismatch warning
  const age = getAgeFromDob(dobValue)
  const expectedRange = gradeValue ? GRADE_AGE_RANGE[gradeValue] : null
  const ageMismatch = age !== null && expectedRange !== null && (age < expectedRange[0] - 1 || age > expectedRange[1] + 1)

  const onSubmit = async (data: StudentFormData) => {
    if (!applicationId) { router.push('/onboarding/eligibility'); return }
    const payload = { ...data, district }
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save-student', student: payload }),
      })
      if (!res.ok) throw new Error()
      setStudent(payload)
      router.push('/onboarding/documents')
    } catch {
      setSubmitError("Something went wrong — give it another try!")
    }
  }

  return (
    <StepShell
      currentStep={4}
      title="About your child 🎒"
      subtitle="Enter your child's details as they appear on their birth certificate or school records."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        <FormField
          id="fullName"
          label="Child's full legal name"
          hint="First, middle (if any), last — exactly as on their birth certificate"
          placeholder="e.g. Sofia Elena Rodriguez"
          autoComplete="off"
          error={errors.fullName?.message}
          isValid={!errors.fullName && touchedFields.fullName}
          {...register('fullName')}
        />

        <FormField
          id="dob"
          label="Child's date of birth"
          type="date"
          autoComplete="off"
          error={errors.dob?.message}
          isValid={!errors.dob && touchedFields.dob}
          {...register('dob')}
        />

        {/* Grade select */}
        <div className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Grade entering next school year</Label>
          <Select
            defaultValue={student?.grade || eligibility?.gradeLevel || ''}
            onValueChange={(v) => setValue('grade', v ?? '')}
          >
            <SelectTrigger className={`h-12 rounded-xl border-2 text-base ${errors.grade ? 'border-red-300' : 'border-gray-200'}`}>
              <SelectValue placeholder="Pick a grade…" />
            </SelectTrigger>
            <SelectContent>
              {GRADES.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
            </SelectContent>
          </Select>
          {errors.grade && <p className="text-xs text-red-500">⚠️ {errors.grade.message}</p>}
        </div>

        {/* Age-grade mismatch warning */}
        {ageMismatch && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
            <p className="text-xs text-amber-800">
              ⚠️ Your child's age ({age}) seems unusual for <strong>{gradeValue}</strong>. Double-check the grade — if it's correct, no worries, just continue.
            </p>
          </div>
        )}

        {/* School district search */}
        <DistrictSearch
          value={district}
          onChange={(v) => {
            setDistrict(v)
            setValue('district', v)
          }}
          error={errors.district?.message}
          isValid={!errors.district && !!district && district.length >= 2}
        />

        <FormField
          id="campus"
          label="Current school name"
          placeholder="e.g. Barton Hills Elementary"
          autoComplete="off"
          error={errors.campus?.message}
          isValid={!errors.campus && touchedFields.campus}
          {...register('campus')}
        />

        <FormField
          id="studentId"
          label="Student ID number (optional)"
          hint="From your district's records — skip if you don't have it"
          placeholder="Optional"
          autoComplete="off"
          {...register('studentId')}
        />

        {/* First-time enrollment (homeschool / private school transfer) */}
        <div
          className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${firstTimeEnrollment ? 'border-blue-300 bg-blue-50' : 'border-gray-200 bg-gray-50'}`}
          onClick={() => setValue('firstTimeEnrollment', !firstTimeEnrollment)}
        >
          <Checkbox
            id="firstTimeEnrollment"
            checked={!!firstTimeEnrollment}
            onCheckedChange={(v) => setValue('firstTimeEnrollment', !!v)}
            className="mt-0.5"
          />
          <div>
            <Label htmlFor="firstTimeEnrollment" className="cursor-pointer text-sm font-medium text-gray-700">
              My child is enrolling in public school for the first time
            </Label>
            <p className="text-xs text-gray-500 mt-0.5">Previously homeschooled or in private school — entering K or Pre-K</p>
          </div>
        </div>
        {firstTimeEnrollment && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-700 leading-relaxed">
            ✅ First-time enrollees entering Pre-K or Kindergarten qualify for the ESA program. List the district and campus where your child <strong>will be</strong> enrolling.
          </div>
        )}

        {/* IEP checkbox */}
        <div
          className={`flex items-start gap-3 p-4 rounded-2xl border-2 transition-colors cursor-pointer ${hasIEP ? 'border-blue-300 bg-blue-50' : 'border-gray-200 bg-gray-50'}`}
          onClick={() => setValue('hasIEP', !hasIEP)}
        >
          <Checkbox
            id="hasIEP"
            checked={hasIEP}
            onCheckedChange={(checked) => setValue('hasIEP', !!checked)}
            className="mt-0.5"
          />
          <div>
            <Label htmlFor="hasIEP" className="cursor-pointer font-semibold text-gray-900">
              💙 My child has an IEP or qualifying disability
            </Label>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              An IEP (Individualized Education Program) is a plan from school. Checking this gives your child priority status and a higher annual benefit — up to $11,500.
            </p>
          </div>
        </div>

        {submitError && <p className="text-sm text-red-500 text-center">{submitError}</p>}

        <Button
          type="submit"
          className="w-full h-14 text-base rounded-2xl shadow-md shadow-blue-200 mt-2"
          size="lg"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving…' : 'Continue →'}
        </Button>
      </form>
    </StepShell>
  )
}
