import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'

// ----- Sub-components (data carriers only) -----

export function SelectTrigger({ children, className, id }: { children?: ReactNode; className?: string; id?: string }) {
  void children
  void className
  void id
  return null // Select renders the actual element
}

export function SelectValue({ placeholder }: { placeholder?: string }) {
  void placeholder
  return null
}

export function SelectContent({ children }: { children: ReactNode }) {
  void children
  return null
}

export function SelectItem({ value, children }: { value: string; children: ReactNode }) {
  void value
  void children
  return null
}

// ----- Select: does all the work -----

interface SelectProps {
  value: string
  onValueChange: (v: string) => void
  children: ReactNode
}

export function Select({ value, onValueChange, children }: SelectProps) {
  let triggerId: string | undefined
  let triggerClassName: string | undefined
  let placeholder: string | undefined
  const options: { value: string; label: ReactNode }[] = []

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    const el = child as ReactElement<{ children?: ReactNode; className?: string; id?: string; placeholder?: string }>

    if (el.type === SelectTrigger) {
      triggerClassName = el.props.className
      triggerId = el.props.id
      // SelectValue inside trigger
      Children.forEach(el.props.children, (sv) => {
        if (isValidElement(sv) && (sv as ReactElement<{ placeholder?: string }>).type === SelectValue) {
          placeholder = (sv as ReactElement<{ placeholder?: string }>).props.placeholder
        }
      })
    }

    if (el.type === SelectContent) {
      Children.forEach(el.props.children, (item) => {
        if (!isValidElement(item)) return
        const it = item as ReactElement<{ value: string; children: ReactNode }>
        if (it.type === SelectItem) {
          options.push({ value: it.props.value, label: it.props.children })
        }
      })
    }
  })

  return (
    <div className="relative">
      <select
        id={triggerId}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        className={cn(
          'flex h-9 w-full appearance-none rounded-md border border-input bg-transparent px-3 py-1 pr-8 text-base shadow-xs transition-[color,box-shadow] outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
          'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
          'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
          triggerClassName,
        )}
      >
        {placeholder && !value && (
          <option value="" disabled hidden>{placeholder}</option>
        )}
        {options.map((opt) => (
          <option key={String(opt.value)} value={String(opt.value)}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}
