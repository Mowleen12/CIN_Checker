export interface StateCodeInfo {
  code: string;
  name: string;
  isLegacyAlias?: boolean;
  canonicalCode?: string;
  note?: string;
}

/**
 * MCA CIN-specific 2-letter State / ROC jurisdiction code mappings (positions 7–8 of a 21-character CIN).
 *
 * Conventions:
 * - Primary codes are accepted cleanly with no warnings.
 * - Uttarakhand explicitly accepts UT (primary MCA CIN code), UR (widely used MCA CIN code),
 *   and UK (recognised Uttarakhand code) without warnings or rejection.
 * - Historical/alternative codes (e.g., CG, TG, OD, AD, BH, DN, MR, PN, ME, MI, TZ) are recognised
 *   with a clear informational warning and never cause a structurally valid CIN to be rejected.
 */
export const MCA_STATE_CODES: Record<string, StateCodeInfo> = {
  AN: { code: 'AN', name: 'Andaman and Nicobar Islands' },
  AP: { code: 'AP', name: 'Andhra Pradesh' },
  AD: {
    code: 'AD',
    name: 'Andhra Pradesh',
    isLegacyAlias: true,
    canonicalCode: 'AP',
    note: 'Legacy or alternative ROC code occasionally seen in older Andhra Pradesh records. Modern CINs use AP.',
  },
  AR: { code: 'AR', name: 'Arunachal Pradesh' },
  AS: { code: 'AS', name: 'Assam' },
  BR: { code: 'BR', name: 'Bihar' },
  BH: {
    code: 'BH',
    name: 'Bihar',
    isLegacyAlias: true,
    canonicalCode: 'BR',
    note: 'Legacy state code used prior to standardisation to BR.',
  },
  CH: { code: 'CH', name: 'Chandigarh' },
  CT: { code: 'CT', name: 'Chhattisgarh' },
  CG: {
    code: 'CG',
    name: 'Chhattisgarh',
    isLegacyAlias: true,
    canonicalCode: 'CT',
    note: 'Alternative administrative code for Chhattisgarh; MCA CINs typically use CT.',
  },
  DD: { code: 'DD', name: 'Dadra and Nagar Haveli and Daman and Diu' },
  DN: {
    code: 'DN',
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    isLegacyAlias: true,
    canonicalCode: 'DD',
    note: 'Pre-merger code for Dadra and Nagar Haveli; post-merger CINs use DD.',
  },
  DL: { code: 'DL', name: 'Delhi' },
  GA: { code: 'GA', name: 'Goa' },
  GJ: { code: 'GJ', name: 'Gujarat' },
  HR: { code: 'HR', name: 'Haryana' },
  HP: { code: 'HP', name: 'Himachal Pradesh' },
  JK: { code: 'JK', name: 'Jammu and Kashmir' },
  JH: { code: 'JH', name: 'Jharkhand' },
  KA: { code: 'KA', name: 'Karnataka' },
  KL: { code: 'KL', name: 'Kerala' },
  LA: { code: 'LA', name: 'Ladakh' },
  LD: { code: 'LD', name: 'Lakshadweep' },
  MP: { code: 'MP', name: 'Madhya Pradesh' },
  MH: { code: 'MH', name: 'Maharashtra' },
  MR: {
    code: 'MR',
    name: 'Maharashtra',
    isLegacyAlias: true,
    canonicalCode: 'MH',
    note: 'Legacy state code occasionally seen in pre-computerised Maharashtra records. Modern CINs use MH.',
  },
  PN: {
    code: 'PN',
    name: 'Maharashtra (Pune ROC)',
    isLegacyAlias: true,
    canonicalCode: 'MH',
    note: 'Legacy regional ROC abbreviation historically tied to Pune; modern CINs use MH.',
  },
  MN: { code: 'MN', name: 'Manipur' },
  ML: { code: 'ML', name: 'Meghalaya' },
  ME: {
    code: 'ME',
    name: 'Meghalaya / Maharashtra (legacy)',
    isLegacyAlias: true,
    note: 'Ambiguous legacy code appearing in older Meghalaya and certain Maharashtra ROC records.',
  },
  MZ: { code: 'MZ', name: 'Mizoram' },
  MI: {
    code: 'MI',
    name: 'Mizoram',
    isLegacyAlias: true,
    canonicalCode: 'MZ',
    note: 'Alternative legacy code mapped to Mizoram; standard CINs use MZ.',
  },
  NL: { code: 'NL', name: 'Nagaland' },
  OR: { code: 'OR', name: 'Odisha' },
  OD: {
    code: 'OD',
    name: 'Odisha',
    isLegacyAlias: true,
    canonicalCode: 'OR',
    note: 'Updated state abbreviation; historical MCA CINs traditionally use OR.',
  },
  PB: { code: 'PB', name: 'Punjab' },
  PY: { code: 'PY', name: 'Puducherry' },
  RJ: { code: 'RJ', name: 'Rajasthan' },
  SK: { code: 'SK', name: 'Sikkim' },
  TN: { code: 'TN', name: 'Tamil Nadu' },
  TZ: {
    code: 'TZ',
    name: 'Tamil Nadu',
    isLegacyAlias: true,
    canonicalCode: 'TN',
    note: 'Legacy alternative code occasionally appearing in Tamil Nadu filings; standard CINs use TN.',
  },
  TS: { code: 'TS', name: 'Telangana' },
  TG: {
    code: 'TG',
    name: 'Telangana',
    isLegacyAlias: true,
    canonicalCode: 'TS',
    note: 'Alternative state abbreviation; post-2014 MCA CINs typically use TS (or AP for pre-bifurcation registrations).',
  },
  TR: { code: 'TR', name: 'Tripura' },
  UP: { code: 'UP', name: 'Uttar Pradesh' },
  UT: { code: 'UT', name: 'Uttarakhand' },
  UK: { code: 'UK', name: 'Uttarakhand' },
  UR: { code: 'UR', name: 'Uttarakhand' },
  WB: { code: 'WB', name: 'West Bengal' },
};

export const PRIMARY_STATE_CODES: StateCodeInfo[] = Object.values(MCA_STATE_CODES)
  .filter((entry) => !entry.isLegacyAlias)
  .sort((a, b) => a.name.localeCompare(b.name) || a.code.localeCompare(b.code));

export const ALTERNATIVE_STATE_CODES: StateCodeInfo[] = Object.values(MCA_STATE_CODES)
  .filter((entry) => Boolean(entry.isLegacyAlias))
  .sort((a, b) => a.code.localeCompare(b.code));
