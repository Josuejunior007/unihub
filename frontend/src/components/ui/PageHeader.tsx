import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  titulo: string
  descricao?: string
  acao?: ReactNode
  voltarPara?: string
  voltarRotulo?: string
  className?: string
}

export function PageHeader({
  titulo,
  descricao,
  acao,
  voltarPara,
  voltarRotulo = 'Voltar',
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('mb-6', className)}>
      {voltarPara && (
        <Link
          to={voltarPara}
          className="mb-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-medium text-slate-600 transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {voltarRotulo}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">{titulo}</h1>
          {descricao && <p className="mt-1 max-w-2xl text-sm text-slate-500">{descricao}</p>}
        </div>
        {acao && <div className="flex shrink-0 flex-wrap gap-2">{acao}</div>}
      </div>
    </header>
  )
}
