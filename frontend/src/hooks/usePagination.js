import { useMemo, useState } from "react";

export default function usePagination(items, itemsPerPage = 10) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(
    1,
    Math.ceil(items.length / itemsPerPage)
  );

  // Clamp during render so filter or deletion changes never require an effect
  const safePage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const startIndex = (safePage - 1) * itemsPerPage;
    return items.slice(startIndex, startIndex + itemsPerPage);
  }, [items, safePage, itemsPerPage]);

  const startItem =
    items.length === 0 ? 0 : (safePage - 1) * itemsPerPage + 1;
  const endItem = Math.min(safePage * itemsPerPage, items.length);

  return {
    currentPage: safePage,
    setCurrentPage,
    resetPage: () => setCurrentPage(1),
    totalPages,
    paginatedItems,
    startItem,
    endItem,
  };
}

