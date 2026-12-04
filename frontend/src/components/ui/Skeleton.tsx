import { cn } from '@/lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-xl bg-slate-200/80', className)}
    />
  )
}

/** Placeholder de card de oportunidade. */
export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5" aria-hidden="true">
      <div className="flex items-start justify-between gap-4">
        <div className="w-full space-y-2.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="h-10 w-10 shrink-0" />
      </div>
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
    </div>
  )
}

export function SkeletonLista({ itens = 3 }: { itens?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Carregando resultados">
      {Array.from({ length: itens }, (_, indice) => (
        <SkeletonCard key={indice} />
      ))}
    </div>
  )
}
