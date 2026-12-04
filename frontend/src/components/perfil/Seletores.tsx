import { Plus } from 'lucide-react'
import { useId, useState } from 'react'
import type { AreaInteresse, Experiencia, SlotHorario } from '@/api/types'
import type { OpcaoCatalogo } from '@/components/ui/Select'
import { Chip } from '@/components/ui/Chip'
import { DIAS_SEMANA, PERIODOS_DIA, SLOTS_HORARIO, rotuloSlot } from '@/lib/rotulos'
import { cn } from '@/lib/utils'

/* -------------------------------------------------------------------------- */
/* Habilidades                                                                */
/* -------------------------------------------------------------------------- */

const SUGESTOES_HABILIDADES = [
  'Java',
  'Python',
  'JavaScript',
  'TypeScript',
  'SQL',
  'React',
  'Spring Boot',
  'C/C++',
  'Excel',
  'Power BI',
  'Git',
  'Pesquisa científica',
  'Escrita acadêmica',
  'Comunicação',
  'Inglês',
  'Liderança',
  'Gestão de projetos',
  'Figma',
]

interface SeletorHabilidadesProps {
  value: string[]
  onChange: (habilidades: string[]) => void
  label?: string
  hint?: string
  sugestoes?: string[]
}

export function SeletorHabilidades({
  value,
  onChange,
  label = 'Habilidades',
  hint = 'Adicione habilidades e pressione Enter.',
  sugestoes: sugestoesCustom,
}: SeletorHabilidadesProps) {
  const idCampo = useId()
  const [texto, setTexto] = useState('')

  const adicionar = (habilidade: string) => {
    const limpa = habilidade.trim()
    if (!limpa) return
    const jaExiste = value.some((item) => item.toLowerCase() === limpa.toLowerCase())
    if (!jaExiste) onChange([...value, limpa])
    setTexto('')
  }

  const sugestoes = (sugestoesCustom ?? SUGESTOES_HABILIDADES).filter(
    (sugestao) =>
      !value.some((item) => item.toLowerCase() === sugestao.toLowerCase()) &&
      (!texto.trim() || sugestao.toLowerCase().includes(texto.trim().toLowerCase())),
  ).slice(0, 8)

  return (
    <div>
      <label htmlFor={idCampo} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={idCampo}
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          placeholder="Digite uma habilidade (ex.: Java)"
          className="min-h-11 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm transition-colors placeholder:text-slate-500 hover:border-slate-300 focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1"
          onKeyDown={(evento) => {
            if (evento.key === 'Enter') {
              evento.preventDefault()
              adicionar(texto)
            }
          }}
        />
        <button
          type="button"
          onClick={() => adicionar(texto)}
          disabled={!texto.trim()}
          aria-label="Adicionar habilidade"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {value.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {value.map((habilidade) => (
            <Chip
              key={habilidade}
              selected
              onRemove={() => onChange(value.filter((item) => item !== habilidade))}
              removeLabel={`Remover habilidade ${habilidade}`}
            >
              {habilidade}
            </Chip>
          ))}
        </div>
      )}

      {sugestoes.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-medium text-slate-500">Sugestões</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {sugestoes.map((sugestao) => (
              <button
                key={sugestao}
                type="button"
                onClick={() => adicionar(sugestao)}
                className="inline-flex min-h-11 items-center gap-1 rounded-full border border-dashed border-slate-300 bg-white px-3 text-xs font-medium text-slate-600 transition-colors hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                {sugestao}
              </button>
            ))}
          </div>
        </div>
      )}
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Áreas de interesse                                                         */
/* -------------------------------------------------------------------------- */

interface SeletorAreasProps {
  opcoes: OpcaoCatalogo[]
  value: AreaInteresse[]
  onChange: (areas: AreaInteresse[]) => void
  label?: string
  hint?: string
}

export function SeletorAreas({
  opcoes,
  value,
  onChange,
  label = 'Áreas de interesse',
  hint = 'Selecione as áreas em que você gostaria de atuar.',
}: SeletorAreasProps) {
  const alternar = (area: AreaInteresse) => {
    onChange(value.includes(area) ? value.filter((item) => item !== area) : [...value, area])
  }

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((opcao) => {
          const area = opcao.valor as AreaInteresse
          return (
            <Chip key={opcao.valor} selected={value.includes(area)} onClick={() => alternar(area)}>
              {opcao.rotulo}
            </Chip>
          )
        })}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
    </fieldset>
  )
}

/* -------------------------------------------------------------------------- */
/* Disponibilidade de horários                                                */
/* -------------------------------------------------------------------------- */

interface GradeHorariosProps {
  value: SlotHorario[]
  onChange: (horarios: SlotHorario[]) => void
  label?: string
  hint?: string
}

export function GradeHorarios({
  value,
  onChange,
  label = 'Disponibilidade de horários',
  hint = 'Marque os períodos em que você pode se dedicar à oportunidade.',
}: GradeHorariosProps) {
  const alternar = (slot: SlotHorario) => {
    onChange(value.includes(slot) ? value.filter((item) => item !== slot) : [...value, slot])
  }

  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium text-ink">{label}</legend>
      <p className="mb-2 text-xs text-slate-500">{hint}</p>
      <div className="overflow-x-auto">
        <div
          role="group"
          aria-label="Grade de horários disponíveis"
          className="grid min-w-[20rem] grid-cols-[3.5rem_repeat(3,1fr)] gap-1.5"
        >
          <span aria-hidden="true" />
          {PERIODOS_DIA.map((periodo) => (
            <span
              key={periodo.chave}
              className="pb-1 text-center text-xs font-medium text-slate-500"
            >
              {periodo.rotulo}
            </span>
          ))}
          {DIAS_SEMANA.map((dia) => (
            <div key={dia.chave} className="contents">
              <span className="flex items-center text-xs font-medium text-slate-600">
                {dia.rotulo}
              </span>
              {PERIODOS_DIA.map((periodo) => {
                const slot = `${dia.chave}_${periodo.chave}` as SlotHorario
                const marcado = value.includes(slot)
                return (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={marcado}
                    aria-label={rotuloSlot(slot)}
                    onClick={() => alternar(slot)}
                    className={cn(
                      'flex min-h-11 items-center justify-center rounded-xl border text-xs font-medium transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1',
                      marcado
                        ? 'border-brand-500 bg-brand-600 text-white shadow-sm'
                        : 'border-line bg-white text-slate-500 hover:border-brand-300 hover:bg-brand-50',
                    )}
                  >
                    {marcado ? 'Disponível' : '—'}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {value.length === 0
          ? 'Nenhum horário selecionado.'
          : `${value.length} de ${SLOTS_HORARIO.length} períodos selecionados.`}
      </p>
    </fieldset>
  )
}

/* -------------------------------------------------------------------------- */
/* Experiências                                                               */
/* -------------------------------------------------------------------------- */

interface SeletorExperienciasProps {
  opcoes: OpcaoCatalogo[]
  value: Experiencia[]
  onChange: (experiencias: Experiencia[]) => void
  label?: string
  hint?: string
}

export function SeletorExperiencias({
  opcoes,
  value,
  onChange,
  label = 'Experiências',
  hint = 'Marque as experiências que você já teve (opcional).',
}: SeletorExperienciasProps) {
  const alternar = (experiencia: Experiencia) => {
    onChange(
      value.includes(experiencia)
        ? value.filter((item) => item !== experiencia)
        : [...value, experiencia],
    )
  }

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((opcao) => {
          const experiencia = opcao.valor as Experiencia
          return (
            <Chip
              key={opcao.valor}
              selected={value.includes(experiencia)}
              onClick={() => alternar(experiencia)}
            >
              {opcao.rotulo}
            </Chip>
          )
        })}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
    </fieldset>
  )
}
