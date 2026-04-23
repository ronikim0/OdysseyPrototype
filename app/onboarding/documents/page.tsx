'use client'

import { useRouter } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { StepShell } from '@/components/onboarding/StepShell'
import { DocumentSlot } from '@/components/onboarding/DocumentSlot'
import { Button } from '@/components/ui/button'
import { useOnboardingStore } from '@/lib/store'
import { ChevronDown, ChevronUp } from 'lucide-react'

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
    description: 'The official birth certificate issued by the state — not a hospital birth record. It has a raised seal or colored border. Foreign birth certificates are accepted.',
    required: true,
  },
  {
    type: 'enrollment',
    label: 'School Enrollment Verification',
    description: 'A letter from your school district confirming your child is currently enrolled, or an official enrollment record printed from the school portal.',
    required: true,
  },
]

function getSpecialEdDoc(specialEdStatus?: string): DocDef | null {
  if (specialEdStatus === 'iep') {
    return {
      type: 'iep',
      label: "Your Child's IEP",
      description: "Your child's most recent Individualized Education Program (IEP) — the document signed by the school district, dated within the past 12 months.",
      required: true,
    }
  }
  if (specialEdStatus === '504') {
    return {
      type: 'iep',
      label: "Your Child's 504 Plan",
      description: "The 504 Accommodation Plan signed by the school, dated within the past 12 months. Different from an IEP — both are accepted here.",
      required: true,
    }
  }
  if (specialEdStatus === 'disability_no_plan') {
    return {
      type: 'iep',
      label: 'Disability Evaluation or Diagnosis Letter',
      description: 'A letter from a licensed professional (psychologist, physician, or therapist) confirming your child\'s diagnosis. A school evaluation report (Full and Individual Evaluation / FIE) also counts.',
      required: true,
    }
  }
  return null
}

const INCOME_DOC: DocDef = {
  type: 'income',
  label: 'Medicaid Card or Income Proof',
  description: 'A copy of your current Medicaid card, or income documentation showing your household income is at or below 500% of the federal poverty level (tax return, pay stubs, or benefit letter).',
  required: true,
}

const ALTERNATIVE_RESIDENCY = [
  { emoji: '🏫', label: 'McKinney-Vento letter', desc: 'A letter from your child\'s school identifying your family under the McKinney-Vento Homeless Assistance Act' },
  { emoji: '🏠', label: 'Shelter verification letter', desc: 'A letter from a homeless shelter, transitional housing program, or domestic violence shelter confirming your stay' },
  { emoji: '📝', label: 'Notarized host-family statement', desc: 'A notarized letter from the person whose home you\'re staying in, confirming your Texas address' },
  { emoji: '🪖', label: 'Military housing letter', desc: 'Official documentation from a military base or installation confirming your on-base or off-base Texas address' },
]

function AlternativeResidencyInfo() {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 text-xs text-amber-700 hover:text-amber-800 font-medium"
      >
        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        Don't have a standard document? See alternatives
      </button>
      {open && (
        <div className="mt-2 bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2.5">
          <p className="text-xs font-semibold text-amber-800">
            If you don't have a utility bill, lease, or mortgage statement, these alternatives are accepted:
          </p>
          {ALTERNATIVE_RESIDENCY.map(({ emoji, label, desc }) => (
            <div key={label} className="flex items-start gap-2">
              <span className="text-base flex-shrink-0">{emoji}</span>
              <div>
                <p className="text-xs font-medium text-amber-800">{label}</p>
                <p className="text-xs text-amber-700 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
          <p className="text-xs text-amber-600 border-t border-amber-200 pt-2 mt-1">
            Upload whichever alternative you have. Our team will review it — we want to make sure every qualifying family can apply.
          </p>
        </div>
      )}
    </div>
  )
}

export default function DocumentsPage() {
  const router = useRouter()
  const { applicationId, eligibility, documents, addDocument, removeDocument } = useOnboardingStore()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const continueRef = useRef<HTMLDivElement>(null)
  const prevAllUploaded = useRef(false)

  const specialEdDoc = getSpecialEdDoc(eligibility?.specialEdStatus)

  const docDefs: DocDef[] = [
    ...BASE_DOCS,
    ...(specialEdDoc ? [specialEdDoc] : []),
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
      subtitle="We only ask for exactly what you need. You can add placeholders now and swap in real files later."
    >
      {/* Progress ring */}
      <div className="flex items-center gap-4 bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6">
        <div className="relative w-14 h-14 flex-shrink-0">
          <svg className="w-14 h-14 -rotate-90" viewBox="0 0 50 50">
            <circle cx="25" cy="25" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="5" />
            <circle
              cx="25" cy="25" r={radius} fill="none"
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
            {allUploaded ? 'All documents ready! 🎉' : uploadedCount === 0 ? 'No documents yet' : `${docDefs.length - uploadedCount} left to add`}
          </p>
          <p className="text-sm text-gray-500">
            {allUploaded ? "You're all set to continue." : 'Real files or placeholders both work.'}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {docDefs.map((doc, i) => (
          <div key={doc.type}>
            <DocumentSlot
              type={doc.type}
              label={doc.label}
              description={doc.description}
              applicationId={applicationId || ''}
              existing={getExisting(doc.type)}
              onUploaded={addDocument}
              onRemoved={handleRemoved}
            />
            {/* Alternative residency info below the residency slot */}
            {doc.type === 'residency' && (
              <div className="px-1">
                <p className="text-xs text-amber-700 mt-2">
                  ⚠️ Make sure the document is dated within the last 60 days. Older documents will be returned for replacement.
                </p>
                <AlternativeResidencyInfo />
              </div>
            )}
          </div>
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
