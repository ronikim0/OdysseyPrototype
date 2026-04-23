import { z } from 'zod'

export const SPECIAL_ED_STATUSES = ['iep', '504', 'disability_no_plan', 'none'] as const
export type SpecialEdStatus = typeof SPECIAL_ED_STATUSES[number]

export const eligibilitySchema = z.object({
  isResident: z.boolean(),
  gradeLevel: z.string().min(1, 'Please select a grade level'),
  inPublicSchool: z.boolean(),
  specialEdStatus: z.enum(SPECIAL_ED_STATUSES),
  isMedicaid: z.boolean(),
})

export const accountSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const parentSchema = z.object({
  fullName: z.string().min(2, 'Please enter your full legal name'),
  dob: z.string().min(1, 'Please enter your date of birth'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  email: z.string().email('Please enter a valid email address'),
  address: z.string().min(5, 'Please enter your street address'),
  city: z.string().min(2, 'Please enter your city'),
  zip: z.string().regex(/^\d{5}$/, 'Please enter a valid 5-digit ZIP code'),
  relationship: z.string().min(1, 'Please select your relationship to the child'),
  noFixedAddress: z.boolean().optional(),
})

export const studentSchema = z.object({
  fullName: z.string().min(2, "Please enter the student's full legal name"),
  dob: z.string().min(1, "Please enter the student's date of birth"),
  grade: z.string().min(1, 'Please select a grade'),
  district: z.string().min(2, 'Please enter the school district'),
  campus: z.string().min(2, 'Please enter the campus/school name'),
  studentId: z.string().optional(),
  hasIEP: z.boolean(),
  firstTimeEnrollment: z.boolean().optional(),
})

export const educationPlanSchema = z.object({
  selections: z.array(z.string()).min(1, 'Please select at least one intended use'),
  schoolName: z.string().optional(),
})

export const reviewSchema = z.object({
  attestFunds: z.boolean().refine(v => v, 'You must agree to use funds for qualifying expenses'),
  attestReporting: z.boolean().refine(v => v, 'You must agree to the annual reporting requirements'),
  signature: z.string().min(2, 'Please type your full name as your signature'),
})

export type EligibilityFormData = z.infer<typeof eligibilitySchema>
export type AccountFormData = z.infer<typeof accountSchema>
export type ParentFormData = z.infer<typeof parentSchema>
export type StudentFormData = z.infer<typeof studentSchema>
export type EducationPlanFormData = z.infer<typeof educationPlanSchema>
export type ReviewFormData = z.infer<typeof reviewSchema>
