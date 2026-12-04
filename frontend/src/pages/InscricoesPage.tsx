import { ClipboardList, ExternalLink, Search, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { inscricoesApi } from '@/api/endpoints'
import type { InscricaoResumo } from '@/api/types'
import { useAutenticacao } from '@/auth/AuthContext'
import { StatusInscricaoBadge, TipoOportunidadeBadge } from '@/components/dominio/Badges'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { SkeletonLista } from '@/components/ui/Skeleton'
import { Textarea } from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/Toast'
import { useRequisicao, useTitulo } from '@/hooks/useRequisicao'
import { mensagemDeErro } from '@/lib/erros'
import { formatarData, formatarDataHora } from '@/lib/format'
import { validarJustificativa } from '@/lib/validacao'

const PODE_CANCELAR: InscricaoResumo['status'][] = ['ENVIADA', 'EM_ANALISE']

export function InscricoesPage() {
  useTitulo('Minhas inscrições')
  const { usuario } = useAutenticacao()
  const toast = useToast()
  const consulta = useRequisicao(() => inscricoesApi.minhas(), [usuario?.id], {
    ativo: Boolean(usuario),
  })

  const [paraCancelar, setParaCancelar] = useState<InscricaoResumo | null>(null)
  const [justificativa, setJustificativa] = useState('')
  const [erroJustificativa, setErroJustificativa] = useState<string | null>(null)
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const abrirCancelamento = (inscricao: InscricaoResumo) => {
    setParaCancelar(inscricao)
    setJustificativa('')
    setErroJustificativa(null)
    setErroGeral(null)
  }

  const cancelar = async () => {
    if (!paraCancelar) return
    const erro = validarJustificativa(justificativa, 15)
    setErroJustificativa(erro)
    if (erro) return

    setEnviando(true)
    setErroGeral(null)
    try {
      const atualizada = await inscricoesApi.cancelar(paraCancelar.id, {
        justificativa: justificativa.trim(),
      })
      consulta.setDados((atual) =>
        atual ? atual.map((item) => (item.id === atualizada.id ? atualizada : item)) : atual,
      )
      setParaCancelar(null)
      toast.sucesso('Sua inscrição foi cancelada.', 'Inscrição cancelada')
    } catch (falha) {
      setErroGeral(mensagemDeErro(falha))
    } finally {
      setEnviando(false)
    }
  }

  const inscricoes = consulta.dados ?? []

  return (
    <div>
      <PageHeader
        titulo="Minhas inscrições"
        descricao="Acompanhe o status das candidaturas que você enviou."
        acao={
          <Link
            to="/buscar"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Buscar oportunidades
          </Link>
        }
      />

      {consulta.carregando && <SkeletonLista itens={3} />}

      {!consulta.carregando && consulta.erro && (
        <Alert
          tom="erro"
          titulo="Não foi possível carregar suas inscrições"
          acao={
            <Button variant="secondary" size="sm" onClick={consulta.recarregar}>
              Tentar novamente
            </Button>
          }
        >
          {consulta.erro}
        </Alert>
      )}

      {!consulta.carregando && !consulta.erro && inscricoes.length === 0 && (
        <EmptyState
          icone={ClipboardList}
          titulo="Você ainda não tem inscrições"
          descricao="Encontre uma oportunidade compatível com o seu perfil e envie sua primeira candidatura."
          acao={
            <Link
              to="/buscar"
              className="inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              Explorar oportunidades
            </Link>
          }
        />
      )}

      {!consulta.carregando && !consulta.erro && inscricoes.length > 0 && (
        <ul className="space-y-3">
          {inscricoes.map((inscricao) => (
            <li key={inscricao.id}>
              <Card>
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <TipoOportunidadeBadge tipo={inscricao.tipo} />
                      <StatusInscricaoBadge status={inscricao.status} />
                    </div>
                    <h2 className="mt-2 text-base font-semibold tracking-tight text-ink">
                      <Link
                        to={`/oportunidades/${inscricao.oportunidadeId}`}
                        className="inline-flex items-center gap-1.5 rounded transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                      >
                        {inscricao.oportunidadeTitulo}
                        <ExternalLink className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      </Link>
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Inscrição em {formatarDataHora(inscricao.criadaEm)} · última atualização em{' '}
                      {formatarData(inscricao.atualizadaEm)}
                    </p>

                    {inscricao.parecer && (
                      <div className="mt-3 rounded-xl border border-line bg-slate-50 px-3 py-2.5 text-sm">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                          Parecer
                        </p>
                        <p className="mt-1 whitespace-pre-line text-slate-700">
                          {inscricao.parecer}
                        </p>
                      </div>
                    )}

                    {inscricao.justificativaCancelamento && (
                      <div className="mt-3 rounded-xl border border-line bg-slate-50 px-3 py-2.5 text-sm">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                          Justificativa do cancelamento
                        </p>
                        <p className="mt-1 whitespace-pre-line text-slate-700">
                          {inscricao.justificativaCancelamento}
                        </p>
                      </div>
                    )}
                  </div>

                  {PODE_CANCELAR.includes(inscricao.status) && (
                    <div className="shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        leftIcon={<XCircle className="h-4 w-4" aria-hidden="true" />}
                        onClick={() => abrirCancelamento(inscricao)}
                      >
                        Cancelar inscrição
                      </Button>
                    </div>
                  )}

                  {inscricao.status === 'CANCELADA' && (
                    <span className="shrink-0 text-xs font-medium text-slate-500">
                      Cancelada
                    </span>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={Boolean(paraCancelar)}
        onClose={() => {
          if (!enviando) setParaCancelar(null)
        }}
        title="Cancelar inscrição"
        description={paraCancelar?.oportunidadeTitulo}
        dismissable={!enviando}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setParaCancelar(null)}
              disabled={enviando}
            >
              Manter inscrição
            </Button>
            <Button variant="danger" loading={enviando} onClick={() => void cancelar()}>
              Confirmar cancelamento
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            O cancelamento é definitivo e encerra sua participação neste processo seletivo. Informe
            o motivo (mínimo de 15 caracteres).
          </p>
          {erroGeral && (
            <Alert tom="erro" titulo="Não foi possível cancelar">
              {erroGeral}
            </Alert>
          )}
          <Textarea
            label="Justificativa"
            value={justificativa}
            onChange={(evento) => {
              setJustificativa(evento.target.value)
              setErroJustificativa(null)
            }}
            error={erroJustificativa}
            hint={`${justificativa.trim().length} caracteres (mínimo 15)`}
            placeholder="Ex.: Conflito de horário com a disciplina."
            rows={4}
            obrigatorio
          />
        </div>
      </Modal>
    </div>
  )
}
