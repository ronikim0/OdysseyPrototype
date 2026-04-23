'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { StepShell } from '@/components/onboarding/StepShell'
import { StatusTimeline } from '@/components/onboarding/StatusTimeline'
import { useOnboardingStore } from '@/lib/store'
import { Copy, Mail, Printer, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ConfirmationPage() {
  const router = useRouter()
  const { applicationId, eligibilityResult, resetForSibling } = useOnboardingStore()
  const [copied, setCopied] = useState(false)

  const isPriority = eligibilityResult === 'priority'

  // Friendly short reference (first 12 chars formatted as XXXX-XXXX-XXXX)
  const shortId = applicationId
    ? applicationId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12).match(/.{1,4}/g)?.join('-').toUpperCase()
    : null

  useEffect(() => {
    const launchConfetti = async () => {
      const confetti = (await import('canvas-confetti')).default
      const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981']
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 }, colors })
      setTimeout(() => {
        confetti({ particleCount: 40, spread: 100, origin: { y: 0.5, x: 0.1 }, colors })
        confetti({ particleCount: 40, spread: 100, origin: { y: 0.5, x: 0.9 }, colors })
      }, 300)
    }
    launchConfetti()
  }, [])

  const copyId = () => {
    if (applicationId) {
      navigator.clipboard.writeText(applicationId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleApplyForSibling = () => {
    resetForSibling()
    router.push('/onboarding/student')
  }

  return (
    <StepShell
      currentStep={8}
      title="You did it! 🎉"
      subtitle="Your Texas ESA application is on its way to the Texas Education Agency. That's a big deal!"
      showBack={false}
    >
      <div className="space-y-5" id="print-section">
        {/* Big celebration card */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-3xl p-5">
          <div className="text-center mb-4">
            <div className="text-5xl mb-2">🏆</div>
            <p className="font-bold text-green-800 text-lg">Application Submitted!</p>
            <p className="text-sm text-green-600 mt-0.5">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {isPriority && (
            <div className="bg-blue-100 rounded-xl p-3 text-center mb-4">
              <p className="text-sm font-semibold text-blue-800">⭐ Priority Applicant</p>
              <p className="text-xs text-blue-600 mt-0.5">You have preferred lottery placement — great news!</p>
            </div>
          )}

          {/* Application ID */}
          <div className="bg-white rounded-xl border border-green-200 p-3">
            <p className="text-xs text-gray-500 mb-1 text-center">Your application number</p>
            {shortId && (
              <p className="text-center font-mono font-bold text-gray-900 text-lg tracking-wider mb-1">{shortId}</p>
            )}
            <div className="flex items-center justify-between gap-2 bg-gray-50 rounded-lg px-2 py-1.5">
              <code className="font-mono text-[10px] text-gray-500 break-all flex-1">{applicationId || '…'}</code>
              <button
                onClick={copyId}
                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium flex-shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        {/* Email notice */}
        <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-2xl p-4">
          <Mail className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-blue-800 leading-relaxed">
            <strong>Check your email!</strong> We sent a confirmation to your registered address. Keep your application number safe — you'll need it if you contact TEA.
          </p>
        </div>

        {/* What happens next */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span>📬</span> What happens next?
          </h3>
          <StatusTimeline applicationStatus="submitted" isPriority={isPriority} />
        </div>

        {/* Timeline */}
        <div className="bg-purple-50 rounded-2xl border border-purple-100 p-4">
          <h4 className="font-semibold text-purple-800 text-sm mb-3">⏱️ How long will it take?</h4>
          <div className="space-y-2">
            {[
              { label: 'TEA reviews your documents', time: '2–4 weeks' },
              ...(!isPriority ? [{ label: 'Lottery (if demand is high)', time: 'After review' }] : []),
              { label: 'You hear back with a decision', time: '6–8 weeks' },
              { label: 'Funds arrive in your account', time: 'Within 30 days of approval' },
            ].map(({ label, time }) => (
              <div key={label} className="flex justify-between items-center text-sm">
                <span className="text-purple-700">{label}</span>
                <span className="font-semibold text-purple-900 text-xs bg-purple-100 rounded-full px-2.5 py-0.5">{time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="space-y-3 pt-1">
          {/* Apply for another child */}
          <Button
            variant="outline"
            onClick={handleApplyForSibling}
            className="w-full h-12 rounded-2xl text-sm font-medium border-2 flex items-center justify-center gap-2"
          >
            <ChevronRight className="w-4 h-4" />
            Apply for another child
          </Button>

          {/* Print / save */}
          <button
            onClick={() => window.print()}
            className="w-full flex items-center justify-center gap-2 text-sm text-gray-400 hover:text-gray-600 py-2 transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print or save this page
          </button>
        </div>

        <p className="text-xs text-gray-400 text-center pb-4">
          Questions? Reach TEA at <span className="text-gray-600 font-medium">esa@tea.texas.gov</span>
        </p>
      </div>
    </StepShell>
  )
}
