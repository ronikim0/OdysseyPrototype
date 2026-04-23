'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { StepShell } from '@/components/onboarding/StepShell'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { useOnboardingStore } from '@/lib/store'
import { Pencil } from 'lucide-react'

function Section({ title, emoji, editPath, children }: {
  title: string; emoji: string; editPath: string; children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <span>{emoji}</span> {title}
        </h3>
        <Link href={editPath} className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600 font-medium">
          <Pencil className="w-3 h-3" /> Edit
        </Link>
      </div>
      <div className="px-4 py-3 divide-y divide-gray-50">{children}</div>
    </div>
  )
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex justify-between items-center py-1.5 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="text-gray-900 font-medium text-right max-w-[55%]">{value || '—'}</span>
    </div>
  )
}

const EDUCATION_LABELS: Record<string, string> = {
  private_school: 'Private school tuition',
  homeschool: 'Homeschool curriculum',
  tutoring: 'Tutoring / therapy',
  special_ed: 'Special education services',
  combination: 'Mix of services',
}

export default function ReviewPage() {
  const router = useRouter()
  const { applicationId, eligibility, eligibilityResult, parent, student, documents, educationPlan } = useOnboardingStore()

  const [attestFunds, setAttestFunds] = useState(false)
  const [attestReporting, setAttestReporting] = useState(false)
  const [signature, setSignature] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit = attestFunds && attestReporting && signature.trim().length >= 2

  const handleSubmit = async () => {
    if (!canSubmit || !applicationId) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'submit', signature }),
      })
      if (!res.ok) throw new Error()
      router.push('/onboarding/confirmation')
    } catch {
      setError("Submission failed — please try again!")
    } finally {
      setSubmitting(false)
    }
  }

  const mockDocCount = documents.filter((d) => d.isMock).length

  return (
    <StepShell
      currentStep={7}
      title="Almost there! ✍️"
      subtitle="Take a quick look at everything before you send it in. You can edit any section."
    >
      <div className="space-y-4">
        {mockDocCount > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
            <p className="text-sm text-amber-800 font-medium">⚠️ {mockDocCount} placeholder document{mockDocCount > 1 ? 's' : ''} — action needed</p>
            <p className="text-xs text-amber-700 mt-1 leading-relaxed">
              You used placeholders for some documents. You can submit now, but these <strong>must be replaced with real files</strong> before your application can be finalized by TEA.
            </p>
            <a
              href="/onboarding/documents"
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 underline underline-offset-2 mt-2"
            >
              Replace placeholders now →
            </a>
          </div>
        )}

        <Section title="Eligibility" emoji="✅" editPath="/onboarding/eligibility">
          <Row label="Status" value={eligibilityResult === 'priority' ? '⭐ Priority Applicant' : 'Standard Applicant'} />
          <Row label="Grade" value={eligibility?.gradeLevel} />
          <Row label="Special Ed Status" value={eligibility?.specialEdStatus === 'iep' ? 'IEP' : eligibility?.specialEdStatus === '504' ? '504 Plan' : eligibility?.specialEdStatus === 'disability_no_plan' ? 'Disability (no plan)' : 'None'} />
          <Row label="Medicaid eligible" value={eligibility?.isMedicaid ? 'Yes' : 'No'} />
        </Section>

        <Section title="Parent / Guardian" emoji="👤" editPath="/onboarding/parent">
          <Row label="Name" value={parent?.fullName} />
          <Row label="Date of birth" value={parent?.dob} />
          <Row label="Phone" value={parent?.phone} />
          <Row label="Email" value={parent?.email} />
          <Row label="Address" value={parent ? `${parent.address}, ${parent.city}, TX ${parent.zip}` : null} />
          <Row label="Relationship" value={parent?.relationship} />
        </Section>

        <Section title="Student" emoji="🎒" editPath="/onboarding/student">
          <Row label="Name" value={student?.fullName} />
          <Row label="Date of birth" value={student?.dob} />
          <Row label="Grade" value={student?.grade} />
          <Row label="District" value={student?.district} />
          <Row label="School" value={student?.campus} />
          <Row label="Has IEP" value={student?.hasIEP ? 'Yes' : 'No'} />
        </Section>

        <Section title="Documents" emoji="📄" editPath="/onboarding/documents">
          {documents.length === 0 ? (
            <p className="text-sm text-gray-400 py-1">No documents uploaded yet</p>
          ) : (
            documents.map((doc) => (
              <div key={doc.id} className="flex justify-between items-center py-1.5 text-sm">
                <span className="text-gray-500 capitalize">{doc.type.replace('_', ' ')}</span>
                <span className={`text-xs font-medium rounded-full px-2 py-0.5 ${doc.isMock ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                  {doc.isMock ? 'Placeholder' : '✓ Uploaded'}
                </span>
              </div>
            ))
          )}
        </Section>

        <Section title="Education Plan" emoji="🏫" editPath="/onboarding/education-plan">
          {educationPlan?.selections.map((s) => (
            <Row key={s} label={EDUCATION_LABELS[s] || s} value="Selected ✓" />
          ))}
          {educationPlan?.schoolName && <Row label="School name" value={educationPlan.schoolName} />}
        </Section>

        <Separator />

        {/* Agreements */}
        <div className="space-y-4">
          <h3 className="font-bold text-gray-900 text-lg">Two quick agreements</h3>

          {[
            {
              id: 'attestFunds',
              checked: attestFunds,
              set: setAttestFunds,
              text: 'I agree to use ESA funds only for qualifying educational expenses, and I understand that misuse could mean I have to pay funds back.',
            },
            {
              id: 'attestReporting',
              checked: attestReporting,
              set: setAttestReporting,
              text: 'I understand I need to submit a yearly expense report to TEA, and that not doing so could pause my account.',
            },
          ].map(({ id, checked, set, text }) => (
            <div
              key={id}
              className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-colors ${
                checked ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-gray-50'
              }`}
              onClick={() => set((v) => !v)}
            >
              <Checkbox
                id={id}
                checked={checked}
                onCheckedChange={(v) => set(!!v)}
                className="mt-0.5"
              />
              <Label htmlFor={id} className="text-sm text-gray-700 leading-relaxed cursor-pointer">
                {text}
              </Label>
            </div>
          ))}
        </div>

        {/* Signature */}
        <div className="bg-white rounded-2xl border-2 border-gray-200 p-4">
          <p className="font-semibold text-gray-900 mb-1 text-sm">Sign your name to submit</p>
          <p className="text-xs text-gray-500 mb-3">Type your full legal name below. This acts as your electronic signature.</p>
          <input
            type="text"
            placeholder="Type your full name here…"
            value={signature}
            onChange={(e) => setSignature(e.target.value)}
            className="w-full h-14 px-4 rounded-xl border-2 border-gray-200 text-xl font-cursive focus:outline-none focus:border-blue-400 transition-colors placeholder:font-sans placeholder:text-sm placeholder:text-gray-400"
          />
          {signature.length >= 2 && (
            <p className="text-xs text-green-600 mt-1.5 font-medium">✓ Signature added</p>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3">
            <p className="text-sm text-red-700">⚠️ {error}</p>
          </div>
        )}

        <Button
          onClick={handleSubmit}
          disabled={!canSubmit || submitting}
          className="w-full h-14 text-base rounded-2xl shadow-md shadow-blue-200"
          size="lg"
        >
          {submitting ? 'Submitting…' : canSubmit ? 'Submit Application 🚀' : 'Complete the agreements above to submit'}
        </Button>

        {!canSubmit && (
          <p className="text-xs text-gray-400 text-center">
            Check both boxes and sign your name to unlock submission
          </p>
        )}
      </div>
    </StepShell>
  )
}
