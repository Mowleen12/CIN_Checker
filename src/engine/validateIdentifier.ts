import type {
  ValidationResult,
  ValidationSummary,
} from '../types/identifier';
import { validateCin } from './cinValidator';
import {
  canonicalComparisonKey,
  parseIdentifierLines,
  stripAndUppercase,
} from './normalize';

/**
 * Heuristic router to determine whether a submitted identifier should be validated
 * as a CIN or flagged as an unrecognised format.
 */
export function validateSingleIdentifier(
  original: string,
  lineNumber: number,
  index: number
): ValidationResult {
  const id = `row-${lineNumber}-${index}`;
  const cleaned = stripAndUppercase(original);
  const compact = cleaned.replace(/-/g, '');

  if (!compact) {
    return {
      id,
      lineNumber,
      original,
      normalized: '',
      entityType: 'Unknown',
      status: 'invalid',
      structuralStatus: 'invalid',
      mappingStatus: 'not_applicable',
      officialVerification: 'not_verified',
      isDuplicate: false,
      segments: [],
      issues: [
        {
          code: 'EMPTY_INPUT',
          severity: 'error',
          field: 'identifier',
          message: 'Empty identifier submitted.',
          suggestion: 'Enter a 21-character CIN (e.g. L17110MH1973PLC019786).',
        },
      ],
    };
  }

  // Exact or near-match CIN (15–25 chars, or starts with L/U/single letter followed by digits)
  if (compact.length >= 12 || /^[A-Z]\d{4,}/.test(compact)) {
    return validateCin(original, lineNumber, id);
  }

  // Short invalid entry
  return {
    id,
    lineNumber,
    original,
    normalized: cleaned,
    entityType: 'Unknown',
    status: 'invalid',
    structuralStatus: 'invalid',
    mappingStatus: 'not_applicable',
    officialVerification: 'not_verified',
    isDuplicate: false,
    segments: [
      {
        id: 'raw',
        label: 'Submitted value',
        value: cleaned,
        positionLabel: `${compact.length} chars`,
        description: 'Does not match the 21-character CIN format.',
        status: 'invalid',
        detail: 'Check for missing characters, truncated copy-paste, or unrelated text.',
      },
    ],
    issues: [
      {
        code: 'INVALID_LENGTH',
        severity: 'error',
        field: 'identifier',
        message: `Unrecognised format (${compact.length} characters). Expected a 21-character CIN.`,
        suggestion: 'Example: L17110MH1973PLC019786.',
      },
    ],
  };
}

function applyDuplicateDetection(results: ValidationResult[]): ValidationResult[] {
  const seen = new Map<string, number>();

  return results.map((result) => {
    const key = canonicalComparisonKey(result.normalized);
    if (!key) return result;

    const firstLine = seen.get(key);
    if (firstLine === undefined) {
      seen.set(key, result.lineNumber);
      return result;
    }

    const duplicateIssue = {
      code: 'DUPLICATE_ENTRY' as const,
      severity: 'warning' as const,
      field: 'identifier' as const,
      message: `Duplicate of entry on line ${firstLine}.`,
      suggestion: 'Remove duplicate rows if you only need unique identifiers in your export.',
    };

    const nextStatus = result.status === 'invalid' ? 'invalid' : 'warning';

    return {
      ...result,
      isDuplicate: true,
      duplicateOfLine: firstLine,
      status: nextStatus,
      issues: [...result.issues, duplicateIssue],
    };
  });
}

export function validateBatch(rawInput: string): ValidationResult[] {
  const entries = parseIdentifierLines(rawInput);
  const rawResults = entries.map((entry, idx) =>
    validateSingleIdentifier(entry.original, entry.lineNumber, idx)
  );
  return applyDuplicateDetection(rawResults);
}

export async function validateEntriesChunked(
  entries: Array<{ lineNumber: number; original: string }>,
  onProgress?: (progress: number) => void,
  chunkSize = 400
): Promise<ValidationResult[]> {
  const total = entries.length;

  if (total === 0) {
    onProgress?.(100);
    return [];
  }

  if (total <= chunkSize) {
    const results = applyDuplicateDetection(
      entries.map((entry, idx) =>
        validateSingleIdentifier(entry.original, entry.lineNumber, idx)
      )
    );
    onProgress?.(100);
    return results;
  }

  const results: ValidationResult[] = [];
  for (let start = 0; start < total; start += chunkSize) {
    const end = Math.min(start + chunkSize, total);
    for (let i = start; i < end; i++) {
      results.push(validateSingleIdentifier(entries[i].original, entries[i].lineNumber, i));
    }
    onProgress?.(Math.round((end / total) * 100));
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 0);
    });
  }

  return applyDuplicateDetection(results);
}

/**
 * Yields back to the browser between chunks so thousands of entries can be
 * processed smoothly with visible progress updates.
 */
export async function validateBatchChunked(
  rawInput: string,
  onProgress?: (progress: number) => void,
  chunkSize = 400
): Promise<ValidationResult[]> {
  const entries = parseIdentifierLines(rawInput);
  return validateEntriesChunked(entries, onProgress, chunkSize);
}

export function summarizeResults(results: ValidationResult[]): ValidationSummary {
  return results.reduce<ValidationSummary>(
    (acc, item) => {
      acc.total += 1;
      if (item.status === 'invalid') {
        acc.invalid += 1;
      } else {
        acc.valid += 1;
      }
      if (item.status === 'warning') {
        acc.warnings += 1;
      }
      if (item.entityType === 'Company') {
        acc.companies += 1;
      }
      if (item.isDuplicate) {
        acc.duplicates += 1;
      }
      return acc;
    },
    {
      total: 0,
      valid: 0,
      warnings: 0,
      invalid: 0,
      companies: 0,
      duplicates: 0,
    }
  );
}
