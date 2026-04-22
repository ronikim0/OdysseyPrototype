'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface DocEntry {
  id: string
  type: string
  label: string
  filename: string
  isMock: boolean
  status: string
  path: string
}

const DOC_STATUS_COLORS: Record<string, string> = {
  uploaded:  'bg-blue-100 text-blue-700',
  accepted:  'bg-green-100 text-green-700',
  rejected:  'bg-red-100 text-red-600',
}

export function DocReviewer({
  doc,
  applicationId,
}: {
  doc: DocEntry
  applicationId: string
}) {
  const router = useRouter()
  const [status, setStatus] = useState(doc.status)
  const [saving, setSaving] = useState(false)

  const update = async (newStatus: string) => {
    setSaving(true)
    try {
      await fetch(`/api/admin/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-document',
          documentId: doc.id,
          status: newStatus,
        }),
      })
      setStatus(newStatus)
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const statusColor = DOC_STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-600'

  return (
    <div className="flex items-center justify-between gap-3 py-2 px-3 rounded-lg bg-gray-50 border border-gray-100">
      {/* Left: doc info */}
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-medium text-gray-900 truncate">{doc.label}</p>
          {doc.isMock && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 font-medium">
              Placeholder
            </span>
          )}
          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${statusColor}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        </div>
        <p className="text-xs text-gray-400 mt-0.5 truncate">{doc.filename}</p>
        {!doc.isMock && (
          <a
            href={doc.path}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-500 hover:underline mt-0.5 inline-block"
          >
            View file ↗
          </a>
        )}
      </div>

      {/* Right: accept / reject */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          onClick={() => update('accepted')}
          disabled={saving || status === 'accepted'}
          className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 disabled:opacity-40 transition-colors"
        >
          ✓ Accept
        </button>
        <button
          onClick={() => update('rejected')}
          disabled={saving || status === 'rejected'}
          className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 disabled:opacity-40 transition-colors"
        >
          ✕ Reject
        </button>
        {status !== 'uploaded' && (
          <button
            onClick={() => update('uploaded')}
            disabled={saving}
            className="text-xs text-gray-400 hover:text-gray-600 px-1.5 py-1.5 transition-colors"
            title="Reset to uploaded"
          >
            ↩
          </button>
        )}
      </div>
    </div>
  )
}
