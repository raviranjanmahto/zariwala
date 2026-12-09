'use client';

import React from 'react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-background text-foreground flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-border rounded-theme-sm bg-surface p-6 text-center flex flex-col items-center gap-4">
          <h2 className="font-heading text-2xl font-medium text-foreground">
            Something went wrong
          </h2>
          <p className="text-sm text-muted">
            Please reload the page to continue.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="h-9 px-4 bg-primary text-primary-foreground rounded-theme-btn text-xs uppercase tracking-wider font-medium cursor-pointer"
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
