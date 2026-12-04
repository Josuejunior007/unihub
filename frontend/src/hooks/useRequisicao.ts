import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DependencyList,
  type Dispatch,
  type SetStateAction,
} from 'react'
import { mensagemDeErro } from '@/lib/erros'

export interface EstadoRequisicao<T> {
  dados: T | null
  carregando: boolean
  erro: string | null
  recarregar: () => void
  setDados: Dispatch<SetStateAction<T | null>>
}

/**
 * Hook de leitura de dados com estados de loading/erro e refetch manual.
 * Use `deps` para controlar quando a requisição precisa ser refeita.
 */
export function useRequisicao<T>(
  buscar: () => Promise<T>,
  deps: DependencyList = [],
  opcoes: { ativo?: boolean } = {},
): EstadoRequisicao<T> {
  const { ativo = true } = opcoes
  const [dados, setDados] = useState<T | null>(null)
  const [carregando, setCarregando] = useState(ativo)
  const [erro, setErro] = useState<string | null>(null)
  const [gatilho, setGatilho] = useState(0)
  const buscarRef = useRef(buscar)

  useEffect(() => {
    buscarRef.current = buscar
  }, [buscar])

  useEffect(() => {
    if (!ativo) {
      setCarregando(false)
      return
    }
    let montado = true
    setCarregando(true)
    setErro(null)
    buscarRef
      .current()
      .then((resultado) => {
        if (montado) setDados(resultado)
      })
      .catch((falha: unknown) => {
        if (montado) setErro(mensagemDeErro(falha))
      })
      .finally(() => {
        if (montado) setCarregando(false)
      })
    return () => {
      montado = false
    }
    // A lista de dependências é repassada intencionalmente para o hook.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo, gatilho, ...deps])

  const recarregar = useCallback(() => setGatilho((valor) => valor + 1), [])

  return { dados, carregando, erro, recarregar, setDados }
}

/** Debounce de um valor (usado na busca textual). */
export function useDebounce<T>(valor: T, atraso = 350): T {
  const [debounced, setDebounced] = useState(valor)

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebounced(valor), atraso)
    return () => window.clearTimeout(timeout)
  }, [valor, atraso])

  return debounced
}

/** Atualiza o título do documento por página. */
export function useTitulo(titulo: string): void {
  useEffect(() => {
    document.title = titulo ? `${titulo} · UniHub` : 'UniHub · Oportunidades acadêmicas da UNIT'
    return () => {
      document.title = 'UniHub · Oportunidades acadêmicas da UNIT'
    }
  }, [titulo])
}
