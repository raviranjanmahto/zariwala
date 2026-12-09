'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
}

export interface DropdownSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placement?: 'top' | 'bottom';
  variant?: 'default' | 'ghost';
  ariaLabel?: string;
  className?: string;
}

export function DropdownSelect({
  id,
  value,
  onChange,
  options,
  placement = 'bottom',
  variant = 'default',
  ariaLabel,
  className = '',
}: DropdownSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const triggerId = id ?? generatedId;

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];
  const positionClass =
    placement === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5';

  return (
    <div ref={containerRef} className={`relative w-full ${className}`.trim()}>
      <button
        id={triggerId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`h-9 w-full flex items-center justify-between gap-2 text-xs font-medium transition-colors cursor-pointer ${
          variant === 'ghost'
            ? 'px-1 bg-transparent text-foreground border-b border-border hover:border-primary rounded-none'
            : 'px-3 bg-surface text-foreground border border-border hover:border-primary rounded-theme-sm'
        }`}
      >
        <span className="truncate">{selectedOption?.label ?? value}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <ul
          role="listbox"
          aria-labelledby={triggerId}
          className={`absolute ${positionClass} left-0 right-0 w-full z-40 bg-surface border border-border rounded-theme-sm py-1 max-h-56 overflow-y-auto shadow-theme-elevated`}
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left text-xs transition-colors cursor-pointer truncate ${
                    selected
                      ? 'bg-primary text-primary-foreground font-medium'
                      : 'text-foreground hover:bg-surface-alt'
                  }`}
                >
                  {opt.label}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
