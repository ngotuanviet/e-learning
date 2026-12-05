'use client';

import { IconArrowLeft, IconArrowRight } from '@/components/icon';
import { commonClassNames } from '@/constants';
import useQueryString from '@/hooks/useQueryString';
import { cn } from 'cn';
import React from 'react';

interface PaginationProps {
  total: number;
  pageSize?: number;
}

const Pagination = ({ total, pageSize = 10 }: PaginationProps) => {
  const { currentPage, handleChangePage } = useQueryString();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | string)[] = [1];
    if (currentPage > 3) pages.push('...');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
  };

  if (total <= 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
      <span className="text-sm text-slate-500">
        Trang <strong className="text-foreground">{currentPage}</strong> / {totalPages} ({total} mục)
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isFirstPage}
          aria-label="Trang trước"
          className={cn(
            commonClassNames.paginationButton,
            isFirstPage ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
          )}
          onClick={() => handleChangePage(currentPage - 1)}
        >
          <IconArrowLeft className="size-4" />
        </button>

        {getPageNumbers().map((item, idx) =>
          typeof item === 'number' ? (
            <button
              key={item}
              type="button"
              onClick={() => handleChangePage(item)}
              className={cn(
                commonClassNames.paginationButton,
                'cursor-pointer text-sm font-semibold',
                item === currentPage &&
                  'bg-primary text-white border-primary hover:text-white'
              )}
            >
              {item}
            </button>
          ) : (
            <span key={`dots-${idx}`} className="px-2 text-slate-400">
              {item}
            </span>
          )
        )}

        <button
          type="button"
          disabled={isLastPage}
          aria-label="Trang sau"
          className={cn(
            commonClassNames.paginationButton,
            isLastPage ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
          )}
          onClick={() => handleChangePage(currentPage + 1)}
        >
          <IconArrowRight className="size-4" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
