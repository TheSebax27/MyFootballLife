import type { ReactNode } from 'react'

type AuthLayoutProps = {
  children: ReactNode
  title: string
  description?: string
  image?: string
}

export function AuthLayout({ children, title, description, image }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-svh items-center justify-center px-4 py-12">
      {/* Fondo: foto a pantalla completa */}
      <div className="fixed inset-0 -z-10">
        <img src={image ?? '/images/login-celebration.jpg'} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>

      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-card/80 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <img src="/images/logo.webp" alt="MyFootballLife" className="mb-3 h-12 w-auto object-contain" />
          <p className="text-xs font-semibold tracking-widest text-primary/70 uppercase">
            Tu historia futbolística
          </p>
        </div>

        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description && (
            <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
          )}
        </div>

        {children}
      </div>
    </div>
  )
}
