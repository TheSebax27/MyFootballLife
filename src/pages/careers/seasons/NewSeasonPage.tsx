import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useCareer } from '@/hooks/useCareer'
import { useAuth } from '@/hooks/useAuth'
import { useCurrentClub } from '@/hooks/useCurrentClub'
import { useFootballCatalog } from '@/hooks/useFootballCatalog'
import { supabase } from '@/services/supabase/client'
import { seasonSchema, type SeasonFormValues } from '@/schemas/season'
import { CatalogSelect } from '@/components/shared/CatalogSelect'
import { filterClubsByLeague } from '@/utils/catalog'

function buildLabel(startYear: string): string {
  const year = parseInt(startYear, 10)
  if (isNaN(year)) return ''
  return `${year}/${String(year + 1).slice(-2)}`
}

export function NewSeasonPage() {
  const { career } = useCareer()
  const { user } = useAuth()
  const navigate = useNavigate()
  const currentClub = useCurrentClub(career.id, career.club_name)
  const { clubs, leagues, loading: catalogLoading } = useFootballCatalog()
  const clubOptions = filterClubsByLeague(clubs, leagues, career.league_name)
  const [serverError, setServerError] = useState<string | null>(null)
  const isPlayer = career.mode === 'player'

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SeasonFormValues>({
    resolver: zodResolver(seasonSchema),
    defaultValues: { status: 'in_progress', label: '', start_year: '' },
  })

  const clubName = watch('club_name')

  // El label se mantiene en sync con el año mientras el usuario no lo edite a mano
  const lastAutoLabelRef = useRef('')

  useEffect(() => {
    if (currentClub) setValue('club_name', currentClub, { shouldValidate: false })
  }, [currentClub])

  // Sugiere el año siguiente a la última temporada registrada en esta carrera
  useEffect(() => {
    supabase
      .from('seasons')
      .select('start_year')
      .eq('career_id', career.id)
      .order('start_year', { ascending: false })
      .limit(1)
      .then(({ data }) => {
        const last = data?.[0]?.start_year
        if (last) {
          const nextYear = String(last + 1)
          setValue('start_year', nextYear, { shouldValidate: false })
          const autoLabel = buildLabel(nextYear)
          setValue('label', autoLabel, { shouldValidate: false })
          lastAutoLabelRef.current = autoLabel
        }
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [career.id])

  function handleStartYearChange(e: ChangeEvent<HTMLInputElement>) {
    const autoLabel = buildLabel(e.target.value)
    const currentLabel = watch('label')
    if (!currentLabel || currentLabel === lastAutoLabelRef.current) {
      setValue('label', autoLabel, { shouldValidate: false })
      lastAutoLabelRef.current = autoLabel
    }
  }

  const startYearField = register('start_year')

  async function onSubmit(values: SeasonFormValues) {
    if (!user) return
    setServerError(null)
    const { error } = await supabase.from('seasons').insert({
      career_id: career.id,
      start_year: parseInt(values.start_year, 10),
      label: values.label,
      club_name: values.club_name || null,
      status: values.status,
      notes: values.notes || null,
      formation: values.formation || null,
    })
    if (error) {
      setServerError('No se pudo crear la temporada. Inténtalo de nuevo.')
      return
    }
    navigate(`/careers/${career.id}/seasons`, { replace: true })
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="size-4" />
        Volver
      </button>

      <h1 className="mb-6 text-2xl font-bold tracking-tight">Nueva temporada</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Carrera: <span className="font-medium text-foreground">{career.name}</span>
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Datos de la temporada</h2>

          {/* Start year */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="start_year">Año de inicio *</Label>
              <Input
                id="start_year"
                placeholder="2024"
                aria-invalid={!!errors.start_year}
                {...startYearField}
                onChange={(e) => {
                  startYearField.onChange(e)
                  handleStartYearChange(e)
                }}
              />
              {errors.start_year && (
                <p className="text-sm text-destructive">{errors.start_year.message}</p>
              )}
            </div>

            {/* Label */}
            <div className="space-y-1.5">
              <Label htmlFor="label">Nombre de la temporada *</Label>
              <Input
                id="label"
                placeholder="2024/25"
                aria-invalid={!!errors.label}
                {...register('label')}
              />
              {errors.label ? (
                <p className="text-sm text-destructive">{errors.label.message}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Se auto-completa al introducir el año.
                </p>
              )}
            </div>
          </div>

          {/* Club name */}
          <CatalogSelect
            label="Club"
            htmlFor="club_name"
            optional
            value={clubName ?? ''}
            onChange={(v) => setValue('club_name', v, { shouldValidate: true })}
            options={clubOptions.map((c) => ({ id: c.id, name: c.name }))}
            placeholder="Selecciona un club"
            error={errors.club_name?.message}
            loading={catalogLoading}
          />

          {/* Formation — solo tiene sentido si diriges al equipo */}
          {!isPlayer && <div className="space-y-1.5">
            <Label htmlFor="formation">Formación (opcional)</Label>
            <Input
              id="formation"
              placeholder="Ej. 4-3-3, 4-2-3-1..."
              {...register('formation')}
            />
            {errors.formation && (
              <p className="text-sm text-destructive">{errors.formation.message}</p>
            )}
          </div>}

          {/* Status */}
          <div className="space-y-2">
            <Label>Estado</Label>
            <div className="flex gap-2">
              {(
                [
                  { value: 'in_progress', label: 'En curso' },
                  { value: 'completed', label: 'Completada' },
                ] as const
              ).map(({ value, label: optLabel }) => {
                const checked = watch('status') === value
                return (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm transition-colors ${
                      checked
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-input bg-transparent text-foreground hover:bg-accent'
                    }`}
                  >
                    <input
                      type="radio"
                      value={value}
                      className="sr-only"
                      {...register('status')}
                    />
                    {optLabel}
                  </label>
                )
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="notes">Notas (opcional)</Label>
            <Textarea
              id="notes"
              placeholder="Objetivos, contexto u observaciones de esta temporada..."
              rows={3}
              aria-invalid={!!errors.notes}
              {...register('notes')}
            />
            {errors.notes && (
              <p className="text-sm text-destructive">{errors.notes.message}</p>
            )}
          </div>
        </section>

        {serverError && (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{serverError}</p>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Crear temporada'}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  )
}
