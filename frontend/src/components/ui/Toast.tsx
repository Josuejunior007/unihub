import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/utils'

type TipoToast = 'sucesso' | 'erro' | 'info'

interface ToastItem {
  id: number
  tipo: TipoToast
  titulo?: string
  mensagem: string
}

interface ToastApi {
  sucesso: (mensagem: string, titulo?: string) => void
  erro: (mensagem: string, titulo?: string) => void
  info: (mensagem: string, titulo?: string) => void
}

const ToastContext = createContext<ToastApi | null>(null)

const DURACAO: Record<TipoToast, number> = {
  sucesso: 4200,
  info: 4200,
  erro: 7000,
}

const ESTILOS: Record<
  TipoToast,
  { card: string; icone: ReactNode; aria: 'status' | 'alert' }
> = {
  sucesso: {
    card: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icone: <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
    aria: 'status',
  },
  erro: {
    card: 'border-red-200 bg-red-50 text-red-900',
    icone: <AlertCircle className="h-5 w-5 text-red-600" aria-hidden="true" />,
    aria: 'alert',
  },
  info: {
    card: 'border-brand-200 bg-white text-ink',
    icone: <Info className="h-5 w-5 text-brand-600" aria-hidden="true" />,
    aria: 'status',
  },
}

function ItemToast({ item, aoFechar }: { item: ToastItem; aoFechar: (id: number) => void }) {
  const estilo = ESTILOS[item.tipo]
  const [pausado, setPausado] = useState(false)

  useEffect(() => {
    if (pausado) return
    const timer = window.setTimeout(() => aoFechar(item.id), DURACAO[item.tipo])
    return () => window.clearTimeout(timer)
  }, [pausado, item.id, item.tipo, aoFechar])

  return (
    <div
      role={estilo.aria}
      className={cn(
        'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg animate-toast-in',
        estilo.card,
      )}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      <span className="mt-0.5 shrink-0">{estilo.icone}</span>
      <div className="min-w-0 flex-1">
        {item.titulo && <p className="text-sm font-semibold">{item.titulo}</p>}
        <p className="text-sm leading-snug">{item.mensagem}</p>
      </div>
      <button
        type="button"
        onClick={() => aoFechar(item.id)}
        aria-label="Fechar notificação"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-current opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ToastItem[]>([])
  const proximoId = useRef(0)

  const remover = useCallback((id: number) => {
    setItens((atuais) => atuais.filter((item) => item.id !== id))
  }, [])

  const adicionar = useCallback((tipo: TipoToast, mensagem: string, titulo?: string) => {
    proximoId.current += 1
    const id = proximoId.current
    setItens((atuais) => [...atuais.slice(-3), { id, tipo, titulo, mensagem }])
  }, [])

  const api = useMemo<ToastApi>(
    () => ({
      sucesso: (mensagem, titulo) => adicionar('sucesso', mensagem, titulo),
      erro: (mensagem, titulo) => adicionar('erro', mensagem, titulo),
      info: (mensagem, titulo) => adicionar('info', mensagem, titulo),
    }),
    [adicionar],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 top-20 z-[70] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-4 sm:items-end"
      >
        {itens.map((item) => (
          <ItemToast key={item.id} item={item} aoFechar={remover} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastApi {
  const contexto = useContext(ToastContext)
  if (!contexto) throw new Error('useToast deve ser usado dentro de <ToastProvider>.')
  return contexto
}
