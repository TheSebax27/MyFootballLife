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

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/careers', label: 'Carreras', icon: Briefcase },
    { to: '/stats', label: 'Estadísticas', icon: BarChart2 },
    { to: '/community', label: 'Comunidad', icon: Users, disabled: true },
    ...(profile?.is_admin ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }] : []),
  ]

  return (
    <div className="flex min-h-svh flex-col">
      <header className="relative sticky top-0 z-40 border-b border-primary/25 bg-card/90 backdrop-blur-md shadow-[0_1px_0_0_rgba(0,0,0,0.3)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{ background: 'linear-gradient(to right, transparent, color-mix(in oklch, var(--primary) 70%, transparent) 50%, transparent)' }}
        />
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          {/* Logo + nav */}
          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="group flex items-center gap-2">
              <img
                src="/images/logo.webp"
                alt="MyFootballLife"
                className="h-8 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
              />
            </Link>

            <nav className="hidden items-center gap-0.5 md:flex">
              {navLinks.map(({ to, label, icon: Icon, disabled }) => {
                const active = !disabled && (
                  to === '/dashboard'
                    ? location.pathname === '/dashboard'
                    : location.pathname.startsWith(to)
                )
                return (
                  <Link
                    key={to}
                    to={disabled ? '#' : to}
                    onClick={disabled ? (e) => e.preventDefault() : undefined}
                    className={cn(
                      'relative flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-primary/15 text-primary font-semibold'
                        : disabled
                        ? 'cursor-default text-muted-foreground/40'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                    )}
                    title={disabled ? 'Próximamente' : undefined}
                  >
                    <Icon className="size-3.5" />
                    {label}
                    {disabled && (
                      <span className="rounded bg-muted px-1 py-0.5 text-[10px] font-medium text-muted-foreground/60">
                        Soon
                      </span>
                    )}
                    {active && (
                      <span className="absolute inset-x-2 -bottom-[9px] h-0.5 rounded-full bg-primary" />
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* Right: avatar + logout */}
          <div className="flex items-center gap-1">
            <div className="mx-2 hidden h-5 w-px bg-border/60 md:block" />
            <Link
              to="/profile"
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
            >
              <div className="size-7 overflow-hidden rounded-full bg-primary/20 ring-1 ring-primary/30">
                {avatarSrc ? (
                  <img src={avatarSrc} alt={displayName} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-bold text-primary">
                    {initials}
                  </div>
                )}
              </div>
              <span className="hidden max-w-[120px] truncate text-sm font-medium md:inline">{displayName}</span>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={signOut}
              title="Cerrar sesión"
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-4" />
              <span className="sr-only">Cerrar sesión</span>
            </Button>

            {/* Mobile menu toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen((o) => !o)}
              className="text-muted-foreground hover:text-foreground md:hidden"
            >
              {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              <span className="sr-only">Menú</span>
            </Button>
          </div>
        </div>

        {/* Mobile nav panel */}
        {mobileOpen && (
          <nav className="animate-in fade-in slide-in-from-top-2 border-t border-border/60 bg-card px-4 py-2 md:hidden">
            {navLinks.map(({ to, label, icon: Icon, disabled }) => {
              const active = !disabled && (
                to === '/dashboard'
                  ? location.pathname === '/dashboard'
                  : location.pathname.startsWith(to)
              )
              return (
                <Link
                  key={to}
                  to={disabled ? '#' : to}
                  onClick={disabled ? (e) => e.preventDefault() : undefined}
                  className={cn(
                    'flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                    active
                      ? 'bg-primary text-primary-foreground font-semibold shadow-sm'
                      : disabled
                      ? 'cursor-default text-muted-foreground/40'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                  {disabled && (
                    <span className="ml-auto rounded bg-muted px-1 py-0.5 text-[10px] font-medium text-muted-foreground/60">
                      Soon
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>
    </div>
  )
}
