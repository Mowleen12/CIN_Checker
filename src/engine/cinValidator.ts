import { COMPANY_CLASSIFICATIONS } from '../data/companyClassifications';
import { getNicDivisionLabel } from '../data/nicSections';
import { MCA_STATE_CODES } from '../data/stateCodes';
import type {
  CinDecodedFields,
  IdentifierSegment,
  MappingStatus,
  StructuralStatus,
  ValidationIssue,
  ValidationResult,
  ValidationStatus,
} from '../types/identifier';
import { stripAndUppercase } from './normalize';

export const CIN_LENGTH = 21;
export const MIN_INCORPORATION_YEAR = 1900;

export function getMaxIncorporationYear(): number {
  return new Date().getFullYear();
}

export function validateCin(
  original: string,
  lineNumber: number,
  id: string
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const trimmed = original.trim();
  const compact = stripAndUppercase(original).replace(/-/g, '');
  const hadFormattingDiff = trimmed.toUpperCase() !== compact;

  if (hadFormattingDiff && trimmed.length > 0) {
    issues.push({
      code: 'NORMALIZED_FORMAT',
      severity: 'warning',
      field: 'identifier',
      message:
        'Input contained extra spaces, dashes, or lowercase characters that were normalised for validation.',
      suggestion: `For cleanest records, store the uppercase 21-character format: ${compact}`,
    });
  }

  // Length check
  if (compact.length !== CIN_LENGTH) {
    issues.push({
      code: 'INVALID_LENGTH',
      severity: 'error',
      field: 'identifier',
      message: `Invalid CIN length: expected 21 characters, but found ${compact.length}.`,
      suggestion:
        'A CIN follows the format [L/U][5 digits][2 letters][4-digit year][3 letters][6 digits], for example L17110MH1973PLC019786.',
    });

    return {
      id,
      lineNumber,
      original,
      normalized: compact,
      entityType: 'Company',
      status: 'invalid',
      structuralStatus: 'invalid',
      mappingStatus: 'not_applicable',
      officialVerification: 'not_verified',
      isDuplicate: false,
      segments: buildFallbackCinSegments(compact),
      issues,
    };
  }

  // Non-alphanumeric / invalid character check
  const invalidCharsMatch = compact.match(/[^A-Z0-9]/g);
  if (invalidCharsMatch) {
    const uniqueInvalid = Array.from(new Set(invalidCharsMatch)).join(' ');
    issues.push({
      code: 'INVALID_CHARACTERS',
      severity: 'error',
      field: 'identifier',
      message: `CIN contains invalid character(s): "${uniqueInvalid}". Only letters A–Z and digits 0–9 are allowed.`,
      suggestion: 'Remove punctuation or symbols and verify the identifier matches the Certificate of Incorporation.',
    });
  }

  const listingCode = compact.slice(0, 1);
  const nicCode = compact.slice(1, 6);
  const stateCode = compact.slice(6, 8);
  const incorporationYearRaw = compact.slice(8, 12);
  const classificationCode = compact.slice(12, 15);
  const registrationNumber = compact.slice(15, 21);

  let structuralValid = !invalidCharsMatch;
  let mappingMatches = 0;
  const mappingTotal = 3; // state, classification, NIC division

  // 1. Listing indicator (char 1)
  let listingStatus: string | null = null;
  let listingSegmentStatus: ValidationStatus = 'valid';
  if (listingCode === 'L') {
    listingStatus = 'Listed';
  } else if (listingCode === 'U') {
    listingStatus = 'Unlisted';
  } else {
    structuralValid = false;
    listingSegmentStatus = 'invalid';
    issues.push({
      code: 'INVALID_LISTING_CODE',
      severity: 'error',
      field: 'listing',
      message: `Invalid listing status prefix "${listingCode}" at position 1.`,
      suggestion: 'The first character of a CIN must be "L" (Listed) or "U" (Unlisted).',
    });
  }

  // 2. Industry / NIC activity code (chars 2–6)
  let nicDivision: string | null = null;
  let nicSegmentStatus: ValidationStatus = 'valid';
  if (!/^\d{5}$/.test(nicCode)) {
    structuralValid = false;
    nicSegmentStatus = 'invalid';
    issues.push({
      code: 'INVALID_NIC_CODE',
      severity: 'error',
      field: 'nic',
      message: `Invalid industry/NIC code "${nicCode}" at positions 2–6: must be exactly 5 numeric digits.`,
      suggestion: 'Replace any letters or symbols in positions 2–6 with digits (e.g. 72900 or 62013).',
    });
  } else {
    nicDivision = getNicDivisionLabel(nicCode);
    if (nicDivision) {
      mappingMatches += 1;
    } else {
      nicSegmentStatus = 'warning';
      issues.push({
        code: 'UNMAPPED_NIC_DIVISION',
        severity: 'warning',
        field: 'nic',
        message: `NIC 2-digit division "${nicCode.slice(0, 2)}" is not in the standard NIC-2008 reference list. This does not invalidate the CIN structure.`,
        suggestion: 'Check whether this entity uses an older NIC revision code on authoritative records.',
      });
    }
  }

  // 3. State / ROC code (chars 7–8)
  let stateName: string | null = null;
  let rocNote: string | undefined;
  let stateSegmentStatus: ValidationStatus = 'valid';
  if (!/^[A-Z]{2}$/.test(stateCode)) {
    structuralValid = false;
    stateSegmentStatus = 'invalid';
    issues.push({
      code: 'UNKNOWN_STATE_CODE',
      severity: 'error',
      field: 'state',
      message: `Invalid state code format "${stateCode}" at positions 7–8: must be 2 uppercase letters.`,
      suggestion: 'Characters 7–8 represent the 2-letter CIN state/ROC code (e.g. MH, DL, KA, TN, UT, UK, UR).',
    });
  } else {
    const stateInfo = MCA_STATE_CODES[stateCode];
    if (!stateInfo) {
      stateSegmentStatus = 'invalid';
      issues.push({
        code: 'UNKNOWN_STATE_CODE',
        severity: 'error',
        field: 'state',
        message: `Unknown CIN state code "${stateCode}" at positions 7–8.`,
        suggestion:
          'Verify characters 7–8 for typos. Examples of valid codes include MH, DL, KA, TN, GJ, UP, WB, TS, CT, UT, UK, and UR.',
      });
    } else {
      stateName = stateInfo.name;
      mappingMatches += 1;
      if (stateInfo.isLegacyAlias) {
        rocNote = stateInfo.note;
        stateSegmentStatus = 'warning';
        const canonHint = stateInfo.canonicalCode
          ? ` Modern CINs typically use "${stateInfo.canonicalCode}".`
          : '';
        issues.push({
          code: 'LEGACY_STATE_ALIAS',
          severity: 'warning',
          field: 'state',
          message: `Legacy or alternative state code "${stateCode}" (${stateInfo.name}) at positions 7–8.${canonHint} The CIN structure remains valid.`,
          suggestion: stateInfo.note,
        });
      }
    }
  }

  // 4. Incorporation year (chars 9–12)
  let incorporationYear: number | null = null;
  let yearSegmentStatus: ValidationStatus = 'valid';
  const currentYear = getMaxIncorporationYear();
  if (!/^\d{4}$/.test(incorporationYearRaw)) {
    structuralValid = false;
    yearSegmentStatus = 'invalid';
    issues.push({
      code: 'INVALID_YEAR_FORMAT',
      severity: 'error',
      field: 'year',
      message: `Invalid incorporation year "${incorporationYearRaw}" at positions 9–12: must be exactly 4 numeric digits.`,
      suggestion: `Characters 9–12 should contain a 4-digit year between ${MIN_INCORPORATION_YEAR} and ${currentYear}.`,
    });
  } else {
    const parsedYear = Number.parseInt(incorporationYearRaw, 10);
    if (parsedYear < MIN_INCORPORATION_YEAR) {
      structuralValid = false;
      yearSegmentStatus = 'invalid';
      issues.push({
        code: 'INVALID_YEAR_RANGE',
        severity: 'error',
        field: 'year',
        message: `Implausible incorporation year ${parsedYear} at positions 9–12. Valid CIN years start from ${MIN_INCORPORATION_YEAR}.`,
        suggestion: `Check characters 9–12 for typos; expected a 4-digit year between ${MIN_INCORPORATION_YEAR} and ${currentYear}.`,
      });
    } else if (parsedYear > currentYear) {
      structuralValid = false;
      yearSegmentStatus = 'invalid';
      issues.push({
        code: 'INVALID_YEAR_RANGE',
        severity: 'error',
        field: 'year',
        message: `Future incorporation year ${parsedYear} at positions 9–12 exceeds the current year (${currentYear}).`,
        suggestion: `Incorporation year cannot be in the future. Verify characters 9–12 (expected ${MIN_INCORPORATION_YEAR}–${currentYear}).`,
      });
    } else {
      incorporationYear = parsedYear;
    }
  }

  // 5. Company classification code (chars 13–15)
  let companyType: string | null = null;
  let classSegmentStatus: ValidationStatus = 'valid';
  if (!/^[A-Z]{3}$/.test(classificationCode)) {
    structuralValid = false;
    classSegmentStatus = 'invalid';
    issues.push({
      code: 'UNSUPPORTED_CLASSIFICATION',
      severity: 'error',
      field: 'classification',
      message: `Invalid company type "${classificationCode}" at positions 13–15: must be 3 uppercase letters.`,
      suggestion: 'Characters 13–15 should be a valid MCA type such as PTC, PLC, OPC, NPL, or FTC.',
    });
  } else {
    const classInfo = COMPANY_CLASSIFICATIONS[classificationCode];
    if (!classInfo) {
      classSegmentStatus = 'invalid';
      issues.push({
        code: 'UNSUPPORTED_CLASSIFICATION',
        severity: 'error',
        field: 'classification',
        message: `Unsupported company classification code "${classificationCode}" at positions 13–15.`,
        suggestion:
          'Recognised MCA codes include PTC, PLC, OPC, NPL, FTC, GOI, SGC, ULL, ULT, FLC, GAP, GAT, and ULC.',
      });
    } else {
      companyType = classInfo.label;
      mappingMatches += 1;
    }
  }

  // 6. Registration number (chars 16–21)
  let regSegmentStatus: ValidationStatus = 'valid';
  if (!/^\d{6}$/.test(registrationNumber)) {
    structuralValid = false;
    regSegmentStatus = 'invalid';
    issues.push({
      code: 'INVALID_REGISTRATION_NUMBER',
      severity: 'error',
      field: 'registration',
      message: `Invalid registration number "${registrationNumber}" at positions 16–21: must be exactly 6 numeric digits.`,
      suggestion: 'Characters 16–21 are zero-padded sequential digits issued by the ROC (e.g. 019786).',
    });
  } else if (registrationNumber === '000000') {
    structuralValid = false;
    regSegmentStatus = 'invalid';
    issues.push({
      code: 'ZERO_REGISTRATION_NUMBER',
      severity: 'error',
      field: 'registration',
      message: 'Invalid registration number "000000" at positions 16–21: ROC sequence cannot be all zeroes.',
      suggestion: 'Verify the final 6 digits against the Certificate of Incorporation.',
    });
  }

  const decoded: CinDecodedFields = {
    listingCode,
    listingStatus,
    nicCode,
    nicDivision,
    stateCode,
    stateName,
    rocNote,
    incorporationYear,
    incorporationYearRaw,
    classificationCode,
    companyType,
    registrationNumber,
  };

  const segments: IdentifierSegment[] = [
    {
      id: 'listing',
      label: 'Listing indicator',
      value: listingCode,
      positionLabel: 'Char 1',
      description: 'Indicates whether the company is listed on a recognised Indian stock exchange.',
      status: listingSegmentStatus,
      detail: listingStatus
        ? listingCode === 'L'
          ? 'Listed company (equity listed on a recognised exchange)'
          : 'Unlisted company (not publicly traded)'
        : 'Must be L or U',
    },
    {
      id: 'nic',
      label: 'Industry / activity code',
      value: nicCode,
      positionLabel: 'Chars 2–6',
      description: '5-digit National Industrial Classification (NIC) code for primary business activity.',
      status: nicSegmentStatus,
      detail: nicDivision
        ? `Division ${nicCode.slice(0, 2)}: ${nicDivision}`
        : /^\d{5}$/.test(nicCode)
          ? 'Numeric 5-digit code; division not mapped in NIC-2008 table'
          : 'Requires 5 numeric digits',
    },
    {
      id: 'state',
      label: 'State code',
      value: stateCode,
      positionLabel: 'Chars 7–8',
      description: 'Identifies the state or Union Territory of the Registrar of Companies (ROC).',
      status: stateSegmentStatus,
      detail: stateName
        ? rocNote
          ? `${stateName} — ${rocNote}`
          : stateName
        : 'Unrecognised state/UT code',
    },
    {
      id: 'year',
      label: 'Incorporation year',
      value: incorporationYearRaw,
      positionLabel: 'Chars 9–12',
      description: 'Calendar year in which the company was incorporated in India.',
      status: yearSegmentStatus,
      detail:
        incorporationYear !== null
          ? `Incorporated in ${incorporationYear}`
          : `Expected a 4-digit year between ${MIN_INCORPORATION_YEAR} and ${currentYear}`,
    },
    {
      id: 'classification',
      label: 'Company classification',
      value: classificationCode,
      positionLabel: 'Chars 13–15',
      description: 'Denotes ownership and legal structure under the Companies Act.',
      status: classSegmentStatus,
      detail: companyType
        ? COMPANY_CLASSIFICATIONS[classificationCode]?.description
          ? `${companyType} — ${COMPANY_CLASSIFICATIONS[classificationCode].description}`
          : companyType
        : 'Unsupported 3-letter classification code',
    },
    {
      id: 'registration',
      label: 'Registration number',
      value: registrationNumber,
      positionLabel: 'Chars 16–21',
      description: 'Unique 6-digit sequential number allotted by the jurisdictional ROC.',
      status: regSegmentStatus,
      detail:
        regSegmentStatus === 'valid'
          ? `Sequential ROC registration number ${registrationNumber}`
          : 'Must be 6 digits and cannot be 000000',
    },
  ];

  const hasErrors = issues.some((issue) => issue.severity === 'error');
  const hasWarnings = issues.some((issue) => issue.severity === 'warning');

  const structuralStatus: StructuralStatus = structuralValid ? 'valid' : 'invalid';
  const mappingStatus: MappingStatus =
    mappingMatches === mappingTotal
      ? 'recognised'
      : mappingMatches > 0
        ? 'partial'
        : 'unrecognised';

  // Warnings never turn a structurally valid CIN into invalid.
  const status: ValidationStatus = hasErrors
    ? 'invalid'
    : hasWarnings
      ? 'warning'
      : 'valid';

  return {
    id,
    lineNumber,
    original,
    normalized: compact,
    entityType: 'Company',
    status,
    structuralStatus,
    mappingStatus,
    officialVerification: 'not_verified',
    isDuplicate: false,
    cin: decoded,
    segments,
    issues,
  };
}

function buildFallbackCinSegments(value: string): IdentifierSegment[] {
  return [
    {
      id: 'raw',
      label: 'Submitted value',
      value: value || '—',
      positionLabel: `${value.length} chars`,
      description: 'A standard Indian CIN must be exactly 21 alphanumeric characters long.',
      status: 'invalid',
      detail: 'Expected format: L/U + 5 digits + 2 letters + 4-digit year + 3 letters + 6 digits.',
    },
  ];
}
