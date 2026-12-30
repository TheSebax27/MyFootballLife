import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Camera } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { PasswordInput } from '@/components/ui/password-input'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from '@/components/ui/toast'
import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { supabase } from '@/services/supabase/client'
import { profileEditSchema, type ProfileEditValues } from '@/schemas/profile'
import { changePasswordSchema, type ChangePasswordFormValues } from '@/schemas/auth'
import { cn } from '@/utils/cn'

export function ProfilePage() {
  const { user } = useAuth()
  const { profile, refreshProfile } = useProfile()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileEditValues>({
    resolver: zodResolver(profileEditSchema),
    defaultValues: {
      username: profile?.username ?? '',
      display_name: profile?.display_name ?? '',
      bio: profile?.bio ?? '',
      visibility: profile?.visibility ?? 'private',
    },
  })

  const visibility = watch('visibility')

  const [signOutAllOpen, setSignOutAllOpen] = useState(false)
  const [signingOutAll, setSigningOutAll] = useState(false)

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors, isSubmitting: isChangingPassword },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  async function onChangePassword(values: ChangePasswordFormValues) {
    const { error } = await supabase.auth.updateUser({ password: values.password })
    if (error) {
      toast.error('No se pudo actualizar la contraseña. Intenta nuevamente.')
      return
    }
    resetPasswordForm()
    toast.success('Contraseña actualizada.')
  }

  async function handleSignOutEverywhere() {
    setSigningOutAll(true)
    const { error } = await supabase.auth.signOut({ scope: 'global' })
    setSigningOutAll(false)
    setSignOutAllOpen(false)
    if (error) {
      toast.error('No se pudo cerrar sesión en todos los dispositivos.')
      return
    }
    toast.success('Sesión cerrada en todos los dispositivos.')
  }

  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [deletingAccount, setDeletingAccount] = useState(false)

  async function handleDeleteAccount() {
    setDeletingAccount(true)
    const { error } = await supabase.functions.invoke('delete-account')
    if (error) {
      setDeletingAccount(false)
      toast.error('No se pudo eliminar la cuenta. Intenta nuevamente o contacta soporte.')
      return
    }
    toast.success('Cuenta eliminada.')
    await supabase.auth.signOut()
    navigate('/login', { replace: true })
  }

  const displayName = profile?.display_name || profile?.username || user?.email?.split('@')[0] || '?'
  const initials = displayName.slice(0, 2).toUpperCase()
  const avatarSrc = avatarPreview ?? profile?.avatar_url ?? null

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !user) return

    // Show preview immediately
    const reader = new FileReader()
    reader.onload = (ev) => setAvatarPreview(ev.target?.result as string)
    reader.readAsDataURL(file)

    setAvatarUploading(true)
    try {
      const ext = file.name.split('.').pop()
      const path = `${user.id}/avatar.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true, contentType: file.type })

      if (uploadError) throw uploadError

      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      const publicUrl = `${data.publicUrl}?t=${Date.now()}`

      await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id)
      await refreshProfile()
      toast.success('Foto de perfil actualizada.')
    } catch {
      toast.error('No se pudo subir la foto. Verifica que el bucket "avatars" existe en Supabase Storage.')
    } finally {
      setAvatarUploading(false)
    }
  }

  async function onSubmit(values: ProfileEditValues) {
    if (!user) return
    setServerError(null)

    const { error } = await supabase
      .from('profiles')
      .update({
        username: values.username,
        display_name: values.display_name || null,
        bio: values.bio || null,
        visibility: values.visibility,
      })
      .eq('id', user.id)

    if (error) {
      if (error.code === '23505') {
        setServerError('Ese nombre de usuario ya está en uso.')
      } else {
        setServerError('Ocurrió un error. Intenta nuevamente.')
      }
      return
    }

    await refreshProfile()
    toast.success('Perfil guardado correctamente.')
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Perfil</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gestiona tu información pública y preferencias.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
          {/* Izquierda: datos básicos */}
          <div className="rounded-2xl border border-border/50 bg-card p-6">
            {/* Avatar */}
            <div className="mb-8 flex items-center gap-5">
              <div className="relative">
                <div className="size-20 overflow-hidden rounded-full border-2 border-border bg-muted">
                  {avatarSrc ? (
                    <img src={avatarSrc} alt="Avatar" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xl font-bold text-muted-foreground">
                      {initials}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarUploading}
                  className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-50"
                  aria-label="Cambiar foto"
                >
                  {avatarUploading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Camera className="size-3.5" />
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={handleAvatarChange}
                />
              </div>
              <div>
                <p className="font-medium">{displayName}</p>
                <p className="text-sm text-muted-foreground">@{profile?.username}</p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-1 text-xs text-primary hover:underline"
                >
                  Cambiar foto
                </button>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="username">
                  Nombre de usuario <span className="text-destructive">*</span>
                </Label>
                <div className="flex items-center rounded-md border border-input bg-transparent px-3 shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
                  <span className="select-none text-sm text-muted-foreground">@</span>
                  <Input
                    id="username"
                    autoComplete="username"
                    aria-invalid={!!errors.username}
                    className="border-0 shadow-none focus-visible:ring-0 pl-1"
                    {...register('username')}
                  />
                </div>
                <p className="text-xs text-muted-foreground">3–30 caracteres. Solo minúsculas, números y _</p>
                {errors.username && <p className="text-xs text-destructive">{errors.username.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="display_name">
                  Nombre para mostrar{' '}
                  <span className="text-xs text-muted-foreground">(opcional)</span>
                </Label>
                <Input
                  id="display_name"
                  autoComplete="name"
                  placeholder="Tu nombre público"
                  aria-invalid={!!errors.display_name}
                  {...register('display_name')}
                />
                {errors.display_name && (
                  <p className="text-xs text-destructive">{errors.display_name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bio">
                  Descripción{' '}
                  <span className="text-xs text-muted-foreground">(opcional)</span>
                </Label>
                <Textarea
                  id="bio"
                  placeholder="Cuéntale algo a la comunidad..."
                  aria-invalid={!!errors.bio}
                  {...register('bio')}
                />
                {errors.bio && <p className="text-xs text-destructive">{errors.bio.message}</p>}
              </div>

              {serverError && (
                <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {serverError}
                </p>
              )}
            </div>
          </div>

          {/* Derecha: visibilidad + seguridad */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-border/50 bg-card p-6">
              <h2 className="text-lg font-semibold">Visibilidad del perfil</h2>
              <div className="mt-4 flex gap-2">
                {(['private', 'public'] as const).map((v) => (
                  <label
                    key={v}
                    className={cn(
                      'flex flex-1 cursor-pointer items-center justify-center rounded-md border px-3 py-2 text-sm font-medium transition-colors',
                      visibility === v
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-input text-muted-foreground hover:bg-accent',
                    )}
                  >
                    <input type="radio" value={v} className="sr-only" {...register('visibility')} />
                    {v === 'private' ? 'Privado' : 'Público'}
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {visibility === 'public'
                  ? 'Tu perfil y carreras públicas serán visibles para todos.'
                  : 'Solo tú puedes ver tu perfil y carreras.'}
              </p>
            </div>

            <div className="rounded-2xl border border-border/50 bg-card p-6">
              <h2 className="text-lg font-semibold">Seguridad</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Cambia tu contraseña o cierra tu sesión en otros dispositivos.
              </p>

              <div className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="new-password">Nueva contraseña</Label>
                  <PasswordInput
                    id="new-password"
                    autoComplete="new-password"
                    placeholder="Mínimo 8 caracteres"
                    aria-invalid={!!passwordErrors.password}
                    {...registerPassword('password')}
                  />
                  {passwordErrors.password && (
                    <p className="text-xs text-destructive">{passwordErrors.password.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirm-new-password">Confirmar contraseña</Label>
                  <PasswordInput
                    id="confirm-new-password"
                    autoComplete="new-password"
                    placeholder="Repite la contraseña"
                    aria-invalid={!!passwordErrors.confirmPassword}
                    {...registerPassword('confirmPassword')}
                  />
                  {passwordErrors.confirmPassword && (
                    <p className="text-xs text-destructive">{passwordErrors.confirmPassword.message}</p>
                  )}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  disabled={isChangingPassword}
                  onClick={handleSubmitPassword(onChangePassword)}
                >
                  {isChangingPassword && <Loader2 className="animate-spin" />}
                  Actualizar contraseña
                </Button>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4 rounded-lg border border-border/60 px-4 py-3">
                <div>
                  <p className="text-sm font-medium">Cerrar sesión en todos los dispositivos</p>
                  <p className="text-xs text-muted-foreground">Útil si olvidaste la sesión abierta en otro equipo.</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => setSignOutAllOpen(true)}>
                  Cerrar todas
                </Button>
              </div>
            </div>

            <Button
              type="button"
              className="w-full"
              disabled={isSubmitting || !isDirty}
              onClick={handleSubmit(onSubmit)}
            >
              {isSubmitting && <Loader2 className="animate-spin" />}
              Guardar cambios
            </Button>
          </div>
        </div>

        {/* Zona de peligro */}
        <div className="mt-8 border-t pt-8">
          <h2 className="text-lg font-semibold text-destructive">Zona de peligro</h2>
          <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
            <div>
              <p className="text-sm font-medium">Eliminar cuenta</p>
              <p className="text-xs text-muted-foreground">
                Borra tu perfil, todas tus carreras y datos asociados. No se puede deshacer.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setDeleteAccountOpen(true)}
            >
              Eliminar cuenta
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={signOutAllOpen}
        variant="default"
        title="¿Cerrar sesión en todos los dispositivos?"
        description="Tendrás que volver a iniciar sesión en cada dispositivo donde estés conectado, incluido este."
        confirmLabel="Sí, cerrar todas"
        loading={signingOutAll}
        onConfirm={handleSignOutEverywhere}
        onCancel={() => setSignOutAllOpen(false)}
      />

      <ConfirmDialog
        open={deleteAccountOpen}
        title="¿Eliminar tu cuenta para siempre?"
        description="Se borrarán tu perfil, todas tus carreras, temporadas, partidos, fichajes y estadísticas. Esta acción no se puede deshacer."
        confirmLabel="Eliminar mi cuenta"
        loading={deletingAccount}
        confirmDisabled={deleteConfirmText !== profile?.username}
        onConfirm={handleDeleteAccount}
        onCancel={() => {
          setDeleteAccountOpen(false)
          setDeleteConfirmText('')
        }}
      >
        <Label htmlFor="delete-confirm" className="text-xs text-muted-foreground">
          Escribe <span className="font-mono font-semibold text-foreground">{profile?.username}</span> para confirmar
        </Label>
        <Input
          id="delete-confirm"
          value={deleteConfirmText}
          onChange={(e) => setDeleteConfirmText(e.target.value)}
          autoComplete="off"
          className="mt-1.5"
        />
      </ConfirmDialog>
    </AppShell>
  )
}
