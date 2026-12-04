import { NavLink } from 'react-router-dom'
import { useAutenticacao } from '@/auth/AuthContext'
import { cn } from '@/lib/utils'
import { itensDoPapel } from './navegacao'

export function BottomNav({ naoLidas }: { naoLidas: number }) {
  const { usuario } = useAutenticacao()
  if (!usuario) return null

  const itens = itensDoPapel(usuario.role).slice(0, 5)

  return (
    <nav
      aria-label="Navegação rápida"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto flex max-w-lg items-stretch">
        {itens.map((item) => {
          const Icone = item.icone
          const contagem = item.para === '/notificacoes' ? naoLidas : 0
          return (
            <NavLink
              key={item.para}
              to={item.para}
              end={item.fim}
              className={({ isActive }) =>
                cn(
                  'relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 px-1 py-1.5 transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500',
                  isActive ? 'text-brand-700' : 'text-slate-500 hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'flex h-8 w-12 items-center justify-center rounded-full transition-colors',
                      isActive && 'bg-brand-50',
                    )}
                  >
                    <Icone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="max-w-full truncate text-[11px] font-medium leading-none">
                    {item.rotuloCurto}
                  </span>
                  {contagem > 0 && (
                    <span className="absolute right-[calc(50%-1.4rem)] top-1 min-w-4 rounded-full bg-red-600 px-1 text-center text-[9px] font-bold leading-4 text-white">
                      {contagem > 9 ? '9+' : contagem}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
