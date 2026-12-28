import { useEffect, useMemo, useRef, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, Upload, X, Search } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from '@/components/ui/toast'
import { supabase } from '@/services/supabase/client'
import { uploadToFootballAssets } from '@/services/supabase/storage'
import type { StadiumRow } from '@/types/database'

type FormState = { name: string; city: string; country: string; capacity: string; imageFile: File | null; imagePreview: string }
const EMPTY: FormState = { name: '', city: '', country: '', capacity: '', imageFile: null, imagePreview: '' }

export function AdminStadiumsPage() {
  const [stadiums, setStadiums] = useState<StadiumRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<StadiumRow | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<StadiumRow | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [search, setSearch] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function fetchStadiums() {
    const { data } = await supabase.from('stadiums').select('*').order('name')
    setStadiums(data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchStadiums() }, [])

  function openNew() { setEditing(null); setForm(EMPTY); setError(null); setShowForm(true) }

  function openEdit(s: StadiumRow) {
    setEditing(s)
    setForm({
      name: s.name,
      city: s.city ?? '',
      country: s.country ?? '',
      capacity: s.capacity != null ? String(s.capacity) : '',
      imageFile: null,
      imagePreview: s.image_url ?? '',
    })
    setError(null)
    setShowForm(true)
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('El nombre es requerido.'); return }
    setSaving(true)
    setError(null)
    try {
      let image_url = editing?.image_url ?? null
      if (form.imageFile) image_url = await uploadToFootballAssets(form.imageFile, 'stadiums')

      const payload = {
        name: form.name.trim(),
        city: form.city || null,
        country: form.country || null,
        capacity: form.capacity ? Number(form.capacity) : null,
        image_url,
      }

      if (editing) {
        const { error } = await supabase.from('stadiums').update(payload).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('stadiums').insert(payload)
        if (error) throw error
      }
      setShowForm(false)
      toast.success(editing ? 'Estadio actualizado.' : 'Estadio creado.')
      fetchStadiums()
    } catch (e: any) {
      setError(e.message ?? 'Error al guardar.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    const { error } = await supabase.from('stadiums').delete().eq('id', deleteTarget.id)
    setDeleting(false)
    setDeleteTarget(null)
    if (error) {
      toast.error('No se pudo eliminar el estadio.')
      return
    }
    toast.success('Estadio eliminado.')
    fetchStadiums()
  }

  const filteredStadiums = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return stadiums
    return stadiums.filter((s) =>
      s.name.toLowerCase().includes(term) ||
      Boolean(s.city?.toLowerCase().includes(term)) ||
      Boolean(s.country?.toLowerCase().includes(term))
    )
  }, [stadiums, search])

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Estadios</h1>
            <p className="text-sm text-muted-foreground">Ciudad, capacidad e imagen real</p>
          </div>
          <Button onClick={openNew} className="gap-2 bg-primary font-semibold text-primary-foreground">
            <Plus className="size-4" /> Nuevo estadio
          </Button>
        </div>

        {showForm && (
          <div className="mb-6 rounded-xl border border-border/50 bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">{editing ? 'Editar estadio' : 'Nuevo estadio'}</h2>
              <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Nombre *</Label>
                <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Santiago Bernabéu" />
              </div>
              <div className="space-y-1.5">
                <Label>Ciudad (opcional)</Label>
                <Input value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} placeholder="Madrid" />
              </div>
              <div className="space-y-1.5">
                <Label>País (opcional)</Label>
                <Input value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} placeholder="Spain" />
              </div>
              <div className="space-y-1.5">
                <Label>Capacidad (opcional)</Label>
                <Input type="number" min={0} value={form.capacity} onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))} placeholder="81044" />
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <Label>Imagen del estadio</Label>
              <div className="flex items-center gap-4">
                {form.imagePreview ? (
                  <img src={form.imagePreview} alt="stadium" className="size-14 rounded-lg object-cover bg-background border border-border/50" />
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
                  if (f) setForm((s) => ({ ...s, imageFile: f, imagePreview: URL.createObjectURL(f) }))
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

        {stadiums.length > 0 && (
          <div className="mb-4 relative sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar estadio, ciudad o país..."
              className="pl-9"
            />
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>
        ) : stadiums.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/50 py-16 text-center">
            <p className="text-muted-foreground">No hay estadios registrados.</p>
          </div>
        ) : filteredStadiums.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/50 py-16 text-center">
            <p className="text-muted-foreground">Sin resultados.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/30 rounded-xl border border-border/50 overflow-hidden">
            {filteredStadiums.map((s) => (
              <div key={s.id} className="flex items-center gap-4 bg-card px-4 py-3 hover:bg-accent/30">
                {s.image_url ? (
                  <img src={s.image_url} alt={s.name} className="size-9 rounded object-cover bg-background" />
                ) : (
                  <div className="size-9 rounded border border-dashed border-border/50 flex items-center justify-center text-muted-foreground/40 text-xs">?</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{s.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {[s.city, s.country].filter(Boolean).join(', ')}
                    {s.capacity ? ` · ${s.capacity.toLocaleString('es')} espectadores` : ''}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(s)} className="text-muted-foreground hover:text-foreground size-8">
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(s)} className="text-muted-foreground hover:text-destructive size-8">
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
