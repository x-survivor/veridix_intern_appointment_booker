"use client";

import type { Dispatch, SetStateAction } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/shared/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { cn } from "@/shared/lib/utils";

export type TablePaginationFooterProps = {
  total: number;
  currentPage: number;
  pageLimit: number;
  setPageLimit: Dispatch<SetStateAction<number>>;
  refetch: (page?: number, limit?: number) => Promise<void>;
  itemLabel?: string;
};

const ROW_LIMIT_OPTIONS = [10, 20, 50, 100] as const;

const TablePaginationFooter = ({
  total,
  currentPage,
  pageLimit,
  setPageLimit,
  refetch,
  itemLabel = "items",
}: TablePaginationFooterProps) => {
  const totalPages = total > 0 ? Math.ceil(total / pageLimit) : 0;
  const hasMultiplePages = totalPages > 1;

  const visiblePages = 5;
  const startPage =
    totalPages > 0
      ? Math.max(1, Math.min(currentPage - 2, totalPages - visiblePages + 1))
      : 1;
  const endPage =
    totalPages > 0 ? Math.min(totalPages, startPage + visiblePages - 1) : 0;
  const pageNumbers =
    endPage >= startPage
      ? Array.from(
          { length: endPage - startPage + 1 },
          (_, index) => startPage + index,
        )
      : [];

  const isFirstPage = currentPage <= 1 || totalPages === 0;
  const isLastPage = totalPages === 0 || currentPage >= totalPages;

  const rangeStart = total === 0 ? 0 : (currentPage - 1) * pageLimit + 1;
  const rangeEnd = total === 0 ? 0 : Math.min(currentPage * pageLimit, total);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    void refetch(page, pageLimit);
  };

  return (
    <footer className="flex shrink-0 flex-col items-center justify-between gap-3 border-t border-border bg-sidebar px-6 py-3 sm:flex-row">
      <p className="whitespace-nowrap text-xs text-muted-foreground">
        {total > 0
          ? `Showing ${rangeStart}-${rangeEnd} of ${total} ${itemLabel}`
          : `No ${itemLabel}`}
      </p>

      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              aria-disabled={isFirstPage}
              tabIndex={isFirstPage ? -1 : undefined}
              className={cn(
                "rounded-md",
                isFirstPage
                  ? "pointer-events-none opacity-50"
                  : "cursor-pointer",
              )}
              onClick={(event) => {
                event.preventDefault();
                if (!isFirstPage) handlePageChange(currentPage - 1);
              }}
            />
          </PaginationItem>

          {startPage > 1 && (
            <>
              <PaginationItem>
                <PaginationLink
                  href="#"
                  isActive={currentPage === 1}
                  className="cursor-pointer rounded-md"
                  onClick={(event) => {
                    event.preventDefault();
                    handlePageChange(1);
                  }}
                >
                  1
                </PaginationLink>
              </PaginationItem>
              {startPage > 2 && (
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
              )}
            </>
          )}

          {pageNumbers.map((page) => (
            <PaginationItem key={page}>
              <PaginationLink
                href="#"
                isActive={currentPage === page}
                className={cn(
                  "cursor-pointer rounded-md",
                  currentPage === page &&
                    "border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground",
                )}
                onClick={(event) => {
                  event.preventDefault();
                  handlePageChange(page);
                }}
              >
                {page}
              </PaginationLink>
            </PaginationItem>
          ))}

          {endPage < totalPages && (
            <>
              {endPage < totalPages - 1 && (
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
              )}
              <PaginationItem>
                <PaginationLink
                  href="#"
                  isActive={currentPage === totalPages}
                  className="cursor-pointer rounded-md"
                  onClick={(event) => {
                    event.preventDefault();
                    handlePageChange(totalPages);
                  }}
                >
                  {totalPages}
                </PaginationLink>
              </PaginationItem>
            </>
          )}

          <PaginationItem>
            <PaginationNext
              href="#"
              aria-disabled={isLastPage}
              tabIndex={isLastPage ? -1 : undefined}
              className={cn(
                "rounded-md",
                isLastPage
                  ? "pointer-events-none opacity-50"
                  : "cursor-pointer",
              )}
              onClick={(event) => {
                event.preventDefault();
                if (!isLastPage) handlePageChange(currentPage + 1);
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>

      <div className="flex items-center gap-2 whitespace-nowrap">
        <span className="text-xs text-muted-foreground">Rows per page</span>
        <Select
          value={String(pageLimit)}
          disabled={!hasMultiplePages}
          onValueChange={(value) => {
            if (value !== null) {
              setPageLimit(Number(value));
            }
          }}
        >
          <SelectTrigger
            size="sm"
            aria-label="Rows per page"
            className="w-20 rounded-md border border-input px-2.5"
          >
            <SelectValue placeholder="Rows" />
          </SelectTrigger>
          <SelectContent align="end" className="w-20 rounded-md">
            {ROW_LIMIT_OPTIONS.map((option) => (
              <SelectItem
                key={option}
                value={String(option)}
                className="cursor-pointer"
              >
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </footer>
  );
};

export { TablePaginationFooter };
