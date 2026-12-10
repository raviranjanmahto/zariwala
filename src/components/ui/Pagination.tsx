'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { DropdownSelect } from '@/components/ui/DropdownSelect';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  ariaLabel?: string;
}

function buildPageList(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  ariaLabel,
}: PaginationProps) {
  const t = useTranslations('common');

  if (totalPages <= 1) return null;

  const pages = buildPageList(currentPage, totalPages);

  return (
    <nav
      aria-label={ariaLabel || t('paginationLabel')}
      className="flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage <= 1}
        aria-label={t('previousPage')}
        className="h-9 px-3 text-xs font-medium inline-flex items-center gap-1 rounded-theme-btn border border-border bg-surface text-foreground hover:bg-surface-alt transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{t('previousPage')}</span>
      </button>

      <div className="sm:hidden w-24">
        <DropdownSelect
          placement="top"
          ariaLabel={ariaLabel || t('paginationLabel')}
          value={String(currentPage)}
          onChange={(val) => onPageChange(Number(val))}
          options={Array.from({ length: totalPages }, (_, idx) => {
            const p = idx + 1;
            return { value: String(p), label: `${p} / ${totalPages}` };
          })}
        />
      </div>

      <div className="hidden sm:flex items-center gap-1 tabular-nums">
        {pages.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              className="h-9 min-w-8 inline-flex items-center justify-center text-xs text-muted"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => onPageChange(entry)}
              aria-current={entry === currentPage ? 'page' : undefined}
              className={`h-9 min-w-9 px-2.5 text-xs font-medium rounded-theme-btn border transition-colors cursor-pointer ${
                entry === currentPage
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-surface text-foreground border-border hover:bg-surface-alt'
              }`}
            >
              {entry}
            </button>
          )
        )}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage >= totalPages}
        aria-label={t('nextPage')}
        className="h-9 px-3 text-xs font-medium inline-flex items-center gap-1 rounded-theme-btn border border-border bg-surface text-foreground hover:bg-surface-alt transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
      >
        <span className="hidden sm:inline">{t('nextPage')}</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
