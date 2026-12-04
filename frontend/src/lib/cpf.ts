export function apenasDigitos(valor: string): string {
  return valor.replace(/\D/g, '')
}

/** Aplica a máscara `###.###.###-##` progressivamente (máx. 11 dígitos). */
export function mascararCpf(valor: string): string {
  const digitos = apenasDigitos(valor).slice(0, 11)
  let resultado = digitos
  if (digitos.length > 3) resultado = `${digitos.slice(0, 3)}.${digitos.slice(3)}`
  if (digitos.length > 6) {
    resultado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`
  }
  if (digitos.length > 9) {
    resultado = `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`
  }
  return resultado
}

/** Valida CPF pelos dígitos verificadores (mesma regra do backend). */
export function validarCpf(valor: string): boolean {
  const cpf = apenasDigitos(valor)
  if (cpf.length !== 11) return false
  if (/^(\d)\1{10}$/.test(cpf)) return false

  const digitos = cpf.split('').map(Number)
  const calcularVerificador = (quantidade: number): number => {
    let soma = 0
    for (let indice = 0; indice < quantidade; indice += 1) {
      soma += (digitos[indice] ?? 0) * (quantidade + 1 - indice)
    }
    const resto = (soma * 10) % 11
    return resto === 10 ? 0 : resto
  }

  return calcularVerificador(9) === digitos[9] && calcularVerificador(10) === digitos[10]
}
