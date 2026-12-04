import { iniciais } from '@/lib/format'
import { cn } from '@/lib/utils'

interface AvatarProps {
  nome: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const TAMANHOS = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
} as const

/** Avatar com iniciais (decorativo: o nome deve ser exibido ao lado). */
export function Avatar({ nome, size = 'md', className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700 ring-1 ring-inset ring-brand-200',
        TAMANHOS[size],
        className,
      )}
    >
      {iniciais(nome)}
    </span>
  )
}
