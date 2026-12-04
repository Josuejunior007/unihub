import { Check, Info, X } from 'lucide-react'
import type { CompatibilidadeDetalhe } from '@/api/types'
import { FaixaCompatibilidadeBadge } from '@/components/dominio/Badges'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { formatarPercentual } from '@/lib/format'
import { ROTULOS } from '@/lib/rotulos'
import { cn } from '@/lib/utils'

interface CompatibilidadeBreakdownProps {
  compatibilidade: CompatibilidadeDetalhe
}

const TOM_FAIXA = {
  ALTA: 'success',
  MEDIA: 'warning',
  BAIXA: 'danger',
} as const

export function CompatibilidadeBreakdown({ compatibilidade }: CompatibilidadeBreakdownProps) {
  const { percentual, faixa, criterios } = compatibilidade

  return (
    <Card>
      <div className="border-b border-line p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold tracking-tight text-ink">
            Sua compatibilidade com esta oportunidade
          </h2>
          <FaixaCompatibilidadeBadge faixa={faixa} />
        </div>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
          {formatarPercentual(percentual)}
        </p>
        <ProgressBar
          valor={percentual}
          tom={TOM_FAIXA[faixa]}
          className="mt-2"
          aria-label="Percentual de compatibilidade"
        />
        <p className="mt-2 text-xs text-slate-500">
          O percentual é informativo e não elimina sua candidatura: você pode se inscrever em
          qualquer vaga aberta.
        </p>
      </div>

      <div className="p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-ink">Como o cálculo foi feito</h3>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          Só entram no cálculo os critérios exigidos pela vaga.
        </p>
        <ul className="mt-4 space-y-4">
          {criterios.map((criterio) => {
            const aproveitamento =
              criterio.pesoMaximo > 0
                ? (criterio.pontosObtidos / criterio.pesoMaximo) * 100
                : 0
            return (
              <li key={criterio.criterio}>
                <div className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded-full',
                        criterio.atendido
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700',
                      )}
                    >
                      {criterio.atendido ? (
                        <Check className="h-3 w-3" strokeWidth={3} />
                      ) : (
                        <X className="h-3 w-3" strokeWidth={3} />
                      )}
                    </span>
                    {ROTULOS.criterioCompatibilidade[criterio.criterio]}
                    <span className="font-normal text-slate-500">
                      · peso {criterio.pesoMaximo}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    {Number(criterio.pontosObtidos.toFixed(1))} / {criterio.pesoMaximo} pontos
                  </span>
                </div>
                <ProgressBar
                  valor={aproveitamento}
                  tom={criterio.atendido ? 'success' : 'warning'}
                  size="sm"
                  aria-label={`${ROTULOS.criterioCompatibilidade[criterio.criterio]}: ${Math.round(aproveitamento)}%`}
                />
                <p className="mt-1 text-xs text-slate-500">{criterio.detalhe}</p>
              </li>
            )
          })}
        </ul>
        {criterios.length === 0 && (
          <p className="text-sm text-slate-500">Nenhum critério exigido foi informado pela vaga.</p>
        )}
      </div>
    </Card>
  )
}
