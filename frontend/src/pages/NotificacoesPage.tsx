import {
  Bell,
  BellRing,
  CheckCheck,
  ExternalLink,
  Mail,
  Send,
  Smartphone,
  BellOff,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { notificacoesApi } from '@/api/endpoints'
import type { Notificacao, PreferenciasNotificacao, TipoOportunidade } from '@/api/types'
import { useAutenticacao } from '@/auth/AuthContext'
import { CanalNotificacaoBadge } from '@/components/dominio/Badges'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { SkeletonLista } from '@/components/ui/Skeleton'
import { Tabs, type TabItem } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import { useCatalogos } from '@/hooks/useCatalogos'
import { useRequisicao, useTitulo } from '@/hooks/useRequisicao'
import { mensagemDeErro } from '@/lib/erros'
import { avisarNotificacoesAtualizadas } from '@/lib/eventos'
import { formatarRelativo, pluralizar } from '@/lib/format'
import { cn } from '@/lib/utils'

type Aba = 'central' | 'preferencias'

export function NotificacoesPage() {
  useTitulo('Notificações')
  const { usuario } = useAutenticacao()
  const catalogos = useCatalogos()
  const toast = useToast()
  const [aba, setAba] = useState<Aba>('central')
  const [page, setPage] = useState(0)
  const [marcando, setMarcando] = useState<string | null>(null)
  const [chatId, setChatId] = useState('')
  const [erroChatId, setErroChatId] = useState<string | null>(null)
  const [salvandoPrefs, setSalvandoPrefs] = useState(false)
  const [vinculando, setVinculando] = useState(false)

  const notificacoes = useRequisicao(() => notificacoesApi.listar(page, 20), [usuario?.id, page], {
    ativo: Boolean(usuario),
  })
  const preferencias = useRequisicao(() => notificacoesApi.obterPreferencias(), [usuario?.id], {
    ativo: Boolean(usuario),
  })
  const telegram = useRequisicao(() => notificacoesApi.statusTelegram(), [usuario?.id], {
    ativo: Boolean(usuario),
  })

  const [formPrefs, setFormPrefs] = useState<PreferenciasNotificacao | null>(null)
  useEffect(() => {
    if (preferencias.dados) setFormPrefs(preferencias.dados)
  }, [preferencias.dados])

  const naoLidas = (notificacoes.dados?.content ?? []).filter((item) => !item.lida).length

  const marcarLida = async (notificacao: Notificacao) => {
    if (notificacao.lida || marcando) return
    setMarcando(notificacao.id)
    try {
      await notificacoesApi.marcarLida(notificacao.id)
      notificacoes.setDados((atual) =>
        atual
          ? {
              ...atual,
              content: atual.content.map((item) =>
                item.id === notificacao.id ? { ...item, lida: true } : item,
              ),
            }
          : atual,
      )
      avisarNotificacoesAtualizadas()
    } catch (falha) {
      toast.erro(mensagemDeErro(falha), 'Não foi possível marcar como lida')
    } finally {
      setMarcando(null)
    }
  }

  const salvarPreferencias = async (evento: FormEvent) => {
    evento.preventDefault()
    if (!formPrefs) return
    setSalvandoPrefs(true)
    try {
      const salvas = await notificacoesApi.salvarPreferencias({
        ...formPrefs,
        telegramVinculado: telegram.dados?.vinculado ?? formPrefs.telegramVinculado,
      })
      setFormPrefs(salvas)
      preferencias.setDados(salvas)
      toast.sucesso('Suas preferências de notificação foram atualizadas.', 'Preferências salvas')
    } catch (falha) {
      toast.erro(mensagemDeErro(falha), 'Não foi possível salvar')
    } finally {
      setSalvandoPrefs(false)
    }
  }

  const vincularTelegram = async () => {
    const valor = chatId.trim()
    if (!valor) {
      setErroChatId('Informe o chatId do Telegram.')
      return
    }
    if (!/^\d{5,40}$/.test(valor)) {
      setErroChatId('O chatId deve conter apenas números.')
      return
    }
    setErroChatId(null)
    setVinculando(true)
    try {
      const status = await notificacoesApi.vincularTelegram({ chatId: valor })
      telegram.setDados(status)
      setChatId('')
      setFormPrefs((atual) => (atual ? { ...atual, telegramVinculado: true } : atual))
      preferencias.recarregar()
      toast.sucesso('Telegram vinculado com sucesso.', 'Vínculo ativo')
    } catch (falha) {
      setErroChatId(mensagemDeErro(falha))
    } finally {
      setVinculando(false)
    }
  }

  const desvincularTelegram = async () => {
    setVinculando(true)
    try {
      await notificacoesApi.desvincularTelegram()
      telegram.setDados({ vinculado: false, chatIdMascarado: null })
      setFormPrefs((atual) => (atual ? { ...atual, telegramVinculado: false } : atual))
      preferencias.recarregar()
      toast.info('Vínculo com o Telegram removido.', 'Desvinculado')
    } catch (falha) {
      toast.erro(mensagemDeErro(falha), 'Não foi possível desvincular')
    } finally {
      setVinculando(false)
    }
  }

  const alternarTipo = (tipo: TipoOportunidade) => {
    setFormPrefs((atual) => {
      if (!atual) return atual
      const possui = atual.tiposInteresse.includes(tipo)
      return {
        ...atual,
        tiposInteresse: possui
          ? atual.tiposInteresse.filter((item) => item !== tipo)
          : [...atual.tiposInteresse, tipo],
      }
    })
  }

  const abas: TabItem[] = [
    { id: 'central', label: 'Central', count: naoLidas },
    { id: 'preferencias', label: 'Preferências' },
  ]

  return (
    <div>
      <PageHeader
        titulo="Notificações"
        descricao="Avisos de prazos, homologações e resultados das suas candidaturas."
      />

      <Tabs items={abas} value={aba} onChange={(id) => setAba(id as Aba)} idBase="notificacoes" />

      {aba === 'central' && (
        <div
          role="tabpanel"
          id="notificacoes-painel-central"
          aria-labelledby="notificacoes-tab-central"
          className="mt-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm text-slate-600">
              {naoLidas > 0
                ? `${pluralizar(naoLidas, 'notificação não lida', 'notificações não lidas')} nesta página`
                : 'Você está em dia com os avisos desta página.'}
            </p>
            {notificacoes.dados && notificacoes.dados.totalPages > 1 && (
              <p className="text-xs text-slate-500">
                Página {page + 1} de {notificacoes.dados.totalPages}
              </p>
            )}
          </div>

          {notificacoes.carregando && <SkeletonLista itens={4} />}

          {!notificacoes.carregando && notificacoes.erro && (
            <Alert
              tom="erro"
              titulo="Não foi possível carregar as notificações"
              acao={
                <Button variant="secondary" size="sm" onClick={notificacoes.recarregar}>
                  Tentar novamente
                </Button>
              }
            >
              {notificacoes.erro}
            </Alert>
          )}

          {!notificacoes.carregando &&
            !notificacoes.erro &&
            (notificacoes.dados?.content.length ?? 0) === 0 && (
              <EmptyState
                icone={BellOff}
                titulo="Nenhuma notificação por aqui"
                descricao="Quando houver novidades sobre suas oportunidades e inscrições, elas aparecem aqui."
              />
            )}

          {!notificacoes.carregando &&
            !notificacoes.erro &&
            (notificacoes.dados?.content.length ?? 0) > 0 && (
              <>
                <ul className="space-y-3">
                  {notificacoes.dados?.content.map((notificacao) => (
                    <li key={notificacao.id}>
                      <Card className={cn(!notificacao.lida && 'border-brand-200 bg-brand-50/40')}>
                        <div className="flex items-start gap-3 p-4 sm:p-5">
                          <span
                            className={cn(
                              'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                              notificacao.lida
                                ? 'bg-slate-100 text-slate-500'
                                : 'bg-brand-100 text-brand-700',
                            )}
                          >
                            {notificacao.lida ? (
                              <Bell className="h-5 w-5" aria-hidden="true" />
                            ) : (
                              <BellRing className="h-5 w-5" aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2
                                className={cn(
                                  'text-sm text-ink',
                                  notificacao.lida ? 'font-medium' : 'font-semibold',
                                )}
                              >
                                {notificacao.titulo}
                              </h2>
                              <CanalNotificacaoBadge canal={notificacao.canal} />
                              {!notificacao.lida && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                                  Nova
                                </span>
                              )}
                            </div>
                            <p className="mt-1 whitespace-pre-line text-sm text-slate-600">
                              {notificacao.mensagem}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-3">
                              <time
                                dateTime={notificacao.criadaEm}
                                className="text-xs text-slate-500"
                              >
                                {formatarRelativo(notificacao.criadaEm)}
                              </time>
                              {notificacao.link &&
                                (notificacao.link.startsWith('http') ? (
                                  <a
                                    href={notificacao.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-11 items-center gap-1 rounded-lg text-xs font-medium text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                                  >
                                    Abrir
                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                  </a>
                                ) : (
                                  <Link
                                    to={notificacao.link}
                                    className="inline-flex min-h-11 items-center gap-1 rounded-lg text-xs font-medium text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                                  >
                                    Abrir
                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                  </Link>
                                ))}
                              {!notificacao.lida && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="px-2 text-xs"
                                  loading={marcando === notificacao.id}
                                  onClick={() => void marcarLida(notificacao)}
                                  leftIcon={<CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                                >
                                  Marcar como lida
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    </li>
                  ))}
                </ul>

                {notificacoes.dados && notificacoes.dados.totalPages > 1 && (
                  <nav
                    aria-label="Paginação de notificações"
                    className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-3 shadow-sm"
                  >
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={page === 0}
                      onClick={() => setPage((atual) => Math.max(0, atual - 1))}
                    >
                      ← Anterior
                    </Button>
                    <span className="text-sm text-slate-600">
                      {page + 1} / {notificacoes.dados.totalPages}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={page + 1 >= notificacoes.dados.totalPages}
                      onClick={() => setPage((atual) => atual + 1)}
                    >
                      Próxima →
                    </Button>
                  </nav>
                )}
              </>
            )}
        </div>
      )}

      {aba === 'preferencias' && (
        <div
          role="tabpanel"
          id="notificacoes-painel-preferencias"
          aria-labelledby="notificacoes-tab-preferencias"
          className="mt-4 space-y-4"
        >
          {preferencias.carregando && <SkeletonLista itens={2} />}

          {!preferencias.carregando && preferencias.erro && (
            <Alert
              tom="erro"
              titulo="Não foi possível carregar as preferências"
              acao={
                <Button variant="secondary" size="sm" onClick={preferencias.recarregar}>
                  Tentar novamente
                </Button>
              }
            >
              {preferencias.erro}
            </Alert>
          )}

          {formPrefs && (
            <form onSubmit={salvarPreferencias} className="space-y-4">
              <Card>
                <CardHeader
                  titulo="Canais de notificação"
                  descricao="A central do UniHub é sempre atualizada; os demais canais são opcionais."
                  icone={<Bell className="h-5 w-5" aria-hidden="true" />}
                />
                <div className="space-y-2 p-4 sm:p-5">
                  <Checkbox
                    label={
                      <span className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        Push web
                      </span>
                    }
                    description="Receba avisos no navegador."
                    checked={formPrefs.push}
                    onChange={(push) => setFormPrefs({ ...formPrefs, push })}
                  />
                  <Checkbox
                    label={
                      <span className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        E-mail
                      </span>
                    }
                    description="Resumo por e-mail no endereço de contato."
                    checked={formPrefs.email}
                    onChange={(email) => setFormPrefs({ ...formPrefs, email })}
                  />
                  <Checkbox
                    label={
                      <span className="flex items-center gap-2">
                        <Send className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        Telegram
                      </span>
                    }
                    description={
                      telegram.dados?.vinculado
                        ? `Vinculado ao chat ${telegram.dados.chatIdMascarado ?? ''}.`
                        : 'Vincule um chat do Telegram abaixo para ativar este canal.'
                    }
                    checked={formPrefs.telegram}
                    onChange={(telegramAtivo) =>
                      setFormPrefs({ ...formPrefs, telegram: telegramAtivo })
                    }
                  />
                </div>
              </Card>

              <Card>
                <CardHeader
                  titulo="Tipos de oportunidade de interesse"
                  descricao="Escolha os tipos sobre os quais você quer ser avisado."
                />
                <div className="flex flex-wrap gap-2 p-4 sm:p-5">
                  {catalogos.tiposOportunidade.map((opcao) => {
                    const tipo = opcao.valor as TipoOportunidade
                    return (
                      <Chip
                        key={opcao.valor}
                        selected={formPrefs.tiposInteresse.includes(tipo)}
                        onClick={() => alternarTipo(tipo)}
                      >
                        {opcao.rotulo}
                      </Chip>
                    )
                  })}
                </div>
                <div className="flex justify-end border-t border-line bg-slate-50/60 px-4 py-3 sm:px-5">
                  <Button type="submit" loading={salvandoPrefs}>
                    Salvar preferências
                  </Button>
                </div>
              </Card>
            </form>
          )}

          <Card>
            <CardHeader
              titulo="Vínculo do Telegram"
              descricao="Informe o chatId retornado pelo bot do UniHub no Telegram."
              icone={<Send className="h-5 w-5" aria-hidden="true" />}
            />
            <div className="space-y-4 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">
                    {telegram.dados?.vinculado ? 'Telegram vinculado' : 'Nenhum vínculo ativo'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {telegram.dados?.vinculado
                      ? `Chat: ${telegram.dados.chatIdMascarado ?? '—'}`
                      : 'Vincule para receber notificações pelo Telegram.'}
                  </p>
                </div>
                {telegram.dados?.vinculado ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={vinculando}
                    onClick={() => void desvincularTelegram()}
                  >
                    Desvincular
                  </Button>
                ) : (
                  <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    Inativo
                  </span>
                )}
              </div>

              {!telegram.dados?.vinculado && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <Input
                    label="chatId do Telegram"
                    inputMode="numeric"
                    placeholder="Ex.: 123456789"
                    value={chatId}
                    onChange={(evento) => {
                      setChatId(evento.target.value)
                      setErroChatId(null)
                    }}
                    error={erroChatId}
                    className="sm:flex-1"
                    hint="Envie /start para o bot do UniHub e copie o chatId informado."
                  />
                  <Button
                    onClick={() => void vincularTelegram()}
                    loading={vinculando}
                    className="sm:mb-6"
                  >
                    Vincular
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
