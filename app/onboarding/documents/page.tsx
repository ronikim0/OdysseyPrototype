'use client'

import { useRouter } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { StepShell } from '@/components/onboarding/StepShell'
import { DocumentSlot } from '@/components/onboarding/DocumentSlot'
import { Button } from '@/components/ui/button'
import { useOnboardingStore } from '@/lib/store'

interface DocDef {
  type: string
  label: string
  description: string
  required: boolean
}

const BASE_DOCS: DocDef[] = [
  {
    type: 'residency',
    label: 'Proof of Texas Residency',
    description: 'A recent utility bill (electric, water, gas), lease agreement, mortgage statement, or piece of official mail — must be dated within the last 60 days.',
    required: true,
  },
  {
    type: 'birth_cert',
    label: "Child's Birth Certificate",
    description: 'The official birth certificate issued by the state — not a hospital birth record. It has a raised seal or colored border.',
    required: true,
  },
  {
    type: 'enrollment',
    label: 'School Enrollment Verification',
    description: 'A letter from your school district confirming your child is currently enrolled, or an official enrollment record printed from the school portal.',
    required: true,
  },
]

const IEP_DOC: DocDef = {
  type: 'iep',
  label: 'Your Child\'s IEP',
  description: "Your child's most recent Individualized Education Program (IEP) — the document signed by the school district, dated within the past 12 months.",
  required: true,
}

const INCOME_DOC: DocDef = {
  type: 'income',
  label: 'Medicaid Card or Income Proof',
  description: 'A copy of your current Medicaid card, or income documentation showing your household income is at or below 500% of the federal poverty level.',
  required: true,
}

export default function DocumentsPage() {
  const router = useRouter()
  const { applicationId, eligibility, documents, addDocument, removeDocument } = useOnboardingStore()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const continueRef = useRef<HTMLDivElement>(null)
  const prevAllUploaded = useRef(false)

  const docDefs: DocDef[] = [
    ...BASE_DOCS,
    ...(eligibility?.hasIEP ? [IEP_DOC] : []),
    ...(eligibility?.isMedicaid ? [INCOME_DOC] : []),
  ]

  const getExisting = (type: string) => documents.find((d) => d.type === type)
  const uploadedCount = docDefs.filter((d) => !!getExisting(d.type)).length
  const allUploaded = uploadedCount === docDefs.length

  // Auto-scroll to Continue button when all docs are uploaded
  useEffect(() => {
    if (allUploaded && !prevAllUploaded.current && docDefs.length > 0) {
      setTimeout(() => {
        continueRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 300)
    }
    prevAllUploaded.current = allUploaded
  }, [allUploaded, docDefs.length])

  const handleRemoved = async (id: string) => {
    removeDocument(id)
    await fetch(`/api/upload?id=${id}`, { method: 'DELETE' }).catch(() => {})
  }

  const handleContinue = () => {
    if (!allUploaded) {
      setSubmitError("Almost there! Please add all documents before moving on. You can use placeholders if you don't have a file handy.")
      return
    }
    router.push('/onboarding/education-plan')
  }

  // Progress ring values
  const radius = 20
  const circumference = 2 * Math.PI * radius
  const progress = docDefs.length > 0 ? uploadedCount / docDefs.length : 0
  const dashOffset = circumference * (1 - progress)

  return (
    <StepShell
      currentStep={5}
      title="Let's gather your documents"
      subtitle="Don't worry — we only ask for exactly what you need. You can add placeholders now and swap in real files later."
    >
      {/* Progress ring */}
      <div className="flex items-center gap-4 bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6">
        <div className="relative w-14 h-14 flex-shrink-0">
          <svg className="w-14 h-14 -rotate-90" viewBox="0 0 50 50">
            <circle cx="25" cy="25" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="5" />
            <circle
              cx="25"
              cy="25"
              r={radius}
              fill="none"
              stroke={allUploaded ? '#22c55e' : '#3b82f6'}
              strokeWidth="5"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-bold text-gray-700">{uploadedCount}/{docDefs.length}</span>
          </div>
        </div>
        <div>
          <p className="font-semibold text-gray-900">
            {allUploaded
              ? 'All documents ready! 🎉'
              : uploadedCount === 0
              ? 'No documents yet'
              : `${docDefs.length - uploadedCount} left to add`}
          </p>
          <p className="text-sm text-gray-500">
            {allUploaded
              ? 'You\'re all set to continue.'
              : 'Real files or placeholders both work.'}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {docDefs.map((doc) => (
          <DocumentSlot
            key={doc.type}
            type={doc.type}
            label={doc.label}
            description={doc.description}
            applicationId={applicationId || ''}
            existing={getExisting(doc.type)}
            onUploaded={addDocument}
            onRemoved={handleRemoved}
          />
        ))}
      </div>

      {submitError && (
        <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-3">
          <p className="text-sm text-amber-800">{submitError}</p>
        </div>
      )}

      <div className="mt-6" ref={continueRef}>
        <p className="text-xs text-gray-400 text-center mb-4">
          Accepted formats: PDF, JPG, PNG · Max 10MB per file
        </p>
        <Button
          onClick={handleContinue}
          className="w-full h-14 text-base rounded-2xl shadow-md shadow-blue-200"
          size="lg"
        >
          Continue →
        </Button>
      </div>
    </StepShell>
  )
}
