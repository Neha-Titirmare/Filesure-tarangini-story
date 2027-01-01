import { AlertOctagon, AlertTriangle, Info, ShieldCheck } from 'lucide-react'
import { dataQualityFlags } from '../data/processFilings'

const severityConfig = {
  critical: {
    icon: AlertOctagon,
    label: 'Critical',
    badge: 'bg-crimson-soft text-crimson border-crimson/20',
    border: 'border-l-crimson',
  },
  warning: {
    icon: AlertTriangle,
    label: 'Warning',
    badge: 'bg-amber-soft text-amber border-amber/20',
    border: 'border-l-amber',
  },
  info: {
    icon: Info,
    label: 'Audit Note',
    badge: 'bg-surface-muted text-ink-muted border-rule-strong',
    border: 'border-l-accent',
  },
}

export default function DataQualityPanel() {
  const criticalCount = dataQualityFlags.filter((f) => f.severity === 'critical').length
  const warningCount = dataQualityFlags.filter((f) => f.severity === 'warning').length

  return (
    <section id="data-quality" className="scroll-mt-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-crimson mb-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            Forensic Data Audit
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-ink tracking-tight">
            {dataQualityFlags.length} anomalies caught before charting
          </h2>
          <p className="text-sm text-ink-muted mt-1 max-w-2xl">
            Raw corporate filings rarely arrive clean. Rather than silently rewriting history,
            every duplicate, revision, missing year, and unit/date discrepancy is surfaced below.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium shrink-0">
          <span className="rounded-full border border-crimson/20 bg-crimson-soft px-2.5 py-1 text-crimson">
            {criticalCount} Critical
          </span>
          <span className="rounded-full border border-amber/20 bg-amber-soft px-2.5 py-1 text-amber">
            {warningCount} Warning
          </span>
          <span className="rounded-full border border-rule-strong bg-surface px-2.5 py-1 text-ink-muted">
            {dataQualityFlags.length - criticalCount - warningCount} Notes
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dataQualityFlags.map((flag) => {
          const cfg = severityConfig[flag.severity]
          const Icon = cfg.icon
          return (
            <article
              key={flag.id}
              className={`rounded-2xl border border-rule border-l-4 ${cfg.border} bg-surface p-5 flex flex-col justify-between transition hover:shadow-sm`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cfg.badge}`}
                  >
                    <Icon className="h-3 w-3" />
                    {cfg.label}
                  </span>
                  <div className="flex items-center gap-1">
                    {flag.filings.map((fid) => (
                      <span
                        key={fid}
                        className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-surface-muted text-ink-muted"
                      >
                        {fid}
                      </span>
                    ))}
                  </div>
                </div>
                <h3 className="font-semibold text-[15px] text-ink leading-snug">
                  {flag.title}
                </h3>
                <p className="mt-2 text-xs text-ink-muted leading-relaxed">
                  {flag.summary}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-rule text-xs text-ink leading-relaxed">
                <span className="font-semibold text-teal">How we handled it: </span>
                <span className="text-ink-muted">{flag.resolution}</span>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
