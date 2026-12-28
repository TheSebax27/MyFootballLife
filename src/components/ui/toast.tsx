import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'
import { cn } from '@/utils/cn'

type ToastVariant = 'success' | 'error' | 'info'

type ToastItem = {
  id: number
  message: string
  variant: ToastVariant
}

type Listener = (toasts: ToastItem[]) => void

let toasts: ToastItem[] = []
let nextId = 1
const listeners = new Set<Listener>()

function emit() {
  for (const listener of listeners) listener(toasts)
}

function push(message: string, variant: ToastVariant) {
  const id = nextId++
  toasts = [...toasts, { id, message, variant }]
  emit()
  setTimeout(() => dismiss(id), 4000)
  return id
}

function dismiss(id: number) {
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

export const toast = Object.assign(
  (message: string) => push(message, 'info'),
  {
    success: (message: string) => push(message, 'success'),
    error: (message: string) => push(message, 'error'),
    info: (message: string) => push(message, 'info'),
    dismiss,
  },
)

const VARIANT_ICON: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
}

const VARIANT_CLASS: Record<ToastVariant, string> = {
  success: 'border-primary/30 [&_svg]:text-primary',
  error: 'border-destructive/30 [&_svg]:text-destructive',
  info: 'border-border [&_svg]:text-muted-foreground',
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>(toasts)

  useEffect(() => {
    listeners.add(setItems)
    return () => {
      listeners.delete(setItems)
    }
  }, [])

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6">
      {items.map((item) => {
        const Icon = VARIANT_ICON[item.variant]
        return (
          <div
            key={item.id}
            className={cn(
              'animate-in fade-in slide-in-from-top-2 pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-lg border bg-card p-3.5 pr-2 text-sm shadow-lg',
              VARIANT_CLASS[item.variant],
            )}
          >
            <Icon className="mt-0.5 size-4.5 shrink-0" />
            <p className="flex-1 text-foreground">{item.message}</p>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <X className="size-3.5" />
              <span className="sr-only">Cerrar</span>
            </button>
          </div>
        )
      })}
    </div>,
    document.body,
  )
}
