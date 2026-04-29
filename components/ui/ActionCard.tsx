import Link from 'next/link'

interface ActionCardProps {
  title: string
  description: string
  href: string
  icon: React.ReactNode
  accent?: 'indigo' | 'cyan' | 'amber' | 'emerald'
  label?: string
  shortcut?: string
}

const accentClasses = {
  indigo: { iconBg: 'text-primary', glow: 'group-hover:shadow-[0_0_0_1px_hsl(var(--primary)/0.5),0_8px_32px_-12px_hsl(var(--primary)/0.45)]', dot: 'bg-primary' },
  cyan:    { iconBg: 'text-cyan-accent', glow: 'group-hover:shadow-[0_0_0_1px_hsl(var(--accent-cyan)/0.5),0_8px_32px_-12px_hsl(var(--accent-cyan)/0.4)]', dot: 'bg-cyan-accent' },
  amber:   { iconBg: 'text-warning', glow: 'group-hover:shadow-[0_0_0_1px_hsl(var(--warning)/0.5),0_8px_32px_-12px_hsl(var(--warning)/0.4)]', dot: 'bg-warning' },
  emerald: { iconBg: 'text-success', glow: 'group-hover:shadow-[0_0_0_1px_hsl(var(--success)/0.5),0_8px_32px_-12px_hsl(var(--success)/0.4)]', dot: 'bg-success' },
}

export function ActionCard({
  title,
  description,
  href,
  icon,
  accent = 'indigo',
  label,
  shortcut,
}: ActionCardProps) {
  const { iconBg, glow, dot } = accentClasses[accent]

  return (
    <Link
      href={href}
      className={`group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card p-5 transition-all duration-200 hover:border-border-strong hover:bg-surface-1 ${glow}`}
    >
      {/* corner mono mark */}
      <span className="absolute right-3 top-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60 transition-colors group-hover:text-muted-foreground">
        {shortcut ?? '↗'}
      </span>

      <div className="flex items-center gap-2.5">
        <span className={`flex h-7 w-7 items-center justify-center rounded-sm border border-border-strong bg-background ${iconBg}`}>
          {icon}
        </span>
        <span className={`h-1 w-1 rounded-full ${dot} animate-pulse-soft`} />
      </div>

      <div className="mt-5">
        <h3 className="text-[15px] font-medium tracking-tight text-foreground">{title}</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-3 transition-colors group-hover:border-border-strong">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors group-hover:text-foreground">
          {label ?? 'Open'}
        </span>
        <svg
          className="h-3.5 w-3.5 text-muted-foreground transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-foreground"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  )
}
