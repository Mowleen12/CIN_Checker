import { ChevronLeft, ChevronRight, FileSpreadsheet, SearchX } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Breadcrumb } from './components/Breadcrumb';
import { DetailDrawer } from './components/DetailDrawer';
import { EmptyState } from './components/EmptyState';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { InputWorkspace } from './components/InputWorkspace';
import { ReferenceGuide } from './components/ReferenceGuide';
import { ResultsCards } from './components/ResultsCards';
import { ResultsTable } from './components/ResultsTable';
import { ResultsToolbar } from './components/ResultsToolbar';
import { SummaryStrip } from './components/SummaryStrip';
import { downloadResultsCsv } from './engine/exportCsv';
import {
  formatResultsAsTsv,
  formatSingleResultForCopy,
} from './engine/formatResults';
import { countDetectedEntries } from './engine/normalize';
import {
  summarizeResults,
  validateBatchChunked,
  validateEntriesChunked,
} from './engine/validateIdentifier';
import type { ResultFilter, ValidationResult } from './types/identifier';

const PAGE_SIZE = 100;

type ToastAction = { label: string; run: () => void };
type ToastState = { message: string; action?: ToastAction };

const RESULT_FILTERS: readonly ResultFilter[] = [
  'all',
  'valid',
  'warning',
  'invalid',
  'company',
  'llp',
];

function readUrlState(): {
  filter: ResultFilter;
  q: string;
  page: number;
} {
  const params = new URLSearchParams(window.location.search);
  const filter = params.get('filter');
  const page = Number(params.get('page'));
  return {
    filter: RESULT_FILTERS.includes(filter as ResultFilter)
      ? (filter as ResultFilter)
      : 'all',
    q: params.get('q') ?? '',
    page: Number.isFinite(page) && page > 1 ? Math.floor(page) : 1,
  };
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below for restricted iframe contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function App() {
  const [inputValue, setInputValue] = useState('');
  const [activeSource, setActiveSource] = useState<string | null>(null);
  const [results, setResults] = useState<ValidationResult[] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [inputError, setInputError] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<ResultFilter>(
    () => readUrlState().filter
  );
  const [searchQuery, setSearchQuery] = useState(() => readUrlState().q);
  const [currentPage, setCurrentPage] = useState(() => readUrlState().page);

  const [selectedResult, setSelectedResult] = useState<ValidationResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedDrawerId, setCopiedDrawerId] = useState(false);
  const [copiedDrawerSummary, setCopiedDrawerSummary] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const resultsRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const validationRunIdRef = useRef(0);

  const showToast = useCallback((message: string, action?: ToastAction) => {
    setToast({ message, action });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, action ? 6000 : 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const resetResultsState = useCallback(() => {
    setResults(null);
    setActiveSource(null);
    setSelectedResult(null);
    setCurrentPage(1);
    setCopiedId(null);
    setCopiedAll(false);
    setCopiedDrawerId(false);
    setCopiedDrawerSummary(false);
  }, []);

  const detectedCount = useMemo(
    () => countDetectedEntries(inputValue),
    [inputValue]
  );

  const summary = useMemo(
    () => (results ? summarizeResults(results) : null),
    [results]
  );

  const filteredResults = useMemo(() => {
    if (!results) return [];
    const q = searchQuery.trim().toLowerCase();

    return results.filter((item) => {
      if (activeFilter === 'valid' && item.status === 'invalid') return false;
      if (activeFilter === 'warning' && item.status !== 'warning') return false;
      if (activeFilter === 'invalid' && item.status !== 'invalid') return false;
      if (activeFilter === 'company' && item.entityType !== 'Company') return false;
      if (
        activeFilter === 'llp' &&
        item.entityType !== 'LLP' &&
        item.entityType !== 'Foreign LLP'
      ) {
        return false;
      }

      if (!q) return true;

      const haystack = [
        item.original,
        item.normalized,
        item.entityType,
        item.cin?.stateName ?? '',
        item.cin?.stateCode ?? '',
        item.cin?.companyType ?? '',
        item.cin?.classificationCode ?? '',
        item.cin?.listingStatus ?? '',
        item.cin?.nicCode ?? '',
        item.cin?.nicDivision ?? '',
        item.cin?.incorporationYearRaw ?? '',
        item.cin?.registrationNumber ?? '',
        item.llpin?.prefix ?? '',
        item.llpin?.serialNumber ?? '',
        ...item.issues.map((i) => i.message),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [results, activeFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedResults = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredResults.slice(start, start + PAGE_SIZE);
  }, [filteredResults, safePage]);

  // Keep filter/search/page in the URL so results are shareable
  useEffect(() => {
    const params = new URLSearchParams();
    if (activeFilter !== 'all') params.set('filter', activeFilter);
    const q = searchQuery.trim();
    if (q) params.set('q', q);
    if (currentPage > 1) params.set('page', String(currentPage));
    const qs = params.toString();
    window.history.replaceState(
      null,
      '',
      qs ? `${window.location.pathname}?${qs}` : window.location.pathname
    );
  }, [activeFilter, searchQuery, currentPage]);

  const handleFilterChange = (filter: ResultFilter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const runValidation = useCallback(
    async (raw: string, sourceName: string | null = null) => {
      if (!raw.trim()) {
        setInputError('Please enter at least one CIN or LLPIN before checking.');
        return;
      }

      const count = countDetectedEntries(raw);
      if (count === 0) {
        setInputError(
          'No valid entries were detected. Enter identifiers separated by new lines or commas.'
        );
        return;
      }

      const runId = ++validationRunIdRef.current;
      setInputError(null);
      resetResultsState();
      setIsProcessing(true);
      setProgress(0);

      try {
        const processed = await validateBatchChunked(raw, (pct) => {
          if (runId === validationRunIdRef.current) {
            setProgress(pct);
          }
        });
        if (runId !== validationRunIdRef.current) return;

        setResults(processed);
        setActiveSource(sourceName);

        window.setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } finally {
        if (runId === validationRunIdRef.current) {
          setIsProcessing(false);
        }
      }
    },
    [resetResultsState]
  );

  const runCsvValidation = useCallback(
    async (values: string[], fileName: string) => {
      const runId = ++validationRunIdRef.current;
      setInputError(null);
      resetResultsState();
      setIsProcessing(true);
      setProgress(0);

      const entries = values.map((original, index) => ({
        lineNumber: index + 1,
        original,
      }));

      try {
        const processed = await validateEntriesChunked(entries, (pct) => {
          if (runId === validationRunIdRef.current) {
            setProgress(pct);
          }
        });
        if (runId !== validationRunIdRef.current) return;

        setResults(processed);
        setActiveSource(fileName);

        window.setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } finally {
        if (runId === validationRunIdRef.current) {
          setIsProcessing(false);
        }
      }
    },
    [resetResultsState]
  );

  const handleLoadPreset = (values: string[]) => {
    const joined = values.join('\n');
    setInputValue(joined);
    setInputError(null);
    resetResultsState();
  };

  const handleLoadAndRun = (values: string[]) => {
    const joined = values.join('\n');
    setInputValue(joined);
    setInputError(null);
    void runValidation(joined, null);
  };

  const handleNewCsvSelected = () => {
    validationRunIdRef.current += 1;
    setIsProcessing(false);
    setProgress(0);
    setInputValue('');
    setInputError(null);
    resetResultsState();
  };

  const handleImportCsvConfirm = (values: string[], fileName: string) => {
    // Strictly replace input and validate ONLY this CSV file's rows
    setInputValue(values.join('\n'));
    setInputError(null);
    showToast(
      `Checking ${values.length.toLocaleString()} ${values.length === 1 ? 'identifier' : 'identifiers'} from ${fileName}`
    );
    void runCsvValidation(values, fileName);
  };

  const handleClearInput = () => {
    validationRunIdRef.current += 1;
    setIsProcessing(false);
    setProgress(0);
    setInputValue('');
    setInputError(null);
    resetResultsState();
  };

  const clearedSnapshotRef = useRef<{
    results: ValidationResult[];
    source: string | null;
    filter: ResultFilter;
    query: string;
  } | null>(null);

  const handleClearResults = () => {
    if (results && results.length > 0) {
      clearedSnapshotRef.current = {
        results,
        source: activeSource,
        filter: activeFilter,
        query: searchQuery,
      };
    }
    validationRunIdRef.current += 1;
    setIsProcessing(false);
    setProgress(0);
    resetResultsState();
    const clearedCount = results?.length ?? 0;
    showToast(
      clearedCount > 0
        ? `Cleared ${clearedCount.toLocaleString()} result${clearedCount === 1 ? '' : 's'}`
        : 'Results cleared',
      {
        label: 'Undo',
        run: () => {
          const snapshot = clearedSnapshotRef.current;
          if (!snapshot) return;
          clearedSnapshotRef.current = null;
          setResults(snapshot.results);
          setActiveSource(snapshot.source);
          setActiveFilter(snapshot.filter);
          setSearchQuery(snapshot.query);
          setCurrentPage(1);
        },
      }
    );
  };

  const handleCopyRow = async (item: ValidationResult) => {
    const valueToCopy = item.normalized || item.original;
    const ok = await copyTextToClipboard(valueToCopy);
    if (ok) {
      setCopiedId(item.id);
      showToast(`Copied ${valueToCopy}`);
      window.setTimeout(() => {
        setCopiedId((current) => (current === item.id ? null : current));
      }, 1500);
    } else {
      showToast('Copy unavailable in this browser context.');
    }
  };

  const handleCopyAll = async () => {
    if (filteredResults.length === 0) return;
    const tsv = formatResultsAsTsv(filteredResults);
    const ok = await copyTextToClipboard(tsv);
    if (ok) {
      setCopiedAll(true);
      showToast(
        `Copied ${filteredResults.length.toLocaleString()} result${filteredResults.length === 1 ? '' : 's'} as tab-separated rows`
      );
      window.setTimeout(() => setCopiedAll(false), 1800);
    } else {
      showToast('Copy unavailable in this browser context.');
    }
  };

  const handleCopyDrawerIdentifier = async (item: ValidationResult) => {
    const ok = await copyTextToClipboard(item.normalized || item.original);
    if (ok) {
      setCopiedDrawerId(true);
      showToast('Identifier copied to clipboard');
      window.setTimeout(() => setCopiedDrawerId(false), 1600);
    }
  };

  const handleCopyDrawerSummary = async (item: ValidationResult) => {
    const ok = await copyTextToClipboard(formatSingleResultForCopy(item));
    if (ok) {
      setCopiedDrawerSummary(true);
      showToast('Decoded summary copied to clipboard');
      window.setTimeout(() => setCopiedDrawerSummary(false), 1600);
    }
  };

  const handleExportCsv = () => {
    if (filteredResults.length === 0) return;
    downloadResultsCsv(filteredResults, activeSource);
    showToast(
      `Exported ${filteredResults.length.toLocaleString()} row${filteredResults.length === 1 ? '' : 's'} to CSV`
    );
  };

  return (
    <div
      id="checker"
      className="flex min-h-screen flex-col scroll-mt-16 bg-[#FAF8FF] text-[#221A35]"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[7px] focus:bg-[#3B1E6E] focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <Header />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-6 pb-8 sm:px-6 sm:pt-8 lg:px-8"
      >
        <Breadcrumb />

        {/* Page Title */}
        <header className="mb-6 sm:mb-8">
          <h1 className="text-[28px] sm:text-[34px] font-bold leading-[1.2] tracking-[-0.02em] text-[#3B1E6E] [text-wrap:balance]">
            CIN &amp; LLPIN Checker
          </h1>
          <p className="mt-2 max-w-[680px] text-[15px] sm:text-[16px] font-medium leading-[1.5] text-[#221A35]">
            Decode and validate Indian Corporate Identity Numbers and LLP Identification Numbers instantly.
          </p>
          <p className="mt-1.5 max-w-[680px] text-[14px] leading-[1.6] text-[#625877]">
            Paste identifiers manually or import a CSV file to review their structure, decode encoded company information, and catch formatting errors all at once.
          </p>
        </header>

        {/* Input Workspace */}
        <div className="space-y-6">
          <InputWorkspace
            value={inputValue}
            onChange={(next) => {
              setInputValue(next);
              setActiveSource(null);
              if (inputError && next.trim()) {
                setInputError(null);
              }
            }}
            onSubmit={() => void runValidation(inputValue, activeSource)}
            onClear={handleClearInput}
            onLoadPreset={handleLoadPreset}
            onNewCsvSelected={handleNewCsvSelected}
            onImportCsvConfirm={handleImportCsvConfirm}
            detectedCount={detectedCount}
            isProcessing={isProcessing}
            progress={progress}
            inputError={inputError}
          />

          {/* Results Area */}
          <div ref={resultsRef} className="scroll-mt-20 space-y-4">
            {results && summary ? (
              <div className="animate-fade-in space-y-4">
                {activeSource && (
                  <div className="flex items-center gap-2 text-[13px] font-medium text-[#625877]">
                    <FileSpreadsheet
                      className="h-4 w-4 text-[#7C3AED] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      Showing results for:{' '}
                      <span className="font-semibold text-[#3B1E6E]">{activeSource}</span>
                    </span>
                  </div>
                )}

                <SummaryStrip
                  summary={summary}
                  activeFilter={activeFilter}
                  onSelectFilter={handleFilterChange}
                />

                <div>
                  <ResultsToolbar
                    summary={summary}
                    activeFilter={activeFilter}
                    onFilterChange={handleFilterChange}
                    searchQuery={searchQuery}
                    onSearchChange={handleSearchChange}
                    onCopyAll={() => void handleCopyAll()}
                    copiedAll={copiedAll}
                    onExportCsv={handleExportCsv}
                    onClearResults={handleClearResults}
                    filteredCount={filteredResults.length}
                  />

                  {filteredResults.length === 0 ? (
                    <div className="rounded-b-[10px] border border-[#E5E0F2] bg-white px-5 py-12 text-center">
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[7px] bg-[#F3F0FF] text-[#625877]">
                        <SearchX className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-3 text-[15px] font-semibold text-[#221A35]">
                        No matching identifiers
                      </h3>
                      <p className="mt-1 text-[13px] text-[#625877]">
                        Adjust your search query or switch back to the All filter.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          handleFilterChange('all');
                          handleSearchChange('');
                        }}
                        className="mt-4 inline-flex h-9 items-center justify-center rounded-[6px] border border-[#D0C6EA] bg-white px-3.5 text-[13px] font-medium text-[#3B1E6E] transition-colors hover:bg-[#FAF8FF]"
                      >
                        Reset filters
                      </button>
                    </div>
                  ) : (
                    <>
                      <ResultsTable
                        results={paginatedResults}
                        copiedId={copiedId}
                        onCopy={(item) => void handleCopyRow(item)}
                        onSelect={(item) => {
                          setCopiedDrawerId(false);
                          setCopiedDrawerSummary(false);
                          setSelectedResult(item);
                        }}
                      />

                      <ResultsCards
                        results={paginatedResults}
                        copiedId={copiedId}
                        onCopy={(item) => void handleCopyRow(item)}
                        onSelect={(item) => {
                          setCopiedDrawerId(false);
                          setCopiedDrawerSummary(false);
                          setSelectedResult(item);
                        }}
                      />

                      {/* Table footer & pagination */}
                      <div className="flex flex-col gap-3 rounded-b-[10px] border border-t-0 border-[#E5E0F2] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <p className="text-[12px] text-[#625877]">
                          Format checks only. Structural validity does not confirm active registration on official records.
                        </p>

                        {totalPages > 1 && (
                          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                            <span className="text-[12px] font-medium text-[#625877] tabular-nums">
                              Page {safePage} of {totalPages}
                            </span>
                            <button
                              type="button"
                              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                              disabled={safePage === 1}
                              aria-label="Previous page"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#D0C6EA] bg-white text-[#3B1E6E] transition-colors hover:bg-[#FAF8FF] disabled:opacity-40"
                            >
                              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setCurrentPage((p) => Math.min(totalPages, p + 1))
                              }
                              disabled={safePage === totalPages}
                              aria-label="Next page"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#D0C6EA] bg-white text-[#3B1E6E] transition-colors hover:bg-[#FAF8FF] disabled:opacity-40"
                            >
                              <ChevronRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <EmptyState onLoadAndRun={handleLoadAndRun} />
            )}
          </div>

          {/* Reference Guide */}
          <div className="pt-2">
            <ReferenceGuide />
          </div>
        </div>
      </main>

      <Footer />

      {/* Detailed Structure Drawer */}
      <DetailDrawer
        result={selectedResult}
        onClose={() => setSelectedResult(null)}
        onCopyIdentifier={(item) => void handleCopyDrawerIdentifier(item)}
        onCopySummary={(item) => void handleCopyDrawerSummary(item)}
        copiedIdentifier={copiedDrawerId}
        copiedSummary={copiedDrawerSummary}
      />

      {/* Subtle Copy / Export Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-in fixed bottom-5 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-[7px] border border-[#5B21B6] bg-[#3B1E6E] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg"
        >
          <span className="truncate">{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action?.run();
                setToast(null);
              }}
              className="shrink-0 rounded-[5px] border border-white/40 px-2 py-0.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/15"
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
