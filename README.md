# CIN Checker

A browser-only validator and decoder for Indian **Corporate Identity Numbers (CIN)**. Paste identifiers or import a CSV and get an instant structural decode — no server, no uploads, no API keys.

## What it does

A CIN is a 21-character alphanumeric code issued by the Ministry of Corporate Affairs that packs in a lot of information. This app parses each identifier and breaks it down:

- **Listing status** — listed (L) or unlisted (U), plus any other listing code
- **NIC industry code** — the 5-digit economic activity the company is registered under
- **State / ROC** — registered office state or union territory
- **Incorporation year** — with range checks against plausible bounds
- **Company classification** — government, non-government, OPC, Section 8, subsidiary, etc.
- **Registration number** — the 6-digit sequential ROC number

Alongside the decode, it reports format problems: wrong length, bad characters, unknown state code, implausible year, unsupported classification, zero registration number, and duplicate entries within a batch.

## Features

- **Paste or type** identifiers separated by new lines or commas
- **CSV import** with a preview step and column detection — only the selected file's rows are validated
- **Batch validation with progress** — large files run chunked so the UI stays responsive
- **Summary strip** — counts of valid / warning / invalid / companies, each one clickable as a filter
- **Filter & search** — by status or entity type, free-text search across every decoded field
- **Pagination** — 100 rows per page, filter/search/page state kept in the URL so results are shareable
- **Detail drawer** — click any row for the field-by-field breakdown with a visual segment map, plus copy actions
- **Export** — download filtered results as CSV, or copy rows as tab-separated values
- **Undo** — clearing results shows a toast with an undo action
- **Format reference** — an in-page guide to the CIN structure, company classifications, and state codes

Everything runs locally in the browser. Imported files are never sent anywhere.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start dev server on port 3000 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Type-check with `tsc --noEmit` |
| `npm test` | Run engine regression tests |

## Project layout

```
src/
  engine/        validation core (CIN validator, normalization, CSV import/export)
  data/          static mappings — state codes, NIC sections, classifications, examples
  components/    UI — input workspace, results table/cards, detail drawer, reference guide
  types/         shared TypeScript types
```

The engine is pure and independently testable — `src/engine/cinValidator.test.ts` covers the validation rules.

## Scope

Validation covers format structure, code lengths, year bounds, and recognised state / NIC / classification mappings. A structurally valid identifier does **not** confirm active registration on official government records — check the MCA portal for authoritative status.

## Stack

Vite + React 19 + TypeScript + Tailwind CSS 4.
