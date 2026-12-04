import type {
  AreaInteresse,
  CanalNotificacao,
  Catalogos,
  CriterioCompatibilidade,
  Curso,
  Experiencia,
  FaixaCompatibilidade,
  OpcaoCatalogo,
  Role,
  SlotHorario,
  StatusInscricao,
  StatusOportunidade,
  StatusUsuario,
  TipoOportunidade,
  Turno,
} from '@/api/types'

/** Tom visual dos badges; mapeado para classes no componente `Badge`. */
export type TomBadge = 'neutral' | 'brand' | 'accent' | 'success' | 'warning' | 'danger'

export const ROTULOS: {
  role: Record<Role, string>
  statusUsuario: Record<StatusUsuario, string>
  tipoOportunidade: Record<TipoOportunidade, string>
  statusOportunidade: Record<StatusOportunidade, string>
  statusInscricao: Record<StatusInscricao, string>
  turno: Record<Turno, string>
  curso: Record<Curso, string>
  areaInteresse: Record<AreaInteresse, string>
  experiencia: Record<Experiencia, string>
  canalNotificacao: Record<CanalNotificacao, string>
  faixaCompatibilidade: Record<FaixaCompatibilidade, string>
  criterioCompatibilidade: Record<CriterioCompatibilidade, string>
} = {
  role: {
    ALUNO: 'Aluno',
    PROFESSOR: 'Professor(a)',
    COPEX: 'COPEX',
    CARREIRAS: 'Setor de Carreiras',
  },
  statusUsuario: {
    PENDENTE_EMAIL: 'Aguardando e-mail',
    PENDENTE_APROVACAO: 'Aguardando aprovação',
    ATIVO: 'Ativo',
    REJEITADO: 'Rejeitado',
    INATIVO: 'Inativo',
  },
  tipoOportunidade: {
    INICIACAO_CIENTIFICA: 'Iniciação científica',
    PROJETO_EXTENSAO: 'Projeto de extensão',
    PROJETO_INTEGRADO: 'Projeto integrado',
    MONITORIA: 'Monitoria',
    CARREIRA: 'Carreira',
  },
  statusOportunidade: {
    RASCUNHO: 'Rascunho',
    EM_ANALISE: 'Em análise',
    DEVOLVIDA: 'Devolvida',
    PUBLICADA: 'Publicada',
    ENCERRADA: 'Encerrada',
  },
  statusInscricao: {
    ENVIADA: 'Enviada',
    EM_ANALISE: 'Em análise',
    SELECIONADO: 'Selecionado',
    NAO_SELECIONADO: 'Não selecionado',
    CANCELADA: 'Cancelada',
  },
  turno: {
    MANHA: 'Manhã',
    TARDE: 'Tarde',
    NOITE: 'Noite',
    INTEGRAL: 'Integral',
  },
  curso: {
    ENGENHARIA_COMPUTACAO: 'Engenharia da Computação',
    CIENCIA_COMPUTACAO: 'Ciência da Computação',
    SISTEMAS_INFORMACAO: 'Sistemas de Informação',
    ENGENHARIA_CIVIL: 'Engenharia Civil',
    ENGENHARIA_PRODUCAO: 'Engenharia de Produção',
    ADMINISTRACAO: 'Administração',
    CIENCIAS_CONTABEIS: 'Ciências Contábeis',
    DIREITO: 'Direito',
    MEDICINA: 'Medicina',
    ENFERMAGEM: 'Enfermagem',
    FISIOTERAPIA: 'Fisioterapia',
    PSICOLOGIA: 'Psicologia',
    ARQUITETURA_URBANISMO: 'Arquitetura e Urbanismo',
    DESIGN: 'Design',
    PUBLICIDADE_PROPAGANDA: 'Publicidade e Propaganda',
    PEDAGOGIA: 'Pedagogia',
    EDUCACAO_FISICA: 'Educação Física',
    BIOMEDICINA: 'Biomedicina',
    FARMACIA: 'Farmácia',
    OUTRO: 'Outro',
  },
  areaInteresse: {
    TECNOLOGIA: 'Tecnologia',
    SAUDE: 'Saúde',
    ENGENHARIA: 'Engenharia',
    GESTAO: 'Gestão',
    EDUCACAO: 'Educação',
    ARTES_DESIGN: 'Artes e Design',
    JURIDICA: 'Jurídica',
    CIENCIAS_SOCIAIS: 'Ciências sociais',
    CIENCIAS_BIOLOGICAS: 'Ciências biológicas',
    OUTRA: 'Outra',
  },
  experiencia: {
    INICIACAO_CIENTIFICA: 'Iniciação científica',
    PROJETO_EXTENSAO: 'Projeto de extensão',
    MONITORIA: 'Monitoria',
    ESTAGIO: 'Estágio',
    EMPRESA_JUNIOR: 'Empresa júnior',
    VOLUNTARIADO: 'Voluntariado',
    PUBLICACAO_CIENTIFICA: 'Publicação científica',
    OUTRA: 'Outra',
  },
  canalNotificacao: {
    CENTRAL: 'Central',
    PUSH: 'Push',
    EMAIL: 'E-mail',
    TELEGRAM: 'Telegram',
  },
  faixaCompatibilidade: {
    ALTA: 'Alta',
    MEDIA: 'Média',
    BAIXA: 'Baixa',
  },
  criterioCompatibilidade: {
    CURSO: 'Curso',
    HABILIDADES: 'Habilidades',
    AREAS: 'Áreas de interesse',
    PERIODO: 'Período',
    HORARIOS: 'Horários',
    EXPERIENCIAS: 'Experiências',
  },
}

export const TONS: {
  statusOportunidade: Record<StatusOportunidade, TomBadge>
  statusInscricao: Record<StatusInscricao, TomBadge>
  tipoOportunidade: Record<TipoOportunidade, TomBadge>
  faixaCompatibilidade: Record<FaixaCompatibilidade, TomBadge>
  canalNotificacao: Record<CanalNotificacao, TomBadge>
} = {
  statusOportunidade: {
    RASCUNHO: 'neutral',
    EM_ANALISE: 'warning',
    DEVOLVIDA: 'danger',
    PUBLICADA: 'success',
    ENCERRADA: 'neutral',
  },
  statusInscricao: {
    ENVIADA: 'brand',
    EM_ANALISE: 'warning',
    SELECIONADO: 'success',
    NAO_SELECIONADO: 'danger',
    CANCELADA: 'neutral',
  },
  tipoOportunidade: {
    INICIACAO_CIENTIFICA: 'brand',
    PROJETO_EXTENSAO: 'success',
    PROJETO_INTEGRADO: 'brand',
    MONITORIA: 'accent',
    CARREIRA: 'warning',
  },
  faixaCompatibilidade: {
    ALTA: 'success',
    MEDIA: 'warning',
    BAIXA: 'danger',
  },
  canalNotificacao: {
    CENTRAL: 'neutral',
    PUSH: 'brand',
    EMAIL: 'accent',
    TELEGRAM: 'success',
  },
}

/* -------------------------------------------------------------------------- */
/* Horários                                                                    */
/* -------------------------------------------------------------------------- */

export const DIAS_SEMANA = [
  { chave: 'SEG', rotulo: 'Segunda' },
  { chave: 'TER', rotulo: 'Terça' },
  { chave: 'QUA', rotulo: 'Quarta' },
  { chave: 'QUI', rotulo: 'Quinta' },
  { chave: 'SEX', rotulo: 'Sexta' },
  { chave: 'SAB', rotulo: 'Sábado' },
] as const

export const PERIODOS_DIA = [
  { chave: 'MANHA', rotulo: 'Manhã' },
  { chave: 'TARDE', rotulo: 'Tarde' },
  { chave: 'NOITE', rotulo: 'Noite' },
] as const

/** Os 18 slots `DIA_PERIODO`, derivados de `DIAS_SEMANA` × `PERIODOS_DIA`. */
export const SLOTS_HORARIO: SlotHorario[] = DIAS_SEMANA.flatMap((dia) =>
  PERIODOS_DIA.map((periodo) => `${dia.chave}_${periodo.chave}` as SlotHorario),
)

export function rotuloSlot(slot: SlotHorario): string {
  const [dia, periodo] = slot.split('_')
  const rotuloDia = DIAS_SEMANA.find((item) => item.chave === dia)?.rotulo ?? dia
  const rotuloPeriodo = PERIODOS_DIA.find((item) => item.chave === periodo)?.rotulo ?? periodo
  return `${rotuloDia} · ${rotuloPeriodo}`
}

/* -------------------------------------------------------------------------- */
/* Catálogos (fallback local quando `GET /catalogos` não está disponível)      */
/* -------------------------------------------------------------------------- */

function paraOpcoes<T extends string>(mapa: Record<T, string>): OpcaoCatalogo[] {
  return (Object.keys(mapa) as T[]).map((valor) => ({ valor, rotulo: mapa[valor] }))
}

export const CATALOGOS_FALLBACK: Catalogos = {
  cursos: paraOpcoes(ROTULOS.curso),
  areasInteresse: paraOpcoes(ROTULOS.areaInteresse),
  experiencias: paraOpcoes(ROTULOS.experiencia),
  slotsHorario: SLOTS_HORARIO.map((slot) => ({ valor: slot, rotulo: rotuloSlot(slot) })),
  turnos: paraOpcoes(ROTULOS.turno),
  tiposOportunidade: paraOpcoes(ROTULOS.tipoOportunidade),
}

export function rotuloTipo(tipo: TipoOportunidade): string {
  return ROTULOS.tipoOportunidade[tipo]
}

export function rotuloCurso(curso: Curso | string): string {
  return ROTULOS.curso[curso as Curso] ?? curso
}

export function rotuloArea(area: AreaInteresse | string): string {
  return ROTULOS.areaInteresse[area as AreaInteresse] ?? area
}

export function rotuloExperiencia(experiencia: Experiencia | string): string {
  return ROTULOS.experiencia[experiencia as Experiencia] ?? experiencia
}

export function rotuloTurno(turno: Turno | string): string {
  return ROTULOS.turno[turno as Turno] ?? turno
}
