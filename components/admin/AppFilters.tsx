'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useState, useTransition } from 'react'

const TABS = [
  { value: 'all',          label: 'All' },
  { value: 'draft',        label: 'Draft' },
  { value: 'submitted',    label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'approved',     label: 'Approved' },
  { value: 'denied',       label: 'Denied' },
]

export function AppFilters({
  currentStatus,
  currentSearch,
}: {
  currentStatus?: string
  currentSearch?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState(currentSearch ?? '')

  const activeTab = currentStatus ?? 'all'

  const navigate = (status: string, q: string) => {
    const params = new URLSearchParams()
    if (status && status !== 'all') params.set('status', status)
    if (q) params.set('search', q)
    const qs = params.toString()
    startTransition(() => {
      router.push(pathname + (qs ? `?${qs}` : ''))
    })
  }

  return (
    <div className="space-y-3">
      {/* Status tabs */}
      <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 w-fit">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => navigate(value, search)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === value
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
        <input
          type="search"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && navigate(activeTab, search)}
          className="pl-9 pr-4 h-9 w-72 text-sm rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
        {search && (
          <button
            onClick={() => { setSearch(''); navigate(activeTab, '') }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
          >
            ✕
          </button>
        )}
      </div>

      {isPending && <p className="text-xs text-gray-400">Loading…</p>}
    </div>
  )
}
