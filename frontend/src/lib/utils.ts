/** Junta classes condicionais sem dependências externas. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

/** Gera um id estável para associações label/input (useId é preferível em componentes). */
export function gerarId(prefixo: string): string {
  return `${prefixo}-${Math.random().toString(36).slice(2, 8)}`
}
