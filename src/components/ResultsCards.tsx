import { Check, ChevronRight, Copy } from 'lucide-react';
import type { ValidationResult } from '../types/identifier';
import { StatusBadge } from './StatusBadge';

interface ResultsCardsProps {
  results: ValidationResult[];
  copiedId: string | null;
  onCopy: (result: ValidationResult) => void;
  onSelect: (result: ValidationResult) => void;
}

export function ResultsCards({
  results,
  copiedId,
  onCopy,
  onSelect,
}: ResultsCardsProps) {
  return (
    <div className="flex flex-col gap-3 border border-t-0 border-[#E5E0F2] bg-[#FAF8FF] p-3 sm:p-4 lg:hidden">
      {results.map((result) => {
        const isCopied = copiedId === result.id;
        const wasNormalized =
          result.normalized && result.original.trim() !== result.normalized;

        return (
          <article
            key={result.id}
            className="rounded-[8px] border border-[#E5E0F2] bg-white p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="font-mono-code text-[14px] font-semibold text-[#3B1E6E] break-all tracking-[0.015em]">
                  {result.normalized || result.original || '—'}
                </div>
                <div className="mt-0.5 text-[12px] text-[#625877]">
                  <span>{result.entityType}</span>
                  <span aria-hidden="true" className="mx-1.5 text-[#D0C6EA]">
                    ·
                  </span>
                  <span className="tabular-nums">Line {result.lineNumber}</span>
                </div>
              </div>
              <StatusBadge
                status={result.status}
                label={
                  result.isDuplicate && result.status === 'warning'
                    ? 'Duplicate'
                    : undefined
                }
              />
            </div>

            {wasNormalized && (
              <div className="mt-2 text-[11px] text-[#625877]">
                Original:{' '}
                <span className="font-mono-code text-[#221A35] break-all">
                  {result.original}
                </span>
              </div>
            )}

            {result.cin ? (
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#F3F0FF] pt-3 text-[12px]">
                <div>
                  <dt className="text-[#8F85A3]">Listing</dt>
                  <dd
                    className={`font-medium ${
                      result.cin.listingStatus ? 'text-[#221A35]' : 'text-[#DC2626]'
                    }`}
                  >
                    {result.cin.listingStatus ?? result.cin.listingCode}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#8F85A3]">Year</dt>
                  <dd
                    className={`font-medium tabular-nums ${
                      result.cin.incorporationYear !== null
                        ? 'text-[#221A35]'
                        : 'text-[#DC2626]'
                    }`}
                  >
                    {result.cin.incorporationYear ?? result.cin.incorporationYearRaw}
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="text-[#8F85A3]">State</dt>
                  <dd
                    className={`font-medium ${
                      result.cin.stateName ? 'text-[#221A35]' : 'text-[#DC2626]'
                    }`}
                  >
                    {result.cin.stateName
                      ? `${result.cin.stateName} (${result.cin.stateCode})`
                      : result.cin.stateCode}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#8F85A3]">Company type</dt>
                  <dd
                    className={`font-medium ${
                      result.cin.companyType ? 'text-[#221A35]' : 'text-[#DC2626]'
                    }`}
                  >
                    {result.cin.companyType
                      ? `${result.cin.classificationCode} (${result.cin.companyType})`
                      : result.cin.classificationCode}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#8F85A3]">NIC code</dt>
                  <dd className="font-mono-code font-medium text-[#221A35]">
                    {result.cin.nicCode}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#8F85A3]">Reg. number</dt>
                  <dd className="font-mono-code font-medium text-[#221A35]">
                    {result.cin.registrationNumber}
                  </dd>
                </div>
              </dl>
            ) : result.llpin ? (
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#F3F0FF] pt-3 text-[12px]">
                <div>
                  <dt className="text-[#8F85A3]">Prefix</dt>
                  <dd className="font-mono-code font-medium text-[#221A35]">
                    {result.llpin.prefix}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#8F85A3]">Sequential no.</dt>
                  <dd className="font-mono-code font-medium text-[#221A35]">
                    {result.llpin.serialNumber}
                  </dd>
                </div>
                <div className="col-span-2 text-[11px] text-[#625877]">
                  State, year, listing status, and company type are not encoded in LLPINs.
                </div>
              </dl>
            ) : null}

            {result.issues.length > 0 && (
              <div className="mt-3 space-y-1 border-t border-[#F3F0FF] pt-3">
                {result.issues.slice(0, 2).map((issue, idx) => (
                  <p
                    key={`${issue.code}-${idx}`}
                    className={`text-[12px] leading-[1.45] ${
                      issue.severity === 'error'
                        ? 'text-[#DC2626]'
                        : 'text-[#B45309]'
                    }`}
                  >
                    {issue.message}
                  </p>
                ))}
                {result.issues.length > 2 && (
                  <p className="text-[11px] font-medium text-[#625877]">
                    +{result.issues.length - 2} more in details
                  </p>
                )}
              </div>
            )}

            <div className="mt-3 flex items-center gap-2 border-t border-[#F3F0FF] pt-3">
              <button
                type="button"
                onClick={() => onCopy(result)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[6px] border border-[#D0C6EA] bg-white px-3 text-[13px] font-medium text-[#3B1E6E] transition-colors hover:bg-[#FAF8FF]"
              >
                {isCopied ? (
                  <>
                    <Check className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                    <span className="text-[#15803D]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onSelect(result)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-[6px] bg-[#F3F0FF] px-3 text-[13px] font-semibold text-[#6D28D9] transition-colors hover:bg-[#EDE9FE]"
              >
                <span>View details</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
