import { ArrowRight, RotateCcw, ShieldCheck, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { EXAMPLE_PRESETS, PLACEHOLDER_TEXT } from '../data/examples';
import {
  analyzeCsvDocument,
  type ParsedCsvDocument,
} from '../engine/importCsv';
import { CsvImportPreview } from './CsvImportPreview';

interface InputWorkspaceProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onLoadPreset: (values: string[]) => void;
  onNewCsvSelected: () => void;
  onImportCsvConfirm: (values: string[], fileName: string) => void;
  detectedCount: number;
  isProcessing: boolean;
  progress: number;
  inputError: string | null;
}

export function InputWorkspace({
  value,
  onChange,
  onSubmit,
  onClear,
  onLoadPreset,
  onNewCsvSelected,
  onImportCsvConfirm,
  detectedCount,
  isProcessing,
  progress,
  inputError,
}: InputWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileReadIdRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [pendingCsv, setPendingCsv] = useState<ParsedCsvDocument | null>(null);
  const [pendingCsvKey, setPendingCsvKey] = useState(0);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      if (!isProcessing) {
        onSubmit();
      }
    }
  };

  const processCsvFile = async (file: File) => {
    const readId = ++fileReadIdRef.current;
    // Immediately clear any prior preview, errors, and displayed results so old data never lingers
    setPendingCsv(null);
    setCsvError(null);
    onNewCsvSelected();

    const lowerName = file.name.toLowerCase();
    const isSupported =
      lowerName.endsWith('.csv') ||
      lowerName.endsWith('.txt') ||
      file.type === 'text/csv' ||
      file.type === 'text/plain' ||
      file.type === 'application/vnd.ms-excel';

    if (!isSupported) {
      setCsvError('Please select a .csv (or plain .txt) file.');
      return;
    }

    if (file.size === 0) {
      setCsvError('The selected CSV file is empty.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setCsvError('File is larger than 15 MB. Please split it into smaller batches.');
      return;
    }

    try {
      const text = await file.text();
      // Ignore stale file read if another file was selected while reading
      if (readId !== fileReadIdRef.current) return;

      const parsed = analyzeCsvDocument(file.name, text);
      if (!parsed) {
        setCsvError('No rows or identifiers were found in the uploaded CSV file.');
        return;
      }
      setPendingCsvKey(readId);
      setPendingCsv(parsed);
    } catch {
      if (readId !== fileReadIdRef.current) return;
      setCsvError('Could not read the selected file. Please verify it is a valid text CSV.');
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void processCsvFile(file);
    }
    // Reset input so selecting the same file again still triggers onChange
    event.target.value = '';
  };

  const handleDragOver = (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    if (!isProcessing && !isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void processCsvFile(file);
    }
  };

  const handleConfirmCsv = (values: string[], fileName: string) => {
    setPendingCsv(null);
    setCsvError(null);
    onImportCsvConfirm(values, fileName);
  };

  return (
    <section
      aria-labelledby="input-workspace-heading"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative rounded-[10px] border bg-white p-5 sm:p-6 transition-colors ${
        isDragging
          ? 'border-[#7C3AED] border-dashed bg-[#F5F3FF]/60'
          : 'border-[#E5E0F2]'
      }`}
    >
      {/* Drag overlay notice */}
      {isDragging && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[10px] bg-[#F5F3FF]/90">
          <div className="flex items-center gap-2 rounded-[8px] border border-[#C4B5FD] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#6D28D9]">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Drop your CSV file to review all identifiers</span>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="input-workspace-heading"
            className="text-[18px] font-semibold leading-[1.4] text-[#221A35]"
          >
            Enter CINs or LLPINs
          </h2>
          <p className="mt-0.5 text-[14px] text-[#625877]">
            Paste multiple identifiers one per line, or import a CSV file to review them all together.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt,text/csv,text/plain"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Import CSV file containing CINs or LLPINs"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[7px] border border-[#C4B5FD] bg-[#F5F3FF] px-3.5 text-[13px] font-semibold text-[#6D28D9] transition-colors hover:border-[#A78BFA] hover:bg-[#EDE9FE] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Import CSV</span>
          </button>

          <div
            className="text-[13px] font-medium text-[#625877] tabular-nums whitespace-nowrap shrink-0"
            aria-live="polite"
          >
            {detectedCount === 0
              ? '0 entries'
              : `${detectedCount.toLocaleString()} ${detectedCount === 1 ? 'entry' : 'entries'}`}
          </div>
        </div>
      </div>

      {/* Inline CSV error */}
      {csvError && (
        <p
          role="alert"
          className="mt-3 rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[13px] font-medium text-[#DC2626]"
        >
          {csvError}
        </p>
      )}

      {/* CSV import review & column selector */}
      {pendingCsv && (
        <CsvImportPreview
          key={pendingCsvKey}
          document={pendingCsv}
          onConfirm={handleConfirmCsv}
          onCancel={() => setPendingCsv(null)}
        />
      )}

      <div className="mt-4">
        <label htmlFor="identifier-input" className="sr-only">
          CINs or LLPINs, one per line
        </label>
        <textarea
          id="identifier-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={PLACEHOLDER_TEXT}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="characters"
          rows={6}
          disabled={isProcessing}
          aria-invalid={Boolean(inputError)}
          aria-describedby={inputError ? 'identifier-input-error' : 'identifier-input-hint'}
          className={`font-mono-code block w-full min-h-[156px] max-h-[420px] resize-y rounded-[8px] border bg-white px-4 py-3 text-[14px] leading-[1.65] tracking-[0.02em] text-[#221A35] placeholder:text-[#8F85A3] transition-colors focus:border-[#7C3AED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/15 disabled:bg-[#FAF8FF] disabled:text-[#625877] ${
            inputError ? 'border-[#DC2626]' : 'border-[#D8D0EE]'
          }`}
        />

        {inputError ? (
          <p
            id="identifier-input-error"
            role="alert"
            className="mt-2 text-[13px] font-medium text-[#DC2626]"
          >
            {inputError}
          </p>
        ) : (
          <p id="identifier-input-hint" className="mt-2 text-[12px] text-[#625877]">
            Drag and drop a <span className="font-mono text-[#3B1E6E]">.csv</span> file anywhere
            in this box, or press{' '}
            <kbd className="rounded border border-[#D0C6EA] bg-[#FAF8FF] px-1.5 py-0.5 font-mono text-[11px] text-[#3B1E6E]">
              Ctrl
            </kbd>{' '}
            +{' '}
            <kbd className="rounded border border-[#D0C6EA] bg-[#FAF8FF] px-1.5 py-0.5 font-mono text-[11px] text-[#3B1E6E]">
              Enter
            </kbd>{' '}
            to check.
          </p>
        )}
      </div>

      {/* Examples and clear row */}
      <div className="mt-4 flex flex-col gap-3 border-t border-[#E5E0F2] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-medium text-[#625877] mr-1">
            Load example:
          </span>
          {EXAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setCsvError(null);
                setPendingCsv(null);
                onLoadPreset(preset.values);
              }}
              disabled={isProcessing}
              title={preset.description}
              className="rounded-[6px] border border-[#E5E0F2] bg-[#FAF8FF] px-2.5 py-1.5 text-[12px] font-medium text-[#3B1E6E] transition-colors hover:border-[#C4B5FD] hover:bg-[#F3F0FF] whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setCsvError(null);
            setPendingCsv(null);
            onClear();
          }}
          disabled={!value && !pendingCsv && !csvError}
          className="inline-flex items-center justify-center gap-1.5 self-start sm:self-auto rounded-[6px] px-2.5 py-1.5 text-[13px] font-medium text-[#625877] transition-colors hover:bg-[#F3F0FF] hover:text-[#221A35] disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#625877] whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Clear input</span>
        </button>
      </div>

      {/* Processing progress bar for large batches */}
      {isProcessing && (
        <div className="mt-4" aria-live="polite">
          <div className="flex items-center justify-between text-[12px] font-medium text-[#625877] mb-1.5">
            <span>Validating identifiers locally…</span>
            <span className="tabular-nums">{progress}%</span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDE9FE]"
            role="progressbar"
            aria-label="Validation progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full bg-[#7C3AED] transition-transform duration-150 ease-out origin-left"
              style={{ transform: `scaleX(${Math.max(progress, 4) / 100})` }}
            />
          </div>
        </div>
      )}

      {/* Primary submit row + privacy note */}
      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-start gap-2 text-[13px] text-[#625877]">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[#15803D] mt-0.5"
            aria-hidden="true"
          />
          <span>
            Your identifiers and CSV files are processed locally in your browser. No registration required.
          </span>
        </p>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isProcessing}
          className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-[7px] bg-[#7C3AED] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <span>{isProcessing ? 'Checking…' : 'Check Identifiers'}</span>
          {!isProcessing && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
}
