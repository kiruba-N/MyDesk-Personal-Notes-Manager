
import { ChevronLeft, ChevronRight } from "lucide-react";

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  startItem,
  endItem,
  totalItems,
  itemLabel = "items",
}) {
  const changePage = (page) => {
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3">
      {/* Displayed Item Information */}
      <p className="text-sm text-[#64748B]">
        Showing{" "}
        <span className="font-medium text-[#334155]">
          {startItem}
        </span>
        {" "}to{" "}
        <span className="font-medium text-[#334155]">
          {endItem}
        </span>
        {" "}of{" "}
        <span className="font-medium text-[#334155]">
          {totalItems}
        </span>
        {" "}{itemLabel}
      </p>

      {/* Pagination Controls */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {/* Previous Button */}
        <button
          type="button"
          onClick={() => changePage(currentPage - 1)}
          disabled={currentPage === 1}
          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={16} />
          Previous
        </button>

        {/* Page Numbers */}
        {Array.from(
          { length: totalPages },
          (_, index) => index + 1
        ).map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => changePage(page)}
            aria-current={
              currentPage === page ? "page" : undefined
            }
            className={`h-9 min-w-9 rounded-lg border px-3 text-sm font-medium transition-colors ${
              currentPage === page
                ? "border-[#2563EB] bg-[#2563EB] text-white"
                : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
            }`}
          >
            {page}
          </button>
        ))}

        {/* Next Button */}
        <button
          type="button"
          onClick={() => changePage(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default Pagination;
