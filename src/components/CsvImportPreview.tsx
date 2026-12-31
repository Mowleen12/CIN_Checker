import { FileSpreadsheet, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  extractAllValues,
  extractColumnValues,
  type ParsedCsvDocument,
} from '../engine/importCsv';

interface CsvImportPreviewProps {
  document: ParsedCsvDocument;
  onConfirm: (values: string[], fileName: string) => void;
  onCancel: () => void;
}

const ALL_COLUMNS_INDEX = -1;

export function CsvImportPreview({
  document: csvDoc,
  onConfirm,
  onCancel,
}: CsvImportPreviewProps) {
  const [selectedColumn, setSelectedColumn] = useState<number>(
    csvDoc.detectedColumnIndex
  );
  const [skipHeader, setSkipHeader] = useState<boolean>(csvDoc.hasLikelyHeader);

  const extractedValues = useMemo(() => {
    if (selectedColumn === ALL_COLUMNS_INDEX) {
      return extractAllValues(csvDoc, skipHeader);
    }
    return extractColumnValues(csvDoc, selectedColumn, skipHeader);
  }, [csvDoc, selectedColumn, skipHeader]);

  const previewValues = extractedValues.slice(0, 6);
  const remainingCount = Math.max(0, extractedValues.length - previewValues.length);

  return (
    <div
      role="region"
      aria-label="Review imported CSV file"
      className="animate-fade-in mt-4 rounded-[8px] border border-[#C4B5FD] bg-[#F5F3FF] p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[7px] bg-white border border-[#DDD6FE] text-[#7C3AED]">
            <FileSpreadsheet className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[14px] font-semibold text-[#3B1E6E] truncate">
              {csvDoc.fileName}
            </h3>
            <p className="text-[12px] text-[#625877] tabular-nums">
              {csvDoc.rows.length.toLocaleString()} rows · {csvDoc.maxColumns}{' '}
              {csvDoc.maxColumns === 1 ? 'column' : 'columns'} ·{' '}
              <span className="font-semibold text-[#6D28D9]">
                {extractedValues.length.toLocaleString()}{' '}
                {extractedValues.length === 1 ? 'identifier' : 'identifiers'} ready
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel CSV import"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-[#625877] transition-colors hover:bg-white hover:text-[#221A35]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Controls */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {csvDoc.maxColumns > 1 && (
          <div>
            <label
              htmlFor="csv-column-select"
              className="block text-[12px] font-medium text-[#3B1E6E] mb-1"
            >
              Identifier column
            </label>
            <select
              id="csv-column-select"
              value={selectedColumn}
              onChange={(e) => setSelectedColumn(Number(e.target.value))}
              className="h-9 w-full rounded-[6px] border border-[#D0C6EA] bg-white px-2.5 text-[13px] text-[#221A35] transition-colors focus:border-[#7C3AED] focus-visible:border-[#7C3AED]"
            >
              {csvDoc.columnLabels.map((label, idx) => (
                <option key={`${label}-${idx}`} value={idx}>
                  {label}
                  {idx === csvDoc.detectedColumnIndex ? ' (auto-detected)' : ''}
                </option>
              ))}
              <option value={ALL_COLUMNS_INDEX}>All columns (flat list)</option>
            </select>
          </div>
        )}

        <div className="flex items-end pb-1.5">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#221A35]">
            <input
              type="checkbox"
              checked={skipHeader}
              onChange={(e) => setSkipHeader(e.target.checked)}
              className="h-4 w-4 rounded border-[#C4B5FD] text-[#7C3AED] accent-[#7C3AED]"
            />
            <span>First row is a header</span>
          </label>
        </div>
      </div>

      {/* Preview list */}
      <div className="mt-3 rounded-[6px] border border-[#DDD6FE] bg-white px-3.5 py-2.5">
        <div className="text-[11px] font-medium text-[#625877] mb-1.5">
          Preview of extracted identifiers (replaces previous dataset)
        </div>
        {previewValues.length > 0 ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]">
            {previewValues.map((val, idx) => (
              <span
                key={`${val}-${idx}`}
                className="font-mono-code text-[#3B1E6E] break-all"
              >
                {val}
                {idx < previewValues.length - 1 && (
                  <span className="ml-3 text-[#D0C6EA]" aria-hidden="true">
                    ·
                  </span>
                )}
              </span>
            ))}
            {remainingCount > 0 && (
              <span className="text-[#625877] tabular-nums">
                +{remainingCount.toLocaleString()} more
              </span>
            )}
          </div>
        ) : (
          <p className="text-[12px] text-[#DC2626]">
            No non-empty values found in the selected column.
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="mt-3.5 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-9 items-center justify-center rounded-[6px] border border-[#D0C6EA] bg-white px-3.5 text-[13px] font-medium text-[#625877] transition-colors hover:bg-[#FAF8FF] hover:text-[#221A35] whitespace-nowrap"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onConfirm(extractedValues, csvDoc.fileName)}
          disabled={extractedValues.length === 0}
          className="inline-flex h-9 items-center justify-center rounded-[6px] bg-[#7C3AED] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-50 whitespace-nowrap"
        >
          Check Only This CSV ({extractedValues.length.toLocaleString()})
        </button>
      </div>
    </div>
  );
}
