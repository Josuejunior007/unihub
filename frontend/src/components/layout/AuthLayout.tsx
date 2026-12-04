import { Bell, Sparkles, Target } from 'lucide-react'
import type { ReactNode } from 'react'
import { MarcaUniHub } from './MarcaUniHub'

interface AuthLayoutProps {
  titulo: string
  subtitulo: string
  children: ReactNode
  rodape?: ReactNode
}

const DESTAQUES = [
  {
    icone: Target,
    titulo: 'Recomendações por compatibilidade',
    texto: 'Veja o quanto cada oportunidade combina com o seu perfil acadêmico.',
  },
  {
    icone: Sparkles,
    titulo: 'Copilot para tirar dúvidas',
    texto: 'Consulte requisitos, prazos e editais com o assistente do UniHub.',
  },
  {
    icone: Bell,
    titulo: 'Avisos em um só lugar',
    texto: 'Acompanhe aprovações, inscrições e resultados sem perder prazos.',
  },
]

export function AuthLayout({ titulo, subtitulo, children, rodape }: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4">
          <MarcaUniHub />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-8 sm:py-12">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1fr_minmax(0,30rem)]">
          <section aria-labelledby="pitch-unihub" className="hidden lg:block">
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
              Plataforma acadêmica da UNIT
            </p>
            <h2
              id="pitch-unihub"
              className="mt-2 text-3xl font-semibold tracking-tight text-ink"
            >
              Oportunidades acadêmicas com a sua cara.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              Centralize monitorias, iniciação científica, projetos de extensão e vagas de
              carreira. O UniHub calcula sua compatibilidade e organiza suas inscrições.
            </p>
            <ul className="mt-8 space-y-4">
              {DESTAQUES.map((item) => {
                const Icone = item.icone
                return (
                  <li key={item.titulo} className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <Icone className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-ink">{item.titulo}</span>
                      <span className="mt-0.5 block text-sm text-slate-500">{item.texto}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="mx-auto w-full max-w-lg rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-8">
            <h1 className="text-2xl font-semibold tracking-tight text-ink">{titulo}</h1>
            <p className="mt-1.5 text-sm text-slate-500">{subtitulo}</p>
            <div className="mt-6">{children}</div>
            {rodape && <div className="mt-6">{rodape}</div>}
          </section>
        </div>
      </main>

      <footer className="border-t border-line bg-white py-4">
        <p className="mx-auto max-w-6xl px-4 text-center text-xs text-slate-500">
          UniHub · Universidade Tiradentes (UNIT) — ambiente acadêmico
        </p>
      </footer>
    </div>
  )
}
