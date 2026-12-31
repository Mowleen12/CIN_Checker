import type {
  IdentifierSegment,
  ValidationIssue,
  ValidationResult,
  ValidationStatus,
} from '../types/identifier';
import { stripAndUppercase } from './normalize';

/**
 * Validates Indian LLPINs (7-character format: 3 letters + 4 digits, canonically "AAA-1234")
 * and Foreign LLPINs (FLLPIN, 6-character format: "F" + 5 digits, e.g. "F00421").
 *
 * IMPORTANT: LLPINs do NOT encode state, incorporation year, listing status, or
 * company classification. None of those fields are inferred or fabricated.
 */
export function validateLlpin(
  original: string,
  lineNumber: number,
  id: string
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const compact = stripAndUppercase(original).replace(/-/g, '');

  // Foreign LLPIN check: F + 5 digits (e.g. F00421)
  if (/^F\d{5}$/.test(compact)) {
    const normalized = compact;
    const prefix = compact.slice(0, 1);
    const serialNumber = compact.slice(1, 6);

    if (original.trim() !== normalized) {
      issues.push({
        code: 'NORMALIZED_FORMAT',
        severity: 'warning',
        field: 'identifier',
        message: 'Input spacing or casing was normalised for standard display.',
        suggestion: `Standard format: ${normalized}`,
      });
    }

    if (serialNumber === '00000') {
      issues.push({
        code: 'ZERO_LLPIN_SERIAL',
        severity: 'error',
        field: 'serial',
        message: 'Foreign LLP serial number "00000" is invalid.',
        suggestion: 'Verify the 5-digit sequence allotted by the Ministry of Corporate Affairs.',
      });
    }

    const hasErrors = issues.some((issue) => issue.severity === 'error');
    const hasWarnings = issues.some((issue) => issue.severity === 'warning');

    return {
      id,
      lineNumber,
      original,
      normalized,
      entityType: 'Foreign LLP',
      status: hasErrors ? 'invalid' : hasWarnings ? 'warning' : 'valid',
      structuralStatus: hasErrors ? 'invalid' : 'valid',
      mappingStatus: 'not_applicable',
      officialVerification: 'not_verified',
      isDuplicate: false,
      llpin: {
        prefix,
        serialNumber,
        isForeignLlp: true,
      },
      segments: [
        {
          id: 'prefix',
          label: 'Foreign LLP prefix',
          value: prefix,
          positionLabel: 'Char 1',
          description: 'Prefix "F" denotes a Foreign Limited Liability Partnership (FLLPIN).',
          status: 'valid',
          detail: 'Foreign LLP registered to establish a place of business in India.',
        },
        {
          id: 'serial',
          label: 'Sequential number',
          value: serialNumber,
          positionLabel: 'Chars 2–6',
          description: 'Unique 5-digit sequential number issued by the MCA.',
          status: serialNumber === '00000' ? 'invalid' : 'valid',
          detail:
            serialNumber === '00000'
              ? 'Serial sequence cannot be all zeroes.'
              : `MCA FLLPIN sequence ${serialNumber}`,
        },
      ],
      issues,
    };
  }

  // Standard Indian LLPIN check: 3 letters + 4 digits (e.g. AAA-1234)
  if (/^[A-Z]{3}\d{4}$/.test(compact)) {
    const prefix = compact.slice(0, 3);
    const serialNumber = compact.slice(3, 7);
    const normalized = `${prefix}-${serialNumber}`;

    if (original.trim().toUpperCase() !== normalized) {
      issues.push({
        code: 'NORMALIZED_FORMAT',
        severity: 'warning',
        field: 'identifier',
        message: 'Input was normalised to the standard hyphenated LLPIN format (AAA-1234).',
        suggestion: `Standard format: ${normalized}`,
      });
    }

    if (serialNumber === '0000') {
      issues.push({
        code: 'ZERO_LLPIN_SERIAL',
        severity: 'error',
        field: 'serial',
        message: 'LLPIN sequential number "0000" is invalid.',
        suggestion: 'Verify the 4-digit serial number on the Certificate of Incorporation.',
      });
    }

    const hasErrors = issues.some((issue) => issue.severity === 'error');
    const hasWarnings = issues.some((issue) => issue.severity === 'warning');
    const status: ValidationStatus = hasErrors
      ? 'invalid'
      : hasWarnings
        ? 'warning'
        : 'valid';

    const segments: IdentifierSegment[] = [
      {
        id: 'prefix',
        label: 'Series prefix',
        value: prefix,
        positionLabel: 'Chars 1–3',
        description:
          '3-letter alphabetic series assigned sequentially by the Ministry of Corporate Affairs (starting from AAA).',
        status: 'valid',
        detail: `LLPIN series "${prefix}". Does not encode state, industry, or incorporation year.`,
      },
      {
        id: 'serial',
        label: 'Sequential number',
        value: serialNumber,
        positionLabel: 'Chars 4–7',
        description: '4-digit sequential registration number within the assigned letter series.',
        status: serialNumber === '0000' ? 'invalid' : 'valid',
        detail:
          serialNumber === '0000'
            ? 'Serial number cannot be 0000.'
            : `Sequential number ${serialNumber} in series ${prefix}`,
      },
    ];

    return {
      id,
      lineNumber,
      original,
      normalized,
      entityType: 'LLP',
      status,
      structuralStatus: hasErrors ? 'invalid' : 'valid',
      mappingStatus: 'not_applicable',
      officialVerification: 'not_verified',
      isDuplicate: false,
      llpin: {
        prefix,
        serialNumber,
        isForeignLlp: false,
      },
      segments,
      issues,
    };
  }

  // Fallback for malformed LLPIN-like inputs
  const looksReversed = /^\d{3,4}-?[A-Z]{3,4}$/.test(compact);
  issues.push({
    code: 'INVALID_LLPIN_FORMAT',
    severity: 'error',
    field: 'identifier',
    message: looksReversed
      ? `Invalid LLPIN structure "${compact}". Letters and digits appear reversed.`
      : `Invalid LLPIN structure "${compact}". Expected 3 letters followed by 4 digits.`,
    suggestion:
      'A standard Indian LLPIN uses the format AAA-1234 (3 letters + hyphen + 4 digits). Foreign LLPs use F followed by 5 digits (e.g. F00421).',
  });

  return {
    id,
    lineNumber,
    original,
    normalized: stripAndUppercase(original),
    entityType: 'LLP',
    status: 'invalid',
    structuralStatus: 'invalid',
    mappingStatus: 'not_applicable',
    officialVerification: 'not_verified',
    isDuplicate: false,
    segments: [
      {
        id: 'raw',
        label: 'Submitted value',
        value: stripAndUppercase(original) || '—',
        positionLabel: `${compact.length} chars`,
        description: 'Does not match the 7-character Indian LLPIN or 6-character FLLPIN structure.',
        status: 'invalid',
        detail: 'Expected AAA-1234 (Indian LLP) or F00001 (Foreign LLP).',
      },
    ],
    issues,
  };
}
