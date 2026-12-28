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
      <Spinner className={spinnerClassName} />
    </div>
  )
}
