/** Eventos de UI disparados entre partes distantes da árvore React. */

export const EVENTO_NOTIFICACOES_ATUALIZADAS = 'unihub:notificacoes-atualizadas'

export function avisarNotificacoesAtualizadas(): void {
  window.dispatchEvent(new Event(EVENTO_NOTIFICACOES_ATUALIZADAS))
}
