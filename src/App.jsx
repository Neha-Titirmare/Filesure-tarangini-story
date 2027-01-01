import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Calendar,
  TrendingUp,
  Users,
} from 'lucide-react'
import {
  companyMeta,
  dataQualityFlags,
  directors,
  formatCurrency,
  getAnnotatedFilings,
  getFinancialSeries,
} from './data/processFilings'
import FinancialCharts from './components/FinancialCharts'
import DataQualityPanel from './components/DataQualityPanel'
import TimelineAndGovernance from './components/TimelineAndGovernance'
import FilingsLedger from './components/FilingsLedger'

const storyChapters = [
  {
    period: 'FY 2016–18',
    title: 'Launch & early profitability',
    body: 'Incorporated with ₹1L paid-up capital, Tarangini burned −₹3.1L on ₹18.4L revenue in year one — then grew 5.2× to ₹96.4L and turned profitable (₹4.1L) in year two.',
  },
  {
    period: 'FY 2018–20',
    title: 'Fresh capital, bank debt & COVID dip',
    body: 'Raised ₹45L via share allotment (Feb 2019), hit ₹2.15 Cr pre-pandemic revenue, took a ₹1.20 Cr bank loan (Jan 2020), then slipped −7.6% to a −₹22.6L loss in FY 2019-20.',
  },
  {
    period: 'FY 2020–22',
    title: 'New leadership & filing gap',
    body: 'Farah Khan replaced co-founder Arvind Rao on 02 Dec 2020. No FY 2020-21 accounts exist in the feed; FY 2021-22 reopened strongly at ₹4.13 Cr (revised up from ₹4.03 Cr).',
  },
  {
    period: 'FY 2022–25',
    title: 'Compounding scale to ₹11+ Cr',
    body: 'Shareholders grew from 2 to 5 as revenue crossed ₹6.38 Cr (FY 2022-23) and ₹11.25 Cr (FY 2024-25) with net margins expanding steadily from 8.5% to 9.1%.',
  },
]

export default function App() {
  const [displayUnit, setDisplayUnit] = useState('crores')
  const [assumeS1239IsCrores, setAssumeS1239IsCrores] = useState(true)

  const filings = useMemo(
    () => getAnnotatedFilings(assumeS1239IsCrores),
    [assumeS1239IsCrores],
  )
  const series = useMemo(
    () => getFinancialSeries(assumeS1239IsCrores),
    [assumeS1239IsCrores],
  )

  const firstYear = series.find((s) => !s.missing)
  const latestYear = [...series].reverse().find((s) => !s.missing)
  const growthMultiple =
    firstYear && latestYear
      ? (latestYear.revenueLakhs / firstYear.revenueLakhs).toFixed(1)
      : '—'
  const activeDirectorCount = directors.filter((d) => d.status === 'Active').length
  const cagrPct =
    firstYear && latestYear
      ? (
          (Math.pow(latestYear.revenueLakhs / firstYear.revenueLakhs, 1 / 8) - 1) *
          100
        ).toFixed(1)
      : '—'

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Top sticky utility bar */}
      <header className="sticky top-0 z-20 border-b border-rule bg-paper/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-7 w-7 rounded-lg bg-accent text-white flex items-center justify-center shrink-0">
              <Building2 className="h-4 w-4" />
            </div>
            <span className="font-serif font-semibold text-sm sm:text-base text-ink truncate">
              Tarangini Packaging
            </span>
            <span className="hidden md:inline-flex items-center rounded-full bg-amber-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber">
              Fictional Dataset
            </span>
          </div>

          <nav className="hidden sm:flex items-center gap-5 text-xs font-medium text-ink-muted">
            <a href="#financials" className="hover:text-ink transition">
              Financials
            </a>
            <a href="#data-quality" className="hover:text-ink transition">
              Audit Flags ({dataQualityFlags.length})
            </a>
            <a href="#timeline" className="hover:text-ink transition">
              Timeline
            </a>
            <a href="#ledger" className="hover:text-ink transition">
              Filings ({companyMeta.rawCount})
            </a>
          </nav>

          {/* Unit switcher */}
          <div
            className="inline-flex rounded-lg border border-rule-strong bg-surface p-0.5 text-xs font-medium shrink-0"
            role="group"
            aria-label="Currency display unit"
          >
            <button
              type="button"
              onClick={() => setDisplayUnit('lakhs')}
              className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                displayUnit === 'lakhs'
                  ? 'bg-accent text-white shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              ₹ Lakhs
            </button>
            <button
              type="button"
              onClick={() => setDisplayUnit('crores')}
              className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                displayUnit === 'crores'
                  ? 'bg-accent text-white shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              ₹ Crores
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Hero Dossier Header */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-rule pb-8">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted mb-3">
              <span className="inline-flex items-center gap-1 rounded-full border border-rule-strong bg-surface px-2.5 py-0.5 font-medium">
                <Calendar className="h-3 w-3 text-accent" />
                Incorporated 11 Jul 2016
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber/25 bg-amber-soft/70 px-2.5 py-0.5 font-medium text-amber">
                {companyMeta.note}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl text-ink tracking-tight leading-[1.1]">
              {companyMeta.name}
            </h1>
            <p className="mt-3 text-base sm:text-lg text-ink-muted leading-relaxed">
              Nine years of corporate filings distilled into a single narrative —
              scaling <strong className="text-ink">{growthMultiple}×</strong> from
              a modest ₹18.4 L start to ₹11.25 Cr in FY 2024-25, while exposing{' '}
              <strong className="text-ink">{dataQualityFlags.length} real-world filing anomalies</strong>{' '}
              hidden in the raw JSON feed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="#data-quality"
              className="inline-flex items-center gap-1.5 rounded-xl border border-crimson/25 bg-crimson-soft/70 px-4 py-2 text-xs font-semibold text-crimson hover:bg-crimson-soft transition"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Review {dataQualityFlags.length} audit flags
            </a>
            <a
              href="#ledger"
              className="inline-flex items-center gap-1.5 rounded-xl border border-rule-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-muted transition"
            >
              Inspect raw filings
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>

        {/* KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-rule bg-surface p-5">
            <div className="text-xs font-medium text-ink-muted">
              FY 2024-25 Revenue
            </div>
            <div className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-ink tabular-nums tracking-tight">
              {formatCurrency(latestYear?.revenueLakhs, displayUnit, {
                compact: true,
              })}
            </div>
            <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-teal">
              <TrendingUp className="h-3.5 w-3.5" />
              {growthMultiple}× vs FY 2016-17 ({cagrPct}% CAGR)
            </div>
          </div>

          <div className="rounded-2xl border border-rule bg-surface p-5">
            <div className="text-xs font-medium text-ink-muted">
              FY 2024-25 Net Profit
            </div>
            <div className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-teal tabular-nums tracking-tight">
              {formatCurrency(latestYear?.profitLakhs, displayUnit, {
                compact: true,
              })}
            </div>
            <div className="mt-2 text-xs text-ink-muted">
              <span className="font-mono font-semibold text-ink">
                {latestYear?.marginPct}%
              </span>{' '}
              net margin (up from −16.8%)
            </div>
          </div>

          <div className="rounded-2xl border border-rule bg-surface p-5">
            <div className="text-xs font-medium text-ink-muted">
              Governance &amp; Cap Table
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
                {activeDirectorCount}
              </span>
              <span className="text-xs text-ink-muted">active directors</span>
            </div>
            <div className="mt-2 inline-flex items-center gap-1 text-xs text-ink-muted">
              <Users className="h-3.5 w-3.5 text-accent" />
              5 shareholders (up from 2)
            </div>
          </div>

          <div className="rounded-2xl border border-crimson/25 bg-surface p-5">
            <div className="text-xs font-medium text-crimson">
              Data Integrity Check
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-semibold text-crimson tabular-nums">
                {dataQualityFlags.length}
              </span>
              <span className="text-xs text-ink-muted">issues flagged</span>
            </div>
            <div className="mt-2 text-xs text-ink-muted">
              19 raw rows → 8 usable FYs
            </div>
          </div>
        </section>

        {/* Charts */}
        <div id="financials" className="scroll-mt-20">
          <FinancialCharts
            series={series}
            displayUnit={displayUnit}
            assumeS1239IsCrores={assumeS1239IsCrores}
            onToggleS1239={() => setAssumeS1239IsCrores((v) => !v)}
          />
        </div>

        {/* Narrative Chapters */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {storyChapters.map((ch, idx) => (
            <article
              key={ch.period}
              className="rounded-2xl border border-rule bg-surface-muted/55 p-5"
            >
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-ink-subtle mb-2">
                <span>Chapter 0{idx + 1}</span>
                <span className="text-accent font-semibold">{ch.period}</span>
              </div>
              <h3 className="font-serif text-lg text-ink leading-snug">
                {ch.title}
              </h3>
              <p className="mt-2 text-xs text-ink-muted leading-relaxed">
                {ch.body}
              </p>
            </article>
          ))}
        </section>

        {/* Data Quality Audit Cards */}
        <DataQualityPanel />

        {/* Timeline + Governance */}
        <TimelineAndGovernance />

        {/* Raw Filings Ledger */}
        <FilingsLedger filings={filings} displayUnit={displayUnit} />
      </main>

      <footer className="border-t border-rule bg-surface-muted/40 mt-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-subtle">
          <span>
            {companyMeta.name} — Corporate Filings Story · {companyMeta.note}
          </span>
          <span className="font-mono">
            Built with React, Vite, Tailwind CSS &amp; Recharts
          </span>
        </div>
      </footer>
    </div>
  )
}
