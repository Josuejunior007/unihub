import { Navigate, Route, Routes } from 'react-router-dom'
import { useAutenticacao } from '@/auth/AuthContext'
import { RequireAuth } from '@/auth/RequireAuth'
import { rotaInicial, PAPEIS_GESTAO } from '@/auth/roles'
import { AppShell } from '@/components/layout/AppShell'
import { BuscarPage } from '@/pages/BuscarPage'
import { CadastroPage } from '@/pages/CadastroPage'
import { ConfirmarEmailPage } from '@/pages/ConfirmarEmailPage'
import { CopexPage } from '@/pages/CopexPage'
import { HomePage } from '@/pages/HomePage'
import { InscricoesPage } from '@/pages/InscricoesPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { NotificacoesPage } from '@/pages/NotificacoesPage'
import { OportunidadePage } from '@/pages/OportunidadePage'
import { PainelPage } from '@/pages/PainelPage'
import { PerfilPage } from '@/pages/PerfilPage'
import { RecuperarSenhaPage } from '@/pages/RecuperarSenhaPage'
import { RedefinirSenhaPage } from '@/pages/RedefinirSenhaPage'

/** A home é do aluno; demais papéis são levados ao seu painel. */
function HomeRoute() {
  const { usuario } = useAutenticacao()
  if (!usuario) return null
  if (usuario.role === 'ALUNO') return <HomePage />
  return <Navigate to={rotaInicial(usuario.role)} replace />
}

export function App() {
  return (
    <Routes>
      {/* Rotas públicas */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<CadastroPage />} />
      <Route path="/recuperar-senha" element={<RecuperarSenhaPage />} />
      <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
      <Route path="/confirmar-email" element={<ConfirmarEmailPage />} />

      {/* Rotas autenticadas */}
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<HomeRoute />} />
          <Route path="buscar" element={<BuscarPage />} />
          <Route path="oportunidades/:id" element={<OportunidadePage />} />
          <Route path="notificacoes" element={<NotificacoesPage />} />

          <Route element={<RequireAuth papeis={['ALUNO']} />}>
            <Route path="inscricoes" element={<InscricoesPage />} />
            <Route path="perfil" element={<PerfilPage />} />
          </Route>

          <Route element={<RequireAuth papeis={PAPEIS_GESTAO} />}>
            <Route path="painel" element={<PainelPage />} />
          </Route>

          <Route element={<RequireAuth papeis={['COPEX']} />}>
            <Route path="copex" element={<CopexPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>

      {/* 404 para visitantes */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
