import { Check, ChevronRight, Copy } from 'lucide-react';
import type { ValidationResult } from '../types/identifier';
import { StatusBadge } from './StatusBadge';

interface ResultsTableProps {
  results: ValidationResult[];
  copiedId: string | null;
  onCopy: (result: ValidationResult) => void;
  onSelect: (result: ValidationResult) => void;
}

export function ResultsTable({
  results,
  copiedId,
  onCopy,
  onSelect,
}: ResultsTableProps) {
  return (
    <div className="hidden lg:block table-scroll overflow-x-auto border border-[#E5E0F2] bg-white">
      <table className="w-full min-w-[1040px] border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-[#E5E0F2] bg-[#FAF8FF] text-[12px] font-semibold text-[#625877]">
            <th className="py-3 pl-5 pr-3">Identifier</th>
            <th className="py-3 px-3">Entity</th>
            <th className="py-3 px-3">Status</th>
            <th className="py-3 px-3">Listing</th>
            <th className="py-3 px-3">State</th>
            <th className="py-3 px-3 text-right">Year</th>
            <th className="py-3 px-3">Type</th>
            <th className="py-3 px-3">NIC</th>
            <th className="py-3 px-3">Reg. / Serial</th>
            <th className="py-3 px-3">Notes</th>
            <th className="py-3 pl-3 pr-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5E0F2]">
          {results.map((result) => {
            const wasNormalized =
              result.normalized &&
              result.original.trim() !== result.normalized;
            const isCopied = copiedId === result.id;
            const firstIssue = result.issues[0];

            return (
              <tr
                key={result.id}
                tabIndex={0}
                onClick={() => onSelect(result)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelect(result);
                  }
                }}
                className="cursor-pointer transition-colors hover:bg-[#FAF8FF]"
              >
                <td className="py-3 pl-5 pr-3 align-top">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-[13px] font-medium text-[#3B1E6E] tracking-[0.015em] whitespace-nowrap">
                      {result.normalized || result.original || '—'}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#8F85A3] tabular-nums">
                    <span>Line {result.lineNumber}</span>
                    {wasNormalized && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span
                          className="font-mono-code truncate max-w-[170px]"
                          title={`Original input: ${result.original}`}
                        >
                          Raw: {result.original}
                        </span>
                      </>
                    )}
                  </div>
                </td>

                <td className="py-3 px-3 align-top text-[#221A35] whitespace-nowrap">
                  {result.entityType}
                </td>

                <td className="py-3 px-3 align-top whitespace-nowrap">
                  <StatusBadge
                    status={result.status}
                    label={
                      result.isDuplicate && result.status === 'warning'
                        ? 'Duplicate'
                        : undefined
                    }
                  />
                </td>

                <td className="py-3 px-3 align-top whitespace-nowrap">
                  {result.cin ? (
                    <span
                      className={
                        result.cin.listingStatus
                          ? 'text-[#221A35]'
                          : 'text-[#DC2626] font-medium'
                      }
                    >
                      {result.cin.listingStatus ?? result.cin.listingCode}
                    </span>
                  ) : (
                    <span className="text-[#8F85A3]">—</span>
                  )}
                </td>

                <td className="py-3 px-3 align-top">
                  {result.cin ? (
                    <div className="max-w-[130px]">
                      <span
                        className={
                          result.cin.stateName
                            ? 'text-[#221A35]'
                            : 'text-[#DC2626] font-medium'
                        }
                        title={result.cin.stateName ?? 'Unknown state code'}
                      >
                        {result.cin.stateName
                          ? `${result.cin.stateCode} · ${result.cin.stateName}`
                          : result.cin.stateCode}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[#8F85A3]">—</span>
                  )}
                </td>

                <td className="py-3 px-3 align-top text-right tabular-nums whitespace-nowrap">
                  {result.cin ? (
                    <span
                      className={
                        result.cin.incorporationYear !== null
                          ? 'text-[#221A35]'
                          : 'text-[#DC2626] font-medium'
                      }
                    >
                      {result.cin.incorporationYear ?? result.cin.incorporationYearRaw}
                    </span>
                  ) : (
                    <span className="text-[#8F85A3]">—</span>
                  )}
                </td>

                <td className="py-3 px-3 align-top whitespace-nowrap">
                  {result.cin ? (
                    <span
                      className={
                        result.cin.companyType
                          ? 'font-mono-code text-[12px] text-[#221A35]'
                          : 'font-mono-code text-[12px] text-[#DC2626] font-medium'
                      }
                      title={result.cin.companyType ?? 'Unsupported classification'}
                    >
                      {result.cin.classificationCode}
                    </span>
                  ) : (
                    <span className="text-[#8F85A3]">—</span>
                  )}
                </td>

                <td className="py-3 px-3 align-top font-mono-code text-[12px] tabular-nums whitespace-nowrap">
                  {result.cin ? (
                    <span
                      className={
                        /^\d{5}$/.test(result.cin.nicCode)
                          ? 'text-[#221A35]'
                          : 'text-[#DC2626] font-medium'
                      }
                      title={result.cin.nicDivision ?? 'NIC activity code'}
                    >
                      {result.cin.nicCode}
                    </span>
                  ) : (
                    <span className="text-[#8F85A3]">—</span>
                  )}
                </td>

                <td className="py-3 px-3 align-top font-mono-code text-[12px] tabular-nums whitespace-nowrap text-[#221A35]">
                  {result.cin
                    ? result.cin.registrationNumber
                    : result.llpin
                      ? result.llpin.serialNumber
                      : '—'}
                </td>

                <td className="py-3 px-3 align-top max-w-[200px]">
                  {firstIssue ? (
                    <div>
                      <p
                        className={`text-[12px] leading-[1.4] line-clamp-2 ${
                          firstIssue.severity === 'error'
                            ? 'text-[#DC2626]'
                            : 'text-[#B45309]'
                        }`}
                        title={result.issues.map((i) => i.message).join(' ')}
                      >
                        {firstIssue.message}
                      </p>
                      {result.issues.length > 1 && (
                        <span className="text-[11px] font-medium text-[#625877]">
                          +{result.issues.length - 1} more
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-[12px] text-[#625877]">
                      {result.entityType === 'Company'
                        ? 'Format & codes valid'
                        : 'Format valid'}
                    </span>
                  )}
                </td>

                <td
                  className="py-3 pl-3 pr-5 align-top text-right whitespace-nowrap"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onCopy(result)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#625877] transition-colors hover:bg-[#EDE9FE] hover:text-[#3B1E6E]"
                      aria-label={`Copy ${result.normalized || result.original}`}
                      title="Copy identifier"
                    >
                      {isCopied ? (
                        <Check className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelect(result)}
                      className="inline-flex h-8 items-center gap-0.5 rounded-[6px] px-2 text-[12px] font-semibold text-[#7C3AED] transition-colors hover:bg-[#F3F0FF] hover:text-[#6D28D9] whitespace-nowrap"
                    >
                      <span>Details</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
