'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  EligibilityFormData,
  ParentFormData,
  StudentFormData,
  EducationPlanFormData,
} from './validations'

export type EligibilityResult = 'qualifies' | 'priority' | 'ineligible'

export interface DocumentEntry {
  id: string
  type: string
  filename: string
  path: string
  isMock: boolean
  status: string
}

interface OnboardingState {
  applicationId: string | null
  accountEmail: string | null
  eligibility: EligibilityFormData | null
  eligibilityResult: EligibilityResult | null
  parent: ParentFormData | null
  student: StudentFormData | null
  documents: DocumentEntry[]
  educationPlan: EducationPlanFormData | null
  setApplicationId: (id: string) => void
  setAccountEmail: (email: string) => void
  setEligibility: (data: EligibilityFormData, result: EligibilityResult) => void
  setParent: (data: ParentFormData) => void
  setStudent: (data: StudentFormData) => void
  addDocument: (doc: DocumentEntry) => void
  removeDocument: (id: string) => void
  setEducationPlan: (data: EducationPlanFormData) => void
  reset: () => void
  resetForSibling: () => void
}

const initialState = {
  applicationId: null,
  accountEmail: null,
  eligibility: null,
  eligibilityResult: null,
  parent: null,
  student: null,
  documents: [],
  educationPlan: null,
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      ...initialState,
      setApplicationId: (id) => set({ applicationId: id }),
      setAccountEmail: (email) => set({ accountEmail: email }),
      setEligibility: (data, result) => set({ eligibility: data, eligibilityResult: result }),
      setParent: (data) => set({ parent: data }),
      setStudent: (data) => set({ student: data }),
      addDocument: (doc) => set((state) => ({ documents: [...state.documents, doc] })),
      removeDocument: (id) =>
        set((state) => ({ documents: state.documents.filter((d) => d.id !== id) })),
      setEducationPlan: (data) => set({ educationPlan: data }),
      reset: () => set(initialState),
      resetForSibling: () =>
        set((state) => ({
          student: null,
          documents: [],
          educationPlan: null,
          // preserve applicationId, accountEmail, eligibility, parent
        })),
    }),
    {
      name: 'odyssey-onboarding',
    }
  )
)
