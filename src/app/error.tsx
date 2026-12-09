'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('App error boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-dvh bg-background text-foreground flex items-center justify-center p-6">
      <div className="max-w-md w-full border border-border rounded-theme-sm bg-surface p-6 text-center flex flex-col items-center gap-4">
        <h2 className="font-heading text-2xl font-medium text-foreground">
          Something went wrong
        </h2>
        <p className="text-sm text-muted">
          An unexpected error occurred. You can retry or return to the home page.
        </p>
        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => reset()}
            className="h-9 px-4 bg-primary text-primary-foreground rounded-theme-btn inline-flex items-center gap-2 text-xs uppercase tracking-wider font-medium cursor-pointer hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="h-9 px-4 border border-border text-foreground rounded-theme-btn inline-flex items-center text-xs uppercase tracking-wider font-medium hover:bg-surface-alt transition-colors"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
