import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed',
          {
            'bg-[#1B4332] text-white hover:bg-[#15362a] active:scale-95': variant === 'primary',
            'bg-white border border-[#1B4332] text-[#1B4332] hover:bg-[#F9F6EF] active:scale-95': variant === 'secondary',
            'text-[#1B4332] hover:bg-[#1B4332]/10 active:scale-95': variant === 'ghost',
            'bg-red-600 text-white hover:bg-red-700 active:scale-95': variant === 'danger',
            'px-3 py-1.5 text-sm': size === 'sm',
            'px-5 py-2.5 text-base': size === 'md',
            'px-7 py-3.5 text-lg': size === 'lg',
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'
