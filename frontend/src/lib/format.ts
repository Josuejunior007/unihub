const DATA_PURA = /^\d{4}-\d{2}-\d{2}$/

function paraDataLocal(valor: string): Date | null {
  if (DATA_PURA.test(valor)) {
    const [ano, mes, dia] = valor.split('-').map(Number)
    return new Date(ano, mes - 1, dia)
  }
  const data = new Date(valor)
  return Number.isNaN(data.getTime()) ? null : data
}

/** Formata uma data (`YYYY-MM-DD` ou ISO-8601) como `dd/mm/aaaa`. */
export function formatarData(valor?: string | null): string {
  if (!valor) return '—'
  const data = paraDataLocal(valor)
  if (!data) return '—'
  return data.toLocaleDateString('pt-BR')
}

/** Formata um instante ISO-8601 como `dd/mm/aaaa às hh:mm`. */
export function formatarDataHora(valor?: string | null): string {
  if (!valor) return '—'
  const data = new Date(valor)
  if (Number.isNaN(data.getTime())) return '—'
  return `${data.toLocaleDateString('pt-BR')} às ${data.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })}`
}

/** Formata percentual pt-BR com uma casa decimal: `82,5%`. */
export function formatarPercentual(valor: number, casas = 1): string {
  const numero = Number.isFinite(valor) ? valor : 0
  return `${numero.toLocaleString('pt-BR', {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  })}%`
}

export function formatarNumero(valor: number): string {
  return (Number.isFinite(valor) ? valor : 0).toLocaleString('pt-BR')
}

export function formatarPeriodo(periodo: number): string {
  return `${periodo}º período`
}

export function pluralizar(quantidade: number, singular: string, plural: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : plural}`
}

/** Dias restantes (positivo = futuro) entre hoje e uma data pura `YYYY-MM-DD`. */
export function diasAte(valor: string): number {
  const alvo = paraDataLocal(valor)
  if (!alvo) return Number.NaN
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  alvo.setHours(0, 0, 0, 0)
  return Math.round((alvo.getTime() - hoje.getTime()) / 86_400_000)
}

/** Texto amigável para o prazo de inscrição. */
export function textoPrazo(valor: string): string {
  const dias = diasAte(valor)
  if (Number.isNaN(dias)) return '—'
  if (dias < 0) return 'Prazo encerrado'
  if (dias === 0) return 'Encerra hoje'
  if (dias === 1) return 'Encerra amanhã'
  return `Encerra em ${dias} dias`
}

/** Tempo relativo curto para notificações: "agora", "há 5 min", "há 3 h", "há 2 d". */
export function formatarRelativo(valorIso: string): string {
  const data = new Date(valorIso)
  if (Number.isNaN(data.getTime())) return '—'
  const diffMs = Date.now() - data.getTime()
  const minutos = Math.floor(diffMs / 60_000)
  if (minutos < 1) return 'agora'
  if (minutos < 60) return `há ${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `há ${horas} h`
  const dias = Math.floor(horas / 24)
  if (dias < 30) return `há ${dias} d`
  return formatarData(valorIso)
}

/** Iniciais do nome para avatar: "Maria Souza Lima" → "ML". */
export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return '?'
  const primeira = partes[0]?.[0] ?? ''
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? '') : ''
  return `${primeira}${ultima}`.toUpperCase()
}

export function nomeCurto(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (partes.length <= 2) return partes.join(' ')
  return `${partes[0]} ${partes[partes.length - 1]}`
}
