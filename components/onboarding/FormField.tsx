'use client'

import { useState, forwardRef } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import type { InputHTMLAttributes } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  error?: string
  isValid?: boolean
  whyText?: string
  id: string
}

export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  function FormField(
    { label, hint, error, isValid, whyText, id, className, ...props },
    ref
  ) {
    const [whyOpen, setWhyOpen] = useState(false)

    return (
      <div className="space-y-1.5">
        <Label htmlFor={id} className="text-sm font-semibold text-gray-700">
          {label}
        </Label>

        {hint && <p className="text-xs text-gray-400">{hint}</p>}

        <div className="relative">
          <Input
            id={id}
            ref={ref}
            className={`h-12 rounded-xl border-2 text-base pr-9 transition-all duration-200 focus:border-blue-400 ${
              error
                ? 'border-red-300 bg-red-50 focus:border-red-400'
                : isValid
                ? 'border-green-300 bg-green-50 focus:border-green-400'
                : 'border-gray-200 bg-white'
            } ${className || ''}`}
            {...props}
          />
          {/* Inline status icon */}
          {(isValid || error) && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              {isValid && !error && (
                <span className="text-green-500 text-sm font-bold">✓</span>
              )}
              {error && (
                <span className="text-red-400 text-sm">✕</span>
              )}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <p className="text-xs text-red-500 flex items-center gap-1">
            <span>⚠️</span> {error}
          </p>
        )}

        {/* "Why do we need this?" expandable */}
        {whyText && !error && (
          <div>
            <button
              type="button"
              onClick={() => setWhyOpen((o) => !o)}
              className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-600 mt-0.5"
            >
              Why do we need this?
              {whyOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            {whyOpen && (
              <p className="text-xs text-gray-500 bg-blue-50 rounded-lg px-3 py-2 mt-1 leading-relaxed">
                {whyText}
              </p>
            )}
          </div>
        )}
      </div>
    )
  }
)
