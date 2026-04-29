interface PageHeaderProps {
  title: string
  description?: string
  action?: React.ReactNode
  badge?: string
  meta?: React.ReactNode
}

export function PageHeader({ title, description, action, badge, meta }: PageHeaderProps) {
  return (
    <div className="border-b border-border pb-5">
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          {badge && (
            <p className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              <span className="h-1 w-1 rounded-full bg-primary" />
              {badge}
            </p>
          )}
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            {title}
          </h1>
          {description && (
            <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action && <div className="flex flex-shrink-0 items-center gap-2">{action}</div>}
      </div>
      {meta && <div className="mt-5 flex flex-wrap items-center gap-3">{meta}</div>}
    </div>
  )
}
