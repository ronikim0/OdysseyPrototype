import { CheckCircle, AlertCircle, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { EligibilityResult } from '@/lib/store'

interface EligibilityResultCardProps {
  result: EligibilityResult
  reason?: string
  fundingAmount?: string
}

const RESULT_CONFIG = {
  qualifies: {
    icon: CheckCircle,
    iconClass: 'text-green-500',
    bgClass: 'bg-green-50 border-green-200',
    badge: 'Standard Applicant',
    badgeVariant: 'default' as const,
    title: 'You likely qualify for the Texas ESA Program',
    description:
      'Based on your answers, your child appears eligible. Your estimated annual benefit is up to $10,900.',
  },
  priority: {
    icon: CheckCircle,
    iconClass: 'text-blue-500',
    bgClass: 'bg-blue-50 border-blue-200',
    badge: 'Priority Applicant',
    badgeVariant: 'default' as const,
    title: 'You qualify as a Priority Applicant',
    description:
      'Your child qualifies for priority placement in the program. This means you receive preferred lottery position and may be eligible for up to $11,500 annually.',
  },
  ineligible: {
    icon: XCircle,
    iconClass: 'text-red-400',
    bgClass: 'bg-red-50 border-red-200',
    badge: 'Does Not Qualify',
    badgeVariant: 'destructive' as const,
    title: 'Your child may not qualify at this time',
    description: '',
  },
}

export function EligibilityResultCard({ result, reason }: EligibilityResultCardProps) {
  const config = RESULT_CONFIG[result]
  const Icon = config.icon

  return (
    <div className={`rounded-xl border-2 p-5 ${config.bgClass}`}>
      <div className="flex items-start gap-4">
        <Icon className={`w-7 h-7 mt-0.5 flex-shrink-0 ${config.iconClass}`} />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant={config.badgeVariant} className="text-xs">
              {config.badge}
            </Badge>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">{config.title}</h3>
          {config.description && (
            <p className="text-sm text-gray-600">{config.description}</p>
          )}
          {reason && (
            <p className="text-sm text-gray-600 mt-1">
              <strong>Reason:</strong> {reason}
            </p>
          )}
          {result === 'ineligible' && (
            <div className="mt-3 text-sm text-gray-600">
              <p className="font-medium mb-1">Alternatives to explore:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-500">
                <li>Texas open-enrollment charter schools</li>
                <li>Magnet school programs in your district</li>
                <li>Texas Virtual School Network (TxVSN)</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
