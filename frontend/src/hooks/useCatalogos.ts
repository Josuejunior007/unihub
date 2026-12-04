import { useEffect, useState } from 'react'
import { catalogsApi } from '@/api/endpoints'
import type { Catalogos } from '@/api/types'
import { CATALOGOS_FALLBACK } from '@/lib/rotulos'

let cache: Catalogos | null = null
let requisicao: Promise<Catalogos> | null = null

/**
 * Catálogos de domínio (`GET /catalogos`) com cache em memória e fallback local.
 * Evita duplicar enums nos formulários: os valores vêm sempre do contrato.
 */
export function useCatalogos(): Catalogos {
  const [catalogos, setCatalogos] = useState<Catalogos>(cache ?? CATALOGOS_FALLBACK)

  useEffect(() => {
    if (cache) return
    let montado = true
    requisicao ??= catalogsApi
      .obter()
      .catch(() => CATALOGOS_FALLBACK)
      .then((resultado) => {
        cache = resultado
        requisicao = null
        return resultado
      })
    requisicao.then((resultado) => {
      if (montado) setCatalogos(resultado)
    })
    return () => {
      montado = false
    }
  }, [])

  return catalogos
}
