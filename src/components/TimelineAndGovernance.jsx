import {
  AlertTriangle,
  Building2,
  Coins,
  Landmark,
  Users,
} from 'lucide-react'
import {
  capitalSummary,
  directors,
  formatInrExact,
  formatShortDate,
  getCorporateTimeline,
} from '../data/processFilings'

const dotColor = {
  accent: 'bg-accent ring-accent/20',
  teal: 'bg-teal ring-teal/20',
  amber: 'bg-amber ring-amber/20',
  crimson: 'bg-crimson ring-crimson/20',
}

const catBadge = {
  accent: 'bg-surface-muted text-accent border-rule',
  teal: 'bg-teal-soft text-teal border-teal/20',
  amber: 'bg-amber-soft text-amber border-amber/20',
  crimson: 'bg-crimson-soft text-crimson border-crimson/20',
}

export default function TimelineAndGovernance() {
  const events = getCorporateTimeline()

  return (
    <section id="timeline" className="grid grid-cols-1 lg:grid-cols-12 gap-6 scroll-mt-6">
      {/* Left: Chronological Event Story */}
      <div className="lg:col-span-7 rounded-2xl border border-rule bg-surface p-5 sm:p-6">
        <div className="mb-6">
          <h2 className="font-serif text-2xl text-ink tracking-tight">
            Corporate Timeline
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            Every filing milestone from incorporation (Jul 2016) through FY 2024-25 accounts,
            ordered by reported filing date
          </p>
        </div>

        <ol className="relative border-l border-rule-strong ml-2.5 space-y-5">
          {events.map((ev) => (
            <li key={`${ev.id}-${ev.date}`} className="pl-6 relative">
              <span
                className={`absolute -left-[6px] top-1.5 h-3 w-3 rounded-full ring-4 ${
                  dotColor[ev.tone] || dotColor.accent
                }`}
              />
              <div
                className={`rounded-xl border p-3.5 ${
                  ev.isAnomaly
                    ? 'border-crimson/30 bg-crimson-soft/35'
                    : 'border-rule bg-paper/45'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
                      {formatShortDate(ev.date)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        catBadge[ev.tone] || catBadge.accent
                      }`}
                    >
                      {ev.isAnomaly && <AlertTriangle className="h-2.5 w-2.5" />}
                      {ev.category}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-ink-subtle">
                    {ev.id}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-ink">{ev.title}</h3>
                <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                  {ev.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Right: Board & Capital Structure */}
      <div className="lg:col-span-5 space-y-5">
        {/* Directors */}
        <div className="rounded-2xl border border-rule bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-1">
            <Users className="h-4 w-4 text-accent" />
            <h2 className="font-serif text-xl sm:text-2xl text-ink tracking-tight">
              Board of Directors
            </h2>
          </div>
          <p className="text-sm text-ink-muted mb-5">
            Clean same-day transition on 02 Dec 2020 (S1130 &amp; S1131)
          </p>

          <div className="space-y-4">
            {directors.map((d) => (
              <div key={d.name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-ink">{d.name}</div>
                    <div className="text-xs text-ink-muted">{d.role}</div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      d.status === 'Active'
                        ? 'bg-teal-soft text-teal'
                        : 'bg-surface-muted text-ink-muted'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <div className="relative h-2.5 w-full rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className={`absolute top-0 bottom-0 rounded-full ${
                      d.status === 'Active' ? 'bg-teal' : 'bg-ink-subtle/70'
                    }`}
                    style={{
                      left: `${d.tenurePctStart}%`,
                      width: `${d.tenurePctWidth}%`,
                    }}
                  />
                </div>
                <div className="flex justify-between font-mono text-[11px] text-ink-subtle">
                  <span>Joined {formatShortDate(d.joined)}</span>
                  <span>{d.left ? `Left ${formatShortDate(d.left)}` : 'Present'}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-rule flex justify-between text-[10px] font-mono text-ink-subtle">
            <span>2016</span>
            <span>2019</span>
            <span>2020</span>
            <span>2023</span>
            <span>2025</span>
          </div>
        </div>

        {/* Capital & Ownership */}
        <div className="rounded-2xl border border-rule bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Coins className="h-4 w-4 text-accent" />
            <h2 className="font-serif text-xl sm:text-2xl text-ink tracking-tight">
              Capital &amp; Ownership
            </h2>
          </div>

          <dl className="divide-y divide-rule text-sm">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-ink-muted">
                <Building2 className="h-3.5 w-3.5 text-ink-subtle" />
                Initial paid-up capital
              </dt>
              <dd className="font-mono font-semibold text-ink tabular-nums">
                {formatInrExact(capitalSummary.initialCapitalInr)}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Share allotment (S1077)</dt>
              <dd className="text-right">
                <div className="font-mono font-semibold text-ink tabular-nums">
                  {formatInrExact(capitalSummary.allotmentRaisedInr)}
                </div>
                <div className="text-[11px] text-ink-subtle font-mono">
                  {capitalSummary.allotmentShares.toLocaleString('en-IN')} shares @ ₹
                  {capitalSummary.impliedPricePerShare}
                </div>
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-ink-muted">Shareholders (cap table)</dt>
              <dd className="font-mono font-semibold text-ink tabular-nums">
                {capitalSummary.shareholdersEarly} → {capitalSummary.shareholdersLatest}{' '}
                <span className="text-[11px] font-sans font-normal text-ink-subtle">
                  (by FY 2022-23)
                </span>
              </dd>
            </div>
          </dl>
        </div>

        {/* Debt Cycle */}
        <div className="rounded-2xl border border-crimson/25 bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Landmark className="h-4 w-4 text-crimson" />
              <h2 className="font-serif text-xl text-ink tracking-tight">
                Debt Facility
              </h2>
            </div>
            <span className="rounded-full bg-crimson-soft px-2 py-0.5 text-[11px] font-semibold text-crimson">
              Date Conflict
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <div className="text-sm font-medium text-ink">
              {capitalSummary.loanLender}
            </div>
            <div className="font-mono text-lg font-semibold text-ink tabular-nums">
              {formatInrExact(capitalSummary.loanAmountInr)}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-surface-muted p-2.5">
              <div className="text-ink-subtle">Registered (S1102)</div>
              <div className="font-mono font-semibold text-ink mt-0.5">
                {formatShortDate(capitalSummary.loanRegistered)}
              </div>
            </div>
            <div className="rounded-lg bg-crimson-soft/60 p-2.5 border border-crimson/20">
              <div className="text-crimson font-medium">Repaid raw (S1190)</div>
              <div className="font-mono font-semibold text-crimson mt-0.5">
                {formatShortDate(capitalSummary.loanRepaidRaw)}
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-ink-muted leading-relaxed">
            A loan cannot be repaid 204 days before registration. Given ID ordering
            (S1171 → S1190 → S1204), the actual repayment was likely in{' '}
            <strong className="text-ink">2023</strong> rather than 2019 — verify against
            original MCA charge satisfaction form.
          </p>
        </div>
      </div>
    </section>
  )
}
