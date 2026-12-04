import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  Info,
  Send,
  Sparkles,
  Users,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '@/api/client'
import { oportunidadesApi } from '@/api/endpoints'
import { useAutenticacao } from '@/auth/AuthContext'
import { CompatibilidadeBreakdown } from '@/components/oportunidades/CompatibilidadeBreakdown'
import {
  FaixaCompatibilidadeBadge,
  StatusOportunidadeBadge,
  TipoOportunidadeBadge,
} from '@/components/dominio/Badges'
import { CopilotPanel } from '@/components/copilot/CopilotPanel'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { Tag } from '@/components/ui/Chip'
import { useToast } from '@/components/ui/Toast'
import { useRequisicao, useTitulo } from '@/hooks/useRequisicao'
import { formatarData, formatarPercentual, pluralizar, textoPrazo } from '@/lib/format'
import { mensagemDeErro } from '@/lib/erros'
import { ROTULOS, rotuloArea, rotuloCurso, rotuloExperiencia, rotuloSlot } from '@/lib/rotulos'
import { cn } from '@/lib/utils'

function CampoRequisito({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{titulo}</dt>
      <dd className="mt-1.5 text-sm text-ink">{children}</dd>
    </div>
  )
}

function ListaTags({ itens, vazio = 'Sem exigência' }: { itens: string[]; vazio?: string }) {
  if (itens.length === 0) return <span className="text-sm text-slate-500">{vazio}</span>
  return (
    <div className="flex flex-wrap gap-1.5">
      {itens.map((item) => (
        <Tag key={item}>{item}</Tag>
      ))}
    </div>
  )
}

export function OportunidadePage() {
  useTitulo('Detalhes da oportunidade')
  const { id = '' } = useParams()
  const { usuario, perfil } = useAutenticacao()
  const toast = useToast()
  const [copilotAberto, setCopilotAberto] = useState(false)
  const [modalInscricao, setModalInscricao] = useState(false)
  const [enviandoInscricao, setEnviandoInscricao] = useState(false)
  const [erroInscricao, setErroInscricao] = useState<string | null>(null)
  const [erroInscricaoCodigo, setErroInscricaoCodigo] = useState<string | null>(null)

  const consulta = useRequisicao(() => oportunidadesApi.detalhe(id), [id], { ativo: Boolean(id) })
  const detalhe = consulta.dados

  const inscrever = async () => {
    if (!detalhe) return
    setEnviandoInscricao(true)
    setErroInscricao(null)
    setErroInscricaoCodigo(null)
    try {
      await oportunidadesApi.inscrever(detalhe.id)
      consulta.setDados((atual) => (atual ? { ...atual, jaInscrito: true } : atual))
      setModalInscricao(false)
      toast.sucesso(
        'Sua inscrição foi enviada. Acompanhe o status em “Minhas inscrições”.',
        'Inscrição enviada',
      )
    } catch (falha) {
      setErroInscricao(mensagemDeErro(falha))
      setErroInscricaoCodigo(falha instanceof ApiError ? falha.codigo : null)
    } finally {
      setEnviandoInscricao(false)
    }
  }

  if (!id) {
    return (
      <EmptyState
        icone={Info}
        titulo="Oportunidade não encontrada"
        descricao="O identificador informado é inválido."
        acao={
          <Link
            to="/buscar"
            className="inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            Buscar oportunidades
          </Link>
        }
      />
    )
  }

  if (consulta.carregando) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-56 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  if (consulta.erro || !detalhe) {
    return (
      <div className="space-y-4">
        <EmptyState
          icone={Info}
          titulo="Não foi possível abrir a oportunidade"
          descricao={consulta.erro ?? 'Oportunidade não encontrada.'}
          acao={
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="secondary" onClick={consulta.recarregar}>
                Tentar novamente
              </Button>
              <Link
                to="/buscar"
                className="inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                Voltar para a busca
              </Link>
            </div>
          }
        />
      </div>
    )
  }

  const { requisitos, compatibilidade } = detalhe
  const ehAluno = usuario?.role === 'ALUNO'
  const ehCarreira = detalhe.tipo === 'CARREIRA'
  const periodoTexto =
    requisitos.periodoMin !== null || requisitos.periodoMax !== null
      ? `${requisitos.periodoMin ?? 1}º ao ${requisitos.periodoMax ?? 12}º período`
      : 'Qualquer período'

  return (
    <div>
      <PageHeader
        voltarPara="/buscar"
        titulo={detalhe.titulo}
        descricao={`Responsável: ${detalhe.responsavelNome}`}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-4">
          <Card>
            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <TipoOportunidadeBadge tipo={detalhe.tipo} />
                <StatusOportunidadeBadge status={detalhe.status} />
                {detalhe.versaoHomologada === false && (
                  <span className="text-xs text-slate-500">Versão em revalidação</span>
                )}
                {compatibilidade && (
                  <span className="ml-auto">
                    <FaixaCompatibilidadeBadge
                      faixa={compatibilidade.faixa}
                      percentual={compatibilidade.percentual}
                    />
                  </span>
                )}
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <CampoRequisito titulo="Prazo de inscrição">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    {formatarData(detalhe.prazoInscricao)}
                  </span>
                  <span
                    className={cn(
                      'mt-1 block text-xs',
                      detalhe.encerramentoIminente
                        ? 'font-semibold text-amber-700'
                        : 'text-slate-500',
                    )}
                  >
                    {textoPrazo(detalhe.prazoInscricao)}
                  </span>
                </CampoRequisito>
                <CampoRequisito titulo="Vagas">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    {pluralizar(detalhe.vagas, 'vaga', 'vagas')}
                  </span>
                </CampoRequisito>
                <CampoRequisito titulo="Inscrições">
                  <span
                    className={cn(
                      'font-medium',
                      detalhe.inscricaoAberta ? 'text-emerald-700' : 'text-slate-500',
                    )}
                  >
                    {detalhe.inscricaoAberta ? 'Abertas' : 'Encerradas'}
                  </span>
                </CampoRequisito>
              </dl>
            </div>
          </Card>

          <Card>
            <CardHeader titulo="Sobre a oportunidade" />
            <div className="p-4 sm:p-5">
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {detalhe.descricao}
              </p>
              {detalhe.parecerCopex && (
                <Alert tom="aviso" titulo="Parecer do COPEX" className="mt-4">
                  {detalhe.parecerCopex}
                </Alert>
              )}
              {detalhe.editalUrl && (
                <a
                  href={detalhe.editalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-medium text-brand-700 shadow-sm transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Abrir edital
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </Card>

          {ehCarreira && (
            <Alert tom="info" titulo="Candidatura externa">
              <p className="whitespace-pre-line">
                {detalhe.orientacoesCandidaturaExterna?.trim() ||
                  'Esta oportunidade é do Setor de Carreiras e a candidatura acontece fora do UniHub. Consulte o edital e os canais oficiais.'}
              </p>
              {detalhe.editalUrl && (
                <a
                  href={detalhe.editalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  Como se candidatar
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </Alert>
          )}

          <Card>
            <CardHeader
              titulo="Requisitos da vaga"
              descricao="Critérios usados no cálculo de compatibilidade."
            />
            <div className="p-4 sm:p-5">
              <dl className="grid gap-5 sm:grid-cols-2">
                <CampoRequisito titulo="Cursos elegíveis">
                  <ListaTags
                    itens={requisitos.cursosElegiveis.map(rotuloCurso)}
                    vazio="Todos os cursos"
                  />
                </CampoRequisito>
                <CampoRequisito titulo="Habilidades exigidas">
                  <ListaTags itens={requisitos.habilidadesExigidas} />
                </CampoRequisito>
                <CampoRequisito titulo="Áreas / eixos">
                  <ListaTags itens={requisitos.areasEixos.map(rotuloArea)} />
                </CampoRequisito>
                <CampoRequisito titulo="Período">
                  <span>{periodoTexto}</span>
                </CampoRequisito>
                <CampoRequisito titulo="Horários exigidos">
                  <ListaTags
                    itens={requisitos.horariosExigidos.map(rotuloSlot)}
                    vazio="Sem exigência"
                  />
                </CampoRequisito>
                <CampoRequisito titulo="Experiências exigidas">
                  <ListaTags
                    itens={requisitos.experienciasExigidas.map(rotuloExperiencia)}
                    vazio="Sem exigência"
                  />
                </CampoRequisito>
              </dl>
            </div>
          </Card>

          {ehAluno && compatibilidade && (
            <CompatibilidadeBreakdown compatibilidade={compatibilidade} />
          )}

          {ehAluno && !compatibilidade && (
            <Alert
              tom="info"
              titulo="Compatibilidade indisponível"
              acao={
                <Link
                  to="/perfil"
                  className="inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  Completar perfil
                </Link>
              }
            >
              Complete seu perfil de aluno para ver o percentual de compatibilidade e o detalhamento
              por critério.
            </Alert>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <div className="space-y-4 p-4 sm:p-5">
              <h2 className="text-base font-semibold tracking-tight text-ink">
                {detalhe.jaInscrito ? 'Sua inscrição' : 'Quer participar?'}
              </h2>

              {!ehAluno && (
                <p className="text-sm text-slate-600">
                  A inscrição é exclusiva para alunos. Este é o detalhe público da oportunidade.
                </p>
              )}

              {ehAluno && !perfil && (
                <Alert tom="aviso" titulo="Perfil incompleto">
                  Você precisa completar o perfil antes de se inscrever.{' '}
                  <Link
                    to="/perfil"
                    className="font-semibold text-brand-700 underline underline-offset-2"
                  >
                    Completar perfil
                  </Link>
                </Alert>
              )}

              {ehAluno && ehCarreira && (
                <p className="text-sm text-slate-600">
                  Para vagas de carreira, a candidatura é feita pelo canal externo indicado na
                  oportunidade — não é necessário se inscrever pelo UniHub.
                </p>
              )}

              {ehAluno && detalhe.jaInscrito && (
                <>
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-800">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                    Inscrição enviada
                  </div>
                  <Link
                    to="/inscricoes"
                    className="flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-medium text-ink shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                  >
                    Ver minhas inscrições
                  </Link>
                </>
              )}

              {ehAluno && !ehCarreira && !detalhe.jaInscrito && (
                <>
                  <Button
                    fullWidth
                    size="lg"
                    onClick={() => setModalInscricao(true)}
                    disabled={!detalhe.inscricaoAberta}
                    leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                  >
                    {detalhe.inscricaoAberta ? 'Inscrever-se' : 'Inscrições encerradas'}
                  </Button>
                  <p className="text-center text-xs text-slate-500">
                    {detalhe.inscricaoAberta
                      ? 'A inscrição é enviada ao responsável pela vaga para avaliação.'
                      : `O prazo encerrou em ${formatarData(detalhe.prazoInscricao)}.`}
                  </p>
                </>
              )}

              {ehAluno && !ehCarreira && detalhe.inscricaoAberta && compatibilidade && (
                <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                  <p className="text-xs text-slate-500">Sua compatibilidade</p>
                  <p className="text-lg font-semibold text-ink">
                    {formatarPercentual(compatibilidade.percentual)}{' '}
                    <span className="text-sm font-normal text-slate-500">
                      · {ROTULOS.faixaCompatibilidade[compatibilidade.faixa]}
                    </span>
                  </p>
                </div>
              )}

              <div className="border-t border-line pt-3">
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => setCopilotAberto(true)}
                  leftIcon={<Sparkles className="h-4 w-4 text-brand-600" aria-hidden="true" />}
                >
                  Tirar dúvidas com o Copilot
                </Button>
              </div>
            </div>
          </Card>

          <Button
            variant="ghost"
            fullWidth
            onClick={() => window.history.back()}
            leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          >
            Voltar
          </Button>
        </aside>
      </div>

      <Modal
        open={modalInscricao}
        onClose={() => {
          if (!enviandoInscricao) setModalInscricao(false)
        }}
        title="Confirmar inscrição"
        description={detalhe.titulo}
        dismissable={!enviandoInscricao}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setModalInscricao(false)}
              disabled={enviandoInscricao}
            >
              Cancelar
            </Button>
            <Button loading={enviandoInscricao} onClick={() => void inscrever()}>
              Confirmar inscrição
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-slate-600">
          <p>
            Ao confirmar, sua inscrição será registrada e enviada ao responsável pela vaga para
            avaliação.
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>Você pode cancelar a inscrição enquanto o resultado não for homologado.</li>
            <li>O percentual de compatibilidade é informativo e não elimina sua candidatura.</li>
            <li>O responsável receberá seu nome, curso, período e turno para avaliação.</li>
          </ul>
          {erroInscricao && (
            <Alert
              tom="erro"
              titulo="Não foi possível concluir a inscrição"
              acao={
                erroInscricaoCodigo === 'PERFIL_INCOMPLETO' ? (
                  <Link
                    to="/perfil"
                    className="inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700"
                  >
                    Completar perfil
                  </Link>
                ) : undefined
              }
            >
              {erroInscricao}
            </Alert>
          )}
        </div>
      </Modal>

      <CopilotPanel
        open={copilotAberto}
        onClose={() => setCopilotAberto(false)}
        oportunidadeId={detalhe.id}
        oportunidadeTitulo={detalhe.titulo}
      />
    </div>
  )
}
