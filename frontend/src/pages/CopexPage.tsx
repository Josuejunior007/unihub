import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileSearch,
  Percent,
  Send,
  TrendingUp,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { copexApi } from '@/api/endpoints'
import type {
  FaixaCompatibilidade,
  OportunidadeResumo,
  TipoOportunidade,
  Usuario,
} from '@/api/types'
import { useAutenticacao } from '@/auth/AuthContext'
import {
  StatusOportunidadeBadge,
  StatusUsuarioBadge,
  TipoOportunidadeBadge,
} from '@/components/dominio/Badges'
import { Alert } from '@/components/ui/Alert'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Skeleton, SkeletonLista } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { Tabs, type TabItem } from '@/components/ui/Tabs'
import { Textarea } from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/Toast'
import { useRequisicao, useTitulo } from '@/hooks/useRequisicao'
import { mensagemDeErro } from '@/lib/erros'
import { formatarData, formatarNumero, formatarPercentual, pluralizar } from '@/lib/format'
import { ROTULOS, rotuloCurso, rotuloTurno } from '@/lib/rotulos'
import { validarJustificativa } from '@/lib/validacao'
import type { TomBadge } from '@/lib/rotulos'

type Aba = 'oportunidades' | 'contas'

type Acao =
  | { tipo: 'aprovar-oportunidade'; oportunidade: OportunidadeResumo }
  | { tipo: 'devolver'; oportunidade: OportunidadeResumo }
  | { tipo: 'aprovar-conta'; conta: Usuario }
  | { tipo: 'rejeitar-conta'; conta: Usuario }

interface BarrasProps {
  titulo: string
  descricao?: string
  itens: Array<{ rotulo: string; total: number; tom?: TomBadge }>
  tomPadrao?: 'brand' | 'accent' | 'success' | 'warning' | 'danger'
}

function Barras({ titulo, descricao, itens, tomPadrao = 'brand' }: BarrasProps) {
  const maximo = Math.max(...itens.map((item) => item.total), 1)
  const tomMap: Record<
    TomBadge,
    'brand' | 'accent' | 'success' | 'warning' | 'danger'
  > = {
    neutral: 'brand',
    brand: 'brand',
    accent: 'accent',
    success: 'success',
    warning: 'warning',
    danger: 'danger',
  }
  return (
    <Card>
      <CardHeader titulo={titulo} descricao={descricao} />
      <div className="space-y-3 p-4 sm:p-5">
        {itens.length === 0 && <p className="text-sm text-slate-500">Sem dados disponíveis.</p>}
        {itens.map((item) => (
          <div key={item.rotulo}>
            <div className="mb-1 flex items-center justify-between gap-3 text-xs">
              <span className="truncate font-medium text-slate-600">{item.rotulo}</span>
              <span className="shrink-0 font-semibold text-slate-700">
                {formatarNumero(item.total)}
              </span>
            </div>
            <ProgressBar
              valor={(item.total / maximo) * 100}
              tom={item.tom ? tomMap[item.tom] : tomPadrao}
              size="sm"
              aria-label={`${item.rotulo}: ${item.total}`}
            />
          </div>
        ))}
      </div>
    </Card>
  )
}

export function CopexPage() {
  useTitulo('Painel COPEX')
  const { usuario } = useAutenticacao()
  const toast = useToast()
  const [aba, setAba] = useState<Aba>('oportunidades')
  const [acao, setAcao] = useState<Acao | null>(null)
  const [justificativa, setJustificativa] = useState('')
  const [erroJustificativa, setErroJustificativa] = useState<string | null>(null)
  const [executando, setExecutando] = useState(false)
  const [erroAcao, setErroAcao] = useState<string | null>(null)

  const pendencias = useRequisicao(() => copexApi.pendencias(), [usuario?.id], {
    ativo: Boolean(usuario),
  })
  const metricas = useRequisicao(() => copexApi.metricas(), [usuario?.id], {
    ativo: Boolean(usuario),
  })

  const abrirAcao = (novaAcao: Acao) => {
    setAcao(novaAcao)
    setJustificativa('')
    setErroJustificativa(null)
    setErroAcao(null)
  }

  const executar = async () => {
    if (!acao) return
    const precisaJustificativa = acao.tipo === 'devolver' || acao.tipo === 'rejeitar-conta'
    if (precisaJustificativa) {
      const erro = validarJustificativa(justificativa, 15)
      setErroJustificativa(erro)
      if (erro) return
    }

    setExecutando(true)
    setErroAcao(null)
    try {
      if (acao.tipo === 'aprovar-oportunidade') {
        await copexApi.aprovarOportunidade(acao.oportunidade.id)
        pendencias.setDados((atual) =>
          atual
            ? {
                ...atual,
                oportunidades: atual.oportunidades.filter(
                  (item) => item.id !== acao.oportunidade.id,
                ),
              }
            : atual,
        )
        toast.sucesso('A oportunidade foi homologada e publicada.', 'Vaga aprovada')
        metricas.recarregar()
      } else if (acao.tipo === 'devolver') {
        await copexApi.devolverOportunidade(acao.oportunidade.id, {
          justificativa: justificativa.trim(),
        })
        pendencias.setDados((atual) =>
          atual
            ? {
                ...atual,
                oportunidades: atual.oportunidades.filter(
                  (item) => item.id !== acao.oportunidade.id,
                ),
              }
            : atual,
        )
        toast.info('A vaga foi devolvida ao autor com o parecer.', 'Vaga devolvida')
      } else if (acao.tipo === 'aprovar-conta') {
        await copexApi.aprovarConta(acao.conta.id)
        pendencias.setDados((atual) =>
          atual
            ? { ...atual, contas: atual.contas.filter((item) => item.id !== acao.conta.id) }
            : atual,
        )
        toast.sucesso(`${acao.conta.nomeCompleto} agora pode acessar o UniHub.`, 'Conta aprovada')
      } else {
        await copexApi.rejeitarConta(acao.conta.id, { justificativa: justificativa.trim() })
        pendencias.setDados((atual) =>
          atual
            ? { ...atual, contas: atual.contas.filter((item) => item.id !== acao.conta.id) }
            : atual,
        )
        toast.info('A conta foi rejeitada com a justificativa enviada.', 'Conta rejeitada')
      }
      setAcao(null)
    } catch (falha) {
      setErroAcao(mensagemDeErro(falha))
    } finally {
      setExecutando(false)
    }
  }

  const oportunidadesEmAnalise = pendencias.dados?.oportunidades ?? []
  const contasPendentes = pendencias.dados?.contas ?? []
  const dadosMetricas = metricas.dados

  const itensTipo = Object.entries(dadosMetricas?.inscricoesPorTipo ?? {})
    .map(([chave, total]) => ({
      rotulo: ROTULOS.tipoOportunidade[chave as TipoOportunidade] ?? chave,
      total: total ?? 0,
    }))
    .filter((item) => item.total > 0)

  const itensCurso = (dadosMetricas?.distribuicaoPorCurso ?? []).map((item) => ({
    rotulo: rotuloCurso(item.chave),
    total: item.total,
  }))

  const itensTurno = (dadosMetricas?.distribuicaoPorTurno ?? []).map((item) => ({
    rotulo: rotuloTurno(item.chave),
    total: item.total,
  }))

  const itensFaixa = (dadosMetricas?.distribuicaoCompatibilidade ?? []).map((item) => ({
    rotulo: ROTULOS.faixaCompatibilidade[item.faixa as FaixaCompatibilidade] ?? item.faixa,
    total: item.total,
    tom:
      item.faixa === 'ALTA'
        ? ('success' as TomBadge)
        : item.faixa === 'MEDIA'
          ? ('warning' as TomBadge)
          : ('danger' as TomBadge),
  }))

  const abas: TabItem[] = [
    {
      id: 'oportunidades',
      label: 'Oportunidades em análise',
      count: oportunidadesEmAnalise.length,
    },
    { id: 'contas', label: 'Contas pendentes', count: contasPendentes.length },
  ]

  const precisaJustificativa = acao?.tipo === 'devolver' || acao?.tipo === 'rejeitar-conta'

  return (
    <div>
      <PageHeader
        titulo="Painel COPEX"
        descricao="Homologue oportunidades, aprove contas institucionais e acompanhe as métricas da plataforma."
      />

      <div className="mb-8 space-y-4">
        {metricas.carregando && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, indice) => (
              <Skeleton key={indice} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
        )}

        {!metricas.carregando && metricas.erro && (
          <Alert
            tom="erro"
            titulo="Não foi possível carregar as métricas"
            acao={
              <Button variant="secondary" size="sm" onClick={metricas.recarregar}>
                Tentar novamente
              </Button>
            }
          >
            {metricas.erro}
          </Alert>
        )}

        {dadosMetricas && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard
                titulo="Alunos ativos"
                valor={formatarNumero(dadosMetricas.totalAlunosAtivos)}
                icone={Users}
                tom="brand"
              />
              <StatCard
                titulo="Vagas publicadas"
                valor={formatarNumero(dadosMetricas.totalVagasPublicadas)}
                icone={FileSearch}
                tom="success"
              />
              <StatCard
                titulo="Inscrições"
                valor={formatarNumero(dadosMetricas.totalInscricoes)}
                icone={ClipboardCheck}
                tom="accent"
              />
              <StatCard
                titulo="Taxa de conversão"
                valor={formatarPercentual(dadosMetricas.taxaConversaoPercentual)}
                descricao="Inscrições ÷ alunos ativos"
                icone={Percent}
                tom="brand"
              />
              <StatCard
                titulo="Cancelamentos"
                valor={formatarNumero(dadosMetricas.totalCancelamentos)}
                icone={XCircle}
                tom="danger"
              />
              <StatCard
                titulo="Acessos registrados"
                valor={formatarNumero(dadosMetricas.totalAcessos)}
                icone={Activity}
                tom="neutral"
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Barras
                titulo="Inscrições por tipo"
                descricao="Distribuição das inscrições por tipo de oportunidade."
                itens={itensTipo}
                tomPadrao="brand"
              />
              <Barras
                titulo="Faixas de compatibilidade"
                descricao="Inscrições por faixa de compatibilidade calculada."
                itens={itensFaixa}
              />
              <Barras
                titulo="Distribuição por curso"
                descricao="Inscrições por curso do aluno."
                itens={itensCurso}
                tomPadrao="accent"
              />
              <Barras
                titulo="Distribuição por turno"
                descricao="Inscrições por turno do aluno."
                itens={itensTurno}
                tomPadrao="success"
              />
            </div>
          </>
        )}
      </div>

      <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold tracking-tight text-ink">
        <TrendingUp className="h-5 w-5 text-brand-600" aria-hidden="true" />
        Fila de homologação
      </h2>

      <Tabs items={abas} value={aba} onChange={(id) => setAba(id as Aba)} idBase="copex" />

      {aba === 'oportunidades' && (
        <div
          role="tabpanel"
          id="copex-painel-oportunidades"
          aria-labelledby="copex-tab-oportunidades"
          className="mt-4"
        >
          {pendencias.carregando && <SkeletonLista itens={2} />}

          {!pendencias.carregando && pendencias.erro && (
            <Alert
              tom="erro"
              titulo="Não foi possível carregar as pendências"
              acao={
                <Button variant="secondary" size="sm" onClick={pendencias.recarregar}>
                  Tentar novamente
                </Button>
              }
            >
              {pendencias.erro}
            </Alert>
          )}

          {!pendencias.carregando &&
            !pendencias.erro &&
            oportunidadesEmAnalise.length === 0 && (
              <EmptyState
                icone={CheckCircle2}
                titulo="Nenhuma vaga aguardando análise"
                descricao="Quando um professor ou o setor de carreiras enviar uma oportunidade, ela aparecerá aqui."
              />
            )}

          {!pendencias.carregando &&
            !pendencias.erro &&
            oportunidadesEmAnalise.length > 0 && (
              <ul className="space-y-3">
                {oportunidadesEmAnalise.map((oportunidade) => (
                  <li key={oportunidade.id}>
                    <Card>
                      <div className="p-4 sm:p-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <TipoOportunidadeBadge tipo={oportunidade.tipo} />
                          <StatusOportunidadeBadge status={oportunidade.status} />
                        </div>
                        <h3 className="mt-2 text-base font-semibold tracking-tight text-ink">
                          {oportunidade.titulo}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          Responsável: {oportunidade.responsavelNome}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Prazo: {formatarData(oportunidade.prazoInscricao)} ·{' '}
                          {pluralizar(oportunidade.vagas, 'vaga', 'vagas')} ·{' '}
                          {oportunidade.cursosElegiveis.length > 0
                            ? oportunidade.cursosElegiveis.map(rotuloCurso).join(' · ')
                            : 'Todos os cursos'}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
                          <Link
                            to={`/oportunidades/${oportunidade.id}`}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            Analisar
                          </Link>
                          <Button
                            size="sm"
                            onClick={() =>
                              abrirAcao({ tipo: 'aprovar-oportunidade', oportunidade })
                            }
                            leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                          >
                            Aprovar e publicar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-amber-700 hover:bg-amber-50"
                            onClick={() => abrirAcao({ tipo: 'devolver', oportunidade })}
                            leftIcon={<XCircle className="h-4 w-4" aria-hidden="true" />}
                          >
                            Devolver
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
        </div>
      )}

      {aba === 'contas' && (
        <div
          role="tabpanel"
          id="copex-painel-contas"
          aria-labelledby="copex-tab-contas"
          className="mt-4"
        >
          {pendencias.carregando && <SkeletonLista itens={2} />}

          {!pendencias.carregando &&
            !pendencias.erro &&
            contasPendentes.length === 0 && (
              <EmptyState
                icone={UserCheck}
                titulo="Nenhuma conta pendente"
                descricao="Contas de professores e do setor de carreiras aguardando aprovação aparecerão aqui."
              />
            )}

          {!pendencias.carregando &&
            !pendencias.erro &&
            contasPendentes.length > 0 && (
              <ul className="space-y-3">
                {contasPendentes.map((conta) => (
                  <li key={conta.id}>
                    <Card>
                      <div className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
                        <div className="flex min-w-0 items-start gap-3">
                          <Avatar nome={conta.nomeCompleto} size="lg" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">
                              {conta.nomeCompleto}
                            </p>
                            <p className="truncate text-xs text-slate-500">{conta.email}</p>
                            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-medium text-brand-700">
                                {ROTULOS.role[conta.role]}
                              </span>
                              <span>CPF: {conta.cpfMascarado}</span>
                              <StatusUsuarioBadge status={conta.status} />
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              Cadastro em {formatarData(conta.criadoEm)}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                            onClick={() => abrirAcao({ tipo: 'rejeitar-conta', conta })}
                            leftIcon={<XCircle className="h-4 w-4" aria-hidden="true" />}
                          >
                            Rejeitar
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => abrirAcao({ tipo: 'aprovar-conta', conta })}
                            leftIcon={<UserCheck className="h-4 w-4" aria-hidden="true" />}
                          >
                            Aprovar
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
        </div>
      )}

      <Modal
        open={Boolean(acao)}
        onClose={() => {
          if (!executando) setAcao(null)
        }}
        title={
          acao?.tipo === 'aprovar-oportunidade'
            ? 'Aprovar e publicar oportunidade'
            : acao?.tipo === 'devolver'
              ? 'Devolver oportunidade ao autor'
              : acao?.tipo === 'aprovar-conta'
                ? 'Aprovar conta'
                : 'Rejeitar conta'
        }
        description={
          acao?.tipo === 'aprovar-oportunidade' || acao?.tipo === 'devolver'
            ? acao.oportunidade.titulo
            : acao?.conta.nomeCompleto
        }
        dismissable={!executando}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAcao(null)} disabled={executando}>
              Cancelar
            </Button>
            <Button
              variant={
                acao?.tipo === 'devolver' || acao?.tipo === 'rejeitar-conta'
                  ? 'danger'
                  : 'primary'
              }
              loading={executando}
              onClick={() => void executar()}
              leftIcon={
                precisaJustificativa ? (
                  <Send className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                )
              }
            >
              {acao?.tipo === 'aprovar-oportunidade'
                ? 'Aprovar e publicar'
                : acao?.tipo === 'devolver'
                  ? 'Confirmar devolução'
                  : acao?.tipo === 'aprovar-conta'
                    ? 'Aprovar conta'
                    : 'Rejeitar conta'}
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-slate-600">
          {acao?.tipo === 'aprovar-oportunidade' && (
            <>
              <p>
                A vaga será publicada imediatamente e notificações serão enviadas aos alunos com
                compatibilidade igual ou superior a 60%.
              </p>
              <p>A versão homologada fica registrada para consulta e revisões futuras.</p>
            </>
          )}
          {acao?.tipo === 'devolver' && (
            <p>
              Explique ao autor o que precisa ser ajustado. A vaga volta com status{' '}
              <strong className="font-semibold text-ink">Devolvida</strong> e o parecer fica
              visível para ele.
            </p>
          )}
          {acao?.tipo === 'aprovar-conta' && (
            <p>
              A conta poderá acessar a plataforma imediatamente com o perfil{' '}
              <strong className="font-semibold text-ink">{ROTULOS.role[acao.conta.role]}</strong>.
            </p>
          )}
          {acao?.tipo === 'rejeitar-conta' && (
            <p>
              A conta ficará com status <strong className="font-semibold text-ink">Rejeitado</strong>{' '}
              e o usuário não conseguirá entrar. Informe o motivo.
            </p>
          )}

          {precisaJustificativa && (
            <Textarea
              label="Justificativa"
              value={justificativa}
              onChange={(evento) => {
                setJustificativa(evento.target.value)
                setErroJustificativa(null)
              }}
              error={erroJustificativa}
              hint={`${justificativa.trim().length} caracteres (mínimo 15)`}
              placeholder="Ex.: ajustar o prazo de inscrições e o quantitativo de vagas."
              rows={4}
              obrigatorio
            />
          )}

          {erroAcao && (
            <Alert tom="erro" titulo="Não foi possível concluir a ação">
              {erroAcao}
            </Alert>
          )}
        </div>
      </Modal>
    </div>
  )
}
