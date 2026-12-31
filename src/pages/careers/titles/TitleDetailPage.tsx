import { useEffect, useState } from 'react'
import { PageSpinner } from '@/components/ui/spinner'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, Trophy } from 'lucide-react'
import { useCareer } from '@/hooks/useCareer'
import { useFootballCatalog } from '@/hooks/useFootballCatalog'
import { supabase } from '@/services/supabase/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from '@/components/ui/toast'

interface TitleRow {
  id: string
  season_id: string
  competition_name: string
  club_name: string | null
  notes: string | null
}

export function TitleDetailPage() {
  const { career } = useCareer()
  const { competitions } = useFootballCatalog()
  const { titleId } = useParams<{ titleId: string }>()
  const navigate = useNavigate()
  const [title, setTitle] = useState<TitleRow | null>(null)
  const [seasonName, setSeasonName] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!titleId) return
    supabase
      .from('career_titles')
      .select('*')
      .eq('id', titleId)
      .eq('career_id', career.id)
      .single()
      .then(async ({ data }) => {
        if (!data) { navigate(`/careers/${career.id}/titles`, { replace: true }); return }
        setTitle(data as TitleRow)
        const { data: season } = await supabase
          .from('seasons')
          .select('label')
          .eq('id', data.season_id)
          .single()
        setSeasonName(season?.label ?? null)
        setLoading(false)
      })
  }, [titleId, career.id])

  async function handleDelete() {
    if (!titleId) return
    setDeleting(true)
    const { error } = await supabase.from('career_titles').delete().eq('id', titleId).eq('career_id', career.id)
    if (error) {
      setDeleting(false)
      toast.error('No se pudo eliminar el título.')
      return
    }
    toast.success('Título eliminado.')
    navigate(`/careers/${career.id}/titles`, { replace: true })
  }

  if (loading) {
    return (
      <PageSpinner />
    )
  }

  if (!title) return null

  const trophyUrl = competitions.find((c) => c.name === title.competition_name)?.trophy_url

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

      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-yellow-500/15">
            {trophyUrl ? (
              <img src={trophyUrl} alt="" className="h-full w-full object-contain p-1.5" />
            ) : (
              <Trophy className="size-7 text-yellow-500" fill="currentColor" />
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{title.competition_name}</h1>
            <div className="mt-2 flex flex-wrap gap-2">
              {title.club_name && <Badge variant="secondary">{title.club_name}</Badge>}
              {seasonName && <Badge variant="outline">{seasonName}</Badge>}
            </div>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/careers/${career.id}/titles/${title.id}/edit`}>
              <Pencil className="size-4" />
            </Link>
          </Button>
          <Button variant="outline" size="sm" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      </div>

      {/* Notas */}
      {title.notes && (
        <div className="rounded-xl border bg-card p-4">
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Notas</p>
          <p className="text-sm whitespace-pre-wrap">{title.notes}</p>
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title={`¿Eliminar el título ${title.competition_name}?`}
        description="Esta acción no se puede deshacer."
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
