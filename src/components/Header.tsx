export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E0F2] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <a
          href="#checker"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[#3B1E6E] transition-opacity hover:opacity-90"
          aria-label="FileSure CIN and LLPIN Checker"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="6" fill="#7C3AED" />
            <path
              d="M8.5 7.5H16.2L19.5 10.8V20.5H8.5V7.5Z"
              fill="#FFFFFF"
              fillOpacity="0.18"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M15.8 7.5V11.2H19.5"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M11 15.6L13.1 17.7L17.2 13.4"
              stroke="#EDE9FE"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[19px] font-bold tracking-[-0.02em] text-[#3B1E6E]">
            File<span className="text-[#7C3AED]">Sure</span>
          </span>
        </a>

        <nav aria-label="Primary navigation" className="flex items-center gap-6">
          <a
            href="#checker"
            className="whitespace-nowrap shrink-0 py-1 text-[14px] font-medium text-[#3B1E6E] border-b-2 border-[#7C3AED] transition-colors"
          >
            Checker
          </a>
          <a
            href="#reference"
            className="whitespace-nowrap shrink-0 py-1 text-[14px] font-medium text-[#625877] border-b-2 border-transparent hover:text-[#3B1E6E] transition-colors"
          >
            Format Reference
          </a>
        </nav>
      </div>
    </header>
  );
}
