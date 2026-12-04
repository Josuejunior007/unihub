import { Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAutenticacao } from '@/auth/AuthContext'
import { rotaInicial } from '@/auth/roles'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import { apenasDigitos, mascararCpf } from '@/lib/cpf'
import { mensagemDeErroLogin } from '@/lib/erros'
import { nomeCurto } from '@/lib/format'
import { useTitulo } from '@/hooks/useRequisicao'
import { validarCpfCampo } from '@/lib/validacao'
import { AuthLayout } from '@/components/layout/AuthLayout'

const CONTAS_DEMO = [
  {
    papel: 'Aluno',
    cpf: '111.444.777-35',
    descricao: 'Home, busca e inscrições',
  },
  {
    papel: 'Professor',
    cpf: '123.456.789-09',
    descricao: 'Painel de vagas e avaliação',
  },
  {
    papel: 'COPEX',
    cpf: '987.654.321-00',
    descricao: 'Homologação e métricas',
  },
] as const

const SENHA_DEMO = 'UniHub@123'

export function LoginPage() {
  useTitulo('Entrar')
  const { entrar, usuario, carregando } = useAutenticacao()
  const navigate = useNavigate()
  const local = useLocation()
  const toast = useToast()

  const [cpf, setCpf] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erros, setErros] = useState<{ cpf?: string | null; senha?: string | null }>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  if (!carregando && usuario && !enviando) {
    return <Navigate to={rotaInicial(usuario.role)} replace />
  }

  const aoSubmeter = async (evento: FormEvent) => {
    evento.preventDefault()
    const erroCpf = validarCpfCampo(cpf)
    const erroSenha = senha ? null : 'Informe sua senha.'
    setErros({ cpf: erroCpf, senha: erroSenha })
    if (erroCpf || erroSenha) return

    setEnviando(true)
    setErroGeral(null)
    try {
      const usuarioLogado = await entrar({ cpf: apenasDigitos(cpf), senha })
      toast.sucesso(`Bem-vindo(a), ${nomeCurto(usuarioLogado.nomeCompleto)}!`, 'Login realizado')
      const destino = (local.state as { de?: string } | null)?.de
      navigate(destino && destino !== '/login' ? destino : rotaInicial(usuarioLogado.role), {
        replace: true,
      })
    } catch (falha) {
      setErroGeral(mensagemDeErroLogin(falha))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AuthLayout
      titulo="Entre no UniHub"
      subtitulo="Acesse com seu CPF institucional para ver oportunidades e inscrições."
      rodape={
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            Ainda não tem conta?{' '}
            <Link
              to="/cadastro"
              className="font-semibold text-brand-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              Cadastre-se
            </Link>
          </p>
          <p className="text-xs text-slate-500">
            Ao entrar você concorda com o uso acadêmico dos seus dados pela UNIT.
          </p>
        </div>
      }
    >
      <form onSubmit={aoSubmeter} className="space-y-4" noValidate>
        {erroGeral && (
          <Alert tom="erro" titulo="Não foi possível entrar">
            {erroGeral}
          </Alert>
        )}

        <Input
          label="CPF"
          inputMode="numeric"
          autoComplete="username"
          placeholder="000.000.000-00"
          value={cpf}
          onChange={(evento) => setCpf(mascararCpf(evento.target.value))}
          error={erros.cpf}
          obrigatorio
          maxLength={14}
        />

        <div>
          <Input
            label="Senha"
            type={mostrarSenha ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Sua senha"
            value={senha}
            onChange={(evento) => setSenha(evento.target.value)}
            error={erros.senha}
            obrigatorio
            rightElement={
              <button
                type="button"
                onClick={() => setMostrarSenha((valor) => !valor)}
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                aria-pressed={mostrarSenha}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                {mostrarSenha ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            }
          />
          <div className="mt-2 flex justify-end">
            <Link
              to="/recuperar-senha"
              className="inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-medium text-brand-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              Esqueci minha senha
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={enviando}
          leftIcon={<LogIn className="h-5 w-5" aria-hidden="true" />}
        >
          Entrar
        </Button>
      </form>

      <Card className="mt-6 border-brand-100 bg-brand-50/50">
        <div className="p-4">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Contas de demonstração
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Dados do seed de desenvolvimento. Selecione uma conta para preencher automaticamente.
          </p>
          <ul className="mt-3 space-y-2">
            {CONTAS_DEMO.map((conta) => (
              <li
                key={conta.cpf}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white p-2.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{conta.papel}</p>
                  <p className="truncate text-xs text-slate-500">
                    {conta.cpf} · senha {SENHA_DEMO}
                  </p>
                  <p className="text-[11px] text-slate-500">{conta.descricao}</p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setCpf(conta.cpf)
                    setSenha(SENHA_DEMO)
                    setErros({})
                    setErroGeral(null)
                  }}
                >
                  Usar
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </AuthLayout>
  )
}
