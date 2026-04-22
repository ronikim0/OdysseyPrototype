'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { StepShell } from '@/components/onboarding/StepShell'
import { EligibilityResultCard } from '@/components/onboarding/EligibilityResult'
import { Button } from '@/components/ui/button'
import { type EligibilityFormData } from '@/lib/validations'
import { useOnboardingStore, type EligibilityResult } from '@/lib/store'
import { ChevronRight } from 'lucide-react'

const GRADE_OPTIONS = [
  { value: 'Pre-K', emoji: '🧒' },
  { value: 'Kindergarten', emoji: '🌟' },
  { value: '1st Grade', emoji: '📚' },
  { value: '2nd Grade', emoji: '📚' },
  { value: '3rd Grade', emoji: '📚' },
  { value: '4th Grade', emoji: '📚' },
  { value: '5th Grade', emoji: '📚' },
  { value: '6th Grade', emoji: '📖' },
  { value: '7th Grade', emoji: '📖' },
  { value: '8th Grade', emoji: '📖' },
  { value: '9th Grade', emoji: '🏫' },
  { value: '10th Grade', emoji: '🏫' },
  { value: '11th Grade', emoji: '🎓' },
  { value: '12th Grade', emoji: '🎓' },
]

function determineResult(data: EligibilityFormData): { result: EligibilityResult; reason?: string } {
  if (!data.isResident) {
    return { result: 'ineligible', reason: 'Your child needs to live in Texas to apply.' }
  }
  if (!data.inPublicSchool && data.gradeLevel !== 'Kindergarten' && data.gradeLevel !== 'Pre-K') {
    return {
      result: 'ineligible',
      reason: 'Right now, your child needs to be enrolled in a Texas public school (or starting kindergarten) to qualify.',
    }
  }
  if (data.hasIEP || data.isMedicaid) {
    return { result: 'priority' }
  }
  return { result: 'qualifies' }
}

interface Question {
  id: string
  question: string
  emoji: string
  hint?: string
  hintExpanded?: string
  type: 'yesno' | 'grade'
}

const QUESTIONS: Question[] = [
  {
    id: 'isResident',
    question: 'Does your child live in Texas?',
    emoji: '🏠',
    hint: 'Why do we ask?',
    hintExpanded: 'The Texas ESA Program is only for families who live in Texas. This is a state-funded program.',
    type: 'yesno',
  },
  {
    id: 'gradeLevel',
    question: 'What grade is your child entering next year?',
    emoji: '🎒',
    type: 'grade',
  },
  {
    id: 'inPublicSchool',
    question: 'Is your child currently at a Texas public school?',
    emoji: '🏫',
    hint: 'What counts?',
    hintExpanded: 'Public schools include regular district schools and public charter schools. If your child is starting kindergarten for the first time, answer Yes.',
    type: 'yesno',
  },
  {
    id: 'hasIEP',
    question: 'Does your child have an IEP or a qualifying disability?',
    emoji: '💙',
    hint: 'What is an IEP?',
    hintExpanded: 'An IEP (Individualized Education Program) is a plan from your school that outlines special support for your child. If your child has one, they qualify for a higher benefit amount — up to $11,500 per year.',
    type: 'yesno',
  },
  {
    id: 'isMedicaid',
    question: 'Does your family use Medicaid or qualify as low-income?',
    emoji: '💚',
    hint: 'Why does this matter?',
    hintExpanded: 'Families who qualify for Medicaid or have lower incomes receive priority placement — meaning a better chance of being selected if there are more applicants than spots.',
    type: 'yesno',
  },
]

function YesNoCard({ onAnswer, disabled, questionText }: { onAnswer: (v: boolean) => void; disabled: boolean; questionText: string }) {
  const yesRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    // Focus the Yes button when a new question appears so keyboard users can navigate immediately
    const t = setTimeout(() => yesRef.current?.focus(), 250)
    return () => clearTimeout(t)
  }, [questionText])

  return (
    <div className="grid grid-cols-2 gap-3 mt-2" role="group" aria-label={`Answer: ${questionText}`}>
      {[
        { label: 'Yes', value: true, emoji: '👍', color: 'hover:border-green-400 hover:bg-green-50 active:bg-green-100 focus:ring-2 focus:ring-green-400 focus:outline-none', ref: yesRef },
        { label: 'No', value: false, emoji: '👎', color: 'hover:border-red-300 hover:bg-red-50 active:bg-red-100 focus:ring-2 focus:ring-red-300 focus:outline-none', ref: undefined },
      ].map(({ label, value, emoji, color, ref }) => (
        <button
          key={label}
          ref={ref}
          type="button"
          disabled={disabled}
          onClick={() => onAnswer(value)}
          aria-label={label}
          className={`flex flex-col items-center justify-center gap-2 py-6 rounded-2xl border-2 border-gray-200 bg-white text-gray-700 font-semibold text-lg transition-all duration-150 shadow-sm active:scale-95 ${color}`}
        >
          <span className="text-3xl" aria-hidden="true">{emoji}</span>
          {label}
        </button>
      ))}
    </div>
  )
}

function GradeGrid({ onSelect }: { onSelect: (v: string) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2 mt-2">
      {GRADE_OPTIONS.map(({ value, emoji }) => (
        <button
          key={value}
          type="button"
          onClick={() => onSelect(value)}
          className="flex flex-col items-center gap-1 py-3 px-2 rounded-xl border-2 border-gray-200 bg-white text-gray-700 text-sm font-medium transition-all duration-150 hover:border-blue-400 hover:bg-blue-50 active:scale-95 shadow-sm"
        >
          <span className="text-xl">{emoji}</span>
          <span className="text-xs leading-tight text-center">{value}</span>
        </button>
      ))}
    </div>
  )
}

export default function EligibilityPage() {
  const router = useRouter()
  const { setEligibility, setApplicationId } = useOnboardingStore()

  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Partial<EligibilityFormData>>({})
  const [hintOpen, setHintOpen] = useState(false)
  const [animating, setAnimating] = useState(false)
  const [visible, setVisible] = useState(true)
  const [result, setResult] = useState<{ result: EligibilityResult; reason?: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const question = QUESTIONS[currentQ]

  const advance = (newAnswers: Partial<EligibilityFormData>) => {
    setAnimating(true)
    setVisible(false)
    setTimeout(() => {
      if (currentQ < QUESTIONS.length - 1) {
        setCurrentQ((q) => q + 1)
        setHintOpen(false)
        setVisible(true)
        setAnimating(false)
      } else {
        // All questions answered — compute result
        const formData = newAnswers as EligibilityFormData
        const determined = determineResult(formData)
        setResult(determined)
        setAnimating(false)
        setVisible(true)

        if (determined.result !== 'ineligible') {
          setLoading(true)
          ;(async () => {
            try {
              const res = await fetch('/api/applications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
              })
              const { applicationId } = await res.json()
              await fetch(`/api/applications/${applicationId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'save-eligibility',
                  eligibility: formData,
                  result: determined.result,
                  reason: determined.reason,
                }),
              })
              setApplicationId(applicationId)
              setEligibility(formData, determined.result)
            } catch {
              setError('Something went wrong. Please try again.')
            } finally {
              setLoading(false)
            }
          })()
        }
      }
    }, 200)
  }

  const handleAnswer = (key: keyof EligibilityFormData, value: boolean | string) => {
    const newAnswers = { ...answers, [key]: value }
    setAnswers(newAnswers)
    advance(newAnswers)
  }

  const handleBack = () => {
    if (currentQ > 0) {
      setVisible(false)
      setTimeout(() => {
        setCurrentQ((q) => q - 1)
        setHintOpen(false)
        setVisible(true)
      }, 150)
    }
  }

  if (result) {
    return (
      <StepShell
        currentStep={1}
        title={result.result !== 'ineligible' ? "Great news! 🎉" : "Let's look at other options"}
        subtitle={
          result.result !== 'ineligible'
            ? 'Based on your answers, your child appears to qualify. Let\'s get your application started!'
            : 'Your child may not qualify right now, but there are other options available.'
        }
        showBack={false}
      >
        <div className="space-y-5">
          <EligibilityResultCard result={result.result} reason={result.reason} />

          {result.result !== 'ineligible' && (
            <Button
              onClick={() => router.push('/onboarding/account')}
              className="w-full h-14 text-base rounded-2xl shadow-md shadow-blue-200"
              size="lg"
              disabled={loading}
            >
              {loading ? 'Setting up your application…' : 'Start my application →'}
            </Button>
          )}

          {result.result === 'ineligible' && (
            <Button
              variant="outline"
              onClick={() => { setResult(null); setCurrentQ(0); setAnswers({}); setVisible(true) }}
              className="w-full h-14 rounded-2xl text-base"
            >
              Check my answers again
            </Button>
          )}
        </div>
      </StepShell>
    )
  }

  return (
    <StepShell
      currentStep={1}
      title="Let's see if you qualify"
      subtitle="Just a few quick questions — most families take under 2 minutes."
      showBack={currentQ > 0}
      onBack={handleBack}
    >
      {/* Mini progress dots for sub-questions */}
      <div className="flex gap-1.5 mb-6">
        {QUESTIONS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i < currentQ ? 'bg-green-400' : i === currentQ ? 'bg-blue-500' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      <div
        className={`transition-all duration-200 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        {/* Question card */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 mb-4">
          <div className="text-4xl mb-3">{question.emoji}</div>
          <h2 className="text-xl font-bold text-gray-900 mb-1 leading-snug">{question.question}</h2>

          {question.hint && (
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setHintOpen((o) => !o)}
                className="text-sm text-blue-500 hover:text-blue-600 underline underline-offset-2"
              >
                {question.hint} {hintOpen ? '▲' : '▼'}
              </button>
              {hintOpen && (
                <p className="mt-2 text-sm text-gray-500 bg-blue-50 rounded-xl p-3 leading-relaxed">
                  {question.hintExpanded}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Answer controls */}
        {question.type === 'yesno' && (
          <YesNoCard
            onAnswer={(v) => handleAnswer(question.id as keyof EligibilityFormData, v)}
            disabled={animating}
            questionText={question.question}
          />
        )}

        {question.type === 'grade' && (
          <GradeGrid onSelect={(v) => handleAnswer('gradeLevel', v)} />
        )}
      </div>

      {error && (
        <p className="text-sm text-red-500 mt-4 text-center">{error}</p>
      )}

      <p className="text-xs text-gray-400 text-center mt-6">
        Question {currentQ + 1} of {QUESTIONS.length}
      </p>
    </StepShell>
  )
}
