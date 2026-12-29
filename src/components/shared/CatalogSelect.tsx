import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { cn } from '@/utils/cn'

type CatalogOption = { id: string; name: string }

type CatalogSelectProps = {
  label: string
  htmlFor: string
  value: string
  onChange: (name: string) => void
  options: CatalogOption[]
  placeholder?: string
  otherLabel?: string
  error?: string
  optional?: boolean
  required?: boolean
  loading?: boolean
}

export function CatalogSelect({
  label,
  htmlFor,
  value,
  onChange,
  options,
  placeholder = 'Buscar...',
  otherLabel = 'Otro (escribir manualmente)',
  error,
  optional,
  required,
  loading,
}: CatalogSelectProps) {
  const [isOther, setIsOther] = useState(false)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  // Si el valor actual no está en el catálogo (carga, edición de datos viejos), caer a texto libre
  useEffect(() => {
    if (options.length === 0) return
    if (value && !options.some((o) => o.name === value)) {
      setIsOther(true)
    }
  }, [options, value])

  useEffect(() => {
    if (!open) return
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const labelNode = (
    <Label htmlFor={htmlFor}>
      {label}{' '}
      {required && <span className="text-destructive">*</span>}
      {optional && <span className="text-xs text-muted-foreground">(opcional)</span>}
    </Label>
  )

  if (loading) {
    return (
      <div className="space-y-1.5">
        {labelNode}
        <div className="h-9 w-full animate-pulse rounded-md bg-muted/40" />
      </div>
    )
  }

  if (isOther || options.length === 0) {
    return (
      <div className="space-y-1.5">
        {labelNode}
        <Input
          id={htmlFor}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={!!error}
        />
        {options.length > 0 && (
          <button
            type="button"
            onClick={() => { setIsOther(false); onChange('') }}
            className="text-xs text-primary hover:underline"
          >
            Elegir del catálogo
          </button>
        )}
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    )
  }

  const filtered = query.trim()
    ? options.filter((o) => o.name.toLowerCase().includes(query.trim().toLowerCase()))
    : options

  return (
    <div className="space-y-1.5" ref={containerRef}>
      {labelNode}
      <div className="relative">
        <button
          type="button"
          id={htmlFor}
          onClick={() => { setOpen((o) => !o); setQuery('') }}
          aria-invalid={!!error}
          className={cn(
            'flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors',
            'hover:bg-accent/40',
            open && 'border-ring ring-[3px] ring-ring/50',
            error && 'border-destructive',
          )}
        >
          <span className={cn('truncate text-left', !value && 'text-muted-foreground')}>
            {value || placeholder}
          </span>
          <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} />
        </button>

        {open && (
          <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border border-border bg-popover shadow-lg">
            <div className="flex items-center gap-2 border-b border-border px-2.5 py-2">
              <Search className="size-3.5 shrink-0 text-muted-foreground" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} className="shrink-0 text-muted-foreground hover:text-foreground">
                  <X className="size-3.5" />
                </button>
              )}
            </div>
            <div className="max-h-56 overflow-y-auto py-1">
              {filtered.length === 0 && (
                <p className="px-3 py-2 text-sm text-muted-foreground">Sin resultados.</p>
              )}
              {filtered.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => { onChange(o.name); setOpen(false); setQuery('') }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-accent',
                    o.name === value && 'text-primary',
                  )}
                >
                  <span className="truncate">{o.name}</span>
                  {o.name === value && <Check className="size-3.5 shrink-0" />}
                </button>
              ))}
              <button
                type="button"
                onClick={() => { setIsOther(true); onChange(''); setOpen(false); setQuery('') }}
                className="flex w-full items-center px-3 py-2 text-left text-sm text-muted-foreground hover:bg-accent"
              >
                {otherLabel}
              </button>
            </div>
          </div>
        )}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
