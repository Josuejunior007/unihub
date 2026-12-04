import { useId, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  error?: string | null
  obrigatorio?: boolean
}

export function Textarea({
  label,
  hint,
  error,
  obrigatorio = false,
  className,
  id,
  rows = 4,
  ...resto
}: TextareaProps) {
  const idGerado = useId()
  const inputId = id ?? idGerado
  const idHint = hint ? `${inputId}-hint` : undefined
  const idErro = error ? `${inputId}-erro` : undefined
  const descritoPor = [idHint, idErro].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
          {obrigatorio && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
        </label>
      )}
      <textarea
        id={inputId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={descritoPor}
        className={cn(
          'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm transition-colors',
          'placeholder:text-slate-500',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus:border-brand-500',
          'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
          error
            ? 'border-red-400 focus-visible:ring-red-500'
            : 'border-line hover:border-slate-300',
        )}
        {...resto}
      />
      {hint && !error && (
        <p id={idHint} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={idErro} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
