import assert from 'node:assert/strict';
import { ALTERNATIVE_STATE_CODES, PRIMARY_STATE_CODES } from '../data/stateCodes';
import {
  getMaxIncorporationYear,
  MIN_INCORPORATION_YEAR,
  validateCin,
} from './cinValidator';
import { generateCsvContent } from './exportCsv';
import { validateBatch, validateSingleIdentifier } from './validateIdentifier';

const currentYear = getMaxIncorporationYear();
let passed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
  } catch (err) {
    console.error(`FAIL: ${name}`);
    throw err;
  }
}

function makeCin(
  overrides: Partial<{
    listing: string;
    nic: string;
    state: string;
    year: string;
    type: string;
    reg: string;
  }> = {}
): string {
  const {
    listing = 'U',
    nic = '72900',
    state = 'MH',
    year = '2020',
    type = 'PTC',
    reg = '123456',
  } = overrides;
  return `${listing}${nic}${state}${year}${type}${reg}`;
}

// 1. Valid Uttarakhand CINs (UK, UR, UT)
for (const code of ['UK', 'UR', 'UT']) {
  test(`Valid Uttarakhand CIN with state code ${code}`, () => {
    const cin = makeCin({ state: code, year: '2018' });
    const res = validateCin(cin, 1, 't');
    assert.equal(res.status, 'valid');
    assert.equal(res.structuralStatus, 'valid');
    assert.equal(res.mappingStatus, 'recognised');
    assert.equal(res.cin?.stateCode, code);
    assert.equal(res.cin?.stateName, 'Uttarakhand');
    assert.equal(res.cin?.incorporationYear, 2018);
    assert.equal(res.issues.length, 0);
    assert.equal(res.officialVerification, 'not_verified');
  });
}

// 2. All primary CIN state codes pass cleanly
test('All primary CIN state codes validate with no errors or warnings', () => {
  for (const st of PRIMARY_STATE_CODES) {
    const res = validateCin(makeCin({ state: st.code }), 1, 't');
    assert.equal(res.status, 'valid', `Expected valid for ${st.code}`);
    assert.equal(res.structuralStatus, 'valid', `Expected structural valid for ${st.code}`);
    assert.equal(res.cin?.stateName, st.name);
    assert.equal(res.issues.length, 0, `Unexpected issues for ${st.code}`);
  }
});

// 3. Alternative/legacy state codes produce warning ONLY (never invalid)
test('Alternative/legacy state codes produce warning without invalidating CIN', () => {
  for (const st of ALTERNATIVE_STATE_CODES) {
    const res = validateCin(makeCin({ state: st.code }), 1, 't');
    assert.equal(res.status, 'warning', `Expected warning for ${st.code}`);
    assert.equal(res.structuralStatus, 'valid', `Expected structural valid for ${st.code}`);
    assert.equal(res.issues.some((i) => i.severity === 'error'), false);
    assert.equal(res.issues.some((i) => i.code === 'LEGACY_STATE_ALIAS'), true);
    assert.equal(res.issues[0].message.includes(st.code), true);
  }
});

// 4. Invalid historical incorporation years (pre-1900)
for (const badYear of ['1899', '1890', '1857', '1850', '1800', '1000', '0000']) {
  test(`Reject implausible historical incorporation year ${badYear}`, () => {
    const res = validateCin(makeCin({ year: badYear }), 1, 't');
    assert.equal(res.status, 'invalid');
    assert.equal(res.structuralStatus, 'invalid');
    assert.equal(res.cin?.incorporationYear, null);
    assert.equal(res.cin?.incorporationYearRaw, badYear);
    const err = res.issues.find((i) => i.code === 'INVALID_YEAR_RANGE');
    assert.ok(err, `Expected INVALID_YEAR_RANGE for ${badYear}`);
    assert.match(err.message, /implausible/i);
    assert.match(err.message, new RegExp(String(MIN_INCORPORATION_YEAR)));
  });
}

// 5. Future incorporation years beyond current calendar year
for (const futureYear of [
  String(currentYear + 1),
  String(currentYear + 5),
  '2050',
  '2099',
  '9999',
]) {
  test(`Reject future incorporation year ${futureYear}`, () => {
    const res = validateCin(makeCin({ year: futureYear }), 1, 't');
    assert.equal(res.status, 'invalid');
    assert.equal(res.structuralStatus, 'invalid');
    assert.equal(res.cin?.incorporationYear, null);
    const err = res.issues.find((i) => i.code === 'INVALID_YEAR_RANGE');
    assert.ok(err, `Expected INVALID_YEAR_RANGE for ${futureYear}`);
    assert.match(err.message, /future/i);
    assert.match(err.message, new RegExp(String(currentYear)));
  });
}

// 6. Valid historical and current incorporation years
for (const validYear of [
  String(MIN_INCORPORATION_YEAR),
  '1913',
  '1947',
  '1956',
  '1973',
  '1999',
  '2000',
  '2015',
  '2024',
  String(currentYear),
]) {
  test(`Accept valid incorporation year ${validYear}`, () => {
    const res = validateCin(makeCin({ year: validYear }), 1, 't');
    assert.equal(res.status, 'valid');
    assert.equal(res.structuralStatus, 'valid');
    assert.equal(res.cin?.incorporationYear, Number(validYear));
  });
}

// 7. Previously tested error categories
test('Reject incorrect length (short and long)', () => {
  const shortRes = validateCin('U72900MH2020PTC1234', 1, 't');
  assert.equal(shortRes.status, 'invalid');
  assert.equal(shortRes.issues[0].code, 'INVALID_LENGTH');
  assert.match(shortRes.issues[0].message, /19/);

  const longRes = validateCin('U72900MH2020PTC1234567', 1, 't');
  assert.equal(longRes.status, 'invalid');
  assert.equal(longRes.issues[0].code, 'INVALID_LENGTH');
  assert.match(longRes.issues[0].message, /22/);
});

test('Reject invalid listing status prefix', () => {
  for (const prefix of ['X', 'A', '0', 'P']) {
    const res = validateCin(makeCin({ listing: prefix }), 1, 't');
    assert.equal(res.status, 'invalid');
    assert.equal(res.issues.some((i) => i.code === 'INVALID_LISTING_CODE'), true);
    assert.match(res.issues[0].message, /listing/i);
  }
});

test('Reject non-numeric industry/NIC code', () => {
  const res = validateCin(makeCin({ nic: '72A00' }), 1, 't');
  assert.equal(res.status, 'invalid');
  assert.equal(res.issues.some((i) => i.code === 'INVALID_NIC_CODE'), true);
});

test('Reject unknown state code', () => {
  for (const badState of ['ZZ', 'XX', 'QQ', '99']) {
    const res = validateCin(makeCin({ state: badState }), 1, 't');
    assert.equal(res.status, 'invalid');
    assert.equal(res.issues.some((i) => i.code === 'UNKNOWN_STATE_CODE'), true);
  }
});

test('Reject non-numeric year format', () => {
  const res = validateCin(makeCin({ year: '20AB' }), 1, 't');
  assert.equal(res.status, 'invalid');
  assert.equal(res.issues.some((i) => i.code === 'INVALID_YEAR_FORMAT'), true);
});

test('Reject unsupported and non-alpha company classification', () => {
  const unsup = validateCin(makeCin({ type: 'XYZ' }), 1, 't');
  assert.equal(unsup.status, 'invalid');
  assert.equal(unsup.issues.some((i) => i.code === 'UNSUPPORTED_CLASSIFICATION'), true);

  const nonAlpha = validateCin(makeCin({ type: 'P1C' }), 1, 't');
  assert.equal(nonAlpha.status, 'invalid');
  assert.equal(nonAlpha.issues.some((i) => i.code === 'UNSUPPORTED_CLASSIFICATION'), true);
});

test('Reject non-numeric and zero registration number', () => {
  const nonNum = validateCin(makeCin({ reg: '12A456' }), 1, 't');
  assert.equal(nonNum.status, 'invalid');
  assert.equal(nonNum.issues.some((i) => i.code === 'INVALID_REGISTRATION_NUMBER'), true);

  const zeros = validateCin(makeCin({ reg: '000000' }), 1, 't');
  assert.equal(zeros.status, 'invalid');
  assert.equal(zeros.issues.some((i) => i.code === 'ZERO_REGISTRATION_NUMBER'), true);
});

test('Detect invalid special characters and report offending character', () => {
  const res = validateCin(makeCin({ reg: '12345@' }), 1, 't');
  assert.equal(res.status, 'invalid');
  const charErr = res.issues.find((i) => i.code === 'INVALID_CHARACTERS');
  assert.ok(charErr);
  assert.match(charErr.message, /@/);
});

// 8. Warnings do not make a structurally valid CIN invalid
test('Pure lowercase normalizes cleanly; spacing warning, unmapped NIC division, and duplicates stay warning (export as Valid)', () => {
  const batch = validateBatch(
    [
      'l17110uk2015plc019786', // pure lowercase -> normalized cleanly to valid
      'L17110 UK 2015 PLC 019786', // spaces removed -> warning, still structurally valid
      'L17110UK2015PLC019786', // duplicate -> warning, still structurally valid
      'U44000MH2020PTC123456', // unmapped NIC 44 -> warning, still structurally valid
    ].join('\n')
  );
  assert.equal(batch[0].status, 'valid');
  assert.equal(batch[0].structuralStatus, 'valid');
  assert.equal(batch[0].normalized, 'L17110UK2015PLC019786');

  assert.equal(batch[1].status, 'warning');
  assert.equal(batch[1].structuralStatus, 'valid');
  assert.equal(batch[1].issues.some((i) => i.code === 'NORMALIZED_FORMAT'), true);
  assert.equal(batch[1].isDuplicate, true);

  assert.equal(batch[2].status, 'warning');
  assert.equal(batch[2].isDuplicate, true);

  assert.equal(batch[3].status, 'warning');
  assert.equal(batch[3].structuralStatus, 'valid');
  assert.equal(batch[3].issues.some((i) => i.code === 'UNMAPPED_NIC_DIVISION'), true);

  const csvRows = generateCsvContent(batch).split('\r\n').slice(1);
  for (const row of csvRows) {
    assert.equal(row.split(',').at(-1), 'Valid');
  }
});

// 9. LLPIN and Foreign LLPIN sanity checks
test('LLPIN and Foreign LLPIN validation preserved', () => {
  assert.equal(validateSingleIdentifier('AAA-1234', 1, 0).status, 'valid');
  assert.equal(validateSingleIdentifier('F00421', 1, 0).status, 'valid');
  assert.equal(validateSingleIdentifier('123-ABCD', 1, 0).status, 'invalid');
  assert.equal(validateSingleIdentifier('AAA-0000', 1, 0).status, 'invalid');
});

// 10. Official verification never claimed
test('Every result explicitly marks officialVerification as not_verified', () => {
  const valid = validateCin('L17110MH1973PLC019786', 1, 't');
  const invalid = validateCin('U72900ZZ1899XYZ000000', 1, 't');
  assert.equal(valid.officialVerification, 'not_verified');
  assert.equal(invalid.officialVerification, 'not_verified');
});

console.log(`ALL REGRESSION TESTS PASSED (${passed} test groups)`);
