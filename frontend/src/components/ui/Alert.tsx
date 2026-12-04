import { AlertCircle, CheckCircle2, Info, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type TomAlerta = 'info' | 'sucesso' | 'aviso' | 'erro'

interface AlertProps {
  tom?: TomAlerta
  titulo?: string
  children: ReactNode
  acao?: ReactNode
  icone?: LucideIcon
  className?: string
}

const TONS: Record<TomAlerta, { caixa: string; icone: string; Icone: LucideIcon }> = {
  info: {
    caixa: 'border-brand-200 bg-brand-50 text-brand-900',
    icone: 'text-brand-600',
    Icone: Info,
  },
  sucesso: {
    caixa: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icone: 'text-emerald-600',
    Icone: CheckCircle2,
  },
  aviso: {
    caixa: 'border-amber-200 bg-amber-50 text-amber-900',
    icone: 'text-amber-600',
    Icone: TriangleAlert,
  },
  erro: {
    caixa: 'border-red-200 bg-red-50 text-red-900',
    icone: 'text-red-600',
    Icone: AlertCircle,
  },
}

export function Alert({ tom = 'info', titulo, children, acao, icone, className }: AlertProps) {
  const estilo = TONS[tom]
  const Icone = icone ?? estilo.Icone
  return (
    <div
      role={tom === 'erro' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-2xl border px-4 py-3.5', estilo.caixa, className)}
    >
      <Icone className={cn('mt-0.5 h-5 w-5 shrink-0', estilo.icone)} aria-hidden="true" />
      <div className="min-w-0 flex-1 text-sm">
        {titulo && <p className="font-semibold">{titulo}</p>}
        <div className={cn(titulo && 'mt-0.5', 'leading-relaxed')}>{children}</div>
        {acao && <div className="mt-3">{acao}</div>}
      </div>
    </div>
  )
}
