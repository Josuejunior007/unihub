import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TomBadge } from '@/lib/rotulos'

interface StatCardProps {
  titulo: string
  valor: string | number
  icone?: LucideIcon
  descricao?: string
  tom?: TomBadge
  className?: string
}

const TONS: Record<TomBadge, string> = {
  neutral: 'bg-slate-100 text-slate-600',
  brand: 'bg-brand-50 text-brand-600',
  accent: 'bg-accent-50 text-accent-700',
  success: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-red-50 text-red-600',
}

export function StatCard({
  titulo,
  valor,
  icone: Icone,
  descricao,
  tom = 'brand',
  className,
}: StatCardProps) {
  return (
    <div className={cn('rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{titulo}</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">{valor}</p>
          {descricao && <p className="mt-1 text-xs text-slate-500">{descricao}</p>}
        </div>
        {Icone && (
          <span
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
              TONS[tom],
            )}
          >
            <Icone className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
      </div>
    </div>
  )
}
