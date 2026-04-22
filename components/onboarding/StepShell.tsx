'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, Check } from 'lucide-react'
import { useRouter } from 'next/navigation'

const STEPS = [
  { number: 1, label: 'Eligibility', path: '/onboarding/eligibility' },
  { number: 2, label: 'Account', path: '/onboarding/account' },
  { number: 3, label: 'Your Info', path: '/onboarding/parent' },
  { number: 4, label: 'Child Info', path: '/onboarding/student' },
  { number: 5, label: 'Documents', path: '/onboarding/documents' },
  { number: 6, label: 'Education Plan', path: '/onboarding/education-plan' },
  { number: 7, label: 'Review', path: '/onboarding/review' },
  { number: 8, label: 'Done!', path: '/onboarding/confirmation' },
]

const TIME_REMAINING: Record<number, string> = {
  1: '~12 min left',
  2: '~10 min left',
  3: '~8 min left',
  4: '~5 min left',
  5: '~3 min left',
  6: '~2 min left',
  7: '~1 min left',
  8: 'All done! 🎉',
}

interface StepShellProps {
  currentStep: number
  title: string
  subtitle?: string
  children: React.ReactNode
  onBack?: () => void
  showBack?: boolean
}

export function StepShell({
  currentStep,
  title,
  subtitle,
  children,
  onBack,
  showBack = true,
}: StepShellProps) {
  const router = useRouter()
  const [showSaved, setShowSaved] = useState(false)

  // "Progress saved" flash on each step mount
  useEffect(() => {
    setShowSaved(true)
    const t = setTimeout(() => setShowSaved(false), 2500)
    return () => clearTimeout(t)
  }, [])

  // Warn before tab close on active steps (not step 1 or confirmation)
  useEffect(() => {
    if (currentStep <= 1 || currentStep >= 8) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [currentStep])

  const handleBack = () => {
    if (onBack) {
      onBack()
    } else if (currentStep > 1) {
      router.push(STEPS[currentStep - 2].path)
    }
  }

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%)' }}>
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3">
          {/* Top row: branding + time remaining + autosave */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
                <span className="text-white text-[10px] font-bold">TX</span>
              </div>
              <span className="text-sm font-semibold text-gray-700">Texas ESA</span>
            </div>

            <div className="flex items-center gap-3">
              {/* Time remaining */}
              {currentStep < 8 && (
                <span className="text-xs text-gray-400 font-medium">
                  {TIME_REMAINING[currentStep]}
                </span>
              )}

              {/* Autosave badge */}
              <div
                className={`flex items-center gap-1.5 text-xs transition-all duration-500 ${
                  showSaved ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'
                }`}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                <span className="text-green-600 font-medium">Saved</span>
              </div>
            </div>
          </div>

          {/* Step dots */}
          <div className="flex items-center justify-center gap-1.5">
            {STEPS.map((step) => {
              const isDone = step.number < currentStep
              const isCurrent = step.number === currentStep
              return (
                <div
                  key={step.number}
                  title={step.label}
                  className={`transition-all duration-300 rounded-full flex items-center justify-center ${
                    isDone
                      ? 'w-5 h-5 bg-green-500 text-white'
                      : isCurrent
                      ? 'w-6 h-6 bg-blue-600 text-white shadow-md shadow-blue-200'
                      : 'w-4 h-4 bg-gray-200'
                  }`}
                >
                  {isDone && <Check className="w-3 h-3" strokeWidth={3} />}
                  {isCurrent && <span className="text-[10px] font-bold">{step.number}</span>}
                </div>
              )
            })}
          </div>

          <p className="text-center text-xs text-gray-400 mt-1.5">
            Step {currentStep} of {STEPS.length} —{' '}
            <span className="text-gray-600 font-medium">{STEPS[currentStep - 1]?.label}</span>
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-lg mx-auto px-4 py-8">
        {showBack && currentStep > 1 && currentStep < 8 && (
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 mb-6 transition-colors group"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Back
          </button>
        )}

        <div className="mb-7">
          <h1 className="text-[1.6rem] font-bold text-gray-900 leading-tight">{title}</h1>
          {subtitle && (
            <p className="mt-2 text-base text-gray-500 leading-relaxed">{subtitle}</p>
          )}
        </div>

        {children}
      </div>
    </div>
  )
}
