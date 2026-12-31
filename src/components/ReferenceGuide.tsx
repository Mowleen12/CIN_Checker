import { useState } from 'react';
import { CLASSIFICATION_LIST } from '../data/companyClassifications';
import { ALTERNATIVE_STATE_CODES, PRIMARY_STATE_CODES } from '../data/stateCodes';

type GuideTab = 'structure' | 'classifications' | 'states';

const CIN_BLOCKS = [
  { label: 'L', title: 'Listing', chars: 'Char 1', note: 'L = Listed, U = Unlisted' },
  { label: '17110', title: 'Industry Code', chars: 'Chars 2–6', note: '5-digit NIC economic activity' },
  { label: 'MH', title: 'State / ROC', chars: 'Chars 7–8', note: '2-letter state/UT code' },
  { label: '1973', title: 'Year', chars: 'Chars 9–12', note: '4-digit incorporation year' },
  { label: 'PLC', title: 'Company Type', chars: 'Chars 13–15', note: '3-letter legal classification' },
  { label: '019786', title: 'Reg. Number', chars: 'Chars 16–21', note: '6-digit sequential ROC no.' },
];

export function ReferenceGuide() {
  const [activeTab, setActiveTab] = useState<GuideTab>('structure');

  return (
    <section
      id="reference"
      aria-labelledby="reference-heading"
      className="rounded-[10px] border border-[#E5E0F2] bg-white scroll-mt-20"
    >
      <div className="flex flex-col gap-3 border-b border-[#E5E0F2] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 id="reference-heading" className="text-[18px] font-semibold text-[#221A35]">
            Identifier structure reference
          </h2>
          <p className="mt-0.5 text-[13px] text-[#625877]">
            How Indian Corporate Identity Numbers (CIN) and LLPINs are structured.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Reference sections"
          className="inline-flex items-center gap-1 rounded-[7px] bg-[#F3F0FF] p-1 self-start sm:self-auto"
        >
          {(
            [
              { id: 'structure', label: 'Format' },
              { id: 'classifications', label: 'Company Types' },
              { id: 'states', label: 'State Codes' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-[5px] px-3 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white text-[#3B1E6E] shadow-[0_1px_2px_rgba(59,30,110,0.08)]'
                  : 'text-[#625877] hover:text-[#221A35]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {activeTab === 'structure' && (
          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <h3 className="text-[14px] font-semibold text-[#221A35]">
                  CIN structure (21 characters)
                </h3>
                <span className="font-mono-code text-[12px] text-[#625877]">
                  L 17110 MH 1973 PLC 019786
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {CIN_BLOCKS.map((block) => (
                  <div
                    key={block.title}
                    className="rounded-[7px] border border-[#E5E0F2] bg-[#FAF8FF] p-3"
                  >
                    <div className="font-mono-code text-[16px] font-semibold text-[#3B1E6E]">
                      {block.label}
                    </div>
                    <div className="mt-1.5 text-[12px] font-semibold text-[#221A35]">
                      {block.title}
                    </div>
                    <div className="text-[11px] font-medium text-[#7C3AED]">
                      {block.chars}
                    </div>
                    <div className="mt-1 text-[12px] leading-[1.4] text-[#625877]">
                      {block.note}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[#E5E0F2] pt-5 grid gap-5 md:grid-cols-2">
              <div>
                <h3 className="text-[14px] font-semibold text-[#221A35]">
                  LLPIN structure (7 characters)
                </h3>
                <p className="mt-1.5 text-[13px] leading-[1.6] text-[#625877]">
                  Limited Liability Partnerships receive a hyphenated identifier such as{' '}
                  <span className="font-mono-code font-medium text-[#3B1E6E]">AAA-1234</span>{' '}
                  (3 uppercase letters + 4 digits). Foreign LLPs use an{' '}
                  <span className="font-mono-code font-medium text-[#3B1E6E]">F</span> prefix
                  followed by 5 digits (e.g.{' '}
                  <span className="font-mono-code font-medium text-[#3B1E6E]">F00421</span>).
                  LLPINs do not encode state, industry, listing status, or incorporation year.
                </p>
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-[#221A35]">
                  Scope of local validation
                </h3>
                <p className="mt-1.5 text-[13px] leading-[1.6] text-[#625877]">
                  This tool validates format structure, code lengths, year bounds, and recognised
                  state, NIC division, and classification mappings entirely in your browser. A
                  structurally valid identifier does not confirm active registration on official
                  government records.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'classifications' && (
          <div className="table-scroll overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E5E0F2] text-[12px] font-medium text-[#625877]">
                  <th className="py-2.5 pr-4">Code</th>
                  <th className="py-2.5 pr-4">Classification</th>
                  <th className="py-2.5">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E0F2]">
                {CLASSIFICATION_LIST.map((item) => (
                  <tr key={item.code}>
                    <td className="py-2.5 pr-4 font-mono-code font-semibold text-[#3B1E6E] whitespace-nowrap">
                      {item.code}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-[#221A35] whitespace-nowrap">
                      {item.label}
                    </td>
                    <td className="py-2.5 text-[#625877]">{item.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'states' && (
          <div className="space-y-5">
            <div>
              <p className="mb-3 text-[13px] text-[#625877]">
                Recognised 2-letter CIN state and Union Territory ROC codes (positions 7–8).
                Uttarakhand accepts{' '}
                <span className="font-mono-code font-medium text-[#3B1E6E]">UT</span>,{' '}
                <span className="font-mono-code font-medium text-[#3B1E6E]">UK</span>, and{' '}
                <span className="font-mono-code font-medium text-[#3B1E6E]">UR</span> as valid
                codes.
              </p>
              <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3 text-[13px]">
                {PRIMARY_STATE_CODES.map((state) => (
                  <div
                    key={state.code}
                    className="flex items-center justify-between border-b border-[#F3F0FF] py-1.5 gap-3"
                  >
                    <span className="text-[#221A35] truncate">{state.name}</span>
                    <span className="font-mono-code font-medium text-[#3B1E6E] shrink-0">
                      {state.code}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[#E5E0F2] pt-4">
              <h3 className="text-[13px] font-semibold text-[#221A35]">
                Legacy and alternative codes (warning only)
              </h3>
              <p className="mt-1 mb-3 text-[12px] text-[#625877]">
                These codes appear in older or cross-system records. They produce an informational
                warning and do not mark a structurally valid CIN as invalid.
              </p>
              <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3 text-[12px]">
                {ALTERNATIVE_STATE_CODES.map((state) => (
                  <div
                    key={state.code}
                    className="flex items-center justify-between border-b border-[#F3F0FF] py-1.5 gap-3"
                  >
                    <span className="text-[#625877] truncate">
                      {state.name}
                      {state.canonicalCode ? ` (standard: ${state.canonicalCode})` : ''}
                    </span>
                    <span className="font-mono-code font-medium text-[#B45309] shrink-0">
                      {state.code}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
