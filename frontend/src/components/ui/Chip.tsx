import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ChipProps {
  children: ReactNode
  selected?: boolean
  onClick?: () => void
  onRemove?: () => void
  removeLabel?: string
  className?: string
}

/** Chip interativo (seleção ou remoção). Alvo de toque ≥ 44 px. */
export function Chip({
  children,
  selected = false,
  onClick,
  onRemove,
  removeLabel,
  className,
}: ChipProps) {
  const base = cn(
    'inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors',
    selected
      ? 'border-brand-300 bg-brand-50 text-brand-700'
      : 'border-line bg-white text-slate-700 hover:bg-slate-50',
    className,
  )

  if (onClick) {
    return (
      <button
        type="button"
        aria-pressed={selected}
        onClick={onClick}
        className={cn(
          base,
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
        )}
      >
        {children}
      </button>
    )
  }

  return (
    <span className={base}>
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? 'Remover'}
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-current opacity-70 transition hover:bg-brand-100 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </span>
  )
}

/** Tag estática compacta para metadados. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600',
        className,
      )}
    >
      {children}
    </span>
  )
}
