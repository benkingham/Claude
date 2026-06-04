import { cn } from '@/lib/utils'

interface BadgeProps {
  label: string
  variant?: 'level' | 'system' | 'excellent' | 'good' | 'possible' | 'default'
  className?: string
}

export function Badge({ label, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        {
          'bg-[#1B4332]/10 border-[#1B4332]/30 text-[#1B4332]': variant === 'level',
          'bg-[#C9A84C]/10 border-[#C9A84C]/40 text-[#8B6914]': variant === 'system',
          'bg-green-100 border-green-300 text-green-800': variant === 'excellent',
          'bg-blue-100 border-blue-300 text-blue-800': variant === 'good',
          'bg-gray-100 border-gray-300 text-gray-600': variant === 'possible',
          'bg-gray-50 border-gray-200 text-gray-700': variant === 'default',
        },
        className
      )}
    >
      {label}
    </span>
  )
}
