'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const STATUSES = [
  { value: 'submitted',    label: '📬 Submitted' },
  { value: 'under_review', label: '🔍 Under Review' },
  { value: 'approved',     label: '✅ Approved' },
  { value: 'denied',       label: '❌ Denied' },
]

const STATUS_COLORS: Record<string, string> = {
  submitted:    'bg-blue-100 text-blue-700 border-blue-200',
  under_review: 'bg-amber-100 text-amber-700 border-amber-200',
  approved:     'bg-green-100 text-green-700 border-green-200',
  denied:       'bg-red-100 text-red-600 border-red-200',
  draft:        'bg-gray-100 text-gray-600 border-gray-200',
}

export function StatusUpdater({
  applicationId,
  currentStatus,
}: {
  applicationId: string
  currentStatus: string
}) {
  const router = useRouter()
  const [selected, setSelected] = useState(currentStatus)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleUpdate = async () => {
    if (selected === currentStatus) return
    setSaving(true)
    setSaved(false)
    try {
      await fetch(`/api/admin/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update-status', status: selected }),
      })
      setSaved(true)
      router.refresh()
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <select
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        className={`text-sm font-medium px-3 py-2 rounded-lg border-2 focus:outline-none focus:ring-2 focus:ring-blue-300 ${
          STATUS_COLORS[selected] ?? 'bg-gray-100 text-gray-600 border-gray-200'
        }`}
      >
        {STATUSES.map(({ value, label }) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      <button
        onClick={handleUpdate}
        disabled={saving || selected === currentStatus}
        className="text-sm font-medium px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {saving ? 'Saving…' : saved ? '✓ Saved' : 'Update Status'}
      </button>
    </div>
  )
}
