import { cn } from '@/utils/cn'

type SpinnerProps = {
  className?: string
}

export function Spinner({ className }: SpinnerProps) {
  return (
    <div className={cn('size-8 animate-spin rounded-full border-4 border-primary border-t-transparent', className)} />
  )
}

type PageSpinnerProps = {
  className?: string
  spinnerClassName?: string
}

export function PageSpinner({ className, spinnerClassName }: PageSpinnerProps) {
  return (
    <div className={cn('flex min-h-[40vh] items-center justify-center', className)}>
      <div className={cn('relative flex size-14 items-center justify-center', spinnerClassName)}>
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-primary/25 border-t-primary" />
        <img src="/images/logo.webp" alt="" className="size-1/2 animate-pulse object-contain" />
      </div>
    </div>
  )
}
