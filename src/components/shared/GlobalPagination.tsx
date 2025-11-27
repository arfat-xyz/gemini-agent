"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface GlobalPaginationProps {
  currentPage?: number;
  totalPages: number;
  limit?: number;
  limits?: number[];
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  updateUrl?: boolean;
}

const GlobalPagination: React.FC<GlobalPaginationProps> = ({
  currentPage,
  totalPages,
  limit,
  limits = [10, 25, 50, 100],
  onPageChange,
  onLimitChange,
  updateUrl = true,
}) => {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);

  // Internal fallback state
  const [internalPage, setInternalPage] = useState(currentPage ?? 1);
  const [internalLimit, setInternalLimit] = useState(limit ?? limits[0]);

  const activePage = onPageChange ? currentPage! : internalPage;
  const activeLimit = onLimitChange ? limit! : internalLimit;

  useEffect(() => {
    setMounted(true);
  }, []);

  // 🔥 Update URL & Refresh Server Component
  useEffect(() => {
    if (!mounted || !updateUrl) return;

    const url = new URL(window.location.href);
    url.searchParams.set("page", activePage.toString());
    url.searchParams.set("limit", activeLimit.toString());

    router.push(url.toString());
    router.refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePage, activeLimit, updateUrl, mounted]);

  const handleLimitChange = (value: string) => {
    const newLimit = parseInt(value, 10);

    if (onLimitChange) onLimitChange(newLimit);
    else setInternalLimit(newLimit);

    // reset to page 1 when limit changes
    if (onPageChange) onPageChange(1);
    else setInternalPage(1);
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;

    if (onPageChange) onPageChange(page);
    else setInternalPage(page);
  };

  // Page numbers logic
  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    const maxVisible = 7;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (activePage <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i);
      pages.push("ellipsis", totalPages);
    } else if (activePage >= totalPages - 3) {
      pages.push(1, "ellipsis");
      for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1, "ellipsis");
      for (let i = activePage - 1; i <= activePage + 1; i++) pages.push(i);
      pages.push("ellipsis", totalPages);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="flex w-full flex-col items-center justify-between gap-4 sm:flex-row">
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              onClick={() => handlePageChange(activePage - 1)}
              className={
                activePage === 1
                  ? "pointer-events-none opacity-50"
                  : "cursor-pointer"
              }
            />
          </PaginationItem>

          {pageNumbers.map((page, index) =>
            page === "ellipsis" ? (
              <PaginationItem key={`ellipsis-${index}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={page}>
                <PaginationLink
                  onClick={() => handlePageChange(page)}
                  isActive={activePage === page}
                  className="cursor-pointer"
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ),
          )}

          <PaginationItem>
            <PaginationNext
              onClick={() => handlePageChange(activePage + 1)}
              className={
                activePage === totalPages
                  ? "pointer-events-none opacity-50"
                  : "cursor-pointer"
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>

      <Select value={activeLimit.toString()} onValueChange={handleLimitChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Items per page" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {limits.map(option => (
              <SelectItem key={option} value={option.toString()}>
                {option} per page
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
};

export default GlobalPagination;
