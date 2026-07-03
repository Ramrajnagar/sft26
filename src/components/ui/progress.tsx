import * as React from 'react'
import { cn } from '@/utils/cn'

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
  variant?: 'default' | 'success' | 'warning'
}

const variantStyles = {
  default: 'bg-brand-600',
  success: 'bg-success',
  warning: 'bg-warning',
}

function Progress({ value, max = 100, variant = 'default', className, ...props }: ProgressProps) {
  const pct = Math.min(Math.max((value / max) * 100, 0), 100)
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn('h-2 w-full rounded-full bg-surface-200 overflow-hidden', className)}
      {...props}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-500 ease-out', variantStyles[variant])}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

export { Progress }
