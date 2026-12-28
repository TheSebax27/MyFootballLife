import { useEffect, useRef, useState } from 'react'
import { Download, Share2, X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { CareerWithGame } from '@/contexts/CareerContext'
import { MODE_LABEL } from '@/contexts/CareerContext'

type CareerStats = {
  seasons: number
  matches: number
  wins: number
  titles: number
  goals: number
  yellow_cards: number
}

type Props = {
  open: boolean
  onClose: () => void
  career: CareerWithGame
  stats: CareerStats | null
  clubName?: string | null
}

const WIDTH = 1080
const HEIGHT = 1350

function resolveCssColor(cssVar: string): string {
  const el = document.createElement('span')
  el.style.position = 'absolute'
  el.style.visibility = 'hidden'
  el.style.color = `var(${cssVar})`
  document.body.appendChild(el)
  const color = getComputedStyle(el).color
  document.body.removeChild(el)
  return color || '#ffffff'
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = test
    }
  }
  if (current) lines.push(current)
  return lines
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export function ShareCareerDialog({ open, onClose, career, stats, clubName }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [sharing, setSharing] = useState(false)
  const isPlayer = career.mode === 'player'

  useEffect(() => {
    if (!open) {
      setReady(false)
      return
    }
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const bg = resolveCssColor('--background')
    const card = resolveCssColor('--card')
    const fg = resolveCssColor('--foreground')
    const primary = resolveCssColor('--primary')
    const muted = resolveCssColor('--muted-foreground')
    const emerald = '#34d399'
    const yellow = '#facc15'

    canvas.width = WIDTH
    canvas.height = HEIGHT

    // Background
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT)
    gradient.addColorStop(0, card)
    gradient.addColorStop(1, bg)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, WIDTH, HEIGHT)

    const pad = 72
    let y = 110

    // Wordmark
    ctx.fillStyle = primary
    ctx.font = '700 30px system-ui, sans-serif'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText('⚽ MYLIFEFOOTBALL', pad, y)
    y += 70

    // Mode / game badges
    ctx.font = '600 26px system-ui, sans-serif'
    let badgeX = pad
    const badges = [career.game?.name, MODE_LABEL[career.mode] ?? career.mode].filter(Boolean) as string[]
    for (const label of badges) {
      const tw = ctx.measureText(label).width
      const bw = tw + 44
      ctx.fillStyle = 'rgba(255,255,255,0.08)'
      roundedRect(ctx, badgeX, y - 36, bw, 48, 24)
      ctx.fill()
      ctx.fillStyle = fg
      ctx.fillText(label, badgeX + 22, y - 2)
      badgeX += bw + 14
    }
    y += 70

    // Career name (wrapped)
    ctx.fillStyle = fg
    ctx.font = '800 68px system-ui, sans-serif'
    const nameLines = wrapText(ctx, career.name, WIDTH - pad * 2)
    for (const line of nameLines.slice(0, 2)) {
      y += 70
      ctx.fillText(line, pad, y)
    }
    y += 20

    // Manager / club line
    const subtitle = [career.manager_name, clubName].filter(Boolean).join(' · ')
    if (subtitle) {
      y += 50
      ctx.fillStyle = muted
      ctx.font = '500 34px system-ui, sans-serif'
      ctx.fillText(subtitle, pad, y)
    }

    // Divider
    y += 56
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(pad, y)
    ctx.lineTo(WIDTH - pad, y)
    ctx.stroke()

    // Stat grid (2x2)
    const statCards = isPlayer
      ? [
          { label: 'TEMPORADAS', value: stats?.seasons ?? 0, color: primary },
          { label: 'PARTIDOS', value: stats?.matches ?? 0, color: fg },
          { label: 'GOLES', value: stats?.goals ?? 0, color: primary },
          { label: 'TÍTULOS', value: stats?.titles ?? 0, color: yellow },
        ]
      : [
          { label: 'TEMPORADAS', value: stats?.seasons ?? 0, color: primary },
          { label: 'PARTIDOS', value: stats?.matches ?? 0, color: fg },
          { label: 'VICTORIAS', value: stats?.wins ?? 0, color: emerald },
          { label: 'TÍTULOS', value: stats?.titles ?? 0, color: yellow },
        ]

    y += 60
    const gridTop = y
    const cellW = (WIDTH - pad * 2 - 24) / 2
    const cellH = 170
    statCards.forEach((s, i) => {
      const col = i % 2
      const row = Math.floor(i / 2)
      const cx = pad + col * (cellW + 24)
      const cy = gridTop + row * (cellH + 24)
      ctx.fillStyle = 'rgba(255,255,255,0.05)'
      roundedRect(ctx, cx, cy, cellW, cellH, 20)
      ctx.fill()

      ctx.fillStyle = s.color
      ctx.font = '800 64px system-ui, sans-serif'
      ctx.fillText(String(s.value), cx + 32, cy + 96)

      ctx.fillStyle = muted
      ctx.font = '700 24px system-ui, sans-serif'
      ctx.fillText(s.label, cx + 32, cy + 134)
    })

    // Footer
    ctx.fillStyle = muted
    ctx.font = '500 26px system-ui, sans-serif'
    const dateLabel = new Date().toLocaleDateString('es', { year: 'numeric', month: 'long', day: 'numeric' })
    ctx.fillText(dateLabel, pad, HEIGHT - 60)

    setReady(true)
  }, [open, career, stats, clubName, isPlayer])

  if (!open) return null

  function toBlob(): Promise<Blob | null> {
    return new Promise((resolve) => canvasRef.current?.toBlob((b) => resolve(b), 'image/png'))
  }

  async function handleDownload() {
    const blob = await toBlob()
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${career.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-mylifefootball.png`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleShare() {
    const blob = await toBlob()
    if (!blob) return
    const file = new File([blob], 'carrera.png', { type: 'image/png' })
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      setSharing(true)
      try {
        await navigator.share({ files: [file], title: career.name, text: `Mi carrera "${career.name}" en MyLifeFootball` })
      } catch {
        // cancelado o no soportado, no hacer nada
      } finally {
        setSharing(false)
      }
    } else {
      handleDownload()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-border/50 bg-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
          <p className="font-semibold">Compartir carrera</p>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <div className="relative overflow-hidden rounded-xl border border-border/50">
            {!ready && (
              <div className="absolute inset-0 flex items-center justify-center bg-card">
                <Loader2 className="animate-spin text-primary" />
              </div>
            )}
            <canvas ref={canvasRef} className="w-full" style={{ aspectRatio: `${WIDTH}/${HEIGHT}` }} />
          </div>
        </div>
        <div className="flex gap-2 border-t border-border/50 p-4">
          <Button variant="outline" className="flex-1 gap-2" onClick={handleDownload} disabled={!ready}>
            <Download className="size-4" /> Descargar
          </Button>
          <Button className="flex-1 gap-2 bg-primary font-semibold text-primary-foreground" onClick={handleShare} disabled={!ready || sharing}>
            {sharing ? <Loader2 className="size-4 animate-spin" /> : <Share2 className="size-4" />}
            Compartir
          </Button>
        </div>
      </div>
    </div>
  )
}
