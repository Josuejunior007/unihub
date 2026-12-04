import { notificacoesApi } from '@/api/endpoints'
import { useAutenticacao } from '@/auth/AuthContext'
import { EVENTO_NOTIFICACOES_ATUALIZADAS } from '@/lib/eventos'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Contador de notificações não lidas exibido no header/sidebar.
 * Atualiza na navegação, a cada 60 s e quando a página de notificações avisa.
 */
export function useNaoLidas(): number {
  const [total, setTotal] = useState(0)
  const { autenticado } = useAutenticacao()
  const local = useLocation()

  useEffect(() => {
    if (!autenticado) return
    let montado = true
    const buscar = () => {
      notificacoesApi
        .contagemNaoLidas()
        .then((resposta) => {
          if (montado) setTotal(resposta.total)
        })
        .catch(() => {
          // Contador é acessório: falhas silenciosas não atrapalham a navegação.
        })
    }
    buscar()
    const intervalo = window.setInterval(buscar, 60_000)
    window.addEventListener(EVENTO_NOTIFICACOES_ATUALIZADAS, buscar)
    return () => {
      montado = false
      window.clearInterval(intervalo)
      window.removeEventListener(EVENTO_NOTIFICACOES_ATUALIZADAS, buscar)
    }
  }, [autenticado, local.pathname])

  return autenticado ? total : 0
}
