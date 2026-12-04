import { http } from './client'
import type {
  AlterarSenhaPayload,
  AssistenteDescricaoPayload,
  AssistenteDescricaoResposta,
  AtualizarContaPayload,
  AvaliarInscricaoPayload,
  CancelarInscricaoPayload,
  CandidatoInscricao,
  Catalogos,
  ContagemNotificacoes,
  CopilotMensagemPayload,
  CopilotResposta,
  DevolverPayload,
  FiltrosOportunidade,
  InscricaoResumo,
  LoginRequest,
  LoginResponse,
  MeResponse,
  MensagemResponse,
  MetricasCopex,
  Notificacao,
  OportunidadeDetalhe,
  OportunidadePayload,
  OportunidadeResumo,
  Pagina,
  PendenciasCopex,
  PerfilAluno,
  PerfilPayload,
  PreferenciasNotificacao,
  RegistroRequest,
  RegistroResponse,
  RejeitarContaPayload,
  TelegramStatus,
  Usuario,
  VincularTelegramPayload,
} from './types'

/* -------------------------------------------------------------------------- */
/* Catálogos                                                                   */
/* -------------------------------------------------------------------------- */

export const catalogsApi = {
  /** Público — listas `{ valor, rotulo }` para montar selects. */
  obter: () => http.get<Catalogos>('/catalogos'),
}

/* -------------------------------------------------------------------------- */
/* Autenticação                                                                */
/* -------------------------------------------------------------------------- */

export const authApi = {
  entrar: (payload: LoginRequest) => http.post<LoginResponse>('/auth/login', payload),

  registrar: (payload: RegistroRequest) =>
    http.post<RegistroResponse>('/auth/registro', payload),

  me: () => http.get<MeResponse>('/auth/me'),

  confirmarEmail: (token: string) =>
    http.post<void>('/auth/confirmar-email', { token }),

  recuperarSenha: (email: string) =>
    http.post<MensagemResponse>('/auth/recuperar-senha', { email }),

  redefinirSenha: (token: string, novaSenha: string) =>
    http.post<void>('/auth/redefinir-senha', { token, novaSenha }),
}

/* -------------------------------------------------------------------------- */
/* Perfil e conta                                                              */
/* -------------------------------------------------------------------------- */

export const perfilApi = {
  obter: () => http.get<PerfilAluno>('/perfil'),

  salvar: (payload: PerfilPayload) => http.put<PerfilAluno>('/perfil', payload),

  atualizarConta: (payload: AtualizarContaPayload) =>
    http.put<Usuario>('/usuarios/me', payload),

  alterarSenha: (payload: AlterarSenhaPayload) =>
    http.put<void>('/usuarios/me/senha', payload),
}

/* -------------------------------------------------------------------------- */
/* Oportunidades                                                               */
/* -------------------------------------------------------------------------- */

export const oportunidadesApi = {
  listar: (filtros: FiltrosOportunidade = {}) =>
    http.get<Pagina<OportunidadeResumo>>('/oportunidades', {
      tipo: filtros.tipo,
      curso: filtros.curso,
      q: filtros.q,
      prazoAte: filtros.prazoAte,
      page: filtros.page,
      size: filtros.size,
    }),

  recomendadas: (limite = 20) =>
    http.get<OportunidadeResumo[]>('/oportunidades/recomendadas', { limite }),

  detalhe: (id: string) => http.get<OportunidadeDetalhe>(`/oportunidades/${id}`),

  minhas: () => http.get<OportunidadeResumo[]>('/oportunidades/minhas'),

  criar: (payload: OportunidadePayload) =>
    http.post<OportunidadeDetalhe>('/oportunidades', payload),

  atualizar: (id: string, payload: OportunidadePayload) =>
    http.put<OportunidadeDetalhe>(`/oportunidades/${id}`, payload),

  submeter: (id: string) =>
    http.post<OportunidadeDetalhe>(`/oportunidades/${id}/submeter`),

  encerrar: (id: string) =>
    http.post<OportunidadeDetalhe>(`/oportunidades/${id}/encerrar`),

  inscritos: (id: string) =>
    http.get<CandidatoInscricao[]>(`/oportunidades/${id}/inscritos`),

  inscrever: (id: string) =>
    http.post<InscricaoResumo>(`/oportunidades/${id}/inscricoes`),

  sugerirDescricao: (payload: AssistenteDescricaoPayload) =>
    http.post<AssistenteDescricaoResposta>('/oportunidades/assistente-descricao', payload),
}

/* -------------------------------------------------------------------------- */
/* Inscrições do aluno                                                         */
/* -------------------------------------------------------------------------- */

export const inscricoesApi = {
  minhas: () => http.get<InscricaoResumo[]>('/inscricoes/minhas'),

  cancelar: (id: string, payload: CancelarInscricaoPayload) =>
    http.post<InscricaoResumo>(`/inscricoes/${id}/cancelar`, payload),

  avaliar: (id: string, payload: AvaliarInscricaoPayload) =>
    http.post<InscricaoResumo>(`/inscricoes/${id}/avaliar`, payload),
}

/* -------------------------------------------------------------------------- */
/* COPEX                                                                       */
/* -------------------------------------------------------------------------- */

export const copexApi = {
  pendencias: () => http.get<PendenciasCopex>('/copex/pendencias'),

  aprovarOportunidade: (id: string) =>
    http.post<OportunidadeDetalhe>(`/copex/oportunidades/${id}/aprovar`),

  devolverOportunidade: (id: string, payload: DevolverPayload) =>
    http.post<OportunidadeDetalhe>(`/copex/oportunidades/${id}/devolver`, payload),

  aprovarConta: (id: string) => http.post<Usuario>(`/copex/contas/${id}/aprovar`),

  rejeitarConta: (id: string, payload: RejeitarContaPayload) =>
    http.post<Usuario>(`/copex/contas/${id}/rejeitar`, payload),

  metricas: () => http.get<MetricasCopex>('/copex/metricas'),
}

/* -------------------------------------------------------------------------- */
/* Notificações                                                                */
/* -------------------------------------------------------------------------- */

export const notificacoesApi = {
  listar: (page = 0, size = 20) =>
    http.get<Pagina<Notificacao>>('/notificacoes', { page, size }),

  marcarLida: (id: string) => http.post<void>(`/notificacoes/${id}/ler`),

  contagemNaoLidas: () => http.get<ContagemNotificacoes>('/notificacoes/nao-lidas/contagem'),

  obterPreferencias: () => http.get<PreferenciasNotificacao>('/notificacoes/preferencias'),

  salvarPreferencias: (payload: PreferenciasNotificacao) =>
    http.put<PreferenciasNotificacao>('/notificacoes/preferencias', payload),

  vincularTelegram: (payload: VincularTelegramPayload) =>
    http.post<TelegramStatus>('/notificacoes/telegram/vincular', payload),

  desvincularTelegram: () => http.delete<void>('/notificacoes/telegram/vinculo'),

  statusTelegram: () => http.get<TelegramStatus>('/notificacoes/telegram/status'),
}

/* -------------------------------------------------------------------------- */
/* UniHub Copilot (IA)                                                         */
/* -------------------------------------------------------------------------- */

export const copilotApi = {
  conversar: (payload: CopilotMensagemPayload) =>
    http.post<CopilotResposta>('/copilot/mensagens', payload),
}
