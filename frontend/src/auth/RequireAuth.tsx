import { GraduationCap } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Role } from '@/api/types'
import { useAutenticacao } from './AuthContext'
import { Spinner } from '@/components/ui/Spinner'

interface RequireAuthProps {
  /** Papéis autorizados. Omitido = qualquer usuário autenticado. */
  papeis?: Role[]
}

export function CarregandoSessao() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-surface px-4">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/20">
        <GraduationCap className="h-8 w-8" aria-hidden="true" />
      </span>
      <Spinner size="md" rotulo="Carregando sua sessão" />
      <p className="text-sm text-slate-500">Carregando sua sessão…</p>
    </div>
  )
}

/**
 * Guard de rota: exige sessão válida e, opcionalmente, papel autorizado.
 * Acesso indevido redireciona para a home do usuário com um aviso.
 */
export function RequireAuth({ papeis }: RequireAuthProps) {
  const { usuario, carregando } = useAutenticacao()
  const local = useLocation()

  if (carregando) return <CarregandoSessao />

  if (!usuario) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ de: `${local.pathname}${local.search}` }}
      />
    )
  }

  if (papeis && !papeis.includes(usuario.role)) {
    return (
      <Navigate
        to="/"
        replace
        state={{ aviso: 'Você não tem acesso a essa área com o seu perfil.' }}
      />
    )
  }

  return <Outlet />
}
