import { NavLink } from 'react-router-dom'
import { useAutenticacao } from '@/auth/AuthContext'
import { cn } from '@/lib/utils'
import { itensDoPapel } from './navegacao'

export function Sidebar({ naoLidas }: { naoLidas: number }) {
  const { usuario } = useAutenticacao()
  if (!usuario) return null

  const itens = itensDoPapel(usuario.role)

  return (
    <aside className="fixed bottom-0 left-0 top-16 z-30 hidden w-64 flex-col border-r border-line bg-white lg:flex">
      <nav aria-label="Navegação principal" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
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
                  'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1',
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icone
                    className={cn('h-5 w-5 shrink-0', isActive ? 'text-brand-600' : 'text-slate-500')}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.rotulo}</span>
                  {contagem > 0 && (
                    <span className="ml-auto min-w-5 rounded-full bg-red-600 px-1.5 py-0.5 text-center text-[10px] font-bold text-white">
                      {contagem > 99 ? '99+' : contagem}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>
      <div className="border-t border-line px-4 py-4">
        <p className="text-xs font-semibold text-slate-600">UniHub · UNIT</p>
        <p className="mt-0.5 text-xs text-slate-500">Oportunidades acadêmicas</p>
      </div>
    </aside>
  )
}
