import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "../components/ui/pagination";

type Props = {
  page: number;
  totalPages: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (newLimit: number) => void;
};

const LIMIT_OPTIONS = [5, 10, 15, 20, 50];

export default function AppPagination({
  page,
  totalPages,
  limit,
  onPageChange,
  onLimitChange,
}: Props) {
  const generatePages = () => {
    const pages: (number | "...")[] = [];

    if (totalPages <= 7) {
      return Array.from({ length: totalPages || 1 }, (_, i) => i + 1);
    }

    pages.push(1);
    if (page > 4) pages.push("...");
    const start = Math.max(2, page - 2);
    const end = Math.min(totalPages - 1, page + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    if (page < totalPages - 3) pages.push("...");
    pages.push(totalPages);

    return pages;
  };

  const pages = generatePages();
  const isFirstPage = page === 1;
  const isLastPage = page === totalPages;

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm px-6 py-3 flex items-center justify-between">
      {/* Left - Page Info */}
      <div className="text-sm text-slate-500">
        Page <span className="font-semibold text-slate-700">{page}</span> of{" "}
        <span className="font-semibold text-slate-700">{totalPages}</span>
      </div>

      {/* Center - Pagination */}
      <Pagination>
        <PaginationContent className="gap-1">
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (!isFirstPage) onPageChange(page - 1);
              }}
              className={`text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors
                ${isFirstPage ? "opacity-40 pointer-events-none" : ""}`}
            />
          </PaginationItem>

          {pages.map((p, idx) => (
            <PaginationItem key={idx}>
              {p === "..." ? (
                <span className="px-3 text-slate-400">…</span>
              ) : (
                <PaginationLink
                  href="#"
                  isActive={p === page}
                  onClick={(e) => {
                    e.preventDefault();
                    if (p !== page) onPageChange(p as number);
                  }}
                  className={`relative px-4 py-2 text-sm font-medium rounded-md transition-all
                    ${p === page
                      ? "text-emerald-600 font-semibold bg-emerald-50"
                      : "text-slate-600 hover:bg-slate-100"
                    }`}
                >
                  {p === page && (
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  )}
                  {p}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}

          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (!isLastPage) onPageChange(page + 1);
              }}
              className={`text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors
                ${isLastPage ? "opacity-40 pointer-events-none" : ""}`}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>

      {/* Right Side - Rows per page Dropdown */}
      <div className="flex items-center gap-2 text-sm text-slate-600">
        <span>Show</span>
        <select
          value={limit}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          className="border border-slate-300 rounded-md px-3 py-1.5 text-slate-700 font-medium focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          {LIMIT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <span>per page</span>
      </div>
    </div>
  );
}