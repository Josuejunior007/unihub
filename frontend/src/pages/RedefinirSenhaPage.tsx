import { KeyRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { authApi } from '@/api/endpoints'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { useTitulo } from '@/hooks/useRequisicao'
import { mensagemDeErro } from '@/lib/erros'
import {
  validarConfirmacaoSenha,
  validarSenha,
} from '@/lib/validacao'

export function RedefinirSenhaPage() {
  useTitulo('Redefinir senha')
  const [parametros] = useSearchParams()
  const token = parametros.get('token') ?? ''
  const toast = useToast()

  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erros, setErros] = useState<{ senha?: string | null; confirmacao?: string | null }>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [concluido, setConcluido] = useState(false)

  const aoSubmeter = async (evento: FormEvent) => {
    evento.preventDefault()
    const novosErros = {
      senha: validarSenha(senha),
      confirmacao: validarConfirmacaoSenha(senha, confirmacao),
    }
    setErros(novosErros)
    if (novosErros.senha || novosErros.confirmacao) return

    setEnviando(true)
    setErroGeral(null)
    try {
      await authApi.redefinirSenha(token, senha)
      setConcluido(true)
      toast.sucesso('Senha redefinida com sucesso!', 'Tudo certo')
      window.scrollTo({ top: 0 })
    } catch (falha) {
      setErroGeral(mensagemDeErro(falha))
    } finally {
      setEnviando(false)
    }
  }

  if (!token) {
    return (
      <AuthLayout titulo="Redefinir senha" subtitulo="Link de redefinição inválido.">
        <div className="space-y-5">
          <Alert tom="aviso" titulo="Token ausente">
            O link utilizado não contém o token de redefinição. Solicite um novo link de
            recuperação de senha.
          </Alert>
          <Link
            to="/recuperar-senha"
            className="flex min-h-11 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            Solicitar novo link
          </Link>
        </div>
      </AuthLayout>
    )
  }

  if (concluido) {
    return (
      <AuthLayout titulo="Senha redefinida" subtitulo="Sua nova senha já está válida.">
        <div className="space-y-5">
          <Alert tom="sucesso">
            Você já pode entrar no UniHub com sua nova senha.
          </Alert>
          <Button fullWidth size="lg" onClick={() => window.location.assign('/login')}>
            Ir para o login
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      titulo="Criar nova senha"
      subtitulo="Defina uma senha forte com pelo menos 8 caracteres."
      rodape={
        <p className="text-sm text-slate-600">
          <Link
            to="/login"
            className="font-semibold text-brand-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            Voltar ao login
          </Link>
        </p>
      }
    >
      <form onSubmit={aoSubmeter} className="space-y-4" noValidate>
        {erroGeral && (
          <Alert tom="erro" titulo="Não foi possível redefinir">
            {erroGeral}
          </Alert>
        )}
        <Input
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo de 8 caracteres"
          value={senha}
          onChange={(evento) => {
            setSenha(evento.target.value)
            setErros((atual) => ({ ...atual, senha: null }))
          }}
          error={erros.senha}
          obrigatorio
        />
        <Input
          label="Confirmar nova senha"
          type="password"
          autoComplete="new-password"
          placeholder="Repita a nova senha"
          value={confirmacao}
          onChange={(evento) => {
            setConfirmacao(evento.target.value)
            setErros((atual) => ({ ...atual, confirmacao: null }))
          }}
          error={erros.confirmacao}
          obrigatorio
        />
        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={enviando}
          leftIcon={<KeyRound className="h-5 w-5" aria-hidden="true" />}
        >
          Redefinir senha
        </Button>
      </form>
    </AuthLayout>
  )
}
