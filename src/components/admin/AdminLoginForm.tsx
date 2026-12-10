'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Stack } from '@/components/layout/primitives';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/FormControls';
import { loginSchema } from '@/lib/validation';

export function AdminLoginForm({
  shopName,
  dbConfigured,
}: {
  shopName: string;
  dbConfigured: boolean;
}) {
  const t = useTranslations('admin.login');
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextFieldErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'email' && !nextFieldErrors.email) nextFieldErrors.email = issue.message;
        if (key === 'password' && !nextFieldErrors.password) nextFieldErrors.password = issue.message;
      }
      setFieldErrors(nextFieldErrors);
      return;
    }

    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email: parsed.data.email,
        password: parsed.data.password,
        redirect: false,
      });

      if (result?.error) {
        const msg = result.error.includes('RATE_LIMITED')
          ? t('rateLimitedError')
          : t('invalidCredentialsError');
        setError(msg);
        showToast(msg, 'error');
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const nextParam = params.get('next') || '';
      const safeTarget =
        nextParam.startsWith('/admin') &&
        !nextParam.startsWith('//') &&
        nextParam !== '/admin/login'
          ? nextParam
          : '/admin/dashboard';
      window.location.assign(safeTarget);
    } catch {
      const msg = t('genericError');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <Stack gap="lg">
        <Stack gap="xs">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="h-9 w-9 rounded-full border border-border bg-surface-alt text-primary flex items-center justify-center shrink-0">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="type-eyebrow text-accent">{shopName}</span>
          </div>
          <h1 className="type-h2 text-foreground">{t('title')}</h1>
          <p className="text-sm text-muted">{t('subtitle', { shopName })}</p>
        </Stack>

        {!dbConfigured ? (
          <div className="p-3.5 rounded-theme-sm bg-surface-alt border border-warning text-xs text-foreground">
            <p className="font-semibold text-warning mb-1">{t('dbRequiredTitle')}</p>
            <p className="text-muted">{t('dbRequiredDesc')}</p>
          </div>
        ) : null}

        <form noValidate onSubmit={handleSubmit} className="py-5 border-y border-border">
          <Stack gap="md">
            <Field label={t('emailLabel')} htmlFor="admin-email" error={fieldErrors.email} required>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email || error) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    setError('');
                  }
                }}
                placeholder={t('emailPlaceholder')}
              />
            </Field>

            <Field label={t('passwordLabel')} htmlFor="admin-password" error={fieldErrors.password} required>
              <div className="relative">
                <Input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password || error) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      setError('');
                    }
                  }}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-0 top-0 h-9 w-9 inline-flex items-center justify-center text-muted hover:text-foreground transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </Field>

            {error ? (
              <p className="text-xs font-medium text-danger" role="alert">
                {error}
              </p>
            ) : null}

            <Button type="submit" variant="primary" size="md" fullWidth loading={loading}>
              {t('submit')}
            </Button>
          </Stack>
        </form>

        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 type-eyebrow text-muted hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('backToStore')}</span>
          </Link>
        </div>
      </Stack>
    </div>
  );
}
