import { FileSearch } from 'lucide-react';
import { EXAMPLE_PRESETS } from '../data/examples';

interface EmptyStateProps {
  onLoadAndRun: (values: string[]) => void;
}

export function EmptyState({ onLoadAndRun }: EmptyStateProps) {
  const sample = EXAMPLE_PRESETS[0];

  return (
    <section
      aria-label="Getting started"
      className="rounded-[10px] border border-[#E5E0F2] bg-white px-5 py-10 text-center sm:px-8 sm:py-12"
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[8px] border border-[#DDD6FE] bg-[#F5F3FF] text-[#7C3AED]">
        <FileSearch className="h-5 w-5" aria-hidden="true" />
      </div>

      <h3 className="mt-4 text-[17px] font-semibold text-[#221A35]">
        No identifiers checked yet
      </h3>
      <p className="mx-auto mt-1.5 max-w-[540px] text-[14px] leading-[1.6] text-[#625877]">
        Paste one or more 21-character CINs or 7-character LLPINs above, or import a CSV file to
        review and validate every identifier at once.
      </p>

      <div className="mx-auto mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] text-[#625877]">
        <span className="font-mono-code text-[#3B1E6E]">L17110MH1973PLC019786</span>
        <span aria-hidden="true" className="text-[#D0C6EA]">·</span>
        <span className="font-mono-code text-[#3B1E6E]">U72900DL2020PTC123456</span>
        <span aria-hidden="true" className="text-[#D0C6EA]">·</span>
        <span className="font-mono-code text-[#3B1E6E]">AAA-1234</span>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={() => onLoadAndRun(sample.values)}
          className="inline-flex h-10 items-center justify-center rounded-[7px] border border-[#D0C6EA] bg-[#F5F3FF] px-4 text-[14px] font-semibold text-[#3B1E6E] transition-colors hover:border-[#A78BFA] hover:bg-[#EDE9FE] whitespace-nowrap"
        >
          Try with sample batch
        </button>
      </div>
    </section>
  );
}
