import { useEffect, useMemo, useRef, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, Upload, X, Search } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from '@/components/ui/toast'
import { supabase } from '@/services/supabase/client'
import { uploadToFootballAssets } from '@/services/supabase/storage'
import type { NationalTeamRow } from '@/types/database'

const CONFEDERATIONS = ['UEFA', 'CONMEBOL', 'CONCACAF', 'AFC', 'CAF', 'OFC'] as const

type FormState = { name: string; confederation: string; flagFile: File | null; flagPreview: string }
const EMPTY: FormState = { name: '', confederation: '', flagFile: null, flagPreview: '' }

export function AdminNationalTeamsPage() {
  const [teams, setTeams] = useState<NationalTeamRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<NationalTeamRow | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<NationalTeamRow | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [search, setSearch] = useState('')
  const [filterConfederation, setFilterConfederation] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function fetchTeams() {
    const { data } = await supabase.from('national_teams').select('*').order('name')
    setTeams(data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchTeams() }, [])

  function openNew() { setEditing(null); setForm(EMPTY); setError(null); setShowForm(true) }

  function openEdit(t: NationalTeamRow) {
    setEditing(t)
    setForm({ name: t.name, confederation: t.confederation ?? '', flagFile: null, flagPreview: t.flag_url ?? '' })
    setError(null)
    setShowForm(true)
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('El nombre es requerido.'); return }
    setSaving(true)
    setError(null)
    try {
      let flag_url = editing?.flag_url ?? null
      if (form.flagFile) flag_url = await uploadToFootballAssets(form.flagFile, 'national-teams')

      const payload = { name: form.name.trim(), confederation: form.confederation || null, flag_url }

      if (editing) {
        const { error } = await supabase.from('national_teams').update(payload).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('national_teams').insert(payload)
        if (error) throw error
      }
      setShowForm(false)
      toast.success(editing ? 'Selección actualizada.' : 'Selección creada.')
      fetchTeams()
    } catch (e: any) {
      setError(e.message ?? 'Error al guardar.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    const { error } = await supabase.from('national_teams').delete().eq('id', deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (error) {
      toast.error('No se pudo eliminar la selección.')
      return
    }
    toast.success('Selección eliminada.')
    fetchTeams()
  }

  const filteredTeams = useMemo(() => {
    const term = search.trim().toLowerCase()
    return teams.filter((t) => {
      const matchesConfederation = !filterConfederation || t.confederation === filterConfederation
      const matchesSearch = !term || t.name.toLowerCase().includes(term)
      return matchesConfederation && matchesSearch
    })
  }, [teams, search, filterConfederation])

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Selecciones nacionales</h1>
            <p className="text-sm text-muted-foreground">Equipos de selección, con bandera/escudo</p>
          </div>
          <Button onClick={openNew} className="gap-2 bg-primary font-semibold text-primary-foreground">
            <Plus className="size-4" /> Nueva selección
          </Button>
        </div>

        {showForm && (
          <div className="mb-6 rounded-xl border border-border/50 bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">{editing ? 'Editar selección' : 'Nueva selección'}</h2>
              <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Nombre *</Label>
                <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Argentina" />
              </div>
              <div className="space-y-1.5">
                <Label>Confederación (opcional)</Label>
                <Select value={form.confederation} onValueChange={(v) => setForm((f) => ({ ...f, confederation: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona..." />
                  </SelectTrigger>
                  <SelectContent>
                    {CONFEDERATIONS.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <Label>Bandera / escudo</Label>
              <div className="flex items-center gap-4">
                {form.flagPreview ? (
                  <img src={form.flagPreview} alt="flag" className="size-14 rounded-lg object-contain bg-background p-1 border border-border/50" />
                ) : (
                  <div className="size-14 rounded-lg border border-dashed border-border/50 flex items-center justify-center text-muted-foreground">
                    <Upload className="size-5" />
                  </div>
                )}
                <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} className="gap-1.5">
                  <Upload className="size-3.5" /> Subir imagen
                </Button>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) setForm((s) => ({ ...s, flagFile: f, flagPreview: URL.createObjectURL(f) }))
                }} />
              </div>
            </div>

            {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
            <div className="mt-5 flex gap-2">
              <Button onClick={handleSave} disabled={saving} className="bg-primary font-semibold text-primary-foreground">
                {saving && <Loader2 className="animate-spin size-4" />}
                {editing ? 'Guardar cambios' : 'Crear'}
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </div>
        )}

        {teams.length > 0 && (
          <div className="mb-4 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar selección..."
                className="pl-9"
              />
            </div>
            <Select value={filterConfederation} onValueChange={setFilterConfederation}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Todas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todas las confederaciones</SelectItem>
                {CONFEDERATIONS.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>
        ) : teams.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/50 py-16 text-center">
            <p className="text-muted-foreground">No hay selecciones registradas.</p>
          </div>
        ) : filteredTeams.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/50 py-16 text-center">
            <p className="text-muted-foreground">Sin resultados.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/30 rounded-xl border border-border/50 overflow-hidden">
            {filteredTeams.map((t) => (
              <div key={t.id} className="flex items-center gap-4 bg-card px-4 py-3 hover:bg-accent/30">
                {t.flag_url ? (
                  <img src={t.flag_url} alt={t.name} className="size-9 rounded object-contain bg-background p-0.5" />
                ) : (
                  <div className="size-9 rounded border border-dashed border-border/50 flex items-center justify-center text-muted-foreground/40 text-xs">?</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{t.name}</p>
                  {t.confederation && <p className="text-xs text-muted-foreground">{t.confederation}</p>}
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(t)} className="text-muted-foreground hover:text-foreground size-8">
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(t)} className="text-muted-foreground hover:text-destructive size-8">
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`¿Eliminar "${deleteTarget?.name}"?`}
        description="Esta acción no se puede deshacer."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  )
}
