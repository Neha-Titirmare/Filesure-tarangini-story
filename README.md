# Tarangini Packaging — Corporate Filings Story

An interactive corporate-intelligence dossier built from fictional filing data (`src/data/filings.json`) for **Tarangini Packaging Private Limited** (FY 2016-17 through FY 2024-25).

## Features
- **Normalized financial charts (Recharts):** Toggle live between `₹ Lakhs` and `₹ Crores`, with explicit FY 2020-21 gap handling and an interactive toggle for the suspected FY 2023-24 unit mislabel (`S1239`).
- **Forensic data quality audit:** Automatically flags all 6 filing anomalies — unit typo (`S1239`), impossible loan repayment date (`S1190` before `S1102`), duplicate filing with mixed date format (`S1081`), revised vs. superseded accounts (`S1171` vs. `S1166`), missing FY 2020-21 accounts & annual returns, and mixed reporting units.
- **Chronological corporate timeline & governance:** Tracks incorporation, equity allotment (`S1077`), Sample Bank debt cycle, board transition (`Arvind Rao` → `Farah Khan`), and shareholder expansion (`2` → `5`).
- **Complete filings ledger:** Searchable, filterable view of all 19 raw rows with expandable JSON inspection.

## Local Development
```bash
npm install
npm run dev
```

## Build & Lint
```bash
npm run lint
npm run build
```

*Note: This company and every figure are fictional sample data.*
