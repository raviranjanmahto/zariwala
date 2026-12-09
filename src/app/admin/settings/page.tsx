import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { AdminSettingsClient } from '@/components/admin/AdminSettingsClient';
import { AdminShell } from '@/components/admin/AdminShell';
import { getEffectiveShopSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const tMeta = await getTranslations('meta');
  return {
    title: tMeta('adminSettingsTitle'),
    robots: { index: false, follow: false },
  };
}

export default async function AdminSettingsPage() {
  const session = await auth();
  if (!session?.user) redirect('/admin/login');

  const settings = await getEffectiveShopSettings();

  return (
    <AdminShell settings={settings} userEmail={session.user.email}>
      <AdminSettingsClient initialSettings={settings} />
    </AdminShell>
  );
}
