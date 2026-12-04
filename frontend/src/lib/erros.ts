import type { ApiError } from '@/api/client'
import type { CodigoErro } from '@/api/types'

/** Mensagens amigáveis e estáveis por código de erro do contrato. */
const MENSAGENS: Record<CodigoErro, string> = {
  VALIDACAO: 'Alguns campos precisam ser revisados. Confira e tente novamente.',
  NAO_AUTENTICADO: 'Sessão expirada. Entre novamente para continuar.',
  SEM_PERMISSAO: 'Você não tem permissão para realizar esta ação.',
  NAO_ENCONTRADO: 'Não encontramos o recurso solicitado. Ele pode ter sido removido.',
  CONFLITO: 'A operação conflita com o estado atual dos dados. Atualize a página e tente novamente.',
  REGRA_NEGOCIO: 'Esta ação não é permitida pelas regras da plataforma.',
  EMAIL_NAO_CONFIRMADO:
    'Confirme seu e-mail para ativar a conta. Verifique sua caixa de entrada e o spam.',
  AGUARDANDO_APROVACAO:
    'Sua conta está aguardando aprovação do COPEX. Você receberá uma notificação quando ela for liberada.',
  CONTA_INATIVA: 'Sua conta está inativa. Entre em contato com o COPEX para mais informações.',
  PERFIL_INCOMPLETO:
    'Complete seu perfil de aluno antes de se inscrever em uma oportunidade.',
  PRAZO_ENCERRADO: 'O prazo de inscrição desta oportunidade já encerrou.',
  INSCRICAO_DUPLICADA: 'Você já possui uma inscrição ativa nesta oportunidade.',
  JA_AVALIADA: 'Esta inscrição já foi avaliada por você.',
  ESTADO_INVALIDO: 'A oportunidade está em um estado que não permite esta ação. Atualize a página.',
  REDE: 'Não foi possível conectar ao servidor',
  DESCONHECIDO: 'Ocorreu um erro inesperado. Tente novamente em instantes.',
}

export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof Error && 'codigo' in erro) {
    const apiError = erro as ApiError
    if (apiError.codigo === 'VALIDACAO' && apiError.detalhes.length > 0) {
      return apiError.detalhes.join(' ')
    }
    if (apiError.codigo === 'DESCONHECIDO' && apiError.message) {
      return apiError.message
    }
    return MENSAGENS[apiError.codigo] ?? apiError.message
  }
  if (erro instanceof Error && erro.message) return erro.message
  return MENSAGENS.DESCONHECIDO
}

/** Mensagens do fluxo de login: erros de status têm prioridade sobre o mapa. */
export function mensagemDeErroLogin(erro: unknown): string {
  if (erro instanceof Error && 'codigo' in erro) {
    const apiError = erro as ApiError
    if (apiError.status === 401) {
      return 'CPF ou senha incorretos. Confira seus dados e tente novamente.'
    }
    if (
      apiError.codigo === 'EMAIL_NAO_CONFIRMADO' ||
      apiError.codigo === 'AGUARDANDO_APROVACAO' ||
      apiError.codigo === 'CONTA_INATIVA'
    ) {
      return MENSAGENS[apiError.codigo]
    }
  }
  return mensagemDeErro(erro)
}

export function codigoDeErro(erro: unknown): CodigoErro | null {
  if (erro instanceof Error && 'codigo' in erro) {
    return (erro as ApiError).codigo
  }
  return null
}

export function detalhesDeErro(erro: unknown): string[] {
  if (erro instanceof Error && 'detalhes' in erro) {
    return (erro as ApiError).detalhes
  }
  return []
}
