import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  EVENTO_SESSAO_EXPIRADA,
  limparSessaoArmazenada,
  lerToken,
  lerUsuarioArmazenado,
  salvarSessao,
} from '@/api/client'
import { authApi } from '@/api/endpoints'
import type { LoginRequest, PerfilAluno, Usuario } from '@/api/types'
import { useToast } from '@/components/ui/Toast'
import { mensagemDeErro } from '@/lib/erros'

interface AuthContextValue {
  usuario: Usuario | null
  perfil: PerfilAluno | null
  token: string | null
  carregando: boolean
  autenticado: boolean
  entrar: (credenciais: LoginRequest) => Promise<Usuario>
  sair: () => void
  atualizarPerfil: (perfil: PerfilAluno | null) => void
  atualizarUsuario: (usuario: Usuario) => void
  recarregarSessao: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const toast = useToast()
  const [tokenInicial] = useState<string | null>(() => lerToken())
  const [token, setToken] = useState<string | null>(tokenInicial)
  const [usuario, setUsuario] = useState<Usuario | null>(() =>
    tokenInicial ? lerUsuarioArmazenado() : null,
  )
  const [perfil, setPerfil] = useState<PerfilAluno | null>(null)
  const [carregando, setCarregando] = useState(Boolean(tokenInicial))

  const persistir = useCallback((novoToken: string, novoUsuario: Usuario) => {
    salvarSessao(novoToken, novoUsuario)
    setToken(novoToken)
    setUsuario(novoUsuario)
    setCarregando(false)
  }, [])

  const limpar = useCallback(() => {
    limparSessaoArmazenada()
    setToken(null)
    setUsuario(null)
    setPerfil(null)
    setCarregando(false)
  }, [])

  const sair = useCallback(() => {
    limpar()
  }, [limpar])

  const atualizarPerfil = useCallback((novoPerfil: PerfilAluno | null) => {
    setPerfil(novoPerfil)
  }, [])

  const atualizarUsuario = useCallback((novoUsuario: Usuario) => {
    const tokenAtual = lerToken()
    if (tokenAtual) salvarSessao(tokenAtual, novoUsuario)
    setUsuario(novoUsuario)
  }, [])

  const recarregarSessao = useCallback(async () => {
    const tokenAtual = lerToken()
    if (!tokenAtual) {
      limpar()
      return
    }
    try {
      const resposta = await authApi.me()
      salvarSessao(tokenAtual, resposta.usuario)
      setToken(tokenAtual)
      setUsuario(resposta.usuario)
      setPerfil(resposta.perfil)
    } catch {
      // Mantém a sessão armazenada em caso de queda de rede; erro 401 já
      // dispara o evento de sessão expirada no cliente HTTP.
      if (!lerToken()) {
        setToken(null)
        setUsuario(null)
        setPerfil(null)
      }
    } finally {
      setCarregando(false)
    }
  }, [limpar])

  // Valida a sessão persistida na montagem da aplicação.
  useEffect(() => {
    if (tokenInicial) void recarregarSessao()
  }, [tokenInicial, recarregarSessao])

  // Reage a 401 emitidos pelo cliente HTTP em qualquer requisição.
  useEffect(() => {
    const aoExpirar = () => {
      limpar()
      toast.erro('Sua sessão expirou. Entre novamente para continuar.', 'Sessão encerrada')
    }
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar)
    return () => window.removeEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar)
  }, [limpar, toast])

  const entrar = useCallback(
    async (credenciais: LoginRequest): Promise<Usuario> => {
      const resposta = await authApi.entrar(credenciais)
      persistir(resposta.token, resposta.usuario)
      // Busca o perfil completo (o login retorna apenas o usuário).
      try {
        const sessao = await authApi.me()
        setPerfil(sessao.perfil)
        persistir(resposta.token, sessao.usuario)
        return sessao.usuario
      } catch {
        return resposta.usuario
      }
    },
    [persistir],
  )

  const valor = useMemo<AuthContextValue>(
    () => ({
      usuario,
      perfil,
      token,
      carregando,
      autenticado: Boolean(token && usuario),
      entrar,
      sair,
      atualizarPerfil,
      atualizarUsuario,
      recarregarSessao,
    }),
    [
      usuario,
      perfil,
      token,
      carregando,
      entrar,
      sair,
      atualizarPerfil,
      atualizarUsuario,
      recarregarSessao,
    ],
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAutenticacao(): AuthContextValue {
  const contexto = useContext(AuthContext)
  if (!contexto) {
    throw new Error('useAutenticacao deve ser usado dentro de <AuthProvider>.')
  }
  return contexto
}

/** Mensagem amigável para falhas no fluxo de autenticação. */
export function mensagemDeFalha(erro: unknown): string {
  return mensagemDeErro(erro)
}
