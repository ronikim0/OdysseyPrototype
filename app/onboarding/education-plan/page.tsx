'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { StepShell } from '@/components/onboarding/StepShell'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/onboarding/FormField'
import { useOnboardingStore } from '@/lib/store'

const OPTIONS = [
  {
    id: 'private_school',
    emoji: '🏫',
    label: 'Private school',
    description: 'Pay tuition at a private or parochial school',
  },
  {
    id: 'homeschool',
    emoji: '📚',
    label: 'Homeschool curriculum',
    description: 'Books, materials, and resources for learning at home',
  },
  {
    id: 'tutoring',
    emoji: '🧠',
    label: 'Tutoring or therapy',
    description: 'One-on-one academic help or subject-specific support',
  },
  {
    id: 'special_ed',
    emoji: '💙',
    label: 'Special education services',
    description: 'Speech, occupational, physical therapy, and more',
  },
  {
    id: 'combination',
    emoji: '✨',
    label: 'A mix of the above',
    description: 'Spread funds across multiple qualifying categories',
  },
]

export default function EducationPlanPage() {
  const router = useRouter()
  const { applicationId, educationPlan, setEducationPlan } = useOnboardingStore()
  const [selected, setSelected] = useState<string[]>(educationPlan?.selections || [])
  const [schoolName, setSchoolName] = useState(educationPlan?.schoolName || '')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const toggle = (id: string) =>
    setSelected((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])

  const handleContinue = async () => {
    if (selected.length === 0) {
      setError("Pick at least one — even if you're not 100% sure yet, you can change this later!")
      return
    }
    if (!applicationId) { router.push('/onboarding/eligibility'); return }
    setSaving(true)
    try {
      const plan = { selections: selected, schoolName }
      await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save-education-plan', educationPlan: plan }),
      })
      setEducationPlan(plan)
      router.push('/onboarding/review')
    } catch {
      setError("Something went wrong — give it another try!")
    } finally {
      setSaving(false)
    }
  }

  const showSchoolField = selected.includes('private_school')

  return (
    <StepShell
      currentStep={6}
      title="How will you use the funds? 🏫"
      subtitle="Choose everything that applies. This is just a plan — it's not locked in, and you can change it later."
    >
      <div className="space-y-3">
        {OPTIONS.map(({ id, emoji, label, description }) => {
          const isSelected = selected.includes(id)
          return (
            <button
              key={id}
              type="button"
              onClick={() => toggle(id)}
              className={`w-full text-left p-4 rounded-2xl border-2 transition-all duration-150 active:scale-[0.98] ${
                isSelected
                  ? 'border-blue-400 bg-blue-50 shadow-sm shadow-blue-100'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">{emoji}</span>
                <div className="flex-1">
                  <p className={`font-semibold text-sm ${isSelected ? 'text-blue-800' : 'text-gray-900'}`}>{label}</p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{description}</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${
                  isSelected ? 'border-blue-500 bg-blue-500' : 'border-gray-300'
                }`}>
                  {isSelected && <span className="text-white text-[10px] font-bold">✓</span>}
                </div>
              </div>
            </button>
          )
        })}

        {showSchoolField && (
          <div className="pt-1">
            <FormField
              id="schoolName"
              label="Which private school? (optional)"
              hint="If you haven't chosen one yet, leave this blank"
              placeholder="e.g. St. Mary's Academy"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
            />
          </div>
        )}

        {error && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
            <p className="text-sm text-amber-800">⚠️ {error}</p>
          </div>
        )}

        <Button
          onClick={handleContinue}
          className="w-full h-14 text-base rounded-2xl shadow-md shadow-blue-200 mt-2"
          size="lg"
          disabled={saving}
        >
          {saving ? 'Saving…' : 'Continue →'}
        </Button>
      </div>
    </StepShell>
  )
}
