import Link from 'next/link'
import { Button } from '@/components/ui/button'

const STEPS = [
  { emoji: '✅', label: 'Check if you qualify', desc: '5 quick yes/no questions — takes 2 minutes' },
  { emoji: '🔐', label: 'Save your progress', desc: 'Create a simple account so you can come back anytime' },
  { emoji: '📝', label: 'Share your details', desc: 'Tell us about you and your child' },
  { emoji: '📄', label: 'Upload a few documents', desc: 'We only ask for exactly what you need' },
  { emoji: '🚀', label: 'Review and submit', desc: 'E-sign and you\'re done in minutes' },
]

const BENEFITS = [
  { emoji: '🏫', label: 'Private school tuition' },
  { emoji: '📚', label: 'Homeschool curriculum' },
  { emoji: '🧠', label: 'Tutoring & therapy' },
  { emoji: '💙', label: 'Special education services' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%)' }}>
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
              <span className="text-white text-xs font-bold">TX</span>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 leading-tight">Texas ESA Program</p>
              <p className="text-xs text-gray-400 leading-tight">Education Savings Account</p>
            </div>
          </div>
          <span className="text-xs bg-green-100 text-green-700 font-semibold rounded-full px-3 py-1">
            🟢 Enrollment Open
          </span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10">
        {/* Hero */}
        <div className="text-center mb-10">
          <div className="text-6xl mb-4">🎓</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3 leading-tight">
            Get up to <span className="text-blue-600">$10,900 a year</span> for your child's education
          </h1>
          <p className="text-lg text-gray-500 max-w-md mx-auto leading-relaxed">
            The Texas ESA Program helps families pay for the education that's right for their child — private school, homeschool, tutoring, and more.
          </p>
        </div>

        {/* What funds can be used for */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {BENEFITS.map(({ emoji, label }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 text-center">
              <div className="text-2xl mb-1">{emoji}</div>
              <p className="text-xs font-medium text-gray-600 leading-tight">{label}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="bg-white rounded-3xl border-2 border-blue-200 shadow-lg p-6 mb-6">
          <h2 className="font-bold text-gray-900 text-xl mb-1">Ready to apply?</h2>
          <p className="text-sm text-gray-500 mb-5 leading-relaxed">
            The whole application takes about 15 minutes. Your progress is saved at every step, so no rush.
          </p>
          <div className="space-y-3">
            <Link href="/onboarding/eligibility" className="block">
              <Button className="w-full h-14 text-base rounded-2xl shadow-md shadow-blue-200" size="lg">
                Start my application →
              </Button>
            </Link>
            <Link href="/onboarding/account" className="block">
              <Button variant="outline" className="w-full h-12 rounded-2xl border-2 text-sm">
                Resume an existing application
              </Button>
            </Link>
          </div>
        </div>

        {/* How it works */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-4">Here's how it works</h2>
          <div className="space-y-4">
            {STEPS.map((step, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 text-xl">
                  {step.emoji}
                </div>
                <div className="pt-1">
                  <p className="text-sm font-semibold text-gray-900">{step.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trust signals */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { emoji: '💾', label: 'Auto-saved', sub: 'Come back anytime' },
            { emoji: '🔒', label: 'Secure', sub: 'Encrypted data' },
            { emoji: '✅', label: 'Plain language', sub: 'No confusing terms' },
          ].map(({ emoji, label, sub }) => (
            <div key={label} className="bg-white border border-gray-100 rounded-2xl p-4 text-center shadow-sm">
              <div className="text-xl mb-1">{emoji}</div>
              <p className="text-xs font-semibold text-gray-800">{label}</p>
              <p className="text-xs text-gray-400">{sub}</p>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-400 text-center">
          Administered by the Texas Education Agency (TEA) · Senate Bill 2 (88th Legislature)
        </p>
      </main>
    </div>
  )
}
