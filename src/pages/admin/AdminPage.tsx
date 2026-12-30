import { Link } from 'react-router-dom'
import { Trophy, Briefcase, Star, Landmark, Flag, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { useFootballCatalog } from '@/hooks/useFootballCatalog'

const sections = [
  { to: '/admin/leagues', label: 'Ligas', description: 'Agrega, edita o elimina ligas y sus logos', icon: Briefcase, color: 'text-blue-400' },
  { to: '/admin/clubs', label: 'Clubes', description: 'Gestiona clubes y escudos por liga', icon: Star, color: 'text-primary' },
  { to: '/admin/competitions', label: 'Competiciones', description: 'Copas, ligas y torneos con imagen del trofeo', icon: Trophy, color: 'text-yellow-400' },
  { to: '/admin/stadiums', label: 'Estadios', description: 'Ciudad, capacidad e imagen real', icon: Landmark, color: 'text-orange-400' },
  { to: '/admin/national-teams', label: 'Selecciones', description: 'Selecciones nacionales con bandera/escudo', icon: Flag, color: 'text-green-400' },
]

export function AdminPage() {
  const { leagues, clubs, competitions, stadiums, nationalTeams, loading } = useFootballCatalog()

  const issues = loading
    ? []
    : [
        { to: '/admin/clubs', label: 'Clubes sin liga asignada', count: clubs.filter((c) => !c.league_id).length },
        { to: '/admin/clubs', label: 'Clubes sin escudo', count: clubs.filter((c) => !c.badge_url).length },
        { to: '/admin/leagues', label: 'Ligas sin logo', count: leagues.filter((l) => !l.logo_url).length },
        { to: '/admin/competitions', label: 'Competiciones sin trofeo', count: competitions.filter((c) => !c.trophy_url).length },
        { to: '/admin/stadiums', label: 'Estadios sin imagen', count: stadiums.filter((s) => !s.image_url).length },
        { to: '/admin/national-teams', label: 'Selecciones sin bandera', count: nationalTeams.filter((n) => !n.flag_url).length },
      ].filter((i) => i.count > 0)

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Panel de administración</h1>
          <p className="text-sm text-muted-foreground">Solo visible para el admin del sistema</p>
        </div>

        {!loading && (
          <div className="mb-8 rounded-xl border border-border/50 bg-card p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Consistencia del catálogo
            </h2>
            {issues.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-emerald-400">
                <CheckCircle2 className="size-4" /> Todo el catálogo está completo.
              </p>
            ) : (
              <ul className="space-y-2">
                {issues.map((issue) => (
                  <li key={issue.label}>
                    <Link
                      to={issue.to}
                      className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-accent"
                    >
                      <span className="flex items-center gap-2 text-foreground">
                        <AlertTriangle className="size-4 text-orange-400" />
                        {issue.label}
                      </span>
                      <span className="rounded-full bg-orange-400/15 px-2 py-0.5 text-xs font-semibold text-orange-400">
                        {issue.count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          {sections.map(({ to, label, description, icon: Icon, color }) => (
            <Link
              key={to}
              to={to}
              className="card-interactive group rounded-xl border border-border/50 bg-card p-5"
            >
              <div className={`mb-3 ${color}`}><Icon className="size-6" /></div>
              <p className="font-semibold">{label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  )
}
