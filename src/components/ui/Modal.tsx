'use client';

import React, { useEffect, useId } from 'react';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Stack } from '@/components/layout/primitives';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  mobileSheet?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const SIZE_CLASS_MAP: Record<'sm' | 'md' | 'lg' | 'xl', string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
};

export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  mobileSheet = false,
  footer,
  children,
}: ModalProps) {
  const t = useTranslations('common');
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-center bg-foreground/50 ${
        mobileSheet ? 'items-end sm:items-center p-0 sm:p-4' : 'items-center p-4'
      }`}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={`w-full ${SIZE_CLASS_MAP[size]} theme-card bg-surface shadow-theme-elevated overflow-y-auto ${
          mobileSheet
            ? 'max-h-dvh rounded-b-none sm:rounded-b-theme-md'
            : 'max-h-full'
        }`}
      >
        <div className="sticky top-0 z-10 bg-surface border-b border-border">
          {mobileSheet ? (
            <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-border" />
            </div>
          ) : null}
          <div className="flex items-start justify-between gap-4 p-4 sm:p-6">
            <Stack gap="xs">
              <h3 id={titleId} className="text-foreground">
                {title}
              </h3>
              {description ? (
                <p id={descriptionId} className="text-sm text-muted">
                  {description}
                </p>
              ) : null}
            </Stack>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('closeModal')}
              className="h-9 w-9 inline-flex items-center justify-center rounded-theme-sm text-muted hover:text-foreground hover:bg-surface-alt transition-colors cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-6">{children}</div>

        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-3 px-6 py-4 border-t border-border bg-surface-alt">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
