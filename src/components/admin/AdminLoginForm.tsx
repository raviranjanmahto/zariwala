'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { ArrowLeft, Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, Stack } from '@/components/layout/primitives';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/FormControls';

export function AdminLoginForm({
  shopName,
  dbConfigured,
}: {
  shopName: string;
  dbConfigured: boolean;
}) {
  const t = useTranslations('admin.login');
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (result?.error) {
        if (result.error.includes('RATE_LIMITED')) {
          setError(t('rateLimitedError'));
        } else {
          setError(t('invalidCredentialsError'));
        }
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError(t('genericError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card padding="lg" className="w-full max-w-md mx-auto">
      <Stack gap="lg">
        <Stack gap="xs">
          <div className="h-11 w-11 rounded-theme-md bg-primary/10 text-primary flex items-center justify-center mb-2">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-foreground">{t('title')}</h2>
          <p className="text-sm text-muted">{t('subtitle', { shopName })}</p>
        </Stack>

        {!dbConfigured ? (
          <div className="p-4 rounded-theme-sm bg-surface-alt border border-warning text-xs text-foreground">
            <p className="font-semibold text-warning mb-1">{t('dbRequiredTitle')}</p>
            <p className="text-muted">{t('dbRequiredDesc')}</p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <Field label={t('emailLabel')} htmlFor="admin-email" required>
              <Input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('emailPlaceholder')}
              />
            </Field>

            <Field label={t('passwordLabel')} htmlFor="admin-password" required>
              <Input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>

            {error ? (
              <p className="text-xs font-medium text-danger" role="alert">
                {error}
              </p>
            ) : null}

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              {t('submit')}
            </Button>
          </Stack>
        </form>

        <div className="pt-4 border-t border-border">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs text-muted hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('backToStore')}</span>
          </Link>
        </div>
      </Stack>
    </Card>
  );
}
