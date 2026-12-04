import {
  ArrowRight,
  Bell,
  ClipboardList,
  Compass,
  GraduationCap,
  Search,
  Sparkles,
  Target,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { oportunidadesApi } from '@/api/endpoints'
import type { OportunidadeResumo } from '@/api/types'
import { useAutenticacao } from '@/auth/AuthContext'
import { CopilotPanel } from '@/components/copilot/CopilotPanel'
import { OportunidadeCard } from '@/components/oportunidades/OportunidadeCard'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { SkeletonLista } from '@/components/ui/Skeleton'
import { Tag } from '@/components/ui/Chip'
import { useRequisicao, useTitulo } from '@/hooks/useRequisicao'
import { formatarData, iniciais, nomeCurto } from '@/lib/format'
import { ROTULOS, rotuloCurso } from '@/lib/rotulos'

const ATALHOS = [
  {
    para: '/buscar',
    rotulo: 'Buscar oportunidades',
    descricao: 'Filtre por tipo, curso e prazo',
    icone: Search,
  },
  {
    para: '/inscricoes',
    rotulo: 'Minhas inscrições',
    descricao: 'Acompanhe status e resultados',
    icone: ClipboardList,
  },
  {
    para: '/notificacoes',
    rotulo: 'Notificações',
    descricao: 'Avisos de prazos e avaliações',
    icone: Bell,
  },
]

export function HomePage() {
  useTitulo('Início')
  const { usuario, perfil } = useAutenticacao()
  const [copilotAberto, setCopilotAberto] = useState(false)

  const recomendadas = useRequisicao(
    () => oportunidadesApi.recomendadas(6),
    [usuario?.id],
    { ativo: Boolean(usuario) },
  )

  const encerrando = useRequisicao(
    () => oportunidadesApi.listar({ size: 20 }),
    [usuario?.id],
    { ativo: Boolean(usuario) },
  )

  if (!usuario) return null

  const proximasDoFim: OportunidadeResumo[] = (encerrando.dados?.content ?? [])
    .filter((item) => item.encerramentoIminente && item.inscricaoAberta)
    .slice(0, 4)

  const hoje = useMemo(
    () =>
      new Date().toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    [],
  )

  return (
    <div className="space-y-8">
      {!perfil && (
        <Alert
          tom="aviso"
          titulo="Complete seu perfil para receber recomendações"
          acao={
            <Link
              to="/perfil"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-amber-600 px-4 text-sm font-medium text-white transition-colors hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
            >
              Completar perfil agora
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        >
          Informe curso, período, habilidades e horários para que o UniHub calcule a
          compatibilidade das oportunidades com o seu perfil. Você pode navegar normalmente
          enquanto isso.
        </Alert>
      )}

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="bg-gradient-to-br from-brand-600 to-brand-800 text-white">
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wide text-brand-200">{hoje}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Olá, {nomeCurto(usuario.nomeCompleto)}! 👋
            </h1>
            <p className="mt-2 max-w-lg text-sm text-brand-100">
              Encontre monitorias, projetos de extensão, iniciação científica e vagas de carreira
              alinhadas ao seu perfil acadêmico.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to="/buscar"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-700"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                Explorar oportunidades
              </Link>
              <Link
                to="/perfil"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/40 px-4 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-700"
              >
                {perfil ? 'Editar perfil' : 'Criar perfil'}
              </Link>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            titulo="Seu perfil"
            descricao={perfil ? `Atualizado em ${formatarData(perfil.atualizadoEm)}` : 'Ainda não preenchido'}
            icone={<GraduationCap className="h-5 w-5" aria-hidden="true" />}
            acao={
              <Link
                to="/perfil"
                className="inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-medium text-brand-700 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                {perfil ? 'Editar' : 'Preencher'}
              </Link>
            }
          />
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-lg font-semibold text-brand-700">
                {iniciais(usuario.nomeCompleto)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{usuario.nomeCompleto}</p>
                <p className="text-xs text-slate-500">{ROTULOS.role[usuario.role]}</p>
              </div>
            </div>

            {perfil ? (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  <Tag>{rotuloCurso(perfil.curso)}</Tag>
                  <Tag>{`${perfil.periodo}º período`}</Tag>
                  <Tag>{ROTULOS.turno[perfil.turno]}</Tag>
                </div>
                {perfil.habilidades.length > 0 && (
                  <div>
                    <p className="mb-1 text-xs font-medium text-slate-500">Habilidades</p>
                    <div className="flex flex-wrap gap-1.5">
                      {perfil.habilidades.slice(0, 5).map((habilidade) => (
                        <Tag key={habilidade}>{habilidade}</Tag>
                      ))}
                      {perfil.habilidades.length > 5 && (
                        <Tag>+{perfil.habilidades.length - 5}</Tag>
                      )}
                    </div>
                  </div>
                )}
                {perfil.areasInteresse.length > 0 && (
                  <p className="text-xs text-slate-500">
                    Interesses: {perfil.areasInteresse.map((area) => ROTULOS.areaInteresse[area]).join(' · ')}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">
                Complete o perfil para ver a compatibilidade das vagas e receber recomendações
                personalizadas.
              </p>
            )}
          </div>
        </Card>
      </section>

      <section aria-labelledby="atalhos-titulo">
        <h2 id="atalhos-titulo" className="sr-only">
          Atalhos
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {ATALHOS.map((atalho) => {
            const Icone = atalho.icone
            return (
              <Link
                key={atalho.para}
                to={atalho.para}
                className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm transition-all hover:border-brand-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icone className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">{atalho.rotulo}</span>
                  <span className="block text-xs text-slate-500">{atalho.descricao}</span>
                </span>
                <ArrowRight
                  className="h-4 w-4 text-slate-300 transition-colors group-hover:text-brand-600"
                  aria-hidden="true"
                />
              </Link>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="recomendadas-titulo">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2
              id="recomendadas-titulo"
              className="flex items-center gap-2 text-lg font-semibold tracking-tight text-ink"
            >
              <Target className="h-5 w-5 text-brand-600" aria-hidden="true" />
              Recomendadas para você
            </h2>
            <p className="text-sm text-slate-500">Ordenadas pela compatibilidade com o seu perfil.</p>
          </div>
          <Link
            to="/buscar"
            className="inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-medium text-brand-700 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            Ver todas
          </Link>
        </div>

        {recomendadas.carregando && <SkeletonLista itens={3} />}

        {!recomendadas.carregando && recomendadas.erro && (
          <Card>
            <Alert
              tom="erro"
              titulo="Não foi possível carregar as recomendações"
              acao={
                <Button variant="secondary" size="sm" onClick={recomendadas.recarregar}>
                  Tentar novamente
                </Button>
              }
            >
              {recomendadas.erro}
            </Alert>
          </Card>
        )}

        {!recomendadas.carregando &&
          !recomendadas.erro &&
          (recomendadas.dados?.length ?? 0) === 0 && (
            <EmptyState
              icone={Compass}
              titulo="Nenhuma recomendação por enquanto"
              descricao={
                perfil
                  ? 'Assim que novas oportunidades compatíveis forem publicadas, elas aparecem aqui.'
                  : 'Complete seu perfil para receber recomendações compatíveis com você.'
              }
              acao={
                <Link
                  to={perfil ? '/buscar' : '/perfil'}
                  className="inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  {perfil ? 'Buscar oportunidades' : 'Completar perfil'}
                </Link>
              }
            />
          )}

        {!recomendadas.carregando && !recomendadas.erro && (recomendadas.dados?.length ?? 0) > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {recomendadas.dados?.map((oportunidade) => (
              <OportunidadeCard key={oportunidade.id} oportunidade={oportunidade} />
            ))}
          </div>
        )}
      </section>

      {(proximasDoFim.length > 0 || encerrando.carregando) && (
        <section aria-labelledby="encerrando-titulo">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2
                id="encerrando-titulo"
                className="text-lg font-semibold tracking-tight text-ink"
              >
                Encerrando em breve
              </h2>
              <p className="text-sm text-slate-500">Inscrições que estão perto do fim do prazo.</p>
            </div>
            <Link
              to="/buscar"
              className="inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-medium text-brand-700 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              Ver todas
            </Link>
          </div>
          {encerrando.carregando ? (
            <SkeletonLista itens={2} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {proximasDoFim.map((oportunidade) => (
                <OportunidadeCard
                  key={oportunidade.id}
                  oportunidade={oportunidade}
                  destaqueEncerramento
                />
              ))}
            </div>
          )}
        </section>
      )}

      <Card className="bg-brand-50/60">
        <div className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-ink">
                Dúvidas sobre uma oportunidade?
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Converse com o UniHub Copilot e entenda requisitos, prazos e editais.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={() => setCopilotAberto(true)}
            leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
          >
            Abrir Copilot
          </Button>
        </div>
      </Card>

      <CopilotPanel open={copilotAberto} onClose={() => setCopilotAberto(false)} />
    </div>
  )
}
