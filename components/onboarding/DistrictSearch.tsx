'use client'

import { useState, useRef, useEffect } from 'react'
import { Label } from '@/components/ui/label'
import { TX_DISTRICTS } from '@/lib/tx-districts'
import { ChevronDown } from 'lucide-react'

interface DistrictSearchProps {
  value: string
  onChange: (value: string) => void
  error?: string
  isValid?: boolean
}

export function DistrictSearch({ value, onChange, error, isValid }: DistrictSearchProps) {
  const [query, setQuery] = useState(value)
  const [open, setOpen] = useState(false)
  const [freeText, setFreeText] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = query.length >= 2
    ? TX_DISTRICTS.filter((d) =>
        d.name.toLowerCase().includes(query.toLowerCase()) ||
        d.city.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : []

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const select = (name: string) => {
    setQuery(name)
    onChange(name)
    setOpen(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value)
    onChange(e.target.value)
    setOpen(true)
  }

  if (freeText) {
    return (
      <div className="space-y-1.5">
        <Label className="text-sm font-semibold text-gray-700">Current school district</Label>
        <p className="text-xs text-gray-400">Type the full district name</p>
        <div className="relative">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="e.g. Austin Independent School District"
            className={`w-full h-12 rounded-xl border-2 text-base px-4 pr-9 transition-all duration-200 focus:outline-none focus:border-blue-400 ${
              error ? 'border-red-300 bg-red-50' : isValid ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'
            }`}
          />
          {isValid && !error && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 text-sm font-bold">✓</span>
          )}
        </div>
        {error && <p className="text-xs text-red-500 flex items-center gap-1"><span>⚠️</span> {error}</p>}
        <button
          type="button"
          onClick={() => { setFreeText(false); setQuery(''); onChange('') }}
          className="text-xs text-blue-400 hover:text-blue-600"
        >
          ← Search the list instead
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-1.5" ref={containerRef}>
      <Label className="text-sm font-semibold text-gray-700">Current school district</Label>
      <p className="text-xs text-gray-400">Start typing to search Texas school districts</p>

      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => query.length >= 2 && setOpen(true)}
          placeholder="e.g. Austin ISD, Katy ISD…"
          autoComplete="off"
          className={`w-full h-12 rounded-xl border-2 text-base px-4 pr-9 transition-all duration-200 focus:outline-none focus:border-blue-400 ${
            error ? 'border-red-300 bg-red-50' : isValid ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'
          }`}
        />
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />

        {/* Dropdown */}
        {open && filtered.length > 0 && (
          <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
            {filtered.map((d) => (
              <button
                key={d.name}
                type="button"
                onMouseDown={() => select(d.name)}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 transition-colors flex items-center justify-between group"
              >
                <span className="font-medium text-gray-900">{d.name}</span>
                <span className="text-xs text-gray-400 group-hover:text-blue-500">{d.city}</span>
              </button>
            ))}
          </div>
        )}

        {/* No results hint */}
        {open && query.length >= 2 && filtered.length === 0 && (
          <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg p-3">
            <p className="text-sm text-gray-500 text-center">No matches found</p>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-500 flex items-center gap-1"><span>⚠️</span> {error}</p>}

      <button
        type="button"
        onClick={() => { setFreeText(true); setOpen(false) }}
        className="text-xs text-blue-400 hover:text-blue-600"
      >
        My district isn't in the list →
      </button>
    </div>
  )
}
