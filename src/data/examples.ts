export interface ExamplePreset {
  id: string;
  label: string;
  description: string;
  values: string[];
}

export const EXAMPLE_PRESETS: ExamplePreset[] = [
  {
    id: 'mixed',
    label: 'Mixed batch',
    description: 'Listed company, private company, OPC, Section 8, and common formatting errors.',
    values: [
      'L17110MH1973PLC019786',
      'U72900DL2020PTC123456',
      'U62013KA2023OPC098765',
      'U85110TN2018NPL045612',
      'U72900ZZ2021PTC012345',
      'L17110MH1973PLC019786',
      'U72900DL2020XYZ12345',
    ],
  },
  {
    id: 'companies',
    label: 'Companies only',
    description: 'Sample 21-character CINs covering listed, unlisted, government, and foreign subsidiary codes.',
    values: [
      'L17110MH1973PLC019786',
      'U72900KA2016PTC094321',
      'U65990GJ2022OPC132450',
      'L40101DL1975GOI007966',
      'U74999HR2019FTC081122',
    ],
  },
  {
    id: 'errors',
    label: 'Error showcase',
    description: 'Examples of invalid length, bad listing code, unknown state, invalid year, and duplicates.',
    values: [
      'X17110MH1973PLC019786',
      'U72900ZZ2020PTC123456',
      'U72900MH2099PTC123456',
      'U72900MH2020XYZ123456',
      'U72900MH2020PTC000000',
      'U72900MH2020PTC1234',
      'U72900',
    ],
  },
];

export const PLACEHOLDER_TEXT = `L17110MH1973PLC019786
U72900DL2020PTC123456`;
