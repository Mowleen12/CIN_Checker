import {
  AlertTriangle,
  Check,
  Copy,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ValidationResult, ValidationStatus } from '../types/identifier';
import { StatusBadge } from './StatusBadge';

interface DetailDrawerProps {
  result: ValidationResult | null;
  onClose: () => void;
  onCopyIdentifier: (result: ValidationResult) => void;
  onCopySummary: (result: ValidationResult) => void;
  copiedIdentifier: boolean;
  copiedSummary: boolean;
}

const SEGMENT_TONE: Record<ValidationStatus | 'neutral', string> = {
  valid: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
  warning: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
  invalid: 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]',
  neutral: 'border-[#E5E0F2] bg-[#FAF8FF] text-[#3B1E6E]',
};

const MAPPING_LABELS: Record<ValidationResult['mappingStatus'], string> = {
  recognised: 'All codes recognised',
  partial: 'Partially mapped',
  unrecognised: 'Unrecognised code(s)',
  not_applicable: 'Not applicable',
};

export function DetailDrawer({
  result,
  onClose,
  onCopyIdentifier,
  onCopySummary,
  copiedIdentifier,
  copiedSummary,
}: DetailDrawerProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!result) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;

    const focusables = () =>
      dialog?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ) ?? [];

    const raf = window.requestAnimationFrame(() => {
      const preferred = dialog?.querySelector<HTMLElement>('[data-drawer-close]');
      (preferred ?? focusables()[0])?.focus();
    });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !dialog?.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
      previouslyFocused?.focus();
    };
  }, [result, onClose]);

  if (!result) return null;

  const isCinWithSixSegments = Boolean(result.cin) && result.segments.length === 6;

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close detail panel"
        className="fixed inset-0 bg-[#2E1065]/35 transition-opacity"
      />

      {/* Drawer panel */}
      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-[580px] flex-col border-l border-[#E5E0F2] bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E0F2] px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status={result.status} />
              <span className="text-[12px] font-medium text-[#625877]">
                {result.entityType}
              </span>
              <span aria-hidden="true" className="text-[#D0C6EA]">
                ·
              </span>
              <span className="text-[12px] font-medium text-[#625877] tabular-nums">
                Line {result.lineNumber}
              </span>
            </div>
            <h2
              id="detail-drawer-title"
              className="mt-2 font-mono-code text-[18px] sm:text-[20px] font-semibold tracking-[0.02em] text-[#3B1E6E] break-all"
            >
              {result.normalized || result.original || 'Empty entry'}
            </h2>
            {result.original.trim() !== result.normalized && (
              <p className="mt-1 text-[12px] text-[#625877]">
                Original input:{' '}
                <span className="font-mono-code text-[#221A35] break-all">
                  {result.original}
                </span>
              </p>
            )}
          </div>

          <button
            type="button"
            data-drawer-close
            onClick={onClose}
            aria-label="Close details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#E5E0F2] text-[#625877] transition-colors hover:bg-[#F3F0FF] hover:text-[#221A35] shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 space-y-6">
          {/* Distinction of 3 validation layers */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[7px] border border-[#E5E0F2] bg-[#FAF8FF] p-3">
              <div className="text-[11px] font-medium text-[#625877]">
                Structural validity
              </div>
              <div
                className={`mt-1 text-[13px] font-semibold ${
                  result.structuralStatus === 'valid'
                    ? 'text-[#15803D]'
                    : 'text-[#DC2626]'
                }`}
              >
                {result.structuralStatus === 'valid'
                  ? 'Valid structure'
                  : 'Invalid structure'}
              </div>
            </div>

            <div className="rounded-[7px] border border-[#E5E0F2] bg-[#FAF8FF] p-3">
              <div className="text-[11px] font-medium text-[#625877]">
                Code mappings
              </div>
              <div className="mt-1 text-[13px] font-semibold text-[#221A35]">
                {MAPPING_LABELS[result.mappingStatus]}
              </div>
            </div>

            <div className="rounded-[7px] border border-[#E5E0F2] bg-[#FAF8FF] p-3">
              <div className="text-[11px] font-medium text-[#625877]">
                Official registry
              </div>
              <div className="mt-1 text-[13px] font-semibold text-[#625877]">
                Not checked
              </div>
            </div>
          </div>

          {/* Visual segmented structure */}
          <div>
            <h3 className="text-[14px] font-semibold text-[#221A35]">
              Decoded structure
            </h3>

            {isCinWithSixSegments ? (
              <div className="mt-3 overflow-x-auto pb-1">
                <div className="flex items-stretch gap-1.5 min-w-fit">
                  {result.segments.map((segment, index) => (
                    <div key={segment.id} className="flex items-center gap-1.5">
                      <div
                        className={`rounded-[6px] border px-2.5 py-2 text-center ${SEGMENT_TONE[segment.status]}`}
                      >
                        <div className="font-mono-code text-[15px] font-semibold tracking-[0.04em]">
                          {segment.value}
                        </div>
                        <div className="mt-0.5 text-[10px] font-medium opacity-80 whitespace-nowrap">
                          {segment.id === 'listing'
                            ? 'Listing'
                            : segment.id === 'nic'
                              ? 'NIC'
                              : segment.id === 'state'
                                ? 'State'
                                : segment.id === 'year'
                                  ? 'Year'
                                  : segment.id === 'classification'
                                    ? 'Type'
                                    : 'Reg. No.'}
                        </div>
                      </div>
                      {index < result.segments.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="font-mono-code text-[14px] text-[#D0C6EA] select-none"
                        >
                          |
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : result.llpin ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {result.segments.map((segment, index) => (
                  <div key={segment.id} className="flex items-center gap-2">
                    <div
                      className={`rounded-[6px] border px-3.5 py-2 text-center ${SEGMENT_TONE[segment.status]}`}
                    >
                      <div className="font-mono-code text-[16px] font-semibold tracking-[0.06em]">
                        {segment.value}
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium opacity-80">
                        {segment.label}
                      </div>
                    </div>
                    {!result.llpin?.isForeignLlp && index === 0 && (
                      <span
                        aria-hidden="true"
                        className="font-mono-code text-[18px] text-[#8F85A3]"
                      >
                        -
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : null}

            {/* LLPIN transparency note */}
            {result.llpin && (
              <div className="mt-3 flex items-start gap-2.5 rounded-[7px] border border-[#DDD6FE] bg-[#F5F3FF] p-3 text-[12px] leading-[1.55] text-[#3B1E6E]">
                <Info
                  className="h-4 w-4 shrink-0 text-[#7C3AED] mt-0.5"
                  aria-hidden="true"
                />
                <p>
                  Unlike a CIN, an Indian LLPIN does <strong>not</strong> encode state,
                  incorporation year, listing status, NIC industry code, or company
                  classification. These fields cannot be inferred from the identifier alone.
                </p>
              </div>
            )}

            {/* Segment-by-segment explanations */}
            {result.segments.length > 0 && (
              <div className="mt-4 divide-y divide-[#E5E0F2] rounded-[8px] border border-[#E5E0F2]">
                {result.segments.map((segment) => (
                  <div key={segment.id} className="flex items-start gap-4 p-3.5">
                    <div className="w-[88px] shrink-0">
                      <div
                        className={`font-mono-code text-[14px] font-semibold break-all ${
                          segment.status === 'invalid'
                            ? 'text-[#DC2626]'
                            : segment.status === 'warning'
                              ? 'text-[#B45309]'
                              : 'text-[#3B1E6E]'
                        }`}
                      >
                        {segment.value}
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium text-[#8F85A3]">
                        {segment.positionLabel}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold text-[#221A35]">
                        {segment.label}
                      </div>
                      {segment.detail && (
                        <div className="mt-0.5 text-[13px] text-[#221A35]">
                          {segment.detail}
                        </div>
                      )}
                      <div className="mt-1 text-[12px] leading-[1.5] text-[#625877]">
                        {segment.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Errors and warnings */}
          {result.issues.length > 0 && (
            <div>
              <h3 className="text-[14px] font-semibold text-[#221A35]">
                Validation notes ({result.issues.length})
              </h3>
              <ul className="mt-3 space-y-2.5">
                {result.issues.map((issue, idx) => {
                  const isError = issue.severity === 'error';
                  return (
                    <li
                      key={`${issue.code}-${idx}`}
                      className={`flex items-start gap-2.5 rounded-[7px] border p-3 text-[13px] ${
                        isError
                          ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                          : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                      }`}
                    >
                      {isError ? (
                        <XCircle
                          className="h-4 w-4 shrink-0 mt-0.5 text-[#DC2626]"
                          aria-hidden="true"
                        />
                      ) : (
                        <AlertTriangle
                          className="h-4 w-4 shrink-0 mt-0.5 text-[#D97706]"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-medium leading-[1.45]">{issue.message}</p>
                        {issue.suggestion && (
                          <p className="mt-1 text-[12px] leading-[1.5] opacity-90">
                            {issue.suggestion}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Honest verification notice (no external link) */}
          <div className="rounded-[7px] border border-[#E5E0F2] bg-[#FAF8FF] p-3.5 text-[12px] leading-[1.6] text-[#625877]">
            A structurally valid identifier only confirms that it follows standard CIN or LLPIN
            formatting rules. It does not verify active registration status or official filings.
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#E5E0F2] bg-[#FAF8FF] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => onCopyIdentifier(result)}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[7px] bg-[#7C3AED] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#6D28D9] whitespace-nowrap"
          >
            {copiedIdentifier ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Copied identifier</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy identifier</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onCopySummary(result)}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[7px] border border-[#D0C6EA] bg-white px-4 text-[13px] font-semibold text-[#3B1E6E] transition-colors hover:bg-[#F3F0FF] whitespace-nowrap"
          >
            {copiedSummary ? (
              <>
                <Check className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                <span className="text-[#15803D]">Copied summary</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy summary</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </div>
  );
}
