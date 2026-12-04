import { FilterX, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { oportunidadesApi } from '@/api/endpoints'
import type { Curso, TipoOportunidade } from '@/api/types'
import { OportunidadeCard } from '@/components/oportunidades/OportunidadeCard'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { SkeletonLista } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useCatalogos } from '@/hooks/useCatalogos'
import { useDebounce, useRequisicao, useTitulo } from '@/hooks/useRequisicao'
import { pluralizar } from '@/lib/format'

const TAMANHO_PAGINA = 9

export function BuscarPage() {
  useTitulo('Buscar oportunidades')
  const catalogos = useCatalogos()
  const [q, setQ] = useState('')
  const qDebounced = useDebounce(q, 350)
  const [tipo, setTipo] = useState('')
  const [curso, setCurso] = useState('')
  const [prazoAte, setPrazoAte] = useState('')
  const [page, setPage] = useState(0)

  useEffect(() => {
    setPage(0)
  }, [qDebounced, tipo, curso, prazoAte])

  const resultados = useRequisicao(
    () =>
      oportunidadesApi.listar({
        q: qDebounced.trim() || undefined,
        tipo: (tipo || undefined) as TipoOportunidade | undefined,
        curso: (curso || undefined) as Curso | undefined,
        prazoAte: prazoAte || undefined,
        page,
        size: TAMANHO_PAGINA,
      }),
    [qDebounced, tipo, curso, prazoAte, page],
  )

  const limparFiltros = () => {
    setQ('')
    setTipo('')
    setCurso('')
    setPrazoAte('')
    setPage(0)
  }

  const temFiltro = Boolean(q || tipo || curso || prazoAte)
  const dados = resultados.dados
  const totalPaginas = dados?.totalPages ?? 0
  const totalElementos = dados?.totalElements ?? 0
  const hoje = useMemo(() => new Date().toISOString().slice(0, 10), [])

  return (
    <div>
      <PageHeader
        titulo="Buscar oportunidades"
        descricao="Encontre monitorias, projetos, iniciação científica e vagas de carreira da UNIT."
      />

      <div className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Input
              label="Palavra-chave"
              type="search"
              placeholder="Título ou descrição (ex.: algoritmos)"
              value={q}
              onChange={(evento) => setQ(evento.target.value)}
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
          <Select
            label="Tipo"
            value={tipo}
            onChange={(evento) => setTipo(evento.target.value)}
            placeholder="Todos os tipos"
            opcoes={catalogos.tiposOportunidade}
          />
          <Select
            label="Curso"
            value={curso}
            onChange={(evento) => setCurso(evento.target.value)}
            placeholder="Todos os cursos"
            opcoes={catalogos.cursos}
          />
          <Input
            label="Prazo até"
            type="date"
            min={hoje}
            value={prazoAte}
            onChange={(evento) => setPrazoAte(evento.target.value)}
            hint="Mostra vagas com inscrições até esta data."
            className="sm:col-span-2 lg:col-span-1"
          />
          <div className="flex items-end sm:col-span-2 lg:col-span-3 lg:justify-end">
            <Button
              variant="ghost"
              onClick={limparFiltros}
              disabled={!temFiltro}
              leftIcon={<FilterX className="h-4 w-4" aria-hidden="true" />}
            >
              Limpar filtros
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-600" role="status" aria-live="polite">
            {resultados.carregando
              ? 'Buscando oportunidades…'
              : resultados.erro
                ? 'Não foi possível carregar os resultados.'
                : pluralizar(totalElementos, 'oportunidade encontrada', 'oportunidades encontradas')}
          </p>
          {dados && totalPaginas > 1 && (
            <p className="text-xs text-slate-500">
              Página {page + 1} de {totalPaginas}
            </p>
          )}
        </div>

        {resultados.carregando && <SkeletonLista itens={4} />}

        {!resultados.carregando && resultados.erro && (
          <Alert
            tom="erro"
            titulo="Erro ao buscar oportunidades"
            acao={
              <Button variant="secondary" size="sm" onClick={resultados.recarregar}>
                Tentar novamente
              </Button>
            }
          >
            {resultados.erro}
          </Alert>
        )}

        {!resultados.carregando && !resultados.erro && totalElementos === 0 && (
          <EmptyState
            icone={Search}
            titulo="Nenhuma oportunidade encontrada"
            descricao={
              temFiltro
                ? 'Tente ajustar a palavra-chave ou remover alguns filtros para ampliar a busca.'
                : 'Ainda não há oportunidades publicadas. Volte em breve!'
            }
            acao={
              temFiltro ? (
                <Button variant="secondary" onClick={limparFiltros}>
                  Limpar filtros
                </Button>
              ) : undefined
            }
          />
        )}

        {!resultados.carregando && !resultados.erro && totalElementos > 0 && (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              {dados?.content.map((oportunidade) => (
                <OportunidadeCard key={oportunidade.id} oportunidade={oportunidade} />
              ))}
            </div>

            {totalPaginas > 1 && (
              <nav
                aria-label="Paginação de resultados"
                className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-3 shadow-sm"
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
                  {page + 1} / {totalPaginas}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page + 1 >= totalPaginas}
                  onClick={() => setPage((atual) => atual + 1)}
                >
                  Próxima →
                </Button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  )
}
