import { CalendarDays, Clock, GraduationCap, MapPin, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { OportunidadeResumo } from '@/api/types'
import {
  FaixaCompatibilidadeBadge,
  StatusOportunidadeBadge,
  TipoOportunidadeBadge,
} from '@/components/dominio/Badges'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { formatarData, pluralizar, textoPrazo } from '@/lib/format'
import { rotuloCurso } from '@/lib/rotulos'
import { cn } from '@/lib/utils'

interface OportunidadeCardProps {
  oportunidade: OportunidadeResumo
  mostrarStatus?: boolean
  destaqueEncerramento?: boolean
}

export function OportunidadeCard({
  oportunidade,
  mostrarStatus = false,
  destaqueEncerramento = false,
}: OportunidadeCardProps) {
  const {
    id,
    tipo,
    titulo,
    responsavelNome,
    cursosElegiveis,
    prazoInscricao,
    vagas,
    encerramentoIminente,
    inscricaoAberta,
    compatibilidade,
  } = oportunidade

  const cursos = cursosElegiveis.slice(0, 2).map(rotuloCurso)
  const cursosExtras = cursosElegiveis.length - cursos.length
  const destacar = destaqueEncerramento && encerramentoIminente

  return (
    <Card
      className={cn(
        'group relative overflow-hidden transition-shadow duration-150 hover:shadow-md',
        destacar && 'border-amber-300 ring-1 ring-amber-200',
      )}
    >
      {destacar && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-accent-500" />}
      <div className="flex h-full flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <TipoOportunidadeBadge tipo={tipo} />
          {mostrarStatus && <StatusOportunidadeBadge status={oportunidade.status} />}
          {destacar && (
            <Badge tom="warning">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Encerrando em breve
            </Badge>
          )}
          {!inscricaoAberta && <Badge tom="neutral">Inscrições encerradas</Badge>}
          {compatibilidade && (
            <span className="ml-auto">
              <FaixaCompatibilidadeBadge
                faixa={compatibilidade.faixa}
                percentual={compatibilidade.percentual}
                compacto
              />
            </span>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="text-base font-semibold tracking-tight text-ink">
            <Link
              to={`/oportunidades/${id}`}
              className="rounded transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              {titulo}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-slate-500">Responsável: {responsavelNome}</p>
        </div>

        <dl className="mt-auto grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            <dt className="sr-only">Prazo de inscrição</dt>
            <dd>
              {formatarData(prazoInscricao)}
              <span
                className={cn(
                  'block text-xs',
                  encerramentoIminente ? 'font-medium text-amber-700' : 'text-slate-500',
                )}
              >
                {textoPrazo(prazoInscricao)}
              </span>
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            <dt className="sr-only">Vagas</dt>
            <dd>{pluralizar(vagas, 'vaga', 'vagas')}</dd>
          </div>
          <div className="col-span-2 flex items-start gap-1.5">
            <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            <dt className="sr-only">Cursos elegíveis</dt>
            <dd className="flex flex-wrap items-center gap-1">
              {cursos.length > 0 ? (
                <>
                  <span>{cursos.join(' · ')}</span>
                  {cursosExtras > 0 && (
                    <span className="text-xs text-slate-500">+{cursosExtras}</span>
                  )}
                </>
              ) : (
                <span className="flex items-center gap-1 text-slate-500">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Todos os cursos
                </span>
              )}
            </dd>
          </div>
        </dl>

        <div className="flex items-center justify-end border-t border-line pt-3">
          <Link
            to={`/oportunidades/${id}`}
            className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            Ver detalhes
            <span aria-hidden="true" className="ml-1">
              →
            </span>
          </Link>
        </div>
      </div>
    </Card>
  )
}
