'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { StepShell } from '@/components/onboarding/StepShell'
import { FormField } from '@/components/onboarding/FormField'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { accountSchema, type AccountFormData } from '@/lib/validations'
import { useOnboardingStore } from '@/lib/store'
import { Lock, Eye, EyeOff } from 'lucide-react'

export default function AccountPage() {
  const router = useRouter()
  const { applicationId, setApplicationId, setAccountEmail } = useOnboardingStore()
  const [resumeEmail, setResumeEmail] = useState('')
  const [resumeError, setResumeError] = useState<string | null>(null)
  const [resumeLoading, setResumeLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, touchedFields },
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    mode: 'onBlur',
  })

  const onSubmit = async (data: AccountFormData) => {
    if (!applicationId) { router.push('/onboarding/eligibility'); return }
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save-account', email: data.email, password: data.password }),
      })
      if (!res.ok) throw new Error()
      setAccountEmail(data.email)
      router.push('/onboarding/parent')
    } catch {
      setSubmitError("Hmm, something went wrong. Try again?")
    }
  }

  const handleResume = async () => {
    if (!resumeEmail) return
    setResumeLoading(true)
    setResumeError(null)
    try {
      const res = await fetch(`/api/applications?email=${encodeURIComponent(resumeEmail)}`)
      if (!res.ok) throw new Error()
      const { application } = await res.json()
      setApplicationId(application.id)
      if (application.signature) router.push('/onboarding/confirmation')
      else if (application.educationPlan) router.push('/onboarding/review')
      else if (application.student) router.push('/onboarding/documents')
      else if (application.parent) router.push('/onboarding/student')
      else router.push('/onboarding/parent')
    } catch {
      setResumeError("We couldn't find an application with that email. Double-check and try again!")
    } finally {
      setResumeLoading(false)
    }
  }

  return (
    <StepShell
      currentStep={2}
      title="Save your spot 🔐"
      subtitle="Create a simple account so we can save your progress. You can come back anytime."
    >
      {/* Trust badge */}
      <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl p-3 mb-6">
        <Lock className="w-4 h-4 text-blue-400 flex-shrink-0" />
        <p className="text-sm text-blue-700">Your information is encrypted and never shared without your permission.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          id="email"
          label="Your email address"
          hint="We'll send your confirmation here"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
          error={errors.email?.message}
          isValid={!errors.email && touchedFields.email}
          {...register('email')}
        />

        {/* Password with show/hide toggle */}
        <div className="space-y-1.5">
          <FormField
            id="password"
            label="Create a password"
            hint="At least 8 characters — use something you'll remember"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            autoComplete="new-password"
            error={errors.password?.message}
            isValid={!errors.password && touchedFields.password}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showPassword ? 'Hide password' : 'Show password'}
          </button>
        </div>

        {submitError && (
          <p className="text-sm text-red-500 text-center">{submitError}</p>
        )}

        <Button
          type="submit"
          className="w-full h-14 text-base rounded-2xl shadow-md shadow-blue-200 mt-2"
          size="lg"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving…' : 'Continue →'}
        </Button>
      </form>

      {/* Resume section */}
      <div className="mt-8">
        <div className="flex items-center gap-3 mb-4">
          <Separator className="flex-1" />
          <span className="text-xs text-gray-400 font-medium">Already started?</span>
          <Separator className="flex-1" />
        </div>
        <p className="text-sm text-gray-500 text-center mb-3">Enter your email to pick up where you left off</p>
        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="your@email.com"
            autoComplete="email"
            value={resumeEmail}
            onChange={(e) => setResumeEmail(e.target.value)}
            className="h-12 rounded-xl border-2 border-gray-200 text-base"
          />
          <Button
            type="button"
            variant="outline"
            onClick={handleResume}
            disabled={resumeLoading || !resumeEmail}
            className="h-12 rounded-xl border-2 font-semibold px-4"
          >
            {resumeLoading ? '…' : 'Resume'}
          </Button>
        </div>
        {resumeError && (
          <p className="text-xs text-red-500 mt-2 text-center">⚠️ {resumeError}</p>
        )}
      </div>
    </StepShell>
  )
}
