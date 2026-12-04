import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { authApi } from '@/api/endpoints'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { useTitulo } from '@/hooks/useRequisicao'
import { mensagemDeErro } from '@/lib/erros'

type Estado = 'validando' | 'sucesso' | 'erro'

export function ConfirmarEmailPage() {
  useTitulo('Confirmar e-mail')
  const [parametros] = useSearchParams()
  const token = parametros.get('token') ?? ''
  const [estado, setEstado] = useState<Estado>(token ? 'validando' : 'erro')
  const [mensagem, setMensagem] = useState<string | null>(
    token ? null : 'O link de confirmação não contém um token válido.',
  )
  const executou = useRef(false)

  useEffect(() => {
    if (!token || executou.current) return
    executou.current = true
    authApi
      .confirmarEmail(token)
      .then(() => setEstado('sucesso'))
      .catch((falha: unknown) => {
        setEstado('erro')
        setMensagem(mensagemDeErro(falha))
      })
  }, [token])

  return (
    <AuthLayout
      titulo="Confirmação de e-mail"
      subtitulo="Estamos validando o seu link de confirmação."
    >
      <div className="space-y-5">
        {estado === 'validando' && (
          <div className="flex flex-col items-center gap-3 py-6 text-slate-600">
            <Loader2 className="h-8 w-8 animate-spin text-brand-600" aria-hidden="true" />
            <p className="text-sm">Validando seu e-mail…</p>
          </div>
        )}

        {estado === 'sucesso' && (
          <>
            <div className="flex justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </span>
            </div>
            <Alert tom="sucesso" titulo="E-mail confirmado">
              Sua conta foi ativada. Se você é professor ou faz parte do setor de carreiras, sua
              conta ainda passa pela aprovação do COPEX antes do primeiro acesso.
            </Alert>
            <Button fullWidth size="lg" onClick={() => window.location.assign('/login')}>
              Ir para o login
            </Button>
          </>
        )}

        {estado === 'erro' && (
          <>
            <div className="flex justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <AlertCircle className="h-8 w-8" aria-hidden="true" />
              </span>
            </div>
            <Alert tom="erro" titulo="Não foi possível confirmar">
              {mensagem ?? 'O token pode ter expirado ou já ter sido utilizado.'}
            </Alert>
            <div className="space-y-2">
              <Button fullWidth size="lg" onClick={() => window.location.assign('/login')}>
                Ir para o login
              </Button>
              <Link
                to="/cadastro"
                className="flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                Fazer um novo cadastro
              </Link>
            </div>
          </>
        )}
      </div>
    </AuthLayout>
  )
}
