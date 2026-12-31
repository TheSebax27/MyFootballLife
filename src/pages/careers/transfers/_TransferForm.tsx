import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CatalogSelect } from '@/components/shared/CatalogSelect'
import { useFootballCatalog } from '@/hooks/useFootballCatalog'
import { filterClubsByLeague } from '@/utils/catalog'
import { transferSchema, TRANSFER_TYPES, TRANSFER_TYPE_LABEL, type TransferFormValues } from '@/schemas/transfer'
import type { SeasonRow } from '@/types/database'

type Props = {
  defaultValues?: Partial<TransferFormValues>
  currentClub?: string
  leagueName?: string | null
  seasons: SeasonRow[]
  onSubmit: (values: TransferFormValues) => Promise<void>
  serverError: string | null
  submitLabel: string
  onCancel: () => void
}

// Qué lado del movimiento es "tu club" según el tipo (para autocompletarlo)
const MY_CLUB_SIDE: Partial<Record<TransferFormValues['type'], 'from' | 'to'>> = {
  purchase: 'to',
  sale: 'from',
  loan_in: 'to',
  loan_out: 'from',
  free_in: 'to',
  free_out: 'from',
  youth_promotion: 'to',
  retirement: 'from',
}

export function TransferForm({ defaultValues, currentClub, leagueName, seasons, onSubmit, serverError, submitLabel, onCancel }: Props) {
  const { clubs, leagues, loading: catalogLoading } = useFootballCatalog()
  const myClubOptions = filterClubsByLeague(clubs, leagues, leagueName)
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      type: 'purchase',
      currency: 'EUR',
      ...defaultValues,
    },
  })

  useEffect(() => {
    if (!defaultValues?.season_id && seasons.length === 1) {
      setValue('season_id', seasons[0].id)
    }
  }, [seasons])

  const selectedType = watch('type')
  const fromClubName = watch('from_club_name')
  const toClubName = watch('to_club_name')

  // Autocompleta "tu club" en el lado que corresponda según el tipo de movimiento,
  // y lo mueve de lado si cambias el tipo (ej. de Compra a Venta)
  const prevTypeRef = useRef(selectedType)
  useEffect(() => {
    if (!currentClub) return
    const side = MY_CLUB_SIDE[selectedType]
    if (side) {
      const myField = side === 'to' ? 'to_club_name' : 'from_club_name'
      const otherField = side === 'to' ? 'from_club_name' : 'to_club_name'
      if (!watch(myField)) setValue(myField, currentClub, { shouldValidate: false })
      if (prevTypeRef.current !== selectedType && watch(otherField) === currentClub) {
        setValue(otherField, '', { shouldValidate: false })
      }
    }
    prevTypeRef.current = selectedType
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedType, currentClub])

  // El lado que es "tu club" se limita a tu liga; el otro club puede ser de cualquier liga
  const mySide = MY_CLUB_SIDE[selectedType]
  const fromOptions = mySide === 'from' ? myClubOptions : clubs
  const toOptions = mySide === 'to' ? myClubOptions : clubs

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        {/* Columna izquierda */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Movimiento</h2>

            {/* Season */}
            <div className="space-y-1.5">
              <Label htmlFor="season_id">Temporada *</Label>
              <div className="relative">
                <select
                  id="season_id"
                  aria-invalid={!!errors.season_id}
                  className="flex h-9 w-full appearance-none rounded-md border border-input bg-transparent px-3 py-1 pr-8 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm"
                  {...register('season_id')}
                >
                  <option value="">Selecciona una temporada</option>
                  {seasons.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} {s.club_name ? `— ${s.club_name}` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              </div>
              {errors.season_id && <p className="text-sm text-destructive">{errors.season_id.message}</p>}
            </div>

            {/* Type */}
            <div className="space-y-2">
              <Label>Tipo de movimiento *</Label>
              <div className="flex flex-wrap gap-2">
                {TRANSFER_TYPES.map((type) => {
                  const checked = selectedType === type
                  return (
                    <label
                      key={type}
                      className={`flex cursor-pointer items-center rounded-lg border px-3 py-2 text-sm transition-colors ${
                        checked
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-input bg-transparent text-foreground hover:bg-accent'
                      }`}
                    >
                      <input type="radio" value={type} className="sr-only" {...register('type')} />
                      {TRANSFER_TYPE_LABEL[type]}
                    </label>
                  )
                })}
              </div>
              {errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
            </div>

            {/* Player name */}
            <div className="space-y-1.5">
              <Label htmlFor="player_name">Nombre del jugador *</Label>
              <Input
                id="player_name"
                placeholder="Nombre completo"
                aria-invalid={!!errors.player_name}
                {...register('player_name')}
              />
              {errors.player_name && <p className="text-sm text-destructive">{errors.player_name.message}</p>}
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Notas</h2>
            <div className="space-y-1.5">
              <Label htmlFor="notes">Notas (opcional)</Label>
              <Textarea
                id="notes"
                placeholder="Detalles del fichaje..."
                rows={3}
                aria-invalid={!!errors.notes}
                {...register('notes')}
              />
              {errors.notes && <p className="text-sm text-destructive">{errors.notes.message}</p>}
            </div>
          </section>
        </div>

        {/* Columna derecha */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Clubes</h2>

            {/* Clubs */}
            <div className="grid grid-cols-2 gap-4">
              <CatalogSelect
                label="Club de origen"
                optional
                htmlFor="from_club_name"
                value={fromClubName ?? ''}
                onChange={(v) => setValue('from_club_name', v, { shouldValidate: true })}
                options={fromOptions.map((c) => ({ id: c.id, name: c.name }))}
                placeholder="Club vendedor / cedente"
                error={errors.from_club_name?.message}
                loading={catalogLoading}
              />
              <CatalogSelect
                label="Club de destino"
                optional
                htmlFor="to_club_name"
                value={toClubName ?? ''}
                onChange={(v) => setValue('to_club_name', v, { shouldValidate: true })}
                options={toOptions.map((c) => ({ id: c.id, name: c.name }))}
                placeholder="Club comprador / receptor"
                error={errors.to_club_name?.message}
                loading={catalogLoading}
              />
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Condiciones</h2>

            {/* Fee + Currency */}
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="fee">Traspaso (opcional)</Label>
                <Input
                  id="fee"
                  inputMode="decimal"
                  placeholder="0"
                  aria-invalid={!!errors.fee}
                  {...register('fee')}
                />
                {errors.fee && <p className="text-sm text-destructive">{errors.fee.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="currency">Moneda</Label>
                <div className="relative">
                  <select
                    id="currency"
                    className="flex h-9 w-full appearance-none rounded-md border border-input bg-transparent px-3 py-1 pr-8 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
                    {...register('currency')}
                  >
                    {['EUR', 'USD', 'GBP', 'BRL', 'ARS', 'MXN'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>
            </div>

            {/* Wage + Contract */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="wage_weekly">Salario semanal (opcional)</Label>
                <Input
                  id="wage_weekly"
                  inputMode="decimal"
                  placeholder="0"
                  aria-invalid={!!errors.wage_weekly}
                  {...register('wage_weekly')}
                />
                {errors.wage_weekly && <p className="text-sm text-destructive">{errors.wage_weekly.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contract_until">Contrato hasta (año)</Label>
                <Input
                  id="contract_until"
                  inputMode="numeric"
                  placeholder="2027"
                  aria-invalid={!!errors.contract_until}
                  {...register('contract_until')}
                />
                {errors.contract_until && <p className="text-sm text-destructive">{errors.contract_until.message}</p>}
              </div>
            </div>

            {/* Transfer date */}
            <div className="space-y-1.5">
              <Label htmlFor="transfer_date">Fecha (opcional)</Label>
              <Input id="transfer_date" type="date" {...register('transfer_date')} />
            </div>
          </section>
        </div>
      </div>

      {serverError && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{serverError}</p>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando...' : submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
