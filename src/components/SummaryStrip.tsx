import type { ResultFilter, ValidationSummary } from '../types/identifier';

interface SummaryStripProps {
  summary: ValidationSummary;
  activeFilter: ResultFilter;
  onSelectFilter: (filter: ResultFilter) => void;
}

export function SummaryStrip({
  summary,
  activeFilter,
  onSelectFilter,
}: SummaryStripProps) {
  const cards: Array<{
    id: ResultFilter;
    label: string;
    value: number;
    subtext?: string;
    valueColor: string;
  }> = [
    {
      id: 'all',
      label: 'Total Processed',
      value: summary.total,
      subtext:
        summary.duplicates > 0
          ? `${summary.duplicates} duplicate${summary.duplicates === 1 ? '' : 's'}`
          : undefined,
      valueColor: 'text-[#3B1E6E]',
    },
    {
      id: 'valid',
      label: 'Valid Identifiers',
      value: summary.valid,
      subtext:
        summary.warnings > 0
          ? `${summary.warnings} with warning${summary.warnings === 1 ? '' : 's'}`
          : 'No warnings',
      valueColor: 'text-[#15803D]',
    },
    {
      id: 'invalid',
      label: 'Invalid Identifiers',
      value: summary.invalid,
      subtext: summary.invalid > 0 ? 'Needs review' : 'All passed',
      valueColor: summary.invalid > 0 ? 'text-[#DC2626]' : 'text-[#221A35]',
    },
    {
      id: 'company',
      label: 'Companies',
      value: summary.companies,
      subtext: 'CIN format',
      valueColor: 'text-[#3B1E6E]',
    },
    {
      id: 'llp',
      label: 'LLPs',
      value: summary.llps,
      subtext: 'LLPIN / FLLPIN',
      valueColor: 'text-[#3B1E6E]',
    },
  ];

  return (
    <div
      role="group"
      aria-label="Validation summary"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
    >
      {cards.map((card, index) => {
        const isActive = activeFilter === card.id;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectFilter(card.id)}
            className={`group rounded-[8px] border bg-white px-4 py-3.5 text-left transition-colors ${
              index === 4 ? 'col-span-2 sm:col-span-1' : ''
            } ${
              isActive
                ? 'border-[#7C3AED] bg-[#F5F3FF]'
                : 'border-[#E5E0F2] hover:border-[#D0C6EA] hover:bg-[#FAF8FF]'
            }`}
            aria-pressed={isActive}
          >
            <div className="text-[12px] font-medium text-[#625877]">
              {card.label}
            </div>
            <div
              className={`mt-1 text-[24px] font-bold leading-none tracking-[-0.02em] tabular-nums ${card.valueColor}`}
            >
              {card.value.toLocaleString()}
            </div>
            {card.subtext && (
              <div className="mt-1.5 text-[11px] font-medium text-[#8F85A3] tabular-nums">
                {card.subtext}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
