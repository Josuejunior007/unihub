import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAutenticacao } from '@/auth/AuthContext'
import { rotaInicial } from '@/auth/roles'
import { useToast } from '@/components/ui/Toast'
import { useNaoLidas } from '@/hooks/useNaoLidas'
import { BottomNav } from './BottomNav'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

/** Exibe avisos de redirecionamento (ex.: acesso a área restrita). */
function AvisoRedirecionamento() {
  const local = useLocation()
  const navigate = useNavigate()
  const toast = useToast()
  const { usuario } = useAutenticacao()

  useEffect(() => {
    const estado = local.state as { aviso?: string } | null
    if (estado?.aviso) {
      toast.erro(estado.aviso, 'Acesso restrito')
      navigate(usuario ? rotaInicial(usuario.role) : '/', { replace: true, state: null })
    }
  }, [local, navigate, toast, usuario])

  return null
}

/** Casca autenticada: header fixo, sidebar (≥lg), bottom nav (mobile) e conteúdo. */
export function AppShell() {
  const naoLidas = useNaoLidas()
  const local = useLocation()

  // Volta ao topo em cada troca de rota.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [local.pathname])

  return (
    <div className="min-h-dvh bg-surface">
      <Header naoLidas={naoLidas} />
      <Sidebar naoLidas={naoLidas} />
      <div className="pt-16 lg:pl-64">
        <main className="mx-auto w-full max-w-6xl px-4 py-6 pb-safe lg:pb-10">
          <Outlet />
        </main>
      </div>
      <BottomNav naoLidas={naoLidas} />
      <AvisoRedirecionamento />
    </div>
  )
}
