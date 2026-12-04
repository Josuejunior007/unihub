import { MailCheck, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '@/api/endpoints'
import type { Role } from '@/api/types'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useToast } from '@/components/ui/Toast'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { useTitulo } from '@/hooks/useRequisicao'
import { apenasDigitos, mascararCpf } from '@/lib/cpf'
import { mensagemDeErro } from '@/lib/erros'
import {
  validarConfirmacaoSenha,
  validarCpfCampo,
  validarEmail,
  validarNomeCompleto,
  validarSenha,
} from '@/lib/validacao'

type Campo = 'nome' | 'cpf' | 'email' | 'senha' | 'confirmacao' | 'role'

const PERFIS: Array<{ valor: Role; rotulo: string }> = [
  { valor: 'ALUNO', rotulo: 'Aluno' },
  { valor: 'PROFESSOR', rotulo: 'Professor(a) / Coordenador(a)' },
  { valor: 'CARREIRAS', rotulo: 'Setor de Carreiras' },
]

export function CadastroPage() {
  useTitulo('Criar conta')
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    nome: '',
    cpf: '',
    email: '',
    senha: '',
    confirmacao: '',
    role: 'ALUNO' as Role,
  })
  const [erros, setErros] = useState<Partial<Record<Campo, string | null>>>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [sucesso, setSucesso] = useState<{ mensagem: string; email: string } | null>(null)

  const atualizar = <K extends Campo>(campo: K, valor: (typeof form)[K]) => {
    setForm((atual) => ({ ...atual, [campo]: valor }) as typeof form)
    setErros((atual) => ({ ...atual, [campo]: null }))
  }

  const aoSubmeter = async (evento: FormEvent) => {
    evento.preventDefault()
    const novosErros: Partial<Record<Campo, string | null>> = {
      nome: validarNomeCompleto(form.nome),
      cpf: validarCpfCampo(form.cpf),
      email: validarEmail(form.email),
      senha: validarSenha(form.senha),
      confirmacao: validarConfirmacaoSenha(form.senha, form.confirmacao),
    }
    setErros(novosErros)
    if (Object.values(novosErros).some(Boolean)) return

    setEnviando(true)
    setErroGeral(null)
    try {
      const resposta = await authApi.registrar({
        cpf: apenasDigitos(form.cpf),
        nomeCompleto: form.nome.trim(),
        email: form.email.trim(),
        senha: form.senha,
        role: form.role,
      })
      setSucesso({
        mensagem:
          resposta.mensagem ?? 'Cadastro criado. Confirme seu e-mail para ativar a conta.',
        email: form.email.trim(),
      })
      toast.sucesso('Cadastro criado com sucesso!', 'Quase lá')
      window.scrollTo({ top: 0 })
    } catch (falha) {
      setErroGeral(mensagemDeErro(falha))
    } finally {
      setEnviando(false)
    }
  }

  if (sucesso) {
    return (
      <AuthLayout
        titulo="Confirme seu e-mail"
        subtitulo="Falta apenas um passo para ativar sua conta."
      >
        <div className="space-y-5">
          <div className="flex justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <MailCheck className="h-8 w-8" aria-hidden="true" />
            </span>
          </div>
          <Alert tom="sucesso" titulo="Cadastro realizado">
            {sucesso.mensagem}
          </Alert>
          <div className="rounded-xl border border-line bg-slate-50 p-4 text-sm text-slate-600">
            <p>
              Enviamos um link de confirmação para{' '}
              <strong className="font-semibold text-ink">{sucesso.email}</strong>.
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-500">
              <li>Abra a mensagem e clique no link para confirmar o e-mail.</li>
              <li>O link é de uso único e expira em 24 horas.</li>
              <li>Não encontrou? Verifique a caixa de spam ou lixo eletrônico.</li>
              {form.role !== 'ALUNO' && (
                <li>
                  Contas de professor e do setor de carreiras passam por aprovação do COPEX após a
                  confirmação do e-mail institucional.
                </li>
              )}
            </ul>
          </div>
          <Button fullWidth size="lg" onClick={() => navigate('/login')}>
            Ir para o login
          </Button>
          <p className="text-center text-xs text-slate-500">
            O link de confirmação também está registrado nos logs do servidor em ambiente de
            desenvolvimento.
          </p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      titulo="Crie sua conta"
      subtitulo="Informe seus dados para começar a usar o UniHub."
      rodape={
        <p className="text-sm text-slate-600">
          Já possui conta?{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            Entrar
          </Link>
        </p>
      }
    >
      <form onSubmit={aoSubmeter} className="space-y-4" noValidate>
        {erroGeral && (
          <Alert tom="erro" titulo="Não foi possível concluir o cadastro">
            {erroGeral}
          </Alert>
        )}

        <Input
          label="Nome completo"
          autoComplete="name"
          placeholder="Como consta na sua matrícula"
          value={form.nome}
          onChange={(evento) => atualizar('nome', evento.target.value)}
          error={erros.nome}
          obrigatorio
        />

        <Input
          label="CPF"
          inputMode="numeric"
          autoComplete="off"
          placeholder="000.000.000-00"
          value={form.cpf}
          onChange={(evento) => atualizar('cpf', mascararCpf(evento.target.value))}
          error={erros.cpf}
          hint="O CPF é usado como identificador de acesso e é mascarado no sistema."
          obrigatorio
          maxLength={14}
        />

        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="voce@unit.br"
          value={form.email}
          onChange={(evento) => atualizar('email', evento.target.value)}
          error={erros.email}
          hint={
            form.role === 'ALUNO'
              ? undefined
              : 'Para professor e setor de carreiras, use um e-mail institucional (@unit.br).'
          }
          obrigatorio
        />

        <Select
          label="Perfil"
          value={form.role}
          onChange={(evento) => atualizar('role', evento.target.value as Role)}
          opcoes={PERFIS}
          obrigatorio
          hint="O perfil define as funcionalidades disponíveis na plataforma."
        />

        <Input
          label="Senha"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo de 8 caracteres"
          value={form.senha}
          onChange={(evento) => atualizar('senha', evento.target.value)}
          error={erros.senha}
          hint="Use pelo menos 8 caracteres, combinando letras e números."
          obrigatorio
        />

        <Input
          label="Confirmar senha"
          type="password"
          autoComplete="new-password"
          placeholder="Repita a senha"
          value={form.confirmacao}
          onChange={(evento) => atualizar('confirmacao', evento.target.value)}
          error={erros.confirmacao}
          obrigatorio
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={enviando}
          leftIcon={<UserPlus className="h-5 w-5" aria-hidden="true" />}
        >
          Criar conta
        </Button>
      </form>
    </AuthLayout>
  )
}
