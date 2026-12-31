export interface ParsedEntry {
  lineNumber: number;
  original: string;
}

/**
 * Splits multiline input into non-empty trimmed entries while preserving
 * each entry's original 1-based line number from the input textarea.
 * Also supports pasting comma/semicolon-separated identifiers on a single line.
 */
export function parseIdentifierLines(rawInput: string): ParsedEntry[] {
  const lines = rawInput.split(/\r?\n/);
  const entries: ParsedEntry[] = [];

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    // Allow users who paste comma- or semicolon-separated values on a single line
    if (trimmed.includes(',') || trimmed.includes(';')) {
      const parts = trimmed.split(/[,;]+/);
      parts.forEach((part) => {
        const cleaned = part.trim();
        if (cleaned) {
          entries.push({ lineNumber: idx + 1, original: cleaned });
        }
      });
      return;
    }

    entries.push({ lineNumber: idx + 1, original: trimmed });
  });

  return entries;
}

/**
 * Normalizes whitespace, unicode dashes, and casing for comparison.
 */
export function stripAndUppercase(value: string): string {
  return value
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\s+/g, '')
    .toUpperCase();
}

/**
 * Canonical compact key used for duplicate detection (ignores hyphens too so
 * "AAA-1234" and "AAA1234" are detected as the same identifier).
 */
export function canonicalComparisonKey(normalized: string): string {
  return normalized.replace(/-/g, '').toUpperCase();
}

/**
 * Counts detected entries without running full validation (used live under textarea).
 */
export function countDetectedEntries(rawInput: string): number {
  if (!rawInput.trim()) return 0;
  return parseIdentifierLines(rawInput).length;
}
