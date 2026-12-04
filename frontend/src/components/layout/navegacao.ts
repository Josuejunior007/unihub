import {
  Bell,
  ClipboardList,
  Home,
  LayoutDashboard,
  Search,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '@/api/types'

export interface ItemNavegacao {
  para: string
  rotulo: string
  /** Rótulo compacto para a bottom tab bar (mobile). */
  rotuloCurto: string
  icone: LucideIcon
  papeis?: Role[]
  fim?: boolean
}

/** Itens de navegação por papel (sidebar em ≥lg, bottom nav no mobile). */
export const ITENS_NAVEGACAO: ItemNavegacao[] = [
  { para: '/', rotulo: 'Início', rotuloCurto: 'Início', icone: Home, papeis: ['ALUNO'], fim: true },
  { para: '/buscar', rotulo: 'Buscar oportunidades', rotuloCurto: 'Buscar', icone: Search },
  {
    para: '/inscricoes',
    rotulo: 'Minhas inscrições',
    rotuloCurto: 'Inscrições',
    icone: ClipboardList,
    papeis: ['ALUNO'],
  },
  {
    para: '/painel',
    rotulo: 'Painel de vagas',
    rotuloCurto: 'Painel',
    icone: LayoutDashboard,
    papeis: ['PROFESSOR', 'CARREIRAS'],
  },
  {
    para: '/copex',
    rotulo: 'Painel COPEX',
    rotuloCurto: 'COPEX',
    icone: ShieldCheck,
    papeis: ['COPEX'],
  },
  {
    para: '/notificacoes',
    rotulo: 'Notificações',
    rotuloCurto: 'Avisos',
    icone: Bell,
  },
  {
    para: '/perfil',
    rotulo: 'Meu perfil',
    rotuloCurto: 'Perfil',
    icone: UserRound,
    papeis: ['ALUNO'],
  },
]

export function itensDoPapel(role: Role): ItemNavegacao[] {
  return ITENS_NAVEGACAO.filter((item) => !item.papeis || item.papeis.includes(role))
}
