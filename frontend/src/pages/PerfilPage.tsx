import { GraduationCap, KeyRound, Save, ShieldCheck, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { perfilApi } from '@/api/endpoints'
import type { Curso, PerfilPayload, Turno } from '@/api/types'
import { useAutenticacao } from '@/auth/AuthContext'
import {
  GradeHorarios,
  SeletorAreas,
  SeletorExperiencias,
  SeletorHabilidades,
} from '@/components/perfil/Seletores'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { useToast } from '@/components/ui/Toast'
import { useCatalogos } from '@/hooks/useCatalogos'
import { useTitulo } from '@/hooks/useRequisicao'
import { mensagemDeErro } from '@/lib/erros'
import { formatarData } from '@/lib/format'
import {
  validarConfirmacaoSenha,
  validarEmail,
  validarNomeCompleto,
  validarSenha,
} from '@/lib/validacao'

const PERIODOS = Array.from({ length: 12 }, (_, indice) => ({
  valor: String(indice + 1),
  rotulo: `${indice + 1}º período`,
}))

const FORM_VAZIO: PerfilPayload = {
  curso: 'ENGENHARIA_COMPUTACAO',
  periodo: 1,
  turno: 'NOITE',
  habilidades: [],
  areasInteresse: [],
  horariosDisponiveis: [],
  experiencias: [],
  emailContato: null,
}

export function PerfilPage() {
  useTitulo('Meu perfil')
  const { usuario, perfil, atualizarPerfil, atualizarUsuario } = useAutenticacao()
  const catalogos = useCatalogos()
  const toast = useToast()

  const [form, setForm] = useState<PerfilPayload>(() =>
    perfil
      ? {
          curso: perfil.curso,
          periodo: perfil.periodo,
          turno: perfil.turno,
          habilidades: [...perfil.habilidades],
          areasInteresse: [...perfil.areasInteresse],
          horariosDisponiveis: [...perfil.horariosDisponiveis],
          experiencias: [...perfil.experiencias],
          emailContato: perfil.emailContato,
        }
      : { ...FORM_VAZIO, emailContato: usuario?.email ?? null },
  )
  const [erroEmail, setErroEmail] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [erroGeral, setErroGeral] = useState<string | null>(null)

  const [nomeConta, setNomeConta] = useState(usuario?.nomeCompleto ?? '')
  const [erroNome, setErroNome] = useState<string | null>(null)
  const [salvandoConta, setSalvandoConta] = useState(false)

  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [errosSenha, setErrosSenha] = useState<{
    senhaAtual?: string | null
    novaSenha?: string | null
    confirmar?: string | null
  }>({})
  const [salvandoSenha, setSalvandoSenha] = useState(false)
  const [erroSenhaGeral, setErroSenhaGeral] = useState<string | null>(null)

  if (!usuario) return null

  const salvarPerfil = async (evento: FormEvent) => {
    evento.preventDefault()
    const emailLimpo = form.emailContato?.trim() ?? ''
    const erro = emailLimpo ? validarEmail(emailLimpo) : null
    setErroEmail(erro)
    if (erro) return

    setSalvando(true)
    setErroGeral(null)
    try {
      const salvo = await perfilApi.salvar({
        ...form,
        emailContato: emailLimpo || null,
        habilidades: form.habilidades.map((item) => item.trim()).filter(Boolean),
      })
      atualizarPerfil(salvo)
      toast.sucesso('Seu perfil foi atualizado e a compatibilidade será recalculada.', 'Perfil salvo')
    } catch (falha) {
      setErroGeral(mensagemDeErro(falha))
    } finally {
      setSalvando(false)
    }
  }

  const salvarConta = async (evento: FormEvent) => {
    evento.preventDefault()
    const emailLimpo = form.emailContato?.trim() ?? ''
    const erroEmailConta = emailLimpo ? validarEmail(emailLimpo) : null
    if (erroEmailConta) {
      setErroEmail(erroEmailConta)
      toast.erro(erroEmailConta, 'E-mail de contato inválido')
      return
    }
    const erro = validarNomeCompleto(nomeConta)
    setErroNome(erro)
    if (erro) return

    setSalvandoConta(true)
    try {
      const atualizado = await perfilApi.atualizarConta({
        nomeCompleto: nomeConta.trim(),
        emailContato: emailLimpo || null,
      })
      if (atualizado?.id) {
        atualizarUsuario(atualizado)
      } else {
        // Alguns backends respondem 204 neste endpoint.
        atualizarUsuario({ ...usuario, nomeCompleto: nomeConta.trim() })
      }
      toast.sucesso('Seus dados de conta foram atualizados.', 'Conta salva')
    } catch (falha) {
      toast.erro(mensagemDeErro(falha), 'Não foi possível salvar')
    } finally {
      setSalvandoConta(false)
    }
  }

  const salvarSenha = async (evento: FormEvent) => {
    evento.preventDefault()
    const novosErros = {
      senhaAtual: senhaAtual ? null : 'Informe sua senha atual.',
      novaSenha: validarSenha(novaSenha),
      confirmar: validarConfirmacaoSenha(novaSenha, confirmarSenha),
    }
    setErrosSenha(novosErros)
    setErroSenhaGeral(null)
    if (novosErros.senhaAtual || novosErros.novaSenha || novosErros.confirmar) return

    setSalvandoSenha(true)
    try {
      await perfilApi.alterarSenha({ senhaAtual, novaSenha })
      setSenhaAtual('')
      setNovaSenha('')
      setConfirmarSenha('')
      toast.sucesso('Sua senha foi alterada.', 'Segurança')
    } catch (falha) {
      setErroSenhaGeral(mensagemDeErro(falha))
    } finally {
      setSalvandoSenha(false)
    }
  }

  return (
    <div>
      <PageHeader
        titulo="Meu perfil"
        descricao="Quanto mais completo o perfil, mais precisa a compatibilidade das oportunidades."
      />

      {!perfil && (
        <Alert tom="info" titulo="Primeiro acesso" className="mb-4">
          Preencha o perfil acadêmico abaixo para desbloquear recomendações e inscrições.
        </Alert>
      )}

      <form onSubmit={salvarPerfil} className="space-y-4">
        <Card>
          <CardHeader
            titulo="Perfil acadêmico"
            descricao={
              perfil
                ? `Última atualização em ${formatarData(perfil.atualizadoEm)}`
                : 'Usado no cálculo de compatibilidade das vagas.'
            }
            icone={<GraduationCap className="h-5 w-5" aria-hidden="true" />}
          />
          <div className="space-y-5 p-4 sm:p-5">
            {erroGeral && (
              <Alert tom="erro" titulo="Não foi possível salvar o perfil">
                {erroGeral}
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Curso"
                value={form.curso}
                onChange={(evento) =>
                  setForm({ ...form, curso: evento.target.value as Curso })
                }
                opcoes={catalogos.cursos}
                obrigatorio
              />
              <Select
                label="Período"
                value={String(form.periodo)}
                onChange={(evento) => setForm({ ...form, periodo: Number(evento.target.value) })}
                opcoes={PERIODOS}
                obrigatorio
              />
              <Select
                label="Turno"
                value={form.turno}
                onChange={(evento) =>
                  setForm({ ...form, turno: evento.target.value as Turno })
                }
                opcoes={catalogos.turnos}
                obrigatorio
              />
              <Input
                label="E-mail de contato"
                type="email"
                placeholder={usuario.email}
                value={form.emailContato ?? ''}
                onChange={(evento) => {
                  setForm({ ...form, emailContato: evento.target.value || null })
                  setErroEmail(null)
                }}
                error={erroEmail}
                hint="Usado pelo responsável pela vaga para contato."
              />
            </div>

            <SeletorHabilidades
              value={form.habilidades}
              onChange={(habilidades) => setForm({ ...form, habilidades })}
            />

            <SeletorAreas
              opcoes={catalogos.areasInteresse}
              value={form.areasInteresse}
              onChange={(areasInteresse) => setForm({ ...form, areasInteresse })}
            />

            <GradeHorarios
              value={form.horariosDisponiveis}
              onChange={(horariosDisponiveis) => setForm({ ...form, horariosDisponiveis })}
            />

            <SeletorExperiencias
              opcoes={catalogos.experiencias}
              value={form.experiencias}
              onChange={(experiencias) => setForm({ ...form, experiencias })}
            />
          </div>
          <div className="flex justify-end border-t border-line bg-slate-50/60 px-4 py-3 sm:px-5">
            <Button
              type="submit"
              loading={salvando}
              leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
            >
              Salvar perfil
            </Button>
          </div>
        </Card>
      </form>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader titulo="Conta" descricao="Nome exibido e e-mail de acesso." />
          <form onSubmit={salvarConta} className="space-y-4 p-4 sm:p-5">
            <Input
              label="Nome completo"
              value={nomeConta}
              onChange={(evento) => {
                setNomeConta(evento.target.value)
                setErroNome(null)
              }}
              error={erroNome}
              obrigatorio
            />
            <div>
              <Input label="E-mail de acesso" value={usuario.email} readOnly disabled />
              <p className="mt-1.5 text-xs text-slate-500">
                O e-mail de acesso é usado no login e não pode ser alterado por aqui.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                CPF: {usuario.cpfMascarado}
              </span>
              <Button
                type="submit"
                variant="secondary"
                loading={salvandoConta}
                disabled={nomeConta.trim() === usuario.nomeCompleto}
                leftIcon={<UserRound className="h-4 w-4" aria-hidden="true" />}
              >
                Salvar nome
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <CardHeader
            titulo="Segurança"
            descricao="Altere sua senha de acesso."
            icone={<KeyRound className="h-5 w-5" aria-hidden="true" />}
          />
          <form onSubmit={salvarSenha} className="space-y-4 p-4 sm:p-5">
            {erroSenhaGeral && (
              <Alert tom="erro" titulo="Não foi possível alterar a senha">
                {erroSenhaGeral}
              </Alert>
            )}
            <Input
              label="Senha atual"
              type="password"
              autoComplete="current-password"
              value={senhaAtual}
              onChange={(evento) => {
                setSenhaAtual(evento.target.value)
                setErrosSenha((atual) => ({ ...atual, senhaAtual: null }))
              }}
              error={errosSenha.senhaAtual}
              obrigatorio
            />
            <Input
              label="Nova senha"
              type="password"
              autoComplete="new-password"
              value={novaSenha}
              onChange={(evento) => {
                setNovaSenha(evento.target.value)
                setErrosSenha((atual) => ({ ...atual, novaSenha: null }))
              }}
              error={errosSenha.novaSenha}
              hint="Mínimo de 8 caracteres."
              obrigatorio
            />
            <Input
              label="Confirmar nova senha"
              type="password"
              autoComplete="new-password"
              value={confirmarSenha}
              onChange={(evento) => {
                setConfirmarSenha(evento.target.value)
                setErrosSenha((atual) => ({ ...atual, confirmar: null }))
              }}
              error={errosSenha.confirmar}
              obrigatorio
            />
            <div className="flex justify-end">
              <Button type="submit" variant="secondary" loading={salvandoSenha}>
                Alterar senha
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
