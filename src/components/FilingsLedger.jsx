import { Fragment, useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, FileJson, Search } from 'lucide-react'
import {
  formatCurrency,
  formatInrExact,
  formatShortDate,
} from '../data/processFilings'

const tagTone = {
  crimson: 'bg-crimson-soft text-crimson border-crimson/20',
  amber: 'bg-amber-soft text-amber border-amber/20',
  slate: 'bg-surface-muted text-ink-muted border-rule-strong',
}

export default function FilingsLedger({ filings, displayUnit }) {
  const [query, setQuery] = useState('')
  const [formFilter, setFormFilter] = useState('All')
  const [onlyFlagged, setOnlyFlagged] = useState(false)
  const [expandedKey, setExpandedKey] = useState(null)

  const formTypes = useMemo(() => {
    const types = Array.from(new Set(filings.map((f) => f.form)))
    return ['All', ...types]
  }, [filings])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return filings.filter((row) => {
      if (formFilter !== 'All' && row.form !== formFilter) return false
      if (onlyFlagged && row.tags.length === 0) return false
      if (!q) return true
      return (
        row.id.toLowerCase().includes(q) ||
        row.form.toLowerCase().includes(q) ||
        (row.financial_year || '').toLowerCase().includes(q) ||
        (row.filed || '').toLowerCase().includes(q) ||
        (row.name || '').toLowerCase().includes(q) ||
        (row.lender || '').toLowerCase().includes(q)
      )
    })
  }, [filings, formFilter, onlyFlagged, query])

  function renderDetails(row) {
    if (row.form === 'Accounts') {
      return (
        <div className="space-y-0.5">
          <div className="font-mono text-xs text-ink tabular-nums">
            Rev {formatCurrency(row.revenueLakhs, displayUnit)} · Profit{' '}
            <span className={row.profitLakhs < 0 ? 'text-crimson' : 'text-teal'}>
              {formatCurrency(row.profitLakhs, displayUnit, { signed: true })}
            </span>
          </div>
          <div className="font-mono text-[11px] text-ink-subtle">
            Raw: {row.revenue} / {row.profit} ({row.unit})
          </div>
        </div>
      )
    }
    if (row.form === 'Incorporation') {
      return (
        <div className="text-xs text-ink-muted">
          Capital {formatInrExact(row.capital_inr)} · {row.directors.join(', ')}
        </div>
      )
    }
    if (row.form === 'Annual return') {
      return (
        <div className="text-xs text-ink-muted">
          Shareholders: <span className="font-mono font-medium text-ink">{row.shareholders}</span>
        </div>
      )
    }
    if (row.form === 'Share allotment') {
      return (
        <div className="text-xs text-ink-muted">
          {row.shares.toLocaleString('en-IN')} shares · Raised {formatInrExact(row.raised_inr)}
        </div>
      )
    }
    if (row.form === 'Loan registered' || row.form === 'Loan repaid') {
      return (
        <div className="text-xs text-ink-muted">
          {row.lender} · {formatInrExact(row.amount_inr)}
        </div>
      )
    }
    return <div className="text-xs text-ink-muted">{row.name}</div>
  }

  return (
    <section id="ledger" className="rounded-2xl border border-rule bg-surface overflow-hidden scroll-mt-6">
      <div className="p-5 sm:p-6 border-b border-rule flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent mb-1">
            <FileJson className="h-3.5 w-3.5" />
            Source Transparency
          </div>
          <h2 className="font-serif text-2xl text-ink tracking-tight">
            Complete Filings Ledger ({filtered.length} of {filings.length} raw rows)
          </h2>
          <p className="text-sm text-ink-muted mt-0.5">
            Every entry from <code className="font-mono">filings.json</code>, including
            duplicates and superseded filings. Click any row to inspect raw JSON.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, FY, person..."
              className="w-48 sm:w-56 rounded-lg border border-rule-strong bg-paper pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-ink-subtle focus:outline-none focus:border-accent"
            />
          </div>
          <select
            value={formFilter}
            onChange={(e) => setFormFilter(e.target.value)}
            className="rounded-lg border border-rule-strong bg-paper px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:border-accent"
          >
            {formTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setOnlyFlagged((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              onlyFlagged
                ? 'border-crimson/30 bg-crimson-soft text-crimson'
                : 'border-rule-strong bg-paper text-ink-muted hover:text-ink'
            }`}
          >
            Flagged only
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[740px]">
          <thead>
            <tr className="border-b border-rule bg-surface-muted/70 text-[11px] uppercase tracking-wider text-ink-muted font-semibold">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Form</th>
              <th className="py-3 px-4">Filed Date</th>
              <th className="py-3 px-4">FY</th>
              <th className="py-3 px-4">Details (Normalized)</th>
              <th className="py-3 px-4">Audit Flags</th>
              <th className="py-3 px-4 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule text-sm">
            {filtered.map((row) => {
              const isExpanded = expandedKey === row._rowKey
              const rawPayload = { ...row }
              delete rawPayload._rowKey
              delete rawPayload.rawIndex
              delete rawPayload.normalizedDate
              delete rawPayload.wasReformatted
              delete rawPayload.status
              delete rawPayload.tags
              delete rawPayload.effectiveUnit
              delete rawPayload.revenueLakhs
              delete rawPayload.profitLakhs
              delete rawPayload.amountLakhs

              return (
                <Fragment key={row._rowKey}>
                  <tr
                    onClick={() =>
                      setExpandedKey(isExpanded ? null : row._rowKey)
                    }
                    className={`cursor-pointer transition hover:bg-paper/80 ${
                      row.status === 'duplicate' || row.status === 'superseded'
                        ? 'opacity-65'
                        : ''
                    }`}
                  >
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-ink whitespace-nowrap">
                      {row.id}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-ink whitespace-nowrap">
                      {row.form}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-ink-muted tabular-nums whitespace-nowrap">
                      {formatShortDate(row.normalizedDate)}
                      {row.wasReformatted && (
                        <div className="text-[10px] text-amber">
                          raw: {row.filed}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-ink-muted whitespace-nowrap">
                      {row.financial_year || '—'}
                    </td>
                    <td className="py-3 px-4">{renderDetails(row)}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {row.tags.length === 0 ? (
                          <span className="text-[11px] text-ink-subtle">Clean</span>
                        ) : (
                          row.tags.map((t) => (
                            <span
                              key={t.label}
                              className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                                tagTone[t.tone] || tagTone.slate
                              }`}
                            >
                              {t.label}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-right text-ink-subtle">
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 inline-block" />
                      ) : (
                        <ChevronDown className="h-4 w-4 inline-block" />
                      )}
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="bg-surface-muted/60">
                      <td colSpan={7} className="px-5 py-3 border-t border-rule">
                        <pre className="font-mono text-[11.5px] text-ink overflow-x-auto leading-relaxed">
                          {JSON.stringify(rawPayload, null, 2)}
                        </pre>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-sm text-ink-muted">
                  No filings match your search filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
