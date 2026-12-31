import { Check, Copy, Download, Search, Trash2, X } from 'lucide-react';
import type { ResultFilter, ValidationSummary } from '../types/identifier';

interface ResultsToolbarProps {
  summary: ValidationSummary;
  activeFilter: ResultFilter;
  onFilterChange: (filter: ResultFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onCopyAll: () => void;
  copiedAll: boolean;
  onExportCsv: () => void;
  onClearResults: () => void;
  filteredCount: number;
}

export function ResultsToolbar({
  summary,
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onCopyAll,
  copiedAll,
  onExportCsv,
  onClearResults,
  filteredCount,
}: ResultsToolbarProps) {
  const filters: Array<{ id: ResultFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: summary.total },
    { id: 'valid', label: 'Valid', count: summary.valid },
    { id: 'warning', label: 'Warnings', count: summary.warnings },
    { id: 'invalid', label: 'Invalid', count: summary.invalid },
    { id: 'company', label: 'Companies', count: summary.companies },
    { id: 'llp', label: 'LLPs', count: summary.llps },
  ];

  return (
    <div className="flex flex-col gap-3 rounded-t-[10px] border border-b-0 border-[#E5E0F2] bg-white p-4 sm:px-5">
      {/* Row 1: Filter tabs + global actions */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter validation results"
          className="flex items-center gap-1 overflow-x-auto pb-0.5 lg:pb-0 rounded-[7px] bg-[#F3F0FF] p-1"
        >
          {filters.map((tab) => {
            const isSelected = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onFilterChange(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-white text-[#3B1E6E] shadow-[0_1px_2px_rgba(59,30,110,0.08)]'
                    : 'text-[#625877] hover:text-[#221A35]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`tabular-nums text-[11px] ${
                    isSelected ? 'text-[#7C3AED]' : 'text-[#8F85A3]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCopyAll}
            disabled={filteredCount === 0}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[6px] border border-[#D0C6EA] bg-white px-3 text-[13px] font-medium text-[#3B1E6E] transition-colors hover:bg-[#FAF8FF] disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            {copiedAll ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                <span className="text-[#15803D]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy all results</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={filteredCount === 0}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[6px] border border-[#D0C6EA] bg-white px-3 text-[13px] font-medium text-[#3B1E6E] transition-colors hover:bg-[#FAF8FF] disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={onClearResults}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[6px] px-2.5 text-[13px] font-medium text-[#625877] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626] whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear results</span>
          </button>
        </div>
      </div>

      {/* Row 2: Search input & count */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-[340px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F85A3]"
            aria-hidden="true"
          />
          <input
            type="text"
            name="result-search"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by CIN, LLPIN, state, type, or error…"
            aria-label="Search validation results"
            className="h-9 w-full rounded-[6px] border border-[#D8D0EE] bg-white pl-9 pr-8 text-[13px] text-[#221A35] placeholder:text-[#8F85A3] transition-colors focus:border-[#7C3AED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#8F85A3] hover:text-[#221A35]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="text-[12px] font-medium text-[#625877] tabular-nums whitespace-nowrap">
          Showing {filteredCount.toLocaleString()} of {summary.total.toLocaleString()}{' '}
          {summary.total === 1 ? 'result' : 'results'}
        </div>
      </div>
    </div>
  );
}
