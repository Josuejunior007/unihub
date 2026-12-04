import { Check, UserRound, X } from 'lucide-react'
import { useState } from 'react'
import { ApiError } from '@/api/client'
import { inscricoesApi, oportunidadesApi } from '@/api/endpoints'
import type { CandidatoInscricao, OportunidadeResumo, StatusInscricao } from '@/api/types'
import { StatusInscricaoBadge } from '@/components/dominio/Badges'
import { Alert } from '@/components/ui/Alert'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { SkeletonLista } from '@/components/ui/Skeleton'
import { Textarea } from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/Toast'
import { useRequisicao } from '@/hooks/useRequisicao'
import { mensagemDeErro } from '@/lib/erros'
import { formatarData, formatarPercentual } from '@/lib/format'
import { ROTULOS, rotuloCurso } from '@/lib/rotulos'
import { cn } from '@/lib/utils'

const AVALIAVEIS: StatusInscricao[] = ['ENVIADA', 'EM_ANALISE']

interface InscritosModalProps {
  open: boolean
  onClose: () => void
  oportunidade: OportunidadeResumo | null
}

export function InscritosModal({ open, onClose, oportunidade }: InscritosModalProps) {
  const toast = useToast()
  const [avaliandoId, setAvaliandoId] = useState<string | null>(null)
  const [parecer, setParecer] = useState('')
  const [erroParecer, setErroParecer] = useState<string | null>(null)
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const consulta = useRequisicao<CandidatoInscricao[]>(
    () => (oportunidade ? oportunidadesApi.inscritos(oportunidade.id) : Promise.resolve([])),
    [oportunidade?.id, open],
    { ativo: open && Boolean(oportunidade) },
  )

  const iniciarAvaliacao = (inscricaoId: string) => {
    setAvaliandoId(inscricaoId)
    setParecer('')
    setErroParecer(null)
    setErroGeral(null)
  }

  const avaliar = async (inscricaoId: string, status: 'SELECIONADO' | 'NAO_SELECIONADO') => {
    const limpo = parecer.trim()
    if (limpo.length < 10) {
      setErroParecer('Escreva um parecer com pelo menos 10 caracteres.')
      return
    }
    setEnviando(true)
    setErroGeral(null)
    try {
      const atualizada = await inscricoesApi.avaliar(inscricaoId, { status, parecer: limpo })
      consulta.setDados((atual) =>
        atual
          ? atual.map((candidato) =>
              candidato.inscricaoId === atualizada.id
                ? { ...candidato, status: atualizada.status }
                : candidato,
            )
          : atual,
      )
      setAvaliandoId(null)
      setParecer('')
      toast.sucesso(
        status === 'SELECIONADO'
          ? 'Candidato marcado como selecionado.'
          : 'Candidato marcado como não selecionado.',
        'Avaliação registrada',
      )
    } catch (falha) {
      if (falha instanceof ApiError && falha.codigo === 'JA_AVALIADA') {
        setErroGeral(mensagemDeErro(falha))
        consulta.recarregar()
      } else {
        setErroGeral(mensagemDeErro(falha))
      }
    } finally {
      setEnviando(false)
    }
  }

  const candidatos = consulta.dados ?? []

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Inscritos na oportunidade"
      description={oportunidade?.titulo}
      size="lg"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Fechar
        </Button>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-slate-600">
          Avalie os candidatos com base na compatibilidade e nos critérios da vaga. O aluno recebe
          uma notificação automática após a avaliação.
        </p>

        {erroGeral && (
          <Alert tom="erro" titulo="Não foi possível concluir a avaliação">
            {erroGeral}
          </Alert>
        )}

        {consulta.carregando && <SkeletonLista itens={2} />}

        {!consulta.carregando && consulta.erro && (
          <Alert
            tom="erro"
            titulo="Não foi possível carregar os inscritos"
            acao={
              <Button variant="secondary" size="sm" onClick={consulta.recarregar}>
                Tentar novamente
              </Button>
            }
          >
            {consulta.erro}
          </Alert>
        )}

        {!consulta.carregando && !consulta.erro && candidatos.length === 0 && (
          <EmptyState
            icone={UserRound}
            titulo="Nenhum inscrito por enquanto"
            descricao="Os alunos que se inscreverem nesta oportunidade aparecerão aqui."
          />
        )}

        {!consulta.carregando && !consulta.erro && candidatos.length > 0 && (
          <ul className="space-y-3">
            {candidatos.map((candidato) => (
              <li
                key={candidato.inscricaoId}
                className="rounded-2xl border border-line bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <Avatar nome={candidato.aluno.nome} size="lg" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {candidato.aluno.nome}
                      </p>
                      <p className="text-xs text-slate-500">
                        {rotuloCurso(candidato.aluno.curso)} · {candidato.aluno.periodo}º período ·{' '}
                        {ROTULOS.turno[candidato.aluno.turno]}
                      </p>
                      <p className="truncate text-xs text-slate-500">{candidato.aluno.email}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Inscrição em {formatarData(candidato.criadaEm)}
                      </p>
                      {candidato.justificativaCancelamento && (
                        <p className="mt-1 text-xs text-slate-500">
                          Cancelamento: {candidato.justificativaCancelamento}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusInscricaoBadge status={candidato.status} />
                    {candidato.compatibilidade && (
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
                          candidato.compatibilidade.faixa === 'ALTA' &&
                            'bg-emerald-50 text-emerald-700 ring-emerald-200',
                          candidato.compatibilidade.faixa === 'MEDIA' &&
                            'bg-amber-50 text-amber-800 ring-amber-200',
                          candidato.compatibilidade.faixa === 'BAIXA' &&
                            'bg-red-50 text-red-700 ring-red-200',
                        )}
                      >
                        {formatarPercentual(candidato.compatibilidade.percentual)} de compatibilidade
                      </span>
                    )}
                  </div>
                </div>

                {AVALIAVEIS.includes(candidato.status) &&
                  (avaliandoId === candidato.inscricaoId ? (
                    <div className="mt-3 space-y-2 rounded-xl border border-line bg-slate-50 p-3">
                      <Textarea
                        label="Parecer da avaliação"
                        value={parecer}
                        onChange={(evento) => {
                          setParecer(evento.target.value)
                          setErroParecer(null)
                        }}
                        error={erroParecer}
                        rows={3}
                        placeholder="Ex.: desempenho consistente nas etapas e disponibilidade compatível."
                        obrigatorio
                      />
                      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setAvaliandoId(null)}
                          disabled={enviando}
                        >
                          Cancelar
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          loading={enviando}
                          onClick={() => void avaliar(candidato.inscricaoId, 'NAO_SELECIONADO')}
                          leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
                        >
                          Não selecionado
                        </Button>
                        <Button
                          size="sm"
                          loading={enviando}
                          onClick={() => void avaliar(candidato.inscricaoId, 'SELECIONADO')}
                          leftIcon={<Check className="h-4 w-4" aria-hidden="true" />}
                        >
                          Selecionado
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-line pt-3">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => iniciarAvaliacao(candidato.inscricaoId)}
                      >
                        Avaliar candidato
                      </Button>
                    </div>
                  ))}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}
