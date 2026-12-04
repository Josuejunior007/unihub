import { ArrowLeft, Compass, Home } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAutenticacao } from '@/auth/AuthContext'
import { rotaInicial } from '@/auth/roles'
import { MarcaUniHub } from '@/components/layout/MarcaUniHub'
import { useTitulo } from '@/hooks/useRequisicao'

export function NotFoundPage() {
  useTitulo('Página não encontrada')
  const { usuario } = useAutenticacao()
  const navigate = useNavigate()
  const destino = usuario ? rotaInicial(usuario.role) : '/login'

  const conteudo = (
    <div className="flex flex-col items-center py-10 text-center">
      <p aria-hidden="true" className="text-7xl font-semibold tracking-tight text-brand-200">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
        Página não encontrada
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        O endereço acessado não existe ou foi movido. Verifique o link ou volte para uma área
        conhecida do UniHub.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link
          to={destino}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          {usuario ? 'Ir para o início' : 'Ir para o login'}
        </Link>
        {usuario && (
          <Link
            to="/buscar"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 text-sm font-medium text-ink shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Buscar oportunidades
          </Link>
        )}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar
        </button>
      </div>
    </div>
  )

  if (usuario) return conteudo

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4">
          <MarcaUniHub />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4">
        {conteudo}
      </main>
    </div>
  )
}
