/**
 * DTOs e enums espelhando `docs/api.md` (contrato REST do UniHub).
 * Estes tipos são a única fonte de verdade para os enums consumidos pela UI.
 */

/* -------------------------------------------------------------------------- */
/* Enums                                                                       */
/* -------------------------------------------------------------------------- */

export type Role = 'ALUNO' | 'PROFESSOR' | 'COPEX' | 'CARREIRAS'

export type StatusUsuario =
  | 'PENDENTE_EMAIL'
  | 'PENDENTE_APROVACAO'
  | 'ATIVO'
  | 'REJEITADO'
  | 'INATIVO'

export type TipoOportunidade =
  | 'INICIACAO_CIENTIFICA'
  | 'PROJETO_EXTENSAO'
  | 'PROJETO_INTEGRADO'
  | 'MONITORIA'
  | 'CARREIRA'

export type StatusOportunidade =
  | 'RASCUNHO'
  | 'EM_ANALISE'
  | 'DEVOLVIDA'
  | 'PUBLICADA'
  | 'ENCERRADA'

export type StatusInscricao =
  | 'ENVIADA'
  | 'EM_ANALISE'
  | 'SELECIONADO'
  | 'NAO_SELECIONADO'
  | 'CANCELADA'

export type Turno = 'MANHA' | 'TARDE' | 'NOITE' | 'INTEGRAL'

export type Curso =
  | 'ENGENHARIA_COMPUTACAO'
  | 'CIENCIA_COMPUTACAO'
  | 'SISTEMAS_INFORMACAO'
  | 'ENGENHARIA_CIVIL'
  | 'ENGENHARIA_PRODUCAO'
  | 'ADMINISTRACAO'
  | 'CIENCIAS_CONTABEIS'
  | 'DIREITO'
  | 'MEDICINA'
  | 'ENFERMAGEM'
  | 'FISIOTERAPIA'
  | 'PSICOLOGIA'
  | 'ARQUITETURA_URBANISMO'
  | 'DESIGN'
  | 'PUBLICIDADE_PROPAGANDA'
  | 'PEDAGOGIA'
  | 'EDUCACAO_FISICA'
  | 'BIOMEDICINA'
  | 'FARMACIA'
  | 'OUTRO'

export type AreaInteresse =
  | 'TECNOLOGIA'
  | 'SAUDE'
  | 'ENGENHARIA'
  | 'GESTAO'
  | 'EDUCACAO'
  | 'ARTES_DESIGN'
  | 'JURIDICA'
  | 'CIENCIAS_SOCIAIS'
  | 'CIENCIAS_BIOLOGICAS'
  | 'OUTRA'

export type Experiencia =
  | 'INICIACAO_CIENTIFICA'
  | 'PROJETO_EXTENSAO'
  | 'MONITORIA'
  | 'ESTAGIO'
  | 'EMPRESA_JUNIOR'
  | 'VOLUNTARIADO'
  | 'PUBLICACAO_CIENTIFICA'
  | 'OUTRA'

/** Dia × período: `SEG|TER|QUA|QUI|SEX|SAB` × `MANHA|TARDE|NOITE`. */
export type SlotHorario =
  | 'SEG_MANHA'
  | 'SEG_TARDE'
  | 'SEG_NOITE'
  | 'TER_MANHA'
  | 'TER_TARDE'
  | 'TER_NOITE'
  | 'QUA_MANHA'
  | 'QUA_TARDE'
  | 'QUA_NOITE'
  | 'QUI_MANHA'
  | 'QUI_TARDE'
  | 'QUI_NOITE'
  | 'SEX_MANHA'
  | 'SEX_TARDE'
  | 'SEX_NOITE'
  | 'SAB_MANHA'
  | 'SAB_TARDE'
  | 'SAB_NOITE'

export type CanalNotificacao = 'CENTRAL' | 'PUSH' | 'EMAIL' | 'TELEGRAM'

export type FaixaCompatibilidade = 'ALTA' | 'MEDIA' | 'BAIXA'

/** Critérios do motor de compatibilidade (docs/arquitetura.md §4). */
export type CriterioCompatibilidade =
  | 'CURSO'
  | 'HABILIDADES'
  | 'AREAS'
  | 'PERIODO'
  | 'HORARIOS'
  | 'EXPERIENCIAS'

/* -------------------------------------------------------------------------- */
/* Catálogos                                                                   */
/* -------------------------------------------------------------------------- */

export interface OpcaoCatalogo {
  valor: string
  rotulo: string
}

export interface Catalogos {
  cursos: OpcaoCatalogo[]
  areasInteresse: OpcaoCatalogo[]
  experiencias: OpcaoCatalogo[]
  slotsHorario: OpcaoCatalogo[]
  turnos: OpcaoCatalogo[]
  tiposOportunidade: OpcaoCatalogo[]
}

/* -------------------------------------------------------------------------- */
/* Erros                                                                       */
/* -------------------------------------------------------------------------- */

export type CodigoErro =
  | 'VALIDACAO'
  | 'NAO_AUTENTICADO'
  | 'SEM_PERMISSAO'
  | 'NAO_ENCONTRADO'
  | 'CONFLITO'
  | 'REGRA_NEGOCIO'
  | 'EMAIL_NAO_CONFIRMADO'
  | 'AGUARDANDO_APROVACAO'
  | 'CONTA_INATIVA'
  | 'PERFIL_INCOMPLETO'
  | 'PRAZO_ENCERRADO'
  | 'INSCRICAO_DUPLICADA'
  | 'JA_AVALIADA'
  | 'ESTADO_INVALIDO'
  // Códigos exclusivos do cliente.
  | 'REDE'
  | 'DESCONHECIDO'

/* -------------------------------------------------------------------------- */
/* Paginação                                                                   */
/* -------------------------------------------------------------------------- */

export interface Pagina<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface ParametrosPagina {
  page?: number
  size?: number
}

/* -------------------------------------------------------------------------- */
/* Autenticação e usuários                                                     */
/* -------------------------------------------------------------------------- */

export interface Usuario {
  id: string
  nomeCompleto: string
  email: string
  cpfMascarado: string
  role: Role
  status: StatusUsuario
  emailConfirmado: boolean
  criadoEm: string
}

export interface PerfilAluno {
  id: string
  curso: Curso
  periodo: number
  turno: Turno
  habilidades: string[]
  areasInteresse: AreaInteresse[]
  horariosDisponiveis: SlotHorario[]
  experiencias: Experiencia[]
  emailContato: string | null
  atualizadoEm: string
}

export interface LoginRequest {
  cpf: string
  senha: string
}

export interface LoginResponse {
  token: string
  expiraEm: string
  usuario: Usuario
}

export interface RegistroRequest {
  cpf: string
  nomeCompleto: string
  email: string
  senha: string
  role: Role
}

export interface RegistroResponse {
  usuario: Usuario
  mensagem: string
}

export interface MeResponse {
  usuario: Usuario
  perfil: PerfilAluno | null
}

export interface MensagemResponse {
  mensagem: string
}

/* -------------------------------------------------------------------------- */
/* Perfil                                                                      */
/* -------------------------------------------------------------------------- */

export interface PerfilPayload {
  curso: Curso
  periodo: number
  turno: Turno
  habilidades: string[]
  areasInteresse: AreaInteresse[]
  horariosDisponiveis: SlotHorario[]
  experiencias: Experiencia[]
  emailContato: string | null
}

export interface AtualizarContaPayload {
  nomeCompleto: string
  emailContato: string | null
}

export interface AlterarSenhaPayload {
  senhaAtual: string
  novaSenha: string
}

/* -------------------------------------------------------------------------- */
/* Oportunidades                                                               */
/* -------------------------------------------------------------------------- */

export interface CompatibilidadeResumo {
  percentual: number
  faixa: FaixaCompatibilidade
}

export interface CriterioCompatibilidadeDetalhe {
  criterio: CriterioCompatibilidade
  exigido: boolean
  pesoMaximo: number
  pontosObtidos: number
  atendido: boolean
  detalhe: string
}

export interface CompatibilidadeDetalhe extends CompatibilidadeResumo {
  criterios: CriterioCompatibilidadeDetalhe[]
}

export interface OportunidadeResumo {
  id: string
  tipo: TipoOportunidade
  titulo: string
  responsavelNome: string
  cursosElegiveis: Curso[]
  prazoInscricao: string
  vagas: number
  status: StatusOportunidade
  inscricaoAberta: boolean
  encerramentoIminente: boolean
  compatibilidade: CompatibilidadeResumo | null
}

export interface RequisitosOportunidade {
  cursosElegiveis: Curso[]
  habilidadesExigidas: string[]
  areasEixos: AreaInteresse[]
  periodoMin: number | null
  periodoMax: number | null
  horariosExigidos: SlotHorario[]
  experienciasExigidas: Experiencia[]
}

export interface OportunidadeDetalhe {
  id: string
  tipo: TipoOportunidade
  titulo: string
  descricao: string
  responsavelNome: string
  vagas: number
  prazoInscricao: string
  editalUrl: string | null
  orientacoesCandidaturaExterna: string | null
  status: StatusOportunidade
  inscricaoAberta: boolean
  encerramentoIminente: boolean
  /**
   * Presente nas listagens de resumo. No detalhe, a lista canônica de cursos
   * elegíveis também está em `requisitos.cursosElegiveis`.
   */
  cursosElegiveis?: Curso[]
  requisitos: RequisitosOportunidade
  compatibilidade: CompatibilidadeDetalhe | null
  jaInscrito: boolean
  inscricaoId: string | null
  /** Retornados apenas para o autor da vaga. */
  parecerCopex?: string | null
  versaoHomologada?: boolean
}

export interface FiltrosOportunidade extends ParametrosPagina {
  tipo?: TipoOportunidade
  curso?: Curso
  q?: string
  prazoAte?: string
}

export interface OportunidadePayload {
  tipo: TipoOportunidade
  titulo: string
  descricao: string
  requisitos: RequisitosOportunidade
  vagas: number
  prazoInscricao: string
  editalUrl: string | null
  orientacoesCandidaturaExterna: string | null
}

export interface CandidatoInscricao {
  inscricaoId: string
  status: StatusInscricao
  criadaEm: string
  aluno: {
    id: string
    nome: string
    curso: Curso
    periodo: number
    turno: Turno
    email: string
  }
  compatibilidade: CompatibilidadeResumo | null
  justificativaCancelamento: string | null
}

/* -------------------------------------------------------------------------- */
/* Inscrições                                                                  */
/* -------------------------------------------------------------------------- */

export interface InscricaoResumo {
  id: string
  oportunidadeId: string
  oportunidadeTitulo: string
  tipo: TipoOportunidade
  status: StatusInscricao
  criadaEm: string
  atualizadaEm: string
  justificativaCancelamento: string | null
  parecer: string | null
}

export interface CancelarInscricaoPayload {
  justificativa: string
}

export interface AvaliarInscricaoPayload {
  status: 'EM_ANALISE' | 'SELECIONADO' | 'NAO_SELECIONADO'
  parecer: string
}

/* -------------------------------------------------------------------------- */
/* COPEX                                                                       */
/* -------------------------------------------------------------------------- */

export interface PendenciasCopex {
  oportunidades: OportunidadeResumo[]
  contas: Usuario[]
}

export interface DevolverPayload {
  justificativa: string
}

export interface RejeitarContaPayload {
  justificativa: string
}

export interface TotalPorChave {
  chave: string
  total: number
}

export interface TotalPorFaixa {
  faixa: FaixaCompatibilidade
  total: number
}

export interface MetricasCopex {
  totalAlunosAtivos: number
  totalVagasPublicadas: number
  totalInscricoes: number
  totalCancelamentos: number
  totalAcessos: number
  taxaConversaoPercentual: number
  inscricoesPorTipo: Partial<Record<TipoOportunidade, number>>
  distribuicaoPorCurso: TotalPorChave[]
  distribuicaoPorTurno: TotalPorChave[]
  distribuicaoCompatibilidade: TotalPorFaixa[]
}

/* -------------------------------------------------------------------------- */
/* Notificações                                                                */
/* -------------------------------------------------------------------------- */

export interface Notificacao {
  id: string
  titulo: string
  mensagem: string
  link: string | null
  canal: CanalNotificacao
  lida: boolean
  criadaEm: string
}

export interface ContagemNotificacoes {
  total: number
}

export interface PreferenciasNotificacao {
  push: boolean
  email: boolean
  telegram: boolean
  tiposInteresse: TipoOportunidade[]
  telegramVinculado: boolean
}

export interface TelegramStatus {
  vinculado: boolean
  chatIdMascarado: string | null
}

export interface VincularTelegramPayload {
  chatId: string
}

/* -------------------------------------------------------------------------- */
/* UniHub Copilot                                                              */
/* -------------------------------------------------------------------------- */

export interface CopilotMensagemPayload {
  mensagem: string
  oportunidadeId?: string
}

export interface CopilotResposta {
  resposta: string
  fontes: string[]
  requerHumano: boolean
}

export interface AssistenteDescricaoPayload {
  topicos: string
}

export interface AssistenteDescricaoResposta {
  descricaoSugerida: string
  requisitosSugeridos: {
    habilidades: string[]
    areasEixos: AreaInteresse[]
  }
}
