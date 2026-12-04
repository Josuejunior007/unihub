import type { CodigoErro, Usuario } from './types'

export const TOKEN_KEY = 'unihub.token'
export const USUARIO_KEY = 'unihub.usuario'

/** Base URL padrão: proxy do Vite `/api` → http://localhost:8081. */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

export const MENSAGEM_REDE = 'Não foi possível conectar ao servidor'

/** Evento disparado quando o token deixa de ser válido (401). */
export const EVENTO_SESSAO_EXPIRADA = 'unihub:sessao-expirada'

export interface ApiErrorPayload {
  status?: number
  codigo?: string
  mensagem?: string
  detalhes?: string[]
}

const CODIGOS_CONHECIDOS: readonly string[] = [
  'VALIDACAO',
  'NAO_AUTENTICADO',
  'SEM_PERMISSAO',
  'NAO_ENCONTRADO',
  'CONFLITO',
  'REGRA_NEGOCIO',
  'EMAIL_NAO_CONFIRMADO',
  'AGUARDANDO_APROVACAO',
  'CONTA_INATIVA',
  'PERFIL_INCOMPLETO',
  'PRAZO_ENCERRADO',
  'INSCRICAO_DUPLICADA',
  'JA_AVALIADA',
  'ESTADO_INVALIDO',
  'REDE',
  'DESCONHECIDO',
] as const

function normalizarCodigo(codigo?: string): CodigoErro {
  if (!codigo) return 'DESCONHECIDO'
  return CODIGOS_CONHECIDOS.includes(codigo) ? (codigo as CodigoErro) : 'DESCONHECIDO'
}

/** Erro de API tipado: carrega `codigo` estável do contrato e mensagem legível. */
export class ApiError extends Error {
  readonly status: number
  readonly codigo: CodigoErro
  readonly detalhes: string[]

  constructor(
    mensagem: string,
    codigo: CodigoErro = 'DESCONHECIDO',
    status = 0,
    detalhes: string[] = [],
  ) {
    super(mensagem)
    this.name = 'ApiError'
    this.status = status
    this.codigo = codigo
    this.detalhes = detalhes
  }
}

/* -------------------------------------------------------------------------- */
/* Sessão (localStorage)                                                       */
/* -------------------------------------------------------------------------- */

export function lerToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function salvarSessao(token: string, usuario: Usuario): void {
  try {
    window.localStorage.setItem(TOKEN_KEY, token)
    window.localStorage.setItem(USUARIO_KEY, JSON.stringify(usuario))
  } catch {
    // Armazenamento indisponível (modo privado): a sessão vale só em memória.
  }
}

export function lerUsuarioArmazenado(): Usuario | null {
  try {
    const bruto = window.localStorage.getItem(USUARIO_KEY)
    return bruto ? (JSON.parse(bruto) as Usuario) : null
  } catch {
    return null
  }
}

export function limparSessaoArmazenada(): void {
  try {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(USUARIO_KEY)
  } catch {
    // ignore
  }
}

/* -------------------------------------------------------------------------- */
/* Requisições                                                                 */
/* -------------------------------------------------------------------------- */

type ParametrosQuery = Record<string, string | number | boolean | null | undefined>

interface OpcoesRequisicao {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  query?: ParametrosQuery
}

function montarUrl(caminho: string, query?: ParametrosQuery): string {
  const url = `${API_BASE_URL}${caminho.startsWith('/') ? caminho : `/${caminho}`}`
  if (!query) return url
  const parametros = new URLSearchParams()
  for (const [chave, valor] of Object.entries(query)) {
    if (valor !== undefined && valor !== null && valor !== '') {
      parametros.set(chave, String(valor))
    }
  }
  const qs = parametros.toString()
  return qs ? `${url}?${qs}` : url
}

function extrairPayloadErro(texto: string): ApiErrorPayload | null {
  if (!texto) return null
  try {
    const json: unknown = JSON.parse(texto)
    if (typeof json === 'object' && json !== null) return json as ApiErrorPayload
    return null
  } catch {
    return null
  }
}

/**
 * Cliente HTTP único da aplicação: injeta o Bearer token, converte falhas em
 * `ApiError` tipado e desloga automaticamente em 401.
 */
export async function request<T>(caminho: string, opcoes: OpcoesRequisicao = {}): Promise<T> {
  const { method = 'GET', body, query } = opcoes
  const token = lerToken()
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let resposta: Response
  try {
    resposta = await fetch(montarUrl(caminho, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(MENSAGEM_REDE, 'REDE', 0)
  }

  if (resposta.status === 204) return undefined as T

  const texto = await resposta.text()

  if (resposta.ok) {
    if (!texto) return undefined as T
    try {
      return JSON.parse(texto) as T
    } catch {
      throw new ApiError('Resposta inválida do servidor', 'DESCONHECIDO', resposta.status)
    }
  }

  const payload = extrairPayloadErro(texto)

  if (resposta.status === 401 && token) {
    limparSessaoArmazenada()
    window.dispatchEvent(new CustomEvent(EVENTO_SESSAO_EXPIRADA))
  }

  const codigo = normalizarCodigo(payload?.codigo)
  const mensagem = payload?.mensagem ?? mensagemPadraoPorStatus(resposta.status)

  throw new ApiError(mensagem, codigo, resposta.status, payload?.detalhes ?? [])
}

function mensagemPadraoPorStatus(status: number): string {
  if (status === 401) return 'Sessão expirada. Entre novamente.'
  if (status === 403) return 'Você não tem permissão para acessar este recurso.'
  if (status === 404) return 'Recurso não encontrado.'
  if (status === 409) return 'Esta ação não pode ser concluída no estado atual.'
  if (status === 422) return 'Alguns campos precisam ser revisados.'
  if (status >= 500) return 'Erro inesperado no servidor. Tente novamente em instantes.'
  return 'Não foi possível concluir a operação.'
}

export const http = {
  get: <T>(caminho: string, query?: ParametrosQuery) => request<T>(caminho, { query }),
  post: <T>(caminho: string, body?: unknown) => request<T>(caminho, { method: 'POST', body }),
  put: <T>(caminho: string, body?: unknown) => request<T>(caminho, { method: 'PUT', body }),
  delete: <T>(caminho: string) => request<T>(caminho, { method: 'DELETE' }),
}
