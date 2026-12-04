import { GraduationCap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

interface MarcaUniHubProps {
  para?: string
  className?: string
  subtitulo?: boolean
}

export function MarcaUniHub({ para = '/', className, subtitulo = true }: MarcaUniHubProps) {
  return (
    <Link
      to={para}
      className={cn(
        'flex min-h-11 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
        className,
      )}
      aria-label="UniHub — página inicial"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm shadow-brand-600/30">
        <GraduationCap className="h-6 w-6" aria-hidden="true" />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-lg font-semibold tracking-tight text-ink">UniHub</span>
        {subtitulo && (
          <span className="block truncate text-[11px] font-medium text-slate-500">
            Oportunidades UNIT
          </span>
        )}
      </span>
    </Link>
  )
}
