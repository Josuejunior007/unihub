import { apenasDigitos, validarCpf } from './cpf'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validarEmail(email: string): string | null {
  if (!email.trim()) return 'Informe seu e-mail.'
  return EMAIL_REGEX.test(email.trim()) ? null : 'Informe um e-mail válido.'
}

export function validarCpfCampo(valor: string): string | null {
  if (!apenasDigitos(valor)) return 'Informe seu CPF.'
  return validarCpf(valor) ? null : 'CPF inválido. Confira os números digitados.'
}

export function validarSenha(senha: string): string | null {
  if (!senha) return 'Informe uma senha.'
  return senha.length >= 8 ? null : 'A senha deve ter pelo menos 8 caracteres.'
}

export function validarConfirmacaoSenha(senha: string, confirmacao: string): string | null {
  if (!confirmacao) return 'Confirme a senha.'
  return senha === confirmacao ? null : 'As senhas não coincidem.'
}

export function validarNomeCompleto(nome: string): string | null {
  const limpo = nome.trim()
  if (!limpo) return 'Informe seu nome completo.'
  if (limpo.split(/\s+/).length < 2) return 'Informe nome e sobrenome.'
  return null
}

export function validarJustificativa(texto: string, minimo = 15): string | null {
  const limpo = texto.trim()
  if (!limpo) return 'Informe uma justificativa.'
  if (limpo.length < minimo) {
    return `A justificativa deve ter pelo menos ${minimo} caracteres (${limpo.length}/${minimo}).`
  }
  return null
}

export function validarPrazoFuturo(data: string): string | null {
  if (!data) return 'Informe o prazo de inscrição.'
  const [ano, mes, dia] = data.split('-').map(Number)
  const alvo = new Date(ano, mes - 1, dia)
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  return alvo.getTime() >= hoje.getTime() ? null : 'O prazo deve ser uma data futura.'
}

export function validarUrl(url: string): string | null {
  if (!url.trim()) return null
  try {
    const parsed = new URL(url.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? null
      : 'Informe uma URL http(s) válida.'
  } catch {
    return 'Informe uma URL válida (ex.: https://…/edital.pdf).'
  }
}

export function validarObrigatorio(valor: string, mensagem = 'Campo obrigatório.'): string | null {
  return valor.trim() ? null : mensagem
}

/** Retorna o primeiro erro de um conjunto de validações (ou null). */
export function primeiroErro(...validacoes: Array<string | null>): string | null {
  return validacoes.find((erro): erro is string => erro !== null) ?? null
}
