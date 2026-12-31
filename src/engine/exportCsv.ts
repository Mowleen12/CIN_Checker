import type { ValidationResult } from '../types/identifier';
import { getIssueSummaryText, getStatusLabel } from './formatResults';

/**
 * Neutralizes spreadsheet formula injection for untrusted text pasted by users.
 */
function escapeCsvCell(raw: string): string {
  let value = raw ?? '';
  if (/^[=+\-@\t\r]/.test(value)) {
    value = `'${value}`;
  }
  const needsQuotes = /[",\r\n]/.test(value);
  if (needsQuotes) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function generateCsvContent(results: ValidationResult[]): string {
  const headers = [
    'Line Number',
    'Original Identifier',
    'Normalised Identifier',
    'Entity Type',
    'Validation Status',
    'Structural Validity',
    'Code Mapping Status',
    'Official MCA Verification',
    'Listing Status',
    'State Code',
    'State Name',
    'Incorporation Year',
    'Classification Code',
    'Company Type',
    'Industry / NIC Code',
    'NIC Division',
    'Registration / Serial Number',
    'Duplicate',
    'Errors and Warnings',
    'Status',
  ];

  const rows = results.map((r) => [
    String(r.lineNumber),
    r.original,
    r.normalized,
    r.entityType,
    getStatusLabel(r),
    r.structuralStatus === 'valid' ? 'Valid' : 'Invalid',
    r.mappingStatus,
    'Not verified (local format check only)',
    r.cin?.listingStatus ?? 'Not encoded',
    r.cin?.stateCode ?? 'Not encoded',
    r.cin?.stateName ?? 'Not encoded',
    r.cin?.incorporationYear ? String(r.cin.incorporationYear) : r.cin?.incorporationYearRaw ?? 'Not encoded',
    r.cin?.classificationCode ?? 'Not encoded',
    r.cin?.companyType ?? 'Not encoded',
    r.cin?.nicCode ?? 'Not encoded',
    r.cin?.nicDivision ?? (r.cin ? 'Unmapped' : 'Not encoded'),
    r.cin?.registrationNumber ?? r.llpin?.serialNumber ?? '',
    r.isDuplicate ? `Duplicate of line ${r.duplicateOfLine}` : 'No',
    getIssueSummaryText(r),
    r.status === 'invalid' ? 'Invalid' : 'Valid',
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}

export function downloadResultsCsv(
  results: ValidationResult[],
  sourceFileName?: string | null
): void {
  const csv = generateCsvContent(results);
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);

  const sanitizedBase = sourceFileName
    ? sourceFileName
        .replace(/\.[^/.]+$/, '')
        .replace(/[^a-zA-Z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60)
    : '';
  const downloadName = sanitizedBase
    ? `${sanitizedBase}-results-${dateStamp}.csv`
    : `filesure-cin-llpin-results-${dateStamp}.csv`;

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', downloadName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
