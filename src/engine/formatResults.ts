import type { ValidationResult } from '../types/identifier';

export function getStatusLabel(result: ValidationResult): string {
  if (result.status === 'invalid') return 'Invalid';
  if (result.status === 'warning') return 'Warning';
  return 'Valid';
}

export function getIssueSummaryText(result: ValidationResult): string {
  if (result.issues.length === 0) return '';
  return result.issues.map((issue) => issue.message).join(' | ');
}

export function formatSingleResultForCopy(result: ValidationResult): string {
  const parts = [
    `Identifier: ${result.normalized || result.original}`,
    `Entity Type: ${result.entityType}`,
    `Status: ${getStatusLabel(result)}`,
    `Structure: ${result.structuralStatus === 'valid' ? 'Valid' : 'Invalid'}`,
  ];

  if (result.cin) {
    parts.push(`Listing Status: ${result.cin.listingStatus ?? 'Invalid'}`);
    parts.push(`State: ${result.cin.stateName ? `${result.cin.stateName} (${result.cin.stateCode})` : result.cin.stateCode}`);
    parts.push(`Incorporation Year: ${result.cin.incorporationYear ?? result.cin.incorporationYearRaw}`);
    parts.push(`Company Type: ${result.cin.companyType ? `${result.cin.companyType} (${result.cin.classificationCode})` : result.cin.classificationCode}`);
    parts.push(`NIC Activity Code: ${result.cin.nicCode}${result.cin.nicDivision ? ` (${result.cin.nicDivision})` : ''}`);
    parts.push(`Registration Number: ${result.cin.registrationNumber}`);
  } else if (result.llpin) {
    parts.push(`Series Prefix: ${result.llpin.prefix}`);
    parts.push(`Sequential Number: ${result.llpin.serialNumber}`);
    parts.push('Note: State, incorporation year, listing status, and company type are not encoded in LLPINs.');
  }

  if (result.issues.length > 0) {
    parts.push(`Notes: ${getIssueSummaryText(result)}`);
  }

  parts.push('Official MCA Verification: Not checked (format validation only)');
  return parts.join('\n');
}

export function formatResultsAsTsv(results: ValidationResult[]): string {
  const header = [
    'Line',
    'Original Identifier',
    'Normalised Identifier',
    'Entity Type',
    'Status',
    'Listing Status',
    'State Code',
    'State',
    'Incorporation Year',
    'Classification Code',
    'Company Type',
    'NIC Code',
    'Registration / Serial No.',
    'Duplicate',
    'Issues',
  ].join('\t');

  const rows = results.map((r) => [
    String(r.lineNumber),
    r.original,
    r.normalized,
    r.entityType,
    getStatusLabel(r),
    r.cin?.listingStatus ?? 'Not encoded',
    r.cin?.stateCode ?? 'Not encoded',
    r.cin?.stateName ?? 'Not encoded',
    r.cin?.incorporationYear ? String(r.cin.incorporationYear) : r.cin?.incorporationYearRaw ?? 'Not encoded',
    r.cin?.classificationCode ?? 'Not encoded',
    r.cin?.companyType ?? 'Not encoded',
    r.cin?.nicCode ?? 'Not encoded',
    r.cin?.registrationNumber ?? r.llpin?.serialNumber ?? '—',
    r.isDuplicate ? `Yes (line ${r.duplicateOfLine})` : 'No',
    getIssueSummaryText(r),
  ].join('\t'));

  return [header, ...rows].join('\n');
}
