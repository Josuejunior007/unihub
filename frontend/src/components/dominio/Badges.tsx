import type {
  CanalNotificacao,
  FaixaCompatibilidade,
  StatusInscricao,
  StatusOportunidade,
  StatusUsuario,
  TipoOportunidade,
} from '@/api/types'
import { Badge } from '@/components/ui/Badge'
import { formatarPercentual } from '@/lib/format'
import {
  ROTULOS,
  TONS,
  rotuloTipo,
} from '@/lib/rotulos'

export function StatusOportunidadeBadge({ status }: { status: StatusOportunidade }) {
  return (
    <Badge tom={TONS.statusOportunidade[status]}>
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-current opacity-70"
      />
      {ROTULOS.statusOportunidade[status]}
    </Badge>
  )
}

export function StatusInscricaoBadge({ status }: { status: StatusInscricao }) {
  return <Badge tom={TONS.statusInscricao[status]}>{ROTULOS.statusInscricao[status]}</Badge>
}

export function StatusUsuarioBadge({ status }: { status: StatusUsuario }) {
  const tom = status === 'ATIVO' ? 'success' : status === 'REJEITADO' ? 'danger' : 'warning'
  return <Badge tom={tom}>{ROTULOS.statusUsuario[status]}</Badge>
}

export function TipoOportunidadeBadge({ tipo }: { tipo: TipoOportunidade }) {
  return <Badge tom={TONS.tipoOportunidade[tipo]}>{rotuloTipo(tipo)}</Badge>
}

export function CanalNotificacaoBadge({ canal }: { canal: CanalNotificacao }) {
  return <Badge tom={TONS.canalNotificacao[canal]}>{ROTULOS.canalNotificacao[canal]}</Badge>
}

interface FaixaCompatibilidadeBadgeProps {
  faixa: FaixaCompatibilidade
  percentual?: number
  compacto?: boolean
}

export function FaixaCompatibilidadeBadge({
  faixa,
  percentual,
  compacto = false,
}: FaixaCompatibilidadeBadgeProps) {
  const rotulo = ROTULOS.faixaCompatibilidade[faixa].toLowerCase()
  const valor = percentual !== undefined ? formatarPercentual(percentual) : null
  return (
    <Badge tom={TONS.faixaCompatibilidade[faixa]}>
      <span aria-hidden="true">★</span>
      {compacto ? (
        <span>{valor ?? `Compatibilidade ${rotulo}`}</span>
      ) : (
        <span>
          Compatibilidade {rotulo}
          {valor ? ` · ${valor}` : ''}
        </span>
      )}
    </Badge>
  )
}
