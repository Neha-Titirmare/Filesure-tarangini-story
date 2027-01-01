import rawData from './filings.json'

const ALL_FINANCIAL_YEARS = [
  '2016-17',
  '2017-18',
  '2018-19',
  '2019-20',
  '2020-21',
  '2021-22',
  '2022-23',
  '2023-24',
  '2024-25',
]

/**
 * Parse either ISO (YYYY-MM-DD) or DD/MM/YYYY filing dates into ISO string.
 */
export function normalizeDate(dateStr) {
  if (!dateStr) return { iso: '', wasReformatted: false }
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { iso: dateStr, wasReformatted: false }
  }
  const slashMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateStr)
  if (slashMatch) {
    const [, dd, mm, yyyy] = slashMatch
    return { iso: `${yyyy}-${mm}-${dd}`, wasReformatted: true }
  }
  return { iso: dateStr, wasReformatted: false }
}

/**
 * Convert raw monetary value + unit into INR Lakhs.
 */
export function toLakhs(value, unit) {
  if (value == null) return null
  if (unit === 'rupees') return value / 100000
  if (unit === 'crores') return value * 100
  return value // 'lakhs'
}

/**
 * Format INR Lakhs into a human-friendly string in either Lakhs or Crores.
 */
export function formatCurrency(lakhs, displayUnit = 'lakhs', opts = {}) {
  if (lakhs == null || Number.isNaN(lakhs)) return '—'
  const { signed = false, compact = false } = opts
  const value = displayUnit === 'crores' ? lakhs / 100 : lakhs
  const abs = Math.abs(value)
  const decimals = displayUnit === 'crores' ? (abs < 1 ? 2 : 2) : abs >= 100 ? 1 : 2
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: compact && abs >= 100 ? 1 : decimals,
    maximumFractionDigits: decimals,
  })
  const sign = value < 0 ? '−' : signed && value > 0 ? '+' : ''
  const suffix = displayUnit === 'crores' ? 'Cr' : 'L'
  return `${sign}₹${formatted} ${suffix}`
}

export function formatShortDate(iso) {
  if (!iso) return '—'
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatInrExact(inr) {
  if (inr == null) return '—'
  return `₹${Number(inr).toLocaleString('en-IN')}`
}

export const companyMeta = {
  name: rawData.company,
  note: rawData.note,
  rawCount: rawData.filings.length,
}

/**
 * Annotate every raw filing row with normalized date, status, and issue tags.
 */
export function getAnnotatedFilings(assumeS1239IsCrores = true) {
  const seenIds = new Set()
  const accountsByFy = {}

  for (const f of rawData.filings) {
    if (f.form === 'Accounts' && f.financial_year) {
      if (!accountsByFy[f.financial_year]) accountsByFy[f.financial_year] = []
      accountsByFy[f.financial_year].push(f)
    }
  }

  // Find registration date for loan lender comparisons
  const loanReg = rawData.filings.find((f) => f.form === 'Loan registered')

  return rawData.filings.map((f, index) => {
    const { iso: normalizedDate, wasReformatted } = normalizeDate(f.filed)
    const isDuplicate = seenIds.has(f.id)
    seenIds.add(f.id)

    const tags = []
    let status = 'canonical'

    // Note: in rawData S1081 first entry has DD/MM/YYYY and second has ISO.
    const hasSameIdLater = rawData.filings.some(
      (other, otherIdx) => otherIdx > index && other.id === f.id,
    )
    if (wasReformatted) {
      tags.push({ label: 'Date format', tone: 'amber' })
    }
    if (hasSameIdLater) {
      status = 'duplicate'
      tags.push({ label: 'Duplicate (non-ISO)', tone: 'crimson' })
    } else if (isDuplicate) {
      tags.push({ label: 'Deduplicated ID', tone: 'slate' })
    }

    // Revised / superseded accounts check
    if (f.form === 'Accounts' && f.financial_year) {
      const group = accountsByFy[f.financial_year] || []
      const hasRevised = group.some((g) => g.note === 'Revised')
      if (f.note === 'Revised') {
        status = 'revised'
        tags.push({ label: 'Revised', tone: 'amber' })
      } else if (hasRevised) {
        status = 'superseded'
        tags.push({ label: 'Superseded', tone: 'slate' })
      }
    }

    // Suspected S1239 unit mismatch
    let effectiveUnit = f.unit
    let revenueLakhs = null
    let profitLakhs = null
    if (f.form === 'Accounts') {
      if (f.id === 'S1239') {
        tags.push({ label: 'Unit suspect', tone: 'crimson' })
        if (assumeS1239IsCrores) {
          effectiveUnit = 'crores'
        }
      } else if (f.unit === 'rupees' || f.unit === 'crores') {
        tags.push({ label: `Filed in ${f.unit}`, tone: 'slate' })
      }
      revenueLakhs = toLakhs(f.revenue, effectiveUnit)
      profitLakhs = toLakhs(f.profit, effectiveUnit)
    }

    // Loan repaid before registered
    if (f.form === 'Loan repaid' && loanReg && normalizedDate < loanReg.filed) {
      status = 'anomaly'
      tags.push({ label: 'Impossible date', tone: 'crimson' })
    }

    return {
      ...f,
      _rowKey: `${f.id}-${index}`,
      rawIndex: index,
      normalizedDate,
      wasReformatted,
      status,
      tags,
      effectiveUnit,
      revenueLakhs,
      profitLakhs,
      amountLakhs:
        f.amount_inr != null
          ? f.amount_inr / 100000
          : f.raised_inr != null
            ? f.raised_inr / 100000
            : f.capital_inr != null
              ? f.capital_inr / 100000
              : null,
    }
  })
}

/**
 * Produce the clean FY-by-FY financial time series (including explicit 2020-21 gap).
 */
export function getFinancialSeries(assumeS1239IsCrores = true) {
  const annotated = getAnnotatedFilings(assumeS1239IsCrores)
  const shareholdersByFy = {}
  const chosenAccountsByFy = {}

  for (const row of annotated) {
    if (row.form === 'Annual return' && row.financial_year) {
      shareholdersByFy[row.financial_year] = row.shareholders
    }
    if (row.form === 'Accounts' && row.financial_year) {
      if (row.status === 'duplicate' || row.status === 'superseded') continue
      chosenAccountsByFy[row.financial_year] = row
    }
  }

  let prevRevenue = null
  return ALL_FINANCIAL_YEARS.map((fy) => {
    const acc = chosenAccountsByFy[fy]
    if (!acc) {
      return {
        fy,
        label: `FY ${fy.slice(2)}`,
        missing: true,
        revenueLakhs: null,
        profitLakhs: null,
        marginPct: null,
        yoyPct: null,
        shareholders: shareholdersByFy[fy] ?? null,
        filingId: null,
        filedDate: null,
        rawUnit: null,
        isRevised: false,
        isSuspectUnit: false,
      }
    }

    const rev = acc.revenueLakhs
    const prof = acc.profitLakhs
    const marginPct = rev > 0 ? (prof / rev) * 100 : null
    const yoyPct =
      prevRevenue != null && prevRevenue > 0
        ? ((rev - prevRevenue) / prevRevenue) * 100
        : null
    prevRevenue = rev

    return {
      fy,
      label: `FY ${fy.slice(2)}`,
      missing: false,
      revenueLakhs: Number(rev.toFixed(2)),
      profitLakhs: Number(prof.toFixed(2)),
      marginPct: marginPct != null ? Number(marginPct.toFixed(1)) : null,
      yoyPct: yoyPct != null ? Number(yoyPct.toFixed(1)) : null,
      shareholders: shareholdersByFy[fy] ?? null,
      filingId: acc.id,
      filedDate: acc.normalizedDate,
      rawUnit: acc.unit,
      effectiveUnit: acc.effectiveUnit,
      isRevised: acc.note === 'Revised',
      isSuspectUnit: acc.id === 'S1239',
      rawRevenue: acc.revenue,
      rawProfit: acc.profit,
    }
  })
}

/**
 * Structured audit flags discovered in filings.json.
 */
export const dataQualityFlags = [
  {
    id: 'unit-s1239',
    severity: 'critical',
    title: 'Probable unit mislabel in FY 2023-24',
    filings: ['S1239'],
    filedDate: '2024-10-30',
    summary:
      'S1239 reports revenue of 8.91 and profit of 0.77 tagged as "lakhs" — right between FY 2022-23 (₹6.38 Cr) and FY 2024-25 (₹1,124.6 L). Taken literally, revenue would plunge 98.6% and jump 12,522% the next year.',
    resolution:
      'Reading S1239 as "crores" yields ₹891.0 L revenue and ₹77.0 L profit (+39.7% YoY, 8.6% margin). Use the toggle in the header to compare both interpretations.',
  },
  {
    id: 'loan-date-s1190',
    severity: 'critical',
    title: 'Loan repaid before it was registered',
    filings: ['S1102', 'S1190'],
    filedDate: '2019-06-30',
    summary:
      'Sample Bank loan S1102 (₹1.20 Cr) is registered on 2020-01-20, but repayment S1190 for the same lender and amount is dated 2019-06-30 — nearly seven months earlier.',
    resolution:
      'Filing ID S1190 sits sequentially between S1171 (Dec 2022) and S1204 (Oct 2023), indicating the repayment date is likely a year-entry typo (e.g., 2023-06-30). Not silently altered.',
  },
  {
    id: 'missing-fy2021',
    severity: 'warning',
    title: 'Missing FY 2020-21 Accounts & 6 Annual Returns',
    filings: ['Gap'],
    filedDate: null,
    summary:
      'No Accounts filing exists for FY 2020-21 (between FY 2019-20 S1129 and FY 2021-22 S1171). Annual returns are also present for only 3 of 9 years (FY 2016-17, 2017-18, and 2022-23).',
    resolution:
      'Charts leave an explicit broken/shaded gap for FY 2020-21 instead of interpolating figures that were never filed.',
  },
  {
    id: 'duplicate-s1081',
    severity: 'warning',
    title: 'Duplicate filing S1081 with mixed date format',
    filings: ['S1081'],
    filedDate: '2019-10-29',
    summary:
      'FY 2018-19 Accounts (S1081) appears twice with identical financials (₹214.7 L revenue, ₹18.2 L profit), once dated "29/10/2019" (DD/MM/YYYY) and once "2019-10-29" (ISO).',
    resolution:
      'Deduplicated to a single canonical record using ISO date 2019-10-29; both raw rows remain visible in the full ledger below.',
  },
  {
    id: 'revised-fy2122',
    severity: 'info',
    title: 'FY 2021-22 revised accounts supersede original',
    filings: ['S1166', 'S1171'],
    filedDate: '2022-12-15',
    summary:
      'Original S1166 (27 Oct 2022) reported ₹402.9 L revenue and ₹31.5 L profit. Revised S1171 (15 Dec 2022) adjusted revenue up +₹10.0 L to ₹412.9 L and profit down −₹1.7 L to ₹29.8 L.',
    resolution:
      'All charts and KPIs use the revised S1171 figures. S1166 is preserved in the ledger marked "Superseded".',
  },
  {
    id: 'mixed-units',
    severity: 'info',
    title: 'Mixed reporting units across filings',
    filings: ['S1014', 'S1204', 'S1266'],
    filedDate: null,
    summary:
      'Financial statements switch between "rupees" (FY 2016-17), "lakhs" (FY 2017-18 to 2021-22, 2024-25), and "crores" (FY 2022-23), while event filings store raw INR integers.',
    resolution:
      'All values are normalized to a single unit (toggleable between ₹ Lakhs and ₹ Crores) before plotting or computing growth.',
  },
]

/**
 * Key corporate events timeline (sorted chronologically by normalized filing date,
 * flagging S1190 explicitly where it appears both by date and by ID context).
 */
export function getCorporateTimeline() {
  const events = [
    {
      id: 'S1001',
      date: '2016-07-11',
      category: 'Incorporation',
      title: 'Company incorporated',
      detail:
        'Founded by Meera Joshi and Arvind Rao with ₹1,00,000 paid-up capital.',
      tone: 'accent',
    },
    {
      id: 'S1014',
      date: '2017-10-28',
      category: 'Financials',
      title: 'First year accounts (FY 2016-17)',
      detail:
        'Revenue ₹18.4 L with an initial loss of −₹3.1 L (−16.8% margin). 2 shareholders.',
      tone: 'crimson',
    },
    {
      id: 'S1042',
      date: '2018-10-30',
      category: 'Financials',
      title: 'Turned profitable (FY 2017-18)',
      detail: 'Revenue jumped 5.2× to ₹96.4 L; maiden profit of ₹4.1 L.',
      tone: 'teal',
    },
    {
      id: 'S1077',
      date: '2019-02-15',
      category: 'Capital',
      title: 'Fresh share allotment raised ₹45 L',
      detail: 'Issued 15,000 shares at ₹300/share (implied issue price).',
      tone: 'accent',
    },
    {
      id: 'S1190',
      date: '2019-06-30',
      category: 'Date Anomaly',
      title: 'Sample Bank loan marked repaid (₹1.20 Cr)',
      detail:
        'Dated 7 months BEFORE registration S1102 (2020-01-20). Filing ID S1190 implies likely 2023 typo.',
      tone: 'crimson',
      isAnomaly: true,
    },
    {
      id: 'S1081',
      date: '2019-10-29',
      category: 'Financials',
      title: 'Strong pre-pandemic peak (FY 2018-19)',
      detail:
        'Revenue ₹214.7 L (+122.7% YoY), profit ₹18.2 L (8.5% margin). Duplicate filing deduplicated.',
      tone: 'teal',
    },
    {
      id: 'S1102',
      date: '2020-01-20',
      category: 'Debt',
      title: 'Registered ₹1.20 Cr loan from Sample Bank',
      detail: 'Major debt facility ahead of the COVID-19 disruption.',
      tone: 'amber',
    },
    {
      id: 'S1130 · S1131',
      date: '2020-12-02',
      category: 'Board Change',
      title: 'Same-day director transition',
      detail: 'Co-founder Arvind Rao departed; Farah Khan joined alongside Meera Joshi.',
      tone: 'accent',
    },
    {
      id: 'S1129',
      date: '2021-01-12',
      category: 'Financials',
      title: 'Pandemic contraction (FY 2019-20)',
      detail:
        'Revenue dipped −7.6% to ₹198.3 L; swung to a −₹22.6 L loss (−11.4% margin).',
      tone: 'crimson',
    },
    {
      id: 'S1166 · S1171',
      date: '2022-12-15',
      category: 'Revision',
      title: 'FY 2021-22 accounts revised after filing',
      detail:
        'Revenue restated +₹10.0 L to ₹412.9 L; profit adjusted −₹1.7 L to ₹29.8 L.',
      tone: 'amber',
    },
    {
      id: 'S1204 · S1205',
      date: '2023-10-29',
      category: 'Scale-Up',
      title: 'Crossed ₹6 Cr; cap table expanded (FY 2022-23)',
      detail:
        'Revenue ₹6.38 Cr (+54.5% YoY), profit ₹54.0 L. Shareholders grew from 2 to 5.',
      tone: 'teal',
    },
    {
      id: 'S1239',
      date: '2024-10-30',
      category: 'Unit Flag',
      title: 'FY 2023-24 filed as "8.91 lakhs"',
      detail:
        'Almost certainly ₹8.91 Cr revenue and ₹77.0 L profit (mislabeled unit).',
      tone: 'amber',
      isAnomaly: true,
    },
    {
      id: 'S1266',
      date: '2025-10-30',
      category: 'Milestone',
      title: 'Surpassed ₹11 Cr revenue & ₹1 Cr profit (FY 2024-25)',
      detail:
        'Revenue ₹1,124.6 L (₹11.25 Cr), net profit ₹102.3 L (9.1% margin) — 61× FY 2016-17.',
      tone: 'teal',
    },
  ]

  return events
}

export const directors = [
  {
    name: 'Meera Joshi',
    role: 'Co-founder & Director',
    joined: '2016-07-11',
    left: null,
    status: 'Active',
    tenurePctStart: 0,
    tenurePctWidth: 100,
  },
  {
    name: 'Farah Khan',
    role: 'Director',
    joined: '2020-12-02',
    left: null,
    status: 'Active',
    tenurePctStart: 46,
    tenurePctWidth: 54,
  },
  {
    name: 'Arvind Rao',
    role: 'Co-founder & Former Director',
    joined: '2016-07-11',
    left: '2020-12-02',
    status: 'Resigned',
    tenurePctStart: 0,
    tenurePctWidth: 46,
  },
]

export const capitalSummary = {
  initialCapitalInr: 100000,
  allotmentShares: 15000,
  allotmentRaisedInr: 4500000,
  impliedPricePerShare: 300,
  loanLender: 'Sample Bank',
  loanAmountInr: 12000000,
  loanRegistered: '2020-01-20',
  loanRepaidRaw: '2019-06-30',
  shareholdersEarly: 2,
  shareholdersLatest: 5,
}
