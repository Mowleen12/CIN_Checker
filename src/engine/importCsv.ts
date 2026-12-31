/**
 * RFC-4180 aware CSV parser for client-side import of CIN and LLPIN lists.
 * Handles UTF-8 BOM, quoted fields, escaped quotes, embedded commas, and CRLF/LF newlines.
 */

export interface ParsedCsvDocument {
  fileName: string;
  rows: string[][];
  maxColumns: number;
  hasLikelyHeader: boolean;
  detectedColumnIndex: number;
  columnLabels: string[];
}

const HEADER_KEYWORDS = [
  'cin',
  'llpin',
  'fllpin',
  'cin/llpin',
  'cin / llpin',
  'cin_llpin',
  'cin_no',
  'cin number',
  'llpin number',
  'identifier',
  'id',
  'registration',
  'reg_no',
  'company id',
  'entity id',
];

const CIN_LIKE_PATTERN = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/i;
const LLPIN_LIKE_PATTERN = /^[A-Z]{3}-?[0-9]{4}$|^F[0-9]{5}$/i;

export function parseCsvText(rawText: string): string[][] {
  // Strip UTF-8 BOM if present
  const text = rawText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += ch;
    }
  }

  currentRow.push(currentCell.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    rows.push(currentRow);
  }

  return rows;
}

function looksLikeIdentifier(value: string): boolean {
  const compact = value.replace(/\s+/g, '');
  if (!compact) return false;
  return CIN_LIKE_PATTERN.test(compact) || LLPIN_LIKE_PATTERN.test(compact);
}

function detectHeaderRow(rows: string[][]): boolean {
  if (rows.length < 2) return false;
  const firstRow = rows[0];
  const anyHeaderKeyword = firstRow.some((cell) => {
    const normalized = cell.trim().toLowerCase();
    return HEADER_KEYWORDS.some(
      (kw) => normalized === kw || normalized.includes('cin') || normalized.includes('llpin')
    );
  });
  if (anyHeaderKeyword) return true;

  // If no cell in row 0 looks like a CIN/LLPIN, and at least one cell in rows 1..10 does, treat row 0 as header
  const firstRowLooksLikeId = firstRow.some((cell) => looksLikeIdentifier(cell));
  if (!firstRowLooksLikeId) {
    const sampleData = rows.slice(1, 11);
    const dataLooksLikeId = sampleData.some((row) =>
      row.some((cell) => looksLikeIdentifier(cell))
    );
    if (dataLooksLikeId) return true;
  }

  return false;
}

function detectBestColumn(
  rows: string[][],
  maxColumns: number,
  hasHeader: boolean
): number {
  if (maxColumns <= 1) return 0;

  if (hasHeader && rows.length > 0) {
    const headerRow = rows[0];
    const exactMatch = headerRow.findIndex((cell) => {
      const lower = cell.trim().toLowerCase();
      return lower === 'cin' || lower === 'llpin' || lower === 'cin/llpin' || lower === 'cin_llpin';
    });
    if (exactMatch !== -1) return exactMatch;

    const partialMatch = headerRow.findIndex((cell) => {
      const lower = cell.trim().toLowerCase();
      return lower.includes('cin') || lower.includes('llpin') || lower.includes('identifier');
    });
    if (partialMatch !== -1) return partialMatch;
  }

  // Score columns by how many sample values look like CINs or LLPINs
  const dataRows = hasHeader ? rows.slice(1, 51) : rows.slice(0, 50);
  let bestIndex = 0;
  let bestScore = -1;

  for (let col = 0; col < maxColumns; col += 1) {
    let score = 0;
    for (const row of dataRows) {
      const value = row[col] ?? '';
      if (looksLikeIdentifier(value)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestIndex = col;
    }
  }

  return bestIndex;
}

export function analyzeCsvDocument(
  fileName: string,
  rawText: string
): ParsedCsvDocument | null {
  const rows = parseCsvText(rawText);
  if (rows.length === 0) return null;

  const maxColumns = rows.reduce((max, row) => Math.max(max, row.length), 0);
  if (maxColumns === 0) return null;

  const hasLikelyHeader = detectHeaderRow(rows);
  const detectedColumnIndex = detectBestColumn(rows, maxColumns, hasLikelyHeader);

  const columnLabels = Array.from({ length: maxColumns }, (_, idx) => {
    const rawHeader = hasLikelyHeader ? rows[0][idx]?.trim() : '';
    return rawHeader ? rawHeader : `Column ${idx + 1}`;
  });

  return {
    fileName,
    rows,
    maxColumns,
    hasLikelyHeader,
    detectedColumnIndex,
    columnLabels,
  };
}

export function extractColumnValues(
  doc: ParsedCsvDocument,
  columnIndex: number,
  skipHeader: boolean
): string[] {
  const dataRows = skipHeader ? doc.rows.slice(1) : doc.rows;
  return dataRows
    .map((row) => (row[columnIndex] ?? '').trim())
    .filter((value) => value.length > 0);
}

/**
 * Extracts all non-empty values across every column when a CSV stores identifiers
 * in a flat grid or single-row list.
 */
export function extractAllValues(
  doc: ParsedCsvDocument,
  skipHeader: boolean
): string[] {
  const dataRows = skipHeader ? doc.rows.slice(1) : doc.rows;
  const values: string[] = [];
  for (const row of dataRows) {
    for (const cell of row) {
      const cleaned = cell.trim();
      if (cleaned) values.push(cleaned);
    }
  }
  return values;
}
