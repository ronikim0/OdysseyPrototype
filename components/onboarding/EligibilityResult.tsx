import { CheckCircle, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { EligibilityResult } from '@/lib/store'
import type { SpecialEdStatus } from '@/lib/validations'

interface EligibilityResultCardProps {
  result: EligibilityResult
  reason?: string
  ineligibleType?: 'not_resident' | 'not_public'
  specialEdStatus?: SpecialEdStatus
}

export function EligibilityResultCard({ result, reason, ineligibleType, specialEdStatus }: EligibilityResultCardProps) {
  if (result === 'priority') {
    return (
      <div className="rounded-xl border-2 p-5 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-4">
          <CheckCircle className="w-7 h-7 mt-0.5 flex-shrink-0 text-blue-500" />
          <div className="flex-1">
            <Badge className="text-xs mb-1.5 bg-blue-600">⭐ Priority Applicant</Badge>
            <h3 className="font-semibold text-gray-900 mb-1">Your child qualifies as a Priority Applicant</h3>
            <p className="text-sm text-gray-600">
              Because your child has an active IEP, you receive priority placement and may be eligible for up to <strong>$11,500</strong> annually — the highest benefit level.
            </p>
            <div className="mt-3 bg-blue-100 rounded-lg px-3 py-2 text-xs text-blue-700 leading-relaxed">
              💡 You'll need to upload your child's most recent IEP document (dated within the past 12 months) in the next step.
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (result === 'qualifies') {
    const is504 = specialEdStatus === '504'
    const isDisabilityNoPlan = specialEdStatus === 'disability_no_plan'

    return (
      <div className="rounded-xl border-2 p-5 bg-green-50 border-green-200">
        <div className="flex items-start gap-4">
          <CheckCircle className="w-7 h-7 mt-0.5 flex-shrink-0 text-green-500" />
          <div className="flex-1">
            <Badge className="text-xs mb-1.5 bg-green-600">✅ Standard Applicant</Badge>
            <h3 className="font-semibold text-gray-900 mb-1">Your child qualifies for the Texas ESA Program</h3>
            <p className="text-sm text-gray-600">
              Your estimated annual benefit is up to <strong>$10,900</strong>.
            </p>

            {is504 && (
              <div className="mt-3 bg-green-100 rounded-lg px-3 py-2 text-xs text-green-800 leading-relaxed">
                📄 Since your child has a 504 plan, you'll need to upload it as part of your documents. A 504 plan is different from an IEP — both are accepted here.
              </div>
            )}

            {isDisabilityNoPlan && (
              <div className="mt-3 bg-amber-50 rounded-lg px-3 py-2 text-xs text-amber-800 leading-relaxed">
                💙 Since your child doesn't have a formal plan yet, you'll upload an evaluation or diagnosis letter from a licensed professional. <strong>Getting a formal IEP in place can increase your benefit to $11,500</strong> — ask your school district about starting the evaluation process.
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Ineligible
  const isNotPublic = ineligibleType === 'not_public'
  const isNotResident = ineligibleType === 'not_resident'

  return (
    <div className="rounded-xl border-2 p-5 bg-red-50 border-red-200">
      <div className="flex items-start gap-4">
        <XCircle className="w-7 h-7 mt-0.5 flex-shrink-0 text-red-400" />
        <div className="flex-1">
          <Badge variant="destructive" className="text-xs mb-1.5">Does Not Qualify</Badge>
          <h3 className="font-semibold text-gray-900 mb-1">Your child may not qualify right now</h3>
          {reason && <p className="text-sm text-gray-600 mb-3">{reason}</p>}

          {isNotPublic && (
            <div className="space-y-3">
              <div className="bg-white rounded-lg border border-red-100 p-3">
                <p className="text-xs font-semibold text-gray-700 mb-1.5">🏠 If your child is currently homeschooled:</p>
                <p className="text-xs text-gray-500 leading-relaxed">
                  The Texas ESA is currently available to students entering from a Texas public school. Homeschooled students can apply when their child is entering Pre-K or Kindergarten for the first time. Contact TEA to learn about future program expansions.
                </p>
              </div>
              <div className="bg-white rounded-lg border border-red-100 p-3">
                <p className="text-xs font-semibold text-gray-700 mb-1.5">🏫 If your child is in private school:</p>
                <p className="text-xs text-gray-500 leading-relaxed">
                  ESA funds are for students transitioning out of the public school system. If your child re-enrolls in a Texas public school, they may become eligible.
                </p>
              </div>
            </div>
          )}

          {isNotResident && (
            <div className="bg-white rounded-lg border border-red-100 p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1.5">Moving to Texas?</p>
              <p className="text-xs text-gray-500 leading-relaxed">
                Once your family establishes Texas residency and your child enrolls in a Texas public school, you can apply. Keep this page bookmarked — you can return any time.
              </p>
            </div>
          )}

          <div className="mt-3">
            <p className="text-xs font-medium text-gray-600 mb-1.5">Other options to explore:</p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>• <a href="https://tea.texas.gov/texas-schools/texas-virtual-school-network-txvsn" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">Texas Virtual School Network (TxVSN)</a></li>
              <li>• Open-enrollment charter schools in your area</li>
              <li>• Magnet programs within your school district</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
