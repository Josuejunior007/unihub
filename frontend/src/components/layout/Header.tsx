import { Bell, LogOut, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ROTULOS } from '@/lib/rotulos'
import { cn } from '@/lib/utils'
import { useAutenticacao } from '@/auth/AuthContext'
import { rotaInicial } from '@/auth/roles'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { MarcaUniHub } from './MarcaUniHub'
import { itensDoPapel } from './navegacao'

interface HeaderProps {
  naoLidas: number
}

export function Header({ naoLidas }: HeaderProps) {
  const { usuario, sair } = useAutenticacao()
  const navigate = useNavigate()
  const [menuAberto, setMenuAberto] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuAberto) return
    const aoClicarFora = (evento: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(evento.target as Node)) {
        setMenuAberto(false)
      }
    }
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setMenuAberto(false)
    }
    document.addEventListener('mousedown', aoClicarFora)
    document.addEventListener('keydown', aoTeclar)
    return () => {
      document.removeEventListener('mousedown', aoClicarFora)
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [menuAberto])

  if (!usuario) return null

  const itens = itensDoPapel(usuario.role)
  const temPerfil = itens.some((item) => item.para === '/perfil')
  const contador = naoLidas > 99 ? '99+' : String(naoLidas)

  const encerrarSessao = () => {
    setMenuAberto(false)
    sair()
    navigate('/login', { replace: true })
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <MarcaUniHub para={rotaInicial(usuario.role)} />

        <div className="flex items-center gap-1.5 sm:gap-2">
          <NavLink
            to="/notificacoes"
            aria-label={
              naoLidas > 0 ? `Notificações, ${naoLidas} não lidas` : 'Notificações'
            }
            className={({ isActive }) =>
              cn(
                'relative flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 transition-colors',
                'hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
                isActive && 'bg-brand-50 text-brand-700',
              )
            }
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {naoLidas > 0 && (
              <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {contador}
              </span>
            )}
          </NavLink>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuAberto((aberto) => !aberto)}
              aria-haspopup="menu"
              aria-expanded={menuAberto}
              aria-label={`Menu de ${usuario.nomeCompleto}`}
              className="flex min-h-11 items-center gap-2 rounded-xl border border-transparent px-1.5 py-1 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 sm:px-2"
            >
              <Avatar nome={usuario.nomeCompleto} size="md" />
              <span className="hidden max-w-[10rem] truncate text-sm font-medium text-ink md:block">
                {usuario.nomeCompleto.split(' ')[0]}
              </span>
            </button>

            {menuAberto && (
              <div
                role="menu"
                aria-label="Menu do usuário"
                className="absolute right-0 top-full z-50 mt-2 w-64 animate-fade-in rounded-2xl border border-line bg-white p-2 shadow-xl"
              >
                <div className="border-b border-line px-3 pb-3 pt-2">
                  <p className="truncate text-sm font-semibold text-ink">
                    {usuario.nomeCompleto}
                  </p>
                  <p className="truncate text-xs text-slate-500">{usuario.email}</p>
                  <span className="mt-2 inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                    {ROTULOS.role[usuario.role]}
                  </span>
                </div>
                {temPerfil && (
                  <Link
                    role="menuitem"
                    to="/perfil"
                    onClick={() => setMenuAberto(false)}
                    className="mt-1 flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <UserRound className="h-4 w-4" aria-hidden="true" />
                    Meu perfil
                  </Link>
                )}
                <Link
                  role="menuitem"
                  to="/notificacoes"
                  onClick={() => setMenuAberto(false)}
                  className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  Notificações
                </Link>
                <div className="mt-1 border-t border-line pt-1">
                  <Button
                    variant="ghost"
                    fullWidth
                    leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
                    className="justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
                    role="menuitem"
                    onClick={encerrarSessao}
                  >
                    Sair
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
