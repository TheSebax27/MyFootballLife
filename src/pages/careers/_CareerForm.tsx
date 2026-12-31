import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useGames } from '@/hooks/useGames'
import { useFootballCatalog } from '@/hooks/useFootballCatalog'
import { careerSchema, type CareerFormValues } from '@/schemas/career'
import { cn } from '@/utils/cn'
import { COUNTRIES } from '@/constants/countries'
import { CatalogSelect } from '@/components/shared/CatalogSelect'
import { filterClubsByLeague } from '@/utils/catalog'

type CareerFormProps = {
  defaultValues?: Partial<CareerFormValues>
  lockedMode?: boolean
  hideNationalTeam?: boolean
  onSubmit: (values: CareerFormValues) => Promise<void>
  serverError: string | null
  submitLabel: string
  onCancel?: () => void
}

export function CareerForm({ defaultValues, lockedMode, hideNationalTeam, onSubmit, serverError, submitLabel, onCancel }: CareerFormProps) {
  const games = useGames()
  const { leagues, clubs, nationalTeams, loading: catalogLoading } = useFootballCatalog()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CareerFormValues>({
    resolver: zodResolver(careerSchema),
    defaultValues: {
      mode: 'manager',
      visibility: 'private',
      ...defaultValues,
    },
  })

  const mode = watch('mode')
  const visibility = watch('visibility')
  const gameId = watch('game_id')
  const position = watch('position')
  const leagueName = watch('league_name')
  const clubName = watch('club_name')
  const nationalTeam = watch('national_team')

  const matchedLeague = leagues.find((l) => l.name === leagueName)
  const clubOptions = filterClubsByLeague(clubs, leagues, leagueName)

  // Solo limpiamos el club cuando la liga cambia a una liga distinta del catálogo
  // (no en cada tecla mientras se escribe texto libre, que no matchea ninguna liga).
  const prevLeagueIdRef = useRef<string | undefined>(matchedLeague?.id)

  // set first game as default once loaded
  useEffect(() => {
    if (games.length > 0 && !defaultValues?.game_id) {
      setValue('game_id', games[0].id)
    }
  }, [games, defaultValues?.game_id, setValue])

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        {/* Columna izquierda */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Datos básicos</h2>

            {/* Nombre */}
            <div className="space-y-1.5">
              <Label htmlFor="name">
                Nombre de la carrera <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                placeholder="Ej. Mi carrera con el Real Madrid"
                aria-invalid={!!errors.name}
                {...register('name')}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            {/* Videojuego */}
            <div className="space-y-1.5">
              <Label>
                Videojuego <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                {games.map((g) => (
                  <label
                    key={g.id}
                    className={cn(
                      'flex flex-1 cursor-pointer items-center justify-center rounded-md border px-3 py-2 text-sm font-medium transition-colors',
                      gameId === g.id
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-input text-muted-foreground hover:bg-accent',
                    )}
                  >
                    <input type="radio" value={g.id} className="sr-only" {...register('game_id')} />
                    {g.name}
                  </label>
                ))}
              </div>
              {errors.game_id && <p className="text-xs text-destructive">{errors.game_id.message}</p>}
            </div>

            {/* Modalidad — oculta cuando viene del selector de cards */}
            {!lockedMode && <div className="space-y-1.5">
              <Label>
                Modalidad <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                {([
                  { value: 'manager', label: 'Director Técnico' },
                  { value: 'player',  label: 'Jugador' },
                ] as const).map(({ value, label }) => (
                  <label
                    key={value}
                    className={cn(
                      'flex flex-1 cursor-pointer items-center justify-center rounded-md border px-3 py-2 text-sm font-medium transition-colors',
                      mode === value
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-input text-muted-foreground hover:bg-accent',
                    )}
                  >
                    <input type="radio" value={value} className="sr-only" {...register('mode')} />
                    {label}
                  </label>
                ))}
              </div>
            </div>}

            {/* Año de inicio */}
            <div className="space-y-1.5">
              <Label htmlFor="start_year">
                Año de inicio <span className="text-destructive">*</span>
              </Label>
              <Input
                id="start_year"
                type="number"
                placeholder="Ej. 2024"
                min={1990}
                max={2100}
                aria-invalid={!!errors.start_year}
                {...register('start_year')}
              />
              {errors.start_year && (
                <p className="text-xs text-destructive">{errors.start_year.message}</p>
              )}
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {mode === 'manager' ? 'Director técnico' : 'Jugador'}
            </h2>

            {/* Posición — solo en modo jugador */}
            {mode === 'player' && (
              <div className="space-y-2">
                <Label>
                  Posición <span className="text-destructive">*</span>
                </Label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {([
                    { value: 'portero',        label: 'Portero',        img: '/images/positions/portero.jpg' },
                    { value: 'defensa',        label: 'Defensa',        img: '/images/positions/defensa.jpg' },
                    { value: 'mediocampista',  label: 'Mediocampista',  img: '/images/positions/mediocampista.jpg' },
                    { value: 'delantero',      label: 'Delantero',      img: '/images/positions/delantero.jpg' },
                  ] as const).map(({ value, label, img }) => (
                      <label
                        key={value}
                        className={cn(
                          'relative cursor-pointer overflow-hidden rounded-xl border-2 transition-all',
                          position === value
                            ? 'border-primary shadow-[0_0_0_1px] shadow-primary/30'
                            : 'border-transparent hover:border-border',
                        )}
                      >
                        <input type="radio" value={value} className="sr-only" {...register('position')} />
                        <img
                          src={img}
                          alt={label}
                          className="aspect-[3/4] w-full object-cover object-top"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                        <span className={cn(
                          'absolute bottom-2 left-0 right-0 text-center text-sm font-semibold',
                          position === value ? 'text-primary' : 'text-white',
                        )}>
                          {label}
                        </span>
                      </label>
                  ))}
                </div>
                {errors.position && <p className="text-xs text-destructive">{errors.position.message}</p>}
              </div>
            )}

            {/* Nombre del DT — solo en modo manager */}
            {mode === 'manager' && (
              <div className="space-y-1.5">
                <Label htmlFor="manager_name">
                  Nombre del entrenador <span className="text-xs text-muted-foreground">(opcional)</span>
                </Label>
                <Input
                  id="manager_name"
                  placeholder="Ej. José Mourinho"
                  aria-invalid={!!errors.manager_name}
                  {...register('manager_name')}
                />
                {errors.manager_name && (
                  <p className="text-xs text-destructive">{errors.manager_name.message}</p>
                )}
              </div>
            )}

            {/* Nacionalidad */}
            <div className="space-y-1.5">
              <Label htmlFor="nationality">
                Nacionalidad {mode === 'manager' ? 'del entrenador' : 'del jugador'}{' '}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                id="nationality"
                list="nationality-list"
                placeholder="Ej. Argentina"
                autoComplete="off"
                {...register('nationality')}
              />
              <datalist id="nationality-list">
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={`${c.flag} ${c.name}`} />
                ))}
              </datalist>
              {errors.nationality && <p className="text-xs text-destructive">{errors.nationality.message}</p>}
            </div>
          </section>
        </div>

        {/* Columna derecha */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Club y liga</h2>

            {/* Liga */}
            <CatalogSelect
              label="Liga"
              required
              htmlFor="league_name"
              value={leagueName ?? ''}
              onChange={(v) => {
                setValue('league_name', v, { shouldValidate: true })
                const nextLeagueId = leagues.find((l) => l.name === v)?.id
                if (nextLeagueId !== prevLeagueIdRef.current) {
                  setValue('club_name', '', { shouldValidate: false })
                }
                prevLeagueIdRef.current = nextLeagueId
              }}
              options={leagues.map((l) => ({ id: l.id, name: l.name }))}
              placeholder="Selecciona una liga"
              error={errors.league_name?.message}
              loading={catalogLoading}
            />

            {/* Club */}
            <CatalogSelect
              label={mode === 'manager' ? 'Club que diriges' : 'Club donde juegas'}
              required
              htmlFor="club_name"
              value={clubName ?? ''}
              onChange={(v) => setValue('club_name', v, { shouldValidate: true })}
              options={clubOptions.map((c) => ({ id: c.id, name: c.name }))}
              placeholder="Selecciona un club"
              error={errors.club_name?.message}
              loading={catalogLoading}
            />

            {/* Selección nacional — solo en edición */}
            {!hideNationalTeam && <div className="rounded-lg border border-border/50 bg-muted/30 p-4 space-y-3">
              <p className="text-sm font-medium">
                {mode === 'manager' ? '¿También diriges una selección nacional?' : 'Llamado a la selección nacional'}
              </p>
              <CatalogSelect
                label="Selección"
                htmlFor="national_team"
                value={nationalTeam ?? ''}
                onChange={(v) => setValue('national_team', v, { shouldValidate: false })}
                options={nationalTeams.map((t) => ({ id: t.id, name: t.name }))}
                placeholder="Selecciona una selección"
                optional
                loading={catalogLoading}
              />
              <p className="text-xs text-muted-foreground">
                {mode === 'manager'
                  ? 'Déjalo vacío si solo diriges un club.'
                  : 'Déjalo vacío si no estás convocado actualmente.'}
              </p>
            </div>}
          </section>

          <section className="space-y-4 rounded-xl border border-border/50 bg-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Detalles adicionales</h2>

            {/* Descripción */}
            <div className="space-y-1.5">
              <Label htmlFor="description">
                Descripción <span className="text-xs text-muted-foreground">(opcional)</span>
              </Label>
              <Textarea
                id="description"
                placeholder="Cuéntanos sobre esta carrera..."
                aria-invalid={!!errors.description}
                {...register('description')}
              />
              {errors.description && (
                <p className="text-xs text-destructive">{errors.description.message}</p>
              )}
            </div>

            {/* Cover URL */}
            <div className="space-y-1.5">
              <Label htmlFor="cover_url">
                Imagen de portada <span className="text-xs text-muted-foreground">(URL, opcional)</span>
              </Label>
              <Input
                id="cover_url"
                type="url"
                placeholder="https://..."
                aria-invalid={!!errors.cover_url}
                {...register('cover_url')}
              />
              {errors.cover_url && (
                <p className="text-xs text-destructive">{errors.cover_url.message}</p>
              )}
            </div>

            {/* Visibilidad */}
            <div className="space-y-1.5">
              <Label>Visibilidad</Label>
              <div className="flex gap-2">
                {([
                  { value: 'private', label: 'Privada' },
                  { value: 'public', label: 'Pública' },
                ] as const).map(({ value, label }) => (
                  <label
                    key={value}
                    className={cn(
                      'flex flex-1 cursor-pointer items-center justify-center rounded-md border px-3 py-2 text-sm font-medium transition-colors',
                      visibility === value
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-input text-muted-foreground hover:bg-accent',
                    )}
                  >
                    <input type="radio" value={value} className="sr-only" {...register('visibility')} />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {serverError && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{serverError}</p>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  )
}
