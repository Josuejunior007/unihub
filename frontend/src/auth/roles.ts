import type { Role } from '@/api/types'

/** Página inicial de cada papel após o login (regra de navegação do produto). */
export function rotaInicial(role: Role): string {
  switch (role) {
    case 'ALUNO':
      return '/'
    case 'PROFESSOR':
    case 'CARREIRAS':
      return '/painel'
    case 'COPEX':
      return '/copex'
  }
}

/** Papéis de gestão de oportunidades. */
export const PAPEIS_GESTAO: Role[] = ['PROFESSOR', 'CARREIRAS']

export function ehAluno(role: Role): boolean {
  return role === 'ALUNO'
}

export function ehGestao(role: Role): boolean {
  return role === 'PROFESSOR' || role === 'CARREIRAS'
}
