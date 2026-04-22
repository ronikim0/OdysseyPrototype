'use client'

import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { StepShell } from '@/components/onboarding/StepShell'
import { FormField } from '@/components/onboarding/FormField'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { parentSchema, type ParentFormData } from '@/lib/validations'
import { useOnboardingStore } from '@/lib/store'
import { formatPhone } from '@/lib/phone'
import { useState } from 'react'

const RELATIONSHIPS = [
  { value: 'Parent (biological or adoptive)', label: '👨‍👩‍👧 Parent (biological or adoptive)' },
  { value: 'Legal Guardian', label: '🛡️ Legal Guardian' },
  { value: 'Foster Parent', label: '🏠 Foster Parent' },
  { value: 'Grandparent (with legal custody)', label: '👴 Grandparent (with legal custody)' },
  { value: 'Other legal custodian', label: '📋 Other legal custodian' },
]

export default function ParentPage() {
  const router = useRouter()
  const { applicationId, accountEmail, parent, setParent } = useOnboardingStore()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [phoneDisplay, setPhoneDisplay] = useState(parent?.phone || '')

  const { register, handleSubmit, setValue, control, formState: { errors, isSubmitting, touchedFields } } = useForm<ParentFormData>({
    resolver: zodResolver(parentSchema),
    mode: 'onBlur',
    defaultValues: parent || (accountEmail ? { email: accountEmail } : {}),
  })

  const onSubmit = async (data: ParentFormData) => {
    if (!applicationId) { router.push('/onboarding/eligibility'); return }
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save-parent', parent: data }),
      })
      if (!res.ok) throw new Error()
      setParent(data)
      router.push('/onboarding/student')
    } catch {
      setSubmitError("Something went wrong — give it another try!")
    }
  }

  return (
    <StepShell
      currentStep={3}
      title="About you 👤"
      subtitle="We need a few details about you as the parent or guardian. Use your name exactly as it appears on your ID."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        <FormField
          id="fullName"
          label="Your full legal name"
          hint="First, middle (if any), last"
          placeholder="e.g. Maria Elena Rodriguez"
          autoComplete="name"
          error={errors.fullName?.message}
          isValid={!errors.fullName && touchedFields.fullName}
          {...register('fullName')}
        />

        <FormField
          id="dob"
          label="Your date of birth"
          type="date"
          autoComplete="bday"
          error={errors.dob?.message}
          isValid={!errors.dob && touchedFields.dob}
          whyText="We use your date of birth to verify your identity and confirm you meet the age requirement to be listed as the responsible guardian on this application."
          {...register('dob')}
        />

        <div className="grid grid-cols-2 gap-3">
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <FormField
                id="phone"
                label="Phone number"
                type="tel"
                placeholder="(555) 000-0000"
                autoComplete="tel"
                inputMode="numeric"
                error={errors.phone?.message}
                isValid={!errors.phone && touchedFields.phone}
                value={phoneDisplay}
                onChange={(e) => {
                  const formatted = formatPhone(e.target.value)
                  setPhoneDisplay(formatted)
                  field.onChange(formatted)
                }}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
              />
            )}
          />
          <FormField
            id="email"
            label="Email address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            isValid={!errors.email && touchedFields.email}
            {...register('email')}
          />
        </div>

        <FormField
          id="address"
          label="Street address"
          hint="Include apartment or unit number if applicable"
          placeholder="123 Main St, Apt 4B"
          autoComplete="street-address"
          error={errors.address?.message}
          isValid={!errors.address && touchedFields.address}
          whyText="Your address is used to confirm Texas residency, which is required to receive ESA funds. We only use it for application verification — not for marketing."
          {...register('address')}
        />

        <div className="grid grid-cols-2 gap-3">
          <FormField
            id="city"
            label="City"
            placeholder="Austin"
            autoComplete="address-level2"
            error={errors.city?.message}
            isValid={!errors.city && touchedFields.city}
            {...register('city')}
          />
          <FormField
            id="zip"
            label="ZIP code"
            placeholder="78701"
            autoComplete="postal-code"
            inputMode="numeric"
            maxLength={5}
            error={errors.zip?.message}
            isValid={!errors.zip && touchedFields.zip}
            {...register('zip')}
          />
        </div>

        {/* Relationship select */}
        <div className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Your relationship to the child</Label>
          <Select defaultValue={parent?.relationship || ''} onValueChange={(v) => setValue('relationship', v ?? '')}>
            <SelectTrigger className={`h-12 rounded-xl border-2 text-base ${errors.relationship ? 'border-red-300' : 'border-gray-200'}`}>
              <SelectValue placeholder="Choose one…" />
            </SelectTrigger>
            <SelectContent>
              {RELATIONSHIPS.map(({ value, label }) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.relationship && (
            <p className="text-xs text-red-500">⚠️ {errors.relationship.message}</p>
          )}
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
