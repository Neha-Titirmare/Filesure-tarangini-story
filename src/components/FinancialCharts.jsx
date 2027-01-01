import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  Cell,
} from 'recharts'
import { AlertTriangle, Info } from 'lucide-react'
import { formatCurrency } from '../data/processFilings'

function CustomRevenueTooltip({ active, payload, displayUnit, assumeS1239IsCrores }) {
  if (!active || !payload || !payload.length) return null
  const row = payload[0].payload
  if (row.missing) {
    return (
      <div className="rounded-xl border border-rule-strong bg-surface p-3 shadow-lg text-xs max-w-[240px]">
        <div className="font-semibold text-ink">FY {row.fy}</div>
        <p className="mt-1 text-ink-muted">
          No Accounts filing exists for this year in <code className="font-mono">filings.json</code>.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-rule-strong bg-surface p-3.5 shadow-lg text-xs min-w-[215px]">
      <div className="flex items-center justify-between gap-3 border-b border-rule pb-2">
        <span className="font-semibold text-ink text-sm">FY {row.fy}</span>
        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-surface-muted text-ink-muted">
          {row.filingId}
        </span>
      </div>
      <div className="mt-2.5 space-y-1.5">
        <div className="flex justify-between gap-4">
          <span className="text-ink-muted">Revenue</span>
          <span className="font-mono font-semibold text-accent tabular-nums">
            {formatCurrency(row.revenueLakhs, displayUnit)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-ink-muted">Net profit</span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              row.profitLakhs < 0 ? 'text-crimson' : 'text-teal'
            }`}
          >
            {formatCurrency(row.profitLakhs, displayUnit, { signed: true })}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-ink-muted">Profit margin</span>
          <span className="font-mono font-medium text-ink tabular-nums">
            {row.marginPct != null ? `${row.marginPct.toFixed(1)}%` : '—'}
          </span>
        </div>
        {row.yoyPct != null && (
          <div className="flex justify-between gap-4">
            <span className="text-ink-muted">YoY revenue</span>
            <span
              className={`font-mono font-medium tabular-nums ${
                row.yoyPct < 0 ? 'text-crimson' : 'text-teal'
              }`}
            >
              {row.yoyPct > 0 ? '+' : ''}
              {row.yoyPct.toFixed(1)}%
            </span>
          </div>
        )}
      </div>
      <div className="mt-2.5 pt-2 border-t border-rule text-[11px] text-ink-subtle space-y-1">
        <div>
          Raw filing: <span className="font-mono">{row.rawRevenue}</span> rev /{' '}
          <span className="font-mono">{row.rawProfit}</span> prof ({row.rawUnit})
        </div>
        {row.isRevised && (
          <div className="text-amber font-medium">Revised filing (supersedes S1166)</div>
        )}
        {row.isSuspectUnit && (
          <div className="text-crimson font-medium">
            {assumeS1239IsCrores
              ? 'Normalized as crores (suspected typo)'
              : 'Shown literally as filed (lakhs)'}
          </div>
        )}
      </div>
    </div>
  )
}

function CustomMarginTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const row = payload[0].payload
  if (row.missing) {
    return (
      <div className="rounded-xl border border-rule-strong bg-surface p-3 shadow-lg text-xs">
        <div className="font-semibold text-ink">FY {row.fy}</div>
        <p className="mt-1 text-ink-muted">No filing on record</p>
      </div>
    )
  }
  return (
    <div className="rounded-xl border border-rule-strong bg-surface p-3 shadow-lg text-xs min-w-[160px]">
      <div className="font-semibold text-ink">FY {row.fy}</div>
      <div className="mt-1.5 flex justify-between gap-4">
        <span className="text-ink-muted">Net margin</span>
        <span
          className={`font-mono font-semibold tabular-nums ${
            row.marginPct < 0 ? 'text-crimson' : 'text-teal'
          }`}
        >
          {row.marginPct > 0 ? '+' : ''}
          {row.marginPct}%
        </span>
      </div>
    </div>
  )
}

export default function FinancialCharts({
  series,
  displayUnit,
  assumeS1239IsCrores,
  onToggleS1239,
}) {
  const chartData = series.map((item) => ({
    ...item,
    revenueDisplay:
      item.revenueLakhs == null
        ? null
        : Number(
            (displayUnit === 'crores'
              ? item.revenueLakhs / 100
              : item.revenueLakhs
            ).toFixed(2),
          ),
    profitDisplay:
      item.profitLakhs == null
        ? null
        : Number(
            (displayUnit === 'crores'
              ? item.profitLakhs / 100
              : item.profitLakhs
            ).toFixed(2),
          ),
  }))

  const yAxisSuffix = displayUnit === 'crores' ? 'Cr' : 'L'

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Main Revenue + Profit Chart */}
      <div className="lg:col-span-8 rounded-2xl border border-rule bg-surface p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl text-ink tracking-tight">
              Revenue &amp; Net Profit Trajectory
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              Normalized to ₹ {displayUnit === 'crores' ? 'Crores' : 'Lakhs'} · FY 2020-21 gap left uninterpolated
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-accent" />
              Revenue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded-full bg-teal" />
              Net profit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-amber bg-amber-soft" />
              Flagged / Revised
            </span>
          </div>
        </div>

        <div className="h-[320px] sm:h-[340px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e4dfd3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: '#52606d' }}
                axisLine={{ stroke: '#d4cdc0' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => `₹${v}${yAxisSuffix}`}
                tick={{ fontSize: 12, fill: '#52606d' }}
                axisLine={false}
                tickLine={false}
                width={66}
              />
              <ReferenceArea
                x1="FY 20-21"
                x2="FY 20-21"
                fill="#f1ede4"
                fillOpacity={0.9}
              />
              <ReferenceLine y={0} stroke="#9aa5b1" strokeWidth={1} />
              <Tooltip
                cursor={{ fill: 'rgba(30, 58, 95, 0.04)' }}
                content={
                  <CustomRevenueTooltip
                    displayUnit={displayUnit}
                    assumeS1239IsCrores={assumeS1239IsCrores}
                  />
                }
              />
              <Bar dataKey="revenueDisplay" radius={[6, 6, 0, 0]} maxBarSize={46}>
                {chartData.map((entry) => {
                  if (entry.missing) {
                    return <Cell key={entry.fy} fill="transparent" />
                  }
                  if (entry.isSuspectUnit) {
                    return (
                      <Cell
                        key={entry.fy}
                        fill={assumeS1239IsCrores ? '#3b5d87' : '#d97706'}
                        stroke={assumeS1239IsCrores ? '#1e3a5f' : '#b45309'}
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                      />
                    )
                  }
                  if (entry.isRevised) {
                    return <Cell key={entry.fy} fill="#2a4d77" />
                  }
                  return <Cell key={entry.fy} fill="#1e3a5f" />
                })}
              </Bar>
              <Line
                type="monotone"
                dataKey="profitDisplay"
                stroke="#0f766e"
                strokeWidth={2.5}
                connectNulls={false}
                dot={(props) => {
                  const { cx, cy, payload } = props
                  if (cx == null || cy == null || payload.missing) return null
                  const fill = payload.profitLakhs < 0 ? '#b42318' : '#0f766e'
                  return (
                    <circle
                      key={`dot-${payload.fy}`}
                      cx={cx}
                      cy={cy}
                      r={4.5}
                      fill={fill}
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                  )
                }}
                activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Interactive caveat banner */}
        <div
          className={`mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3 text-xs ${
            assumeS1239IsCrores
              ? 'border-amber/30 bg-amber-soft/50 text-ink'
              : 'border-crimson/30 bg-crimson-soft/60 text-ink'
          }`}
        >
          <div className="flex items-start gap-2">
            {assumeS1239IsCrores ? (
              <Info className="h-4 w-4 text-amber shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-crimson shrink-0 mt-0.5" />
            )}
            <span>
              {assumeS1239IsCrores ? (
                <>
                  <strong>FY 2023-24 (S1239)</strong> is displayed as{' '}
                  <strong>crores</strong> (₹8.91 Cr / ₹77 L) rather than the literal{' '}
                  <code className="font-mono">&quot;lakhs&quot;</code> tag, matching the
                  surrounding scale and margin trend.
                </>
              ) : (
                <>
                  <strong>Showing raw literal unit:</strong> S1239 appears as{' '}
                  <strong>₹8.91 L</strong> (−98.6% YoY), creating an artificial cliff
                  between FY 2022-23 (₹6.38 Cr) and FY 2024-25 (₹11.25 Cr).
                </>
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleS1239}
            className="shrink-0 rounded-lg border border-rule-strong bg-surface px-2.5 py-1.5 font-medium text-ink hover:bg-surface-muted transition cursor-pointer"
          >
            {assumeS1239IsCrores ? 'View as filed (lakhs)' : 'Fix S1239 to crores'}
          </button>
        </div>
      </div>

      {/* Profit Margin Chart */}
      <div className="lg:col-span-4 rounded-2xl border border-rule bg-surface p-5 sm:p-6 flex flex-col">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl text-ink tracking-tight">
            Net Profit Margin
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            Profit as % of revenue — note how stable margins remain even under raw S1239
          </p>
        </div>

        <div className="h-[260px] lg:flex-1 mt-5 w-full min-h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 8, left: -12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e4dfd3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10.5, fill: '#52606d' }}
                axisLine={{ stroke: '#d4cdc0' }}
                tickLine={false}
                interval={0}
                angle={-35}
                textAnchor="end"
                height={48}
              />
              <YAxis
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11.5, fill: '#52606d' }}
                axisLine={false}
                tickLine={false}
                domain={[-22, 14]}
              />
              <ReferenceLine y={0} stroke="#52606d" strokeWidth={1} />
              <Tooltip
                cursor={{ fill: 'rgba(15, 118, 110, 0.05)' }}
                content={<CustomMarginTooltip />}
              />
              <Bar dataKey="marginPct" radius={[4, 4, 0, 0]} maxBarSize={26}>
                {chartData.map((entry) => {
                  if (entry.missing) {
                    return <Cell key={entry.fy} fill="transparent" />
                  }
                  return (
                    <Cell
                      key={entry.fy}
                      fill={entry.marginPct < 0 ? '#b42318' : '#0f766e'}
                      fillOpacity={entry.isSuspectUnit ? 0.72 : 1}
                    />
                  )
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 rounded-xl bg-surface-muted p-3 text-xs text-ink-muted leading-relaxed">
          <strong className="text-ink">Key forensic clue:</strong> In FY 2023-24,{' '}
          <code className="font-mono">0.77 / 8.91 = 8.6%</code> — sitting squarely between
          FY 2022-23 (8.5%) and FY 2024-25 (9.1%), strongly confirming both numbers were
          scaled in <em>crores</em> rather than <em>lakhs</em>.
        </div>
      </div>
    </section>
  )
}
