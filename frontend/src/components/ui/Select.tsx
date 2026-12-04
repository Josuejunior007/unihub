import { ChevronDown } from 'lucide-react'
import { useId, type SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface Opcao {
  valor: string
  rotulo: string
}

/** Alias para os itens de catálogo retornados por `GET /catalogos`. */
export type OpcaoCatalogo = Opcao

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  hint?: string
  error?: string | null
  obrigatorio?: boolean
  opcoes: Opcao[]
  placeholder?: string
}

export function Select({
  label,
  hint,
  error,
  obrigatorio = false,
  opcoes,
  placeholder,
  className,
  id,
  ...resto
}: SelectProps) {
  const idGerado = useId()
  const selectId = id ?? idGerado
  const idHint = hint ? `${selectId}-hint` : undefined
  const idErro = error ? `${selectId}-erro` : undefined
  const descritoPor = [idHint, idErro].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
          {obrigatorio && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={descritoPor}
          className={cn(
            'min-h-11 w-full appearance-none rounded-xl border bg-white px-3.5 py-2.5 pr-10 text-sm text-ink shadow-sm transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus:border-brand-500',
            'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
            error
              ? 'border-red-400 focus-visible:ring-red-500'
              : 'border-line hover:border-slate-300',
          )}
          {...resto}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {opcoes.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.rotulo}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        />
      </div>
      {hint && !error && (
        <p id={idHint} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={idErro} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
