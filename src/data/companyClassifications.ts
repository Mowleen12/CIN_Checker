export interface CompanyClassificationInfo {
  code: string;
  label: string;
  description: string;
  isUncommon?: boolean;
}

export const COMPANY_CLASSIFICATIONS: Record<string, CompanyClassificationInfo> = {
  PTC: {
    code: 'PTC',
    label: 'Private Limited Company',
    description: 'Company limited by shares with restricted share transfer and private ownership.',
  },
  PLC: {
    code: 'PLC',
    label: 'Public Limited Company',
    description: 'Public company permitted to offer shares to the public (listed or unlisted).',
  },
  OPC: {
    code: 'OPC',
    label: 'One Person Company',
    description: 'Private company incorporated with a single shareholder under the Companies Act, 2013.',
  },
  NPL: {
    code: 'NPL',
    label: 'Not-for-Profit (Section 8)',
    description: 'Licensed company formed for charitable, educational, scientific, or social objectives.',
  },
  FTC: {
    code: 'FTC',
    label: 'Subsidiary of Foreign Company',
    description: 'Indian subsidiary company incorporated by a foreign body corporate.',
  },
  FLC: {
    code: 'FLC',
    label: 'Financial Lease Company',
    description: 'Legacy classification used for select financial leasing entities.',
    isUncommon: true,
  },
  GOI: {
    code: 'GOI',
    label: 'Central Government Company',
    description: 'Company owned or controlled by the Government of India.',
  },
  SGC: {
    code: 'SGC',
    label: 'State Government Company',
    description: 'Company owned or controlled by a State Government.',
  },
  GAP: {
    code: 'GAP',
    label: 'General Association (Public)',
    description: 'Public company limited by guarantee or association not strictly categorised under PLC.',
    isUncommon: true,
  },
  GAT: {
    code: 'GAT',
    label: 'General Association (Private)',
    description: 'Private company limited by guarantee or special association.',
    isUncommon: true,
  },
  ULL: {
    code: 'ULL',
    label: 'Public Company (Unlimited Liability)',
    description: 'Public company where members have unlimited liability.',
    isUncommon: true,
  },
  ULT: {
    code: 'ULT',
    label: 'Private Company (Unlimited Liability)',
    description: 'Private company where members have unlimited liability.',
    isUncommon: true,
  },
  ULC: {
    code: 'ULC',
    label: 'Unlimited Liability Company',
    description: 'Legacy unlimited liability classification code.',
    isUncommon: true,
  },
};

export const CLASSIFICATION_LIST: CompanyClassificationInfo[] = Object.values(
  COMPANY_CLASSIFICATIONS
).sort((a, b) => Number(Boolean(a.isUncommon)) - Number(Boolean(b.isUncommon)));
