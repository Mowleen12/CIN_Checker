export type EntityType = 'Company' | 'LLP' | 'Foreign LLP' | 'Unknown';

export type ValidationStatus = 'valid' | 'warning' | 'invalid';

export type StructuralStatus = 'valid' | 'invalid';

export type MappingStatus = 'recognised' | 'partial' | 'unrecognised' | 'not_applicable';

export type IssueSeverity = 'error' | 'warning';

export interface ValidationIssue {
  code:
    | 'EMPTY_INPUT'
    | 'INVALID_LENGTH'
    | 'INVALID_CHARACTERS'
    | 'INVALID_LISTING_CODE'
    | 'INVALID_NIC_CODE'
    | 'UNMAPPED_NIC_DIVISION'
    | 'UNKNOWN_STATE_CODE'
    | 'LEGACY_STATE_ALIAS'
    | 'INVALID_YEAR_FORMAT'
    | 'INVALID_YEAR_RANGE'
    | 'UNSUPPORTED_CLASSIFICATION'
    | 'INVALID_REGISTRATION_NUMBER'
    | 'ZERO_REGISTRATION_NUMBER'
    | 'INVALID_LLPIN_FORMAT'
    | 'INVALID_LLPIN_PREFIX'
    | 'ZERO_LLPIN_SERIAL'
    | 'DUPLICATE_ENTRY'
    | 'NORMALIZED_FORMAT';
  severity: IssueSeverity;
  field:
    | 'identifier'
    | 'listing'
    | 'nic'
    | 'state'
    | 'year'
    | 'classification'
    | 'registration'
    | 'prefix'
    | 'serial';
  message: string;
  suggestion?: string;
}

export interface IdentifierSegment {
  id: string;
  label: string;
  value: string;
  positionLabel: string;
  description: string;
  status: ValidationStatus | 'neutral';
  detail?: string;
}

export interface CinDecodedFields {
  listingCode: string;
  listingStatus: string | null;
  nicCode: string;
  nicDivision: string | null;
  stateCode: string;
  stateName: string | null;
  rocNote?: string;
  incorporationYear: number | null;
  incorporationYearRaw: string;
  classificationCode: string;
  companyType: string | null;
  registrationNumber: string;
}

export interface LlpinDecodedFields {
  prefix: string;
  serialNumber: string;
  isForeignLlp: boolean;
}

export interface ValidationResult {
  id: string;
  lineNumber: number;
  original: string;
  normalized: string;
  entityType: EntityType;
  status: ValidationStatus;
  structuralStatus: StructuralStatus;
  mappingStatus: MappingStatus;
  officialVerification: 'not_verified';
  isDuplicate: boolean;
  duplicateOfLine?: number;
  cin?: CinDecodedFields;
  llpin?: LlpinDecodedFields;
  segments: IdentifierSegment[];
  issues: ValidationIssue[];
}

export interface ValidationSummary {
  total: number;
  valid: number;
  warnings: number;
  invalid: number;
  companies: number;
  llps: number;
  duplicates: number;
}

export type ResultFilter = 'all' | 'valid' | 'warning' | 'invalid' | 'company' | 'llp';
