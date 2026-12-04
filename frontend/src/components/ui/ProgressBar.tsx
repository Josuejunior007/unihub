import { cn } from '@/lib/utils'

type TomProgresso = 'brand' | 'success' | 'warning' | 'danger' | 'accent'

interface ProgressBarProps {
  valor: number
  tom?: TomProgresso
  label?: string
  sufixo?: string
  mostrarValor?: boolean
  className?: string
  size?: 'sm' | 'md'
  'aria-label'?: string
}

const TONS: Record<TomProgresso, string> = {
  brand: 'bg-brand-600',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  accent: 'bg-accent-500',
}

export function ProgressBar({
  valor,
  tom = 'brand',
  label,
  sufixo,
  mostrarValor = false,
  className,
  size = 'md',
  'aria-label': ariaLabel,
}: ProgressBarProps) {
  const valorLimitado = Math.max(0, Math.min(100, Number.isFinite(valor) ? valor : 0))
  const altura = size === 'sm' ? 'h-1.5' : 'h-2.5'

  return (
    <div className={cn('w-full', className)}>
      {(label || mostrarValor) && (
        <div className="mb-1.5 flex items-center justify-between gap-3">
          {label && <span className="text-xs font-medium text-slate-600">{label}</span>}
          {mostrarValor && (
            <span className="text-xs font-semibold text-slate-700">{sufixo ?? `${Math.round(valorLimitado)}%`}</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(valorLimitado)}
        aria-label={ariaLabel ?? label ?? 'Progresso'}
        className={cn('w-full overflow-hidden rounded-full bg-slate-100', altura)}
      >
        <div
          className={cn('h-full rounded-full transition-[width] duration-500', TONS[tom])}
          style={{ width: `${valorLimitado}%` }}
        />
      </div>
    </div>
  )
}
