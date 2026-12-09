'use client';

import React, { useId, useState } from 'react';

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultTabId?: string;
  value?: string;
  onValueChange?: (id: string) => void;
  ariaLabel?: string;
}

export function Tabs({
  items,
  defaultTabId,
  value,
  onValueChange,
  ariaLabel = 'Section tabs',
}: TabsProps) {
  const baseId = useId();
  const [internalActive, setInternalActive] = useState<string>(
    defaultTabId ?? items[0]?.id ?? ''
  );

  const activeId = value ?? internalActive;
  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  const selectTab = (id: string) => {
    if (value === undefined) {
      setInternalActive(id);
    }
    onValueChange?.(id);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (items.length === 0) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectTab(items[(index + 1) % items.length].id);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectTab(items[(index - 1 + items.length) % items.length].id);
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectTab(items[0].id);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectTab(items[items.length - 1].id);
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex items-center gap-1 border-b border-border overflow-x-auto"
      >
        {items.map((item, idx) => {
          const isSelected = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              id={`${baseId}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => selectTab(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`min-h-11 px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                isSelected
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted hover:text-foreground hover:border-border'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {activeItem ? (
        <div
          id={`${baseId}-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
