'use client';

import React from 'react';
import { Stack } from '@/components/layout/primitives';

export interface FieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
}: FieldProps) {
  return (
    <Stack gap="xs">
      <label
        htmlFor={htmlFor}
        className="text-sm font-medium text-foreground flex items-center gap-1"
      >
        <span>{label}</span>
        {required ? <span className="text-danger" aria-hidden="true">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </Stack>
  );
}

const CONTROL_BASE =
  'w-full h-9 px-3 text-sm bg-surface text-foreground border border-border rounded-theme-sm placeholder:text-muted/70 transition-colors duration-150 focus:border-primary focus:outline-none disabled:opacity-50';

export function Input({
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${CONTROL_BASE} ${className}`.trim()} {...props} />;
}

export function Select({
  className = '',
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${CONTROL_BASE} cursor-pointer ${className}`.trim()} {...props}>
      {children}
    </select>
  );
}

export function Textarea({
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`${CONTROL_BASE} min-h-24 py-3 ${className}`.trim()}
      {...props}
    />
  );
}
