import { useEffect, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

const OTHER = '__other__'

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
}

export function CatalogSelect({
  label,
  htmlFor,
  value,
  onChange,
  options,
  placeholder,
  otherLabel = 'Otro (escribir manualmente)',
  error,
  optional,
  required,
}: CatalogSelectProps) {
  const [isOther, setIsOther] = useState(false)

  // Si el valor actual no está en el catálogo (carga, edición de datos viejos), caer a texto libre
  useEffect(() => {
    if (options.length === 0) {
      setIsOther(true)
      return
    }
    if (value && !options.some((o) => o.name === value)) {
      setIsOther(true)
    }
  }, [options, value])

  const labelNode = (
    <Label htmlFor={htmlFor}>
      {label}{' '}
      {required && <span className="text-destructive">*</span>}
      {optional && <span className="text-xs text-muted-foreground">(opcional)</span>}
    </Label>
  )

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

  return (
    <div className="space-y-1.5">
      {labelNode}
      <Select
        value={value}
        onValueChange={(v) => {
          if (v === OTHER) {
            setIsOther(true)
            onChange('')
            return
          }
          onChange(v)
        }}
      >
        <SelectTrigger id={htmlFor}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.id} value={o.name}>{o.name}</SelectItem>
          ))}
          <SelectItem value={OTHER}>{otherLabel}</SelectItem>
        </SelectContent>
      </Select>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
