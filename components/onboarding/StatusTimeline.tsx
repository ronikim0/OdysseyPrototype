import { CheckCircle, Clock, Circle } from 'lucide-react'

interface TimelineStep {
  label: string
  description: string
  status: 'complete' | 'current' | 'pending'
}

interface StatusTimelineProps {
  applicationStatus: string
  isPriority: boolean
}

export function StatusTimeline({ applicationStatus, isPriority }: StatusTimelineProps) {
  const steps: TimelineStep[] = [
    {
      label: 'Application Submitted',
      description: 'Your application has been received by TEA.',
      status: 'complete',
    },
    {
      label: 'Document Review',
      description: 'TEA is reviewing your submitted documents.',
      status: applicationStatus === 'submitted' ? 'current' : 'pending',
    },
    ...(!isPriority
      ? [
          {
            label: 'Lottery',
            description:
              'Your application will enter the standard lottery pool if demand exceeds capacity.',
            status: 'pending' as const,
          },
        ]
      : []),
    {
      label: 'Decision',
      description: 'You will be notified of your approval status by email and mail.',
      status: 'pending' as const,
    },
    {
      label: 'Account Funded',
      description: 'Your ESA account will be activated and funds deposited.',
      status: 'pending' as const,
    },
  ]

  return (
    <div className="space-y-0">
      {steps.map((step, index) => (
        <div key={index} className="flex gap-3">
          {/* Icon column */}
          <div className="flex flex-col items-center">
            <div className="mt-0.5">
              {step.status === 'complete' ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : step.status === 'current' ? (
                <Clock className="w-5 h-5 text-blue-500 animate-pulse" />
              ) : (
                <Circle className="w-5 h-5 text-gray-300" />
              )}
            </div>
            {index < steps.length - 1 && (
              <div className={`w-0.5 h-8 mt-1 ${step.status === 'complete' ? 'bg-green-200' : 'bg-gray-200'}`} />
            )}
          </div>
          {/* Text column */}
          <div className="pb-6">
            <p className={`font-medium text-sm ${step.status === 'pending' ? 'text-gray-400' : 'text-gray-900'}`}>
              {step.label}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">{step.description}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
