import { memo } from "react";
import { ArrowDownIcon } from "../ui/icons";

interface PaginationProps {
  currentPage: number;
  lastPage: number;
  onPageChange: (page: number) => Promise<void>;
  className?: string;
}

const Pagination = ({
  currentPage,
  lastPage,
  onPageChange,
  className = "",
}: PaginationProps) => {
  const handlePageChange = async (page: number) => {
    if (page >= 1 && page <= lastPage && page !== currentPage) {
      await onPageChange(page);
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(lastPage, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    pages.push(
      <button
        key="prev"
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`px-3 py-1 rounded-md ${
          currentPage === 1
            ? "text-gray-400 cursor-not-allowed"
            : "text-gray-700 hover:bg-gray-100"
        }`}
      >
        <div className="rotate-90">
          <ArrowDownIcon />
        </div>
      </button>
    );

    if (startPage > 1) {
      pages.push(
        <button
          key={1}
          onClick={() => handlePageChange(1)}
          className={`px-3 py-1 rounded-md ${
            1 === currentPage
              ? "bg-[#cacaca] text-white"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          1
        </button>
      );
      if (startPage > 2) {
        pages.push(
          <span key="ellipsis-start" className="px-2 py-1">
            ...
          </span>
        );
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 py-1 rounded-md ${
            i === currentPage
              ? "bg-[#cacaca] text-white"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          {i}
        </button>
      );
    }

    if (endPage < lastPage) {
      if (endPage < lastPage - 1) {
        pages.push(
          <span key="ellipsis-end" className="px-2 py-1">
            ...
          </span>
        );
      }
      pages.push(
        <button
          key={lastPage}
          onClick={() => handlePageChange(lastPage)}
          className={`px-3 py-1 rounded-md ${
            lastPage === currentPage
              ? "bg-[#cacaca] text-white"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          {lastPage}
        </button>
      );
    }

    pages.push(
      <button
        key="next"
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage >= lastPage}
        className={`px-3 py-1 rounded-md ${
          currentPage >= lastPage
            ? "text-gray-400 cursor-not-allowed"
            : "text-gray-700 hover:bg-gray-100"
        }`}
      >
        <div className="-rotate-90">
          <ArrowDownIcon />
        </div>
      </button>
    );
    return pages.length > 2 ? pages : <div></div>;
  };

  return (
    <div
      className={`flex items-center justify-center dir-ltr space-x-1 ${className}`}
    >
      {renderPageNumbers()}
    </div>
  );
};

export default memo(Pagination);
