import { Link, useLocation } from 'react-router-dom'
import { LogOut, LayoutDashboard, Briefcase, BarChart2, Users, Menu, X, ShieldCheck } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { cn } from '@/utils/cn'

type AppShellProps = {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const { signOut } = useAuth()
  const { profile } = useProfile()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const displayName = profile?.display_name || profile?.username || '—'
  const initials = displayName.slice(0, 2).toUpperCase()
  const avatarSrc = profile?.avatar_url ?? null

  const navLinks: { to: string; label: string; icon: typeof LayoutDashboard; disabled?: boolean }[] = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/careers', label: 'Carreras', icon: Briefcase },
    { to: '/stats', label: 'Estadísticas', icon: BarChart2 },
    { to: '/community', label: 'Comunidad', icon: Users },
    ...(profile?.is_admin ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }] : []),
  ]

  function isActive(to: string, disabled?: boolean) {
    if (disabled) return false
    return to === '/dashboard' ? location.pathname === '/dashboard' : location.pathname.startsWith(to)
  }

  const sidebarContent = (
    <>
      {/* Brand */}
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
        <img src="/images/logo.webp" alt="MyFootballLife" className="h-7 w-auto object-contain" />
        <span className="truncate text-sm font-bold tracking-wide text-white">MyFootballLife</span>
      </div>

      {/* User panel */}
      <Link
        to="/profile"
        className="flex items-center gap-3 border-b border-white/10 px-5 py-4 transition-colors hover:bg-white/5"
      >
        <div className="size-10 shrink-0 overflow-hidden rounded-full bg-primary/25 ring-2 ring-primary/40">
          {avatarSrc ? (
            <img src={avatarSrc} alt={displayName} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-bold text-primary">
              {initials}
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{displayName}</p>
          <span className="mt-0.5 inline-block rounded border border-primary/30 bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold tracking-widest text-primary uppercase">
            Mi panel
          </span>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navLinks.map(({ to, label, icon: Icon, disabled }) => {
          const active = isActive(to, disabled)
          return (
            <Link
              key={to}
              to={disabled ? '#' : to}
              onClick={disabled ? (e) => e.preventDefault() : undefined}
              title={disabled ? 'Próximamente' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : disabled
                  ? 'cursor-default text-white/30'
                  : 'text-white/70 hover:bg-white/10 hover:text-white',
              )}
            >
              <Icon className="size-4 shrink-0" />
              {label}
              {disabled && (
                <span className="ml-auto rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-white/50">
                  Soon
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="size-4 shrink-0" />
          Cerrar sesión
        </button>
      </div>
    </>
  )

  return (
    <div className="flex min-h-svh">
      {/* Sidebar — desktop */}
      <aside
        className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col md:flex"
        style={{ background: 'oklch(0.13 0.018 160)' }}
      >
        {sidebarContent}
      </aside>

      {/* Sidebar — mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <aside
            className="animate-in slide-in-from-left absolute inset-y-0 left-0 flex w-64 flex-col"
            style={{ background: 'oklch(0.13 0.018 160)' }}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar — mobile only (hamburger + logo) */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-primary/25 bg-card/90 px-4 backdrop-blur-md md:hidden">
          <Link to="/dashboard" className="flex items-center gap-2">
            <img src="/images/logo.webp" alt="MyFootballLife" className="h-7 w-auto object-contain" />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((o) => !o)}
            className="text-muted-foreground hover:text-foreground"
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            <span className="sr-only">Menú</span>
          </Button>
        </header>

        <main key={location.pathname} className="page-transition flex-1">{children}</main>
      </div>
    </div>
  )
}
