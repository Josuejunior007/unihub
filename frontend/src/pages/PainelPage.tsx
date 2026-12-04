import {
  CalendarDays,
  CheckCircle2,
  Eye,
  FileEdit,
  LayoutDashboard,
  Plus,
  RefreshCw,
  Send,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { oportunidadesApi } from '@/api/endpoints'
import type {
  OportunidadeDetalhe,
  OportunidadeResumo,
  StatusOportunidade,
} from '@/api/types'
import { useAutenticacao } from '@/auth/AuthContext'
import { InscritosModal } from '@/components/painel/InscritosModal'
import { OportunidadeFormModal } from '@/components/painel/OportunidadeFormModal'
import { StatusOportunidadeBadge, TipoOportunidadeBadge } from '@/components/dominio/Badges'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { SkeletonLista } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/Toast'
import { useRequisicao, useTitulo } from '@/hooks/useRequisicao'
import { mensagemDeErro } from '@/lib/erros'
import { formatarData, pluralizar, textoPrazo } from '@/lib/format'
import { rotuloCurso } from '@/lib/rotulos'

const ORDEM_STATUS: StatusOportunidade[] = [
  'DEVOLVIDA',
  'RASCUNHO',
  'EM_ANALISE',
  'PUBLICADA',
  'ENCERRADA',
]

const DESCRICAO_STATUS: Record<StatusOportunidade, string> = {
  DEVOLVIDA: 'Devolvidas pelo COPEX — ajuste e reenvie',
  RASCUNHO: 'Rascunhos ainda não enviados',
  EM_ANALISE: 'Aguardando homologação do COPEX',
  PUBLICADA: 'Visíveis para os alunos',
  ENCERRADA: 'Fora do ar / prazo encerrado',
}

type AcaoConfirmada = { tipo: 'submeter' | 'encerrar'; oportunidade: OportunidadeResumo }

function resumoDe(detalhe: OportunidadeDetalhe): OportunidadeResumo {
  return {
    id: detalhe.id,
    tipo: detalhe.tipo,
    titulo: detalhe.titulo,
    responsavelNome: detalhe.responsavelNome,
    cursosElegiveis: detalhe.cursosElegiveis ?? detalhe.requisitos.cursosElegiveis,
    prazoInscricao: detalhe.prazoInscricao,
    vagas: detalhe.vagas,
    status: detalhe.status,
    inscricaoAberta: detalhe.inscricaoAberta,
    encerramentoIminente: detalhe.encerramentoIminente,
    compatibilidade: detalhe.compatibilidade,
  }
}

export function PainelPage() {
  useTitulo('Painel de vagas')
  const { usuario } = useAutenticacao()
  const toast = useToast()
  const consulta = useRequisicao(() => oportunidadesApi.minhas(), [usuario?.id], {
    ativo: Boolean(usuario),
  })

  const [formAberto, setFormAberto] = useState(false)
  const [oportunidadeEditando, setOportunidadeEditando] = useState<OportunidadeDetalhe | null>(null)
  const [carregandoEdicao, setCarregandoEdicao] = useState<string | null>(null)
  const [inscritos, setInscritos] = useState<OportunidadeResumo | null>(null)
  const [confirmacao, setConfirmacao] = useState<AcaoConfirmada | null>(null)
  const [executando, setExecutando] = useState(false)
  const [erroAcao, setErroAcao] = useState<string | null>(null)

  const atualizarNaLista = (detalhe: OportunidadeDetalhe) => {
    const resumo = resumoDe(detalhe)
    consulta.setDados((atual) => {
      if (!atual) return [resumo]
      return atual.some((item) => item.id === resumo.id)
        ? atual.map((item) => (item.id === resumo.id ? resumo : item))
        : [resumo, ...atual]
    })
  }

  const abrirNova = () => {
    setOportunidadeEditando(null)
    setFormAberto(true)
  }

  const abrirEdicao = async (oportunidade: OportunidadeResumo) => {
    setCarregandoEdicao(oportunidade.id)
    try {
      const detalhe = await oportunidadesApi.detalhe(oportunidade.id)
      setOportunidadeEditando(detalhe)
      setFormAberto(true)
    } catch (falha) {
      toast.erro(mensagemDeErro(falha), 'Não foi possível abrir a vaga')
    } finally {
      setCarregandoEdicao(null)
    }
  }

  const executarAcao = async () => {
    if (!confirmacao) return
    setExecutando(true)
    setErroAcao(null)
    try {
      const detalhe =
        confirmacao.tipo === 'submeter'
          ? await oportunidadesApi.submeter(confirmacao.oportunidade.id)
          : await oportunidadesApi.encerrar(confirmacao.oportunidade.id)
      atualizarNaLista(detalhe)
      toast.sucesso(
        confirmacao.tipo === 'submeter'
          ? 'A vaga foi enviada ao COPEX e está em análise.'
          : 'As inscrições desta vaga foram encerradas.',
        confirmacao.tipo === 'submeter' ? 'Enviada ao COPEX' : 'Oportunidade encerrada',
      )
      setConfirmacao(null)
    } catch (falha) {
      setErroAcao(mensagemDeErro(falha))
    } finally {
      setExecutando(false)
    }
  }

  const oportunidades = consulta.dados ?? []
  const grupos = ORDEM_STATUS.map((status) => ({
    status,
    itens: oportunidades.filter((item) => item.status === status),
  })).filter((grupo) => grupo.itens.length > 0)

  return (
    <div>
      <PageHeader
        titulo="Painel de vagas"
        descricao="Crie oportunidades, envie para homologação do COPEX e avalie os inscritos."
        acao={
          <Button onClick={abrirNova} leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
            Nova oportunidade
          </Button>
        }
      />

      {consulta.carregando && <SkeletonLista itens={4} />}

      {!consulta.carregando && consulta.erro && (
        <Alert
          tom="erro"
          titulo="Não foi possível carregar suas vagas"
          acao={
            <Button variant="secondary" size="sm" onClick={consulta.recarregar}>
              Tentar novamente
            </Button>
          }
        >
          {consulta.erro}
        </Alert>
      )}

      {!consulta.carregando && !consulta.erro && oportunidades.length === 0 && (
        <EmptyState
          icone={LayoutDashboard}
          titulo="Você ainda não criou oportunidades"
          descricao="Cadastre uma monitoria, projeto de extensão, iniciação científica ou vaga de carreira."
          acao={<Button onClick={abrirNova}>Criar primeira oportunidade</Button>}
        />
      )}

      {!consulta.carregando && !consulta.erro && oportunidades.length > 0 && (
        <div className="space-y-8">
          {grupos.map((grupo) => (
            <section key={grupo.status} aria-labelledby={`grupo-${grupo.status}`}>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <h2
                  id={`grupo-${grupo.status}`}
                  className="text-base font-semibold tracking-tight text-ink"
                >
                  {DESCRICAO_STATUS[grupo.status]}
                </h2>
                <StatusOportunidadeBadge status={grupo.status} />
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  {grupo.itens.length}
                </span>
              </div>

              <ul className="space-y-3">
                {grupo.itens.map((oportunidade) => {
                  const editavel = ['RASCUNHO', 'DEVOLVIDA', 'PUBLICADA'].includes(
                    oportunidade.status,
                  )
                  const podeSubmeter = ['RASCUNHO', 'DEVOLVIDA'].includes(oportunidade.status)
                  const podeEncerrar = oportunidade.status === 'PUBLICADA'
                  const ehCarreira = oportunidade.tipo === 'CARREIRA'
                  return (
                    <li key={oportunidade.id}>
                      <Card>
                        <div className="p-4 sm:p-5">
                          <div className="flex flex-wrap items-center gap-2">
                            <TipoOportunidadeBadge tipo={oportunidade.tipo} />
                            <StatusOportunidadeBadge status={oportunidade.status} />
                            {oportunidade.encerramentoIminente && (
                              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
                                Encerrando em breve
                              </span>
                            )}
                          </div>

                          <h3 className="mt-2 text-base font-semibold tracking-tight text-ink">
                            <Link
                              to={`/oportunidades/${oportunidade.id}`}
                              className="rounded transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                            >
                              {oportunidade.titulo}
                            </Link>
                          </h3>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                              {formatarData(oportunidade.prazoInscricao)} ·{' '}
                              {textoPrazo(oportunidade.prazoInscricao)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="h-3.5 w-3.5" aria-hidden="true" />
                              {pluralizar(oportunidade.vagas, 'vaga', 'vagas')}
                            </span>
                            <span>
                              {oportunidade.cursosElegiveis.length > 0
                                ? oportunidade.cursosElegiveis.map(rotuloCurso).join(' · ')
                                : 'Todos os cursos'}
                            </span>
                          </div>

                          {oportunidade.status === 'DEVOLVIDA' && (
                            <Alert tom="aviso" className="mt-3">
                              O COPEX devolveu esta vaga. Abra os detalhes para ler o parecer, ajuste
                              e reenvie.
                            </Alert>
                          )}

                          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
                            <Link
                              to={`/oportunidades/${oportunidade.id}`}
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                              Detalhes
                            </Link>

                            {editavel && (
                              <Button
                                variant="secondary"
                                size="sm"
                                loading={carregandoEdicao === oportunidade.id}
                                onClick={() => void abrirEdicao(oportunidade)}
                                leftIcon={<FileEdit className="h-4 w-4" aria-hidden="true" />}
                              >
                                Editar
                              </Button>
                            )}

                            {podeSubmeter && (
                              <Button
                                size="sm"
                                onClick={() => {
                                  setErroAcao(null)
                                  setConfirmacao({ tipo: 'submeter', oportunidade })
                                }}
                                leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                              >
                                Enviar ao COPEX
                              </Button>
                            )}

                            {podeEncerrar && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                onClick={() => {
                                  setErroAcao(null)
                                  setConfirmacao({ tipo: 'encerrar', oportunidade })
                                }}
                                leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                              >
                                Encerrar
                              </Button>
                            )}

                            {!ehCarreira && oportunidade.status !== 'RASCUNHO' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setInscritos(oportunidade)}
                                leftIcon={<Users className="h-4 w-4" aria-hidden="true" />}
                              >
                                Inscritos
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}

          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={consulta.recarregar}
              leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
            >
              Atualizar lista
            </Button>
          </div>
        </div>
      )}

      <OportunidadeFormModal
        open={formAberto}
        onClose={() => setFormAberto(false)}
        oportunidade={oportunidadeEditando}
        onSalvo={atualizarNaLista}
      />

      <InscritosModal
        open={Boolean(inscritos)}
        onClose={() => setInscritos(null)}
        oportunidade={inscritos}
      />

      <Modal
        open={Boolean(confirmacao)}
        onClose={() => {
          if (!executando) setConfirmacao(null)
        }}
        title={
          confirmacao?.tipo === 'submeter' ? 'Enviar ao COPEX' : 'Encerrar oportunidade'
        }
        description={confirmacao?.oportunidade.titulo}
        dismissable={!executando}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setConfirmacao(null)}
              disabled={executando}
            >
              Cancelar
            </Button>
            <Button
              variant={confirmacao?.tipo === 'encerrar' ? 'danger' : 'primary'}
              loading={executando}
              onClick={() => void executarAcao()}
            >
              {confirmacao?.tipo === 'submeter' ? 'Confirmar envio' : 'Confirmar encerramento'}
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-slate-600">
          {confirmacao?.tipo === 'submeter' ? (
            <>
              <p>
                A oportunidade será enviada ao COPEX para homologação. Após a aprovação, ela será
                publicada e os alunos compatíveis serão notificados.
              </p>
              <p>Enquanto estiver em análise, não será possível editar a vaga.</p>
            </>
          ) : (
            <>
              <p>
                Ao encerrar, as inscrições serão fechadas imediatamente e a oportunidade deixará de
                aparecer nas buscas dos alunos.
              </p>
              <p className="font-medium text-red-700">Esta ação não pode ser desfeita.</p>
            </>
          )}
          {erroAcao && (
            <Alert tom="erro" titulo="Não foi possível concluir">
              {erroAcao}
            </Alert>
          )}
        </div>
      </Modal>
    </div>
  )
}
