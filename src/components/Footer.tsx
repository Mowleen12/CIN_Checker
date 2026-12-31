export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t border-[#E5E0F2] bg-white">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-[680px]">
          <div className="text-[15px] font-bold tracking-[-0.01em] text-[#3B1E6E]">
            File<span className="text-[#7C3AED]">Sure</span>
          </div>
          <p className="mt-2 text-[13px] leading-[1.6] text-[#625877]">
            Standalone structural validator and decoder for Indian CIN and LLPIN identifiers.
            All entries and imported CSV files are processed locally inside your browser and are
            never uploaded to a server.
          </p>
        </div>

        <div className="mt-6 border-t border-[#E5E0F2] pt-4 text-[12px] text-[#8F85A3]">
          © {year} FileSure CIN &amp; LLPIN Checker. Format validation only.
        </div>
      </div>
    </footer>
  );
}
