import { Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { oportunidadesApi } from '@/api/endpoints'
import type {
  AreaInteresse,
  Curso,
  Experiencia,
  OportunidadeDetalhe,
  OportunidadePayload,
  SlotHorario,
  TipoOportunidade,
} from '@/api/types'
import {
  GradeHorarios,
  SeletorAreas,
  SeletorExperiencias,
  SeletorHabilidades,
} from '@/components/perfil/Seletores'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/Toast'
import type { OpcaoCatalogo } from '@/components/ui/Select'
import { useCatalogos } from '@/hooks/useCatalogos'
import { mensagemDeErro } from '@/lib/erros'
import { validarPrazoFuturo, validarUrl } from '@/lib/validacao'

interface FormVaga {
  tipo: TipoOportunidade
  titulo: string
  descricao: string
  vagas: string
  prazoInscricao: string
  editalUrl: string
  orientacoes: string
  cursos: Curso[]
  habilidades: string[]
  areas: AreaInteresse[]
  periodoMin: string
  periodoMax: string
  horarios: SlotHorario[]
  experiencias: Experiencia[]
}

interface ErrosVaga {
  tipo?: string | null
  titulo?: string | null
  descricao?: string | null
  vagas?: string | null
  prazo?: string | null
  edital?: string | null
  orientacoes?: string | null
  periodo?: string | null
  requisitos?: string | null
}

function dataDaquiA(dias: number): string {
  const data = new Date()
  data.setDate(data.getDate() + dias)
  return data.toISOString().slice(0, 10)
}

function formInicial(oportunidade: OportunidadeDetalhe | null): FormVaga {
  if (!oportunidade) {
    return {
      tipo: 'MONITORIA',
      titulo: '',
      descricao: '',
      vagas: '3',
      prazoInscricao: dataDaquiA(30),
      editalUrl: '',
      orientacoes: '',
      cursos: [],
      habilidades: [],
      areas: [],
      periodoMin: '',
      periodoMax: '',
      horarios: [],
      experiencias: [],
    }
  }
  return {
    tipo: oportunidade.tipo,
    titulo: oportunidade.titulo,
    descricao: oportunidade.descricao,
    vagas: String(oportunidade.vagas),
    prazoInscricao: oportunidade.prazoInscricao,
    editalUrl: oportunidade.editalUrl ?? '',
    orientacoes: oportunidade.orientacoesCandidaturaExterna ?? '',
    cursos: [...oportunidade.requisitos.cursosElegiveis],
    habilidades: [...oportunidade.requisitos.habilidadesExigidas],
    areas: [...oportunidade.requisitos.areasEixos],
    periodoMin:
      oportunidade.requisitos.periodoMin !== null
        ? String(oportunidade.requisitos.periodoMin)
        : '',
    periodoMax:
      oportunidade.requisitos.periodoMax !== null
        ? String(oportunidade.requisitos.periodoMax)
        : '',
    horarios: [...oportunidade.requisitos.horariosExigidos],
    experiencias: [...oportunidade.requisitos.experienciasExigidas],
  }
}

function SeletorCursos({
  opcoes,
  value,
  onChange,
}: {
  opcoes: OpcaoCatalogo[]
  value: Curso[]
  onChange: (cursos: Curso[]) => void
}) {
  const alternar = (curso: Curso) => {
    onChange(value.includes(curso) ? value.filter((item) => item !== curso) : [...value, curso])
  }
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-ink">Cursos elegíveis</legend>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((opcao) => {
          const curso = opcao.valor as Curso
          return (
            <Chip key={opcao.valor} selected={value.includes(curso)} onClick={() => alternar(curso)}>
              {opcao.rotulo}
            </Chip>
          )
        })}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">
        Se nenhum curso for marcado, a vaga fica aberta a todos os cursos.
      </p>
    </fieldset>
  )
}

interface OportunidadeFormModalProps {
  open: boolean
  onClose: () => void
  oportunidade: OportunidadeDetalhe | null
  onSalvo: (detalhe: OportunidadeDetalhe) => void
}

export function OportunidadeFormModal({
  open,
  onClose,
  oportunidade,
  onSalvo,
}: OportunidadeFormModalProps) {
  const catalogos = useCatalogos()
  const toast = useToast()
  const [form, setForm] = useState<FormVaga>(() => formInicial(oportunidade))
  const [erros, setErros] = useState<ErrosVaga>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [topicos, setTopicos] = useState('')
  const [sugerindo, setSugerindo] = useState(false)
  const [erroSugestao, setErroSugestao] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setForm(formInicial(oportunidade))
    setErros({})
    setErroGeral(null)
    setTopicos('')
    setErroSugestao(null)
  }, [open, oportunidade])

  const editando = Boolean(oportunidade)
  const emRevisaoPublicada = oportunidade?.status === 'PUBLICADA'
  const hoje = useMemo(() => new Date().toISOString().slice(0, 10), [])

  const sugerirDescricao = async () => {
    if (!topicos.trim()) {
      setErroSugestao('Descreva os tópicos da vaga para gerar a sugestão.')
      return
    }
    setSugerindo(true)
    setErroSugestao(null)
    try {
      const resposta = await oportunidadesApi.sugerirDescricao({ topicos: topicos.trim() })
      setForm((atual) => ({
        ...atual,
        descricao: resposta.descricaoSugerida || atual.descricao,
        habilidades: Array.from(
          new Set([...atual.habilidades, ...resposta.requisitosSugeridos.habilidades]),
        ),
        areas: Array.from(new Set([...atual.areas, ...resposta.requisitosSugeridos.areasEixos])),
      }))
      setErros((atual) => ({ ...atual, descricao: null, requisitos: null }))
      toast.info(
        'A descrição e os requisitos sugeridos foram aplicados ao formulário. Revise antes de salvar.',
        'Assistente de IA',
      )
    } catch (falha) {
      setErroSugestao(mensagemDeErro(falha))
    } finally {
      setSugerindo(false)
    }
  }

  const validar = (): ErrosVaga => {
    const novos: ErrosVaga = {}
    if (!form.titulo.trim()) novos.titulo = 'Informe o título da oportunidade.'
    else if (form.titulo.trim().length > 160) novos.titulo = 'O título deve ter até 160 caracteres.'

    if (!form.descricao.trim()) novos.descricao = 'Informe a descrição da oportunidade.'

    const vagas = Number(form.vagas)
    if (!Number.isInteger(vagas) || vagas < 1) novos.vagas = 'Informe pelo menos 1 vaga.'

    const erroPrazo = validarPrazoFuturo(form.prazoInscricao)
    if (erroPrazo) novos.prazo = erroPrazo

    const erroEdital = validarUrl(form.editalUrl)
    if (erroEdital) novos.edital = erroEdital

    if (form.tipo === 'CARREIRA' && !form.orientacoes.trim()) {
      novos.orientacoes =
        'Vagas de carreira exigem as orientações de candidatura externa.'
    }

    if (form.periodoMin || form.periodoMax) {
      const minimo = form.periodoMin ? Number(form.periodoMin) : null
      const maximo = form.periodoMax ? Number(form.periodoMax) : null
      if (minimo !== null && (!Number.isInteger(minimo) || minimo < 1 || minimo > 12)) {
        novos.periodo = 'O período mínimo deve estar entre 1 e 12.'
      } else if (maximo !== null && (!Number.isInteger(maximo) || maximo < 1 || maximo > 12)) {
        novos.periodo = 'O período máximo deve estar entre 1 e 12.'
      } else if (minimo !== null && maximo !== null && minimo > maximo) {
        novos.periodo = 'O período mínimo não pode ser maior que o máximo.'
      }
    }

    const algumCriterio =
      form.cursos.length > 0 ||
      form.habilidades.length > 0 ||
      form.areas.length > 0 ||
      form.horarios.length > 0 ||
      form.experiencias.length > 0 ||
      Boolean(form.periodoMin) ||
      Boolean(form.periodoMax)
    if (!algumCriterio) {
      novos.requisitos =
        'Configure ao menos um critério de requisitos (curso, habilidade, área, período, horário ou experiência).'
    }
    return novos
  }

  const aoSubmeter = async (evento: FormEvent) => {
    evento.preventDefault()
    const novosErros = validar()
    setErros(novosErros)
    if (Object.values(novosErros).some(Boolean)) return

    const payload: OportunidadePayload = {
      tipo: form.tipo,
      titulo: form.titulo.trim(),
      descricao: form.descricao.trim(),
      vagas: Number(form.vagas),
      prazoInscricao: form.prazoInscricao,
      editalUrl: form.editalUrl.trim() || null,
      orientacoesCandidaturaExterna:
        form.tipo === 'CARREIRA' ? form.orientacoes.trim() || null : null,
      requisitos: {
        cursosElegiveis: form.cursos,
        habilidadesExigidas: form.habilidades.map((item) => item.trim()).filter(Boolean),
        areasEixos: form.areas,
        periodoMin: form.periodoMin ? Number(form.periodoMin) : null,
        periodoMax: form.periodoMax ? Number(form.periodoMax) : null,
        horariosExigidos: form.horarios,
        experienciasExigidas: form.experiencias,
      },
    }

    setSalvando(true)
    setErroGeral(null)
    try {
      const salva = oportunidade
        ? await oportunidadesApi.atualizar(oportunidade.id, payload)
        : await oportunidadesApi.criar(payload)
      onSalvo(salva)
      onClose()
      if (!oportunidade) {
        toast.sucesso(
          salva.tipo === 'CARREIRA'
            ? 'Vaga de carreira publicada imediatamente.'
            : 'Rascunho criado. Envie ao COPEX quando estiver pronto.',
          'Oportunidade criada',
        )
      } else if (salva.status === 'EM_ANALISE' && oportunidade.status === 'PUBLICADA') {
        toast.sucesso(
          'As alterações foram enviadas para análise do COPEX. A versão homologada segue publicada.',
          'Revisão enviada',
        )
      } else {
        toast.sucesso('As alterações foram salvas.', 'Oportunidade atualizada')
      }
    } catch (falha) {
      setErroGeral(mensagemDeErro(falha))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!salvando) onClose()
      }}
      title={editando ? 'Editar oportunidade' : 'Nova oportunidade'}
      description={
        editando
          ? 'Alterações em vagas publicadas entram em análise do COPEX.'
          : 'Preencha os dados e os critérios usados no motor de compatibilidade.'
      }
      size="lg"
      dismissable={!salvando}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={salvando}>
            Cancelar
          </Button>
          <Button type="submit" form="form-oportunidade" loading={salvando}>
            {editando ? 'Salvar alterações' : 'Criar oportunidade'}
          </Button>
        </>
      }
    >
      <form id="form-oportunidade" onSubmit={aoSubmeter} className="space-y-6" noValidate>
        {erroGeral && (
          <Alert tom="erro" titulo="Não foi possível salvar">
            {erroGeral}
          </Alert>
        )}

        {emRevisaoPublicada && (
          <Alert tom="aviso">
            Esta vaga está publicada. Ao salvar, as alterações entram em análise do COPEX e a
            versão homologada continua visível para os alunos.
          </Alert>
        )}

        <section className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Dados da vaga
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Tipo"
              value={form.tipo}
              onChange={(evento) =>
                setForm({ ...form, tipo: evento.target.value as TipoOportunidade })
              }
              opcoes={catalogos.tiposOportunidade}
              obrigatorio
            />
            <Input
              label="Vagas"
              type="number"
              min={1}
              step={1}
              value={form.vagas}
              onChange={(evento) => {
                setForm({ ...form, vagas: evento.target.value })
                setErros((atual) => ({ ...atual, vagas: null }))
              }}
              error={erros.vagas}
              obrigatorio
            />
          </div>

          <Input
            label="Título"
            value={form.titulo}
            onChange={(evento) => {
              setForm({ ...form, titulo: evento.target.value })
              setErros((atual) => ({ ...atual, titulo: null }))
            }}
            error={erros.titulo}
            maxLength={160}
            placeholder="Ex.: Monitoria de Algoritmos"
            obrigatorio
          />

          <Textarea
            label="Descrição"
            value={form.descricao}
            onChange={(evento) => {
              setForm({ ...form, descricao: evento.target.value })
              setErros((atual) => ({ ...atual, descricao: null }))
            }}
            error={erros.descricao}
            rows={6}
            placeholder="Descreva a oportunidade, as atividades previstas e o processo seletivo."
            obrigatorio
          />

          <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-600" aria-hidden="true" />
              <p className="text-sm font-medium text-ink">Sugerir descrição com IA</p>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Informe tópicos-chave e o assistente preenche a descrição, habilidades e áreas.
            </p>
            <Input
              value={topicos}
              onChange={(evento) => {
                setTopicos(evento.target.value)
                setErroSugestao(null)
              }}
              placeholder="Ex.: monitoria de algoritmos, java, segunda à noite"
              error={erroSugestao}
              className="mt-2"
              aria-label="Tópicos para a sugestão de descrição"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-2"
              loading={sugerindo}
              onClick={() => void sugerirDescricao()}
              leftIcon={<Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Gerar sugestão
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Prazo de inscrição"
              type="date"
              value={form.prazoInscricao}
              min={hoje}
              onChange={(evento) => {
                setForm({ ...form, prazoInscricao: evento.target.value })
                setErros((atual) => ({ ...atual, prazo: null }))
              }}
              error={erros.prazo}
              obrigatorio
            />
            <Input
              label="URL do edital"
              type="url"
              value={form.editalUrl}
              onChange={(evento) => {
                setForm({ ...form, editalUrl: evento.target.value })
                setErros((atual) => ({ ...atual, edital: null }))
              }}
              error={erros.edital}
              placeholder="https://…/edital.pdf"
              hint="Opcional. Link público para o edital."
            />
          </div>

          {form.tipo === 'CARREIRA' && (
            <>
              <Alert tom="info">
                Vagas do tipo carreira são publicadas imediatamente no UniHub (sem homologação
                prévia) e a candidatura acontece em canal externo.
              </Alert>
              <Textarea
                label="Orientações de candidatura externa"
                value={form.orientacoes}
                onChange={(evento) => {
                  setForm({ ...form, orientacoes: evento.target.value })
                  setErros((atual) => ({ ...atual, orientacoes: null }))
                }}
                error={erros.orientacoes}
                rows={4}
                placeholder="Ex.: envie currículo para vagas@empresa.com até 20/12."
                obrigatorio
              />
            </>
          )}
        </section>

        <section className="space-y-5 border-t border-line pt-5">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Requisitos e critérios
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Só os critérios configurados abaixo entram no cálculo de compatibilidade.
            </p>
          </div>

          {erros.requisitos && <Alert tom="erro">{erros.requisitos}</Alert>}

          <SeletorCursos
            opcoes={catalogos.cursos}
            value={form.cursos}
            onChange={(cursos) => {
              setForm({ ...form, cursos })
              setErros((atual) => ({ ...atual, requisitos: null }))
            }}
          />

          <SeletorHabilidades
            label="Habilidades exigidas"
            hint="Habilidades técnicas ou comportamentais desejadas."
            value={form.habilidades}
            onChange={(habilidades) => {
              setForm({ ...form, habilidades })
              setErros((atual) => ({ ...atual, requisitos: null }))
            }}
          />

          <SeletorAreas
            label="Áreas / eixos"
            hint="Áreas temáticas da vaga."
            opcoes={catalogos.areasInteresse}
            value={form.areas}
            onChange={(areas) => {
              setForm({ ...form, areas })
              setErros((atual) => ({ ...atual, requisitos: null }))
            }}
          />

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-ink">Faixa de período</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Período mínimo"
                type="number"
                min={1}
                max={12}
                value={form.periodoMin}
                onChange={(evento) => {
                  setForm({ ...form, periodoMin: evento.target.value })
                  setErros((atual) => ({ ...atual, periodo: null, requisitos: null }))
                }}
                placeholder="1"
              />
              <Input
                label="Período máximo"
                type="number"
                min={1}
                max={12}
                value={form.periodoMax}
                onChange={(evento) => {
                  setForm({ ...form, periodoMax: evento.target.value })
                  setErros((atual) => ({ ...atual, periodo: null, requisitos: null }))
                }}
                placeholder="12"
              />
            </div>
            {erros.periodo ? (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {erros.periodo}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">
                Deixe em branco para não exigir período específico.
              </p>
            )}
          </fieldset>

          <GradeHorarios
            label="Horários exigidos"
            hint="O aluno precisa ter disponibilidade em todos os slots marcados."
            value={form.horarios}
            onChange={(horarios) => {
              setForm({ ...form, horarios })
              setErros((atual) => ({ ...atual, requisitos: null }))
            }}
          />

          <SeletorExperiencias
            label="Experiências exigidas"
            hint="Experiências prévias desejadas (opcional)."
            opcoes={catalogos.experiencias}
            value={form.experiencias}
            onChange={(experiencias) => {
              setForm({ ...form, experiencias })
              setErros((atual) => ({ ...atual, requisitos: null }))
            }}
          />
        </section>
      </form>
    </Modal>
  )
}
