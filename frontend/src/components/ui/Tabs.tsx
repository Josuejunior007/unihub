import { useRef, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'

export interface TabItem {
  id: string
  label: string
  count?: number
}

interface TabsProps {
  items: TabItem[]
  value: string
  onChange: (id: string) => void
  idBase: string
  className?: string
}

export function Tabs({ items, value, onChange, idBase, className }: TabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})

  const moverPara = (indice: number) => {
    const item = items[indice]
    if (!item) return
    onChange(item.id)
    refs.current[item.id]?.focus()
  }

  const aoTeclar = (evento: KeyboardEvent<HTMLElement>, indice: number) => {
    if (evento.key === 'ArrowRight') {
      evento.preventDefault()
      moverPara((indice + 1) % items.length)
    } else if (evento.key === 'ArrowLeft') {
      evento.preventDefault()
      moverPara((indice - 1 + items.length) % items.length)
    } else if (evento.key === 'Home') {
      evento.preventDefault()
      moverPara(0)
    } else if (evento.key === 'End') {
      evento.preventDefault()
      moverPara(items.length - 1)
    }
  }

  return (
    <div
      role="tablist"
      aria-label="Seções"
      className={cn(
        'flex gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-1.5 shadow-sm',
        className,
      )}
    >
      {items.map((item, indice) => {
        const ativo = item.id === value
        return (
          <button
            key={item.id}
            ref={(elemento) => {
              refs.current[item.id] = elemento
            }}
            role="tab"
            type="button"
            id={`${idBase}-tab-${item.id}`}
            aria-selected={ativo}
            aria-controls={`${idBase}-painel-${item.id}`}
            tabIndex={ativo ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(evento) => aoTeclar(evento, indice)}
            className={cn(
              'inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 text-sm font-medium transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1',
              ativo ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100',
            )}
          >
            {item.label}
            {typeof item.count === 'number' && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-xs font-semibold',
                  ativo ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700',
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
