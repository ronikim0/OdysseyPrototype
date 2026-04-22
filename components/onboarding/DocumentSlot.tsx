'use client'

import { useState, useRef } from 'react'
import { Check, Upload, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { DocumentEntry } from '@/lib/store'

const DOC_ICONS: Record<string, string> = {
  residency: '🏡',
  birth_cert: '📋',
  enrollment: '🏫',
  iep: '💙',
  income: '💚',
}

interface DocumentSlotProps {
  type: string
  label: string
  description: string
  applicationId: string
  existing?: DocumentEntry
  onUploaded: (doc: DocumentEntry) => void
  onRemoved: (id: string) => void
}

export function DocumentSlot({
  type,
  label,
  description,
  applicationId,
  existing,
  onUploaded,
  onRemoved,
}: DocumentSlotProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hintOpen, setHintOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError(null)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', type)
    formData.append('applicationId', applicationId)

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      if (!res.ok) throw new Error()
      const data = await res.json()
      onUploaded(data.document)
    } catch {
      setError("Hmm, that didn't upload. Try again?")
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleMock = async () => {
    setUploading(true)
    setError(null)
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, applicationId, mock: true }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      onUploaded(data.document)
    } catch {
      setError("Couldn't add placeholder. Try again.")
    } finally {
      setUploading(false)
    }
  }

  const icon = DOC_ICONS[type] || '📄'
  const isDone = !!existing
  const isMockDone = existing?.isMock

  return (
    <div
      className={`rounded-2xl border-2 p-4 transition-all duration-300 ${
        isDone
          ? isMockDone
            ? 'border-amber-200 bg-amber-50'
            : 'border-green-200 bg-green-50'
          : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Icon / status */}
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-xl transition-all ${
            isDone && !isMockDone
              ? 'bg-green-100'
              : isMockDone
              ? 'bg-amber-100'
              : 'bg-gray-100'
          }`}
        >
          {isDone && !isMockDone ? (
            <span className="text-green-600 text-lg">✓</span>
          ) : (
            icon
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="font-semibold text-gray-900 text-sm">{label}</p>
            {isDone && !isMockDone && (
              <span className="text-xs bg-green-100 text-green-700 rounded-full px-2 py-0.5 font-medium">Uploaded ✓</span>
            )}
            {isMockDone && (
              <span className="text-xs bg-amber-100 text-amber-700 rounded-full px-2 py-0.5 font-medium">Placeholder</span>
            )}
          </div>

          {/* What counts hint */}
          {!isDone && (
            <button
              type="button"
              onClick={() => setHintOpen((o) => !o)}
              className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600 mb-1"
            >
              What counts as this?
              {hintOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          )}

          {hintOpen && (
            <p className="text-xs text-gray-500 bg-blue-50 rounded-lg p-2.5 mb-2 leading-relaxed">
              {description}
            </p>
          )}

          {isDone && (
            <p className="text-xs text-gray-500 truncate">{existing.filename}</p>
          )}

          {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
        </div>

        {/* Actions */}
        <div className="flex-shrink-0 flex items-center gap-1">
          {isDone ? (
            <button
              onClick={() => onRemoved(existing.id)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-400 hover:bg-red-50 transition-colors"
              title="Remove"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex flex-col items-end gap-1.5">
              <input
                ref={inputRef}
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 shadow-sm"
              >
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading…' : 'Upload'}
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={handleMock}
                className="text-xs text-gray-400 hover:text-gray-600 underline underline-offset-1"
              >
                Use placeholder
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
