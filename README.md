# FileSure — CIN & LLPIN Checker

Browser-only structural validator and decoder for Indian Corporate Identity Numbers (CIN) and LLP Identification Numbers (LLPIN). Paste identifiers or import a CSV, and get an instant decode of state, incorporation year, listing status, NIC industry code, company classification, and registration number — plus format errors and duplicate detection.

All processing happens locally in the browser. No server, no uploads, no API keys.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Type-check with `tsc --noEmit` |
| `npm test` | Run engine regression tests |

## Scope

Validation covers format structure, code lengths, year bounds, and recognised state / NIC / classification mappings. A structurally valid identifier does **not** confirm active registration on official government records.

## Stack

Vite + React 19 + TypeScript + Tailwind CSS 4.
