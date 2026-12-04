import { MailCheck, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { authApi } from '@/api/endpoints'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { useTitulo } from '@/hooks/useRequisicao'
import { mensagemDeErro } from '@/lib/erros'
import { validarEmail } from '@/lib/validacao'

export function RecuperarSenhaPage() {
  useTitulo('Recuperar senha')
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState<string | null>(null)

  const aoSubmeter = async (evento: FormEvent) => {
    evento.preventDefault()
    const erroEmail = validarEmail(email)
    setErro(erroEmail)
    if (erroEmail) return

    setEnviando(true)
    setErroGeral(null)
    try {
      const resposta = await authApi.recuperarSenha(email.trim())
      setEnviado(
        resposta?.mensagem ?? 'Se o e-mail existir, enviaremos instruções para redefinir a senha.',
      )
      toast.info('Solicitação registrada.', 'Recuperação de senha')
      window.scrollTo({ top: 0 })
    } catch (falha) {
      setErroGeral(mensagemDeErro(falha))
    } finally {
      setEnviando(false)
    }
  }

  if (enviado) {
    return (
      <AuthLayout
        titulo="Verifique seu e-mail"
        subtitulo="Solicitação de recuperação concluída."
      >
        <div className="space-y-5">
          <div className="flex justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <MailCheck className="h-8 w-8" aria-hidden="true" />
            </span>
          </div>
          <Alert tom="sucesso">{enviado}</Alert>
          <p className="text-sm leading-relaxed text-slate-600">
            Se o endereço informado estiver cadastrado, você receberá um link de redefinição com
            validade de 30 minutos. Por segurança, não confirmamos se o e-mail existe na base.
          </p>
          <Button fullWidth size="lg" onClick={() => window.location.assign('/login')}>
            Voltar para o login
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      titulo="Recuperar senha"
      subtitulo="Informe o e-mail da sua conta para receber o link de redefinição."
      rodape={
        <p className="text-sm text-slate-600">
          Lembrou a senha?{' '}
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
          <Alert tom="erro" titulo="Não foi possível enviar">
            {erroGeral}
          </Alert>
        )}
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="voce@unit.br"
          value={email}
          onChange={(evento) => {
            setEmail(evento.target.value)
            setErro(null)
          }}
          error={erro}
          obrigatorio
        />
        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={enviando}
          leftIcon={<Send className="h-5 w-5" aria-hidden="true" />}
        >
          Enviar instruções
        </Button>
        <p className="text-center text-xs text-slate-500">
          O link de recuperação é de uso único e expira em 30 minutos.
        </p>
      </form>
    </AuthLayout>
  )
}
