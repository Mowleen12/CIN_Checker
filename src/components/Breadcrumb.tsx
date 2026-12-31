export function Breadcrumb() {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-[13px] font-medium text-[#625877]">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <li>Free Tools</li>
        <li aria-hidden="true" className="text-[#D0C6EA]">
          /
        </li>
        <li className="text-[#3B1E6E]" aria-current="page">
          CIN &amp; LLPIN Checker
        </li>
      </ol>
    </nav>
  );
}
