'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function NotesEditor({
  applicationId,
  initialNotes,
}: {
  applicationId: string
  initialNotes: string
}) {
  const router = useRouter()
  const [notes, setNotes] = useState(initialNotes)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)
    try {
      await fetch(`/api/admin/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update-notes', notes }),
      })
      setSaved(true)
      router.refresh()
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-2">
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Add internal notes about this application — visible only to admin team…"
        rows={4}
        className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-blue-300 placeholder:text-gray-400"
      />
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="text-sm font-medium px-4 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-700 disabled:opacity-40 transition-colors"
        >
          {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save Notes'}
        </button>
        {saved && <span className="text-xs text-green-600">Notes saved</span>}
      </div>
    </div>
  )
}
