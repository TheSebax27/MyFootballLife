import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PasswordInput } from '@/components/ui/password-input'
import { useAuth } from '@/hooks/useAuth'
import { registerSchema, type RegisterFormValues } from '@/schemas/auth'

export function RegisterPage() {
  const { signUp, user } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) })

  if (user) return <Navigate to="/dashboard" replace />

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null)
    const { error } = await signUp(values.email, values.password)
    if (error) {
      setServerError(translateAuthError(error.message))
      return
    }
    setSuccess(true)
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center px-4 py-10">
      {/* Fondo: foto a pantalla completa */}
      <div className="fixed inset-0 -z-10">
        <img src="/images/login1.jpg" alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>

      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-card/80 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
        <div className="flex flex-col">
          {success ? (
            <div className="text-center">
              <img src="/images/logo.webp" alt="MyFootballLife" className="mx-auto mb-4 h-14 w-auto object-contain" />
              <h1 className="text-2xl font-bold">Revisa tu correo</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Te enviamos un enlace de verificación. Haz clic en él para activar tu cuenta.
              </p>
              <button
                className="mt-4 text-sm text-primary underline-offset-4 hover:underline"
                onClick={() => setSuccess(false)}
              >
                Volver al registro
              </button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex flex-col items-center text-center">
                <img src="/images/logo.webp" alt="MyFootballLife" className="mb-3 h-12 w-auto object-contain" />
                <h1 className="text-2xl font-bold tracking-tight">Crear cuenta</h1>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Correo electrónico</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="tu@correo.com"
                    aria-invalid={!!errors.email}
                    {...register('email')}
                  />
                  {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password">Contraseña</Label>
                  <PasswordInput
                    id="password"
                    autoComplete="new-password"
                    placeholder="Mínimo 8 caracteres"
                    aria-invalid={!!errors.password}
                    {...register('password')}
                  />
                  {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword">Confirmar contraseña</Label>
                  <PasswordInput
                    id="confirmPassword"
                    autoComplete="new-password"
                    placeholder="Repite la contraseña"
                    aria-invalid={!!errors.confirmPassword}
                    {...register('confirmPassword')}
                  />
                  {errors.confirmPassword && (
                    <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
                  )}
                </div>

                {serverError && (
                  <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{serverError}</p>
                )}

                <Button type="submit" className="w-full font-semibold" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="animate-spin" />}
                  Crear cuenta
                </Button>
              </form>

              <p className="mt-4 text-center text-sm text-muted-foreground">
                ¿Ya tienes cuenta?{' '}
                <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
                  Iniciar sesión
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function translateAuthError(msg: string): string {
  if (msg.includes('already registered') || msg.includes('User already registered'))
    return 'Este correo ya está registrado.'
  if (msg.includes('Password should be at least'))
    return 'La contraseña debe tener al menos 6 caracteres.'
  if (msg.includes('Invalid email')) return 'El correo no es válido.'
  return 'Ocurrió un error. Intenta nuevamente.'
}
