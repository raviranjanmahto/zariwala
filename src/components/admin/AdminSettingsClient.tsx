'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Save } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, Grid, PageHeader, Stack } from '@/components/layout/primitives';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/FormControls';
import type { EffectiveShopSettings } from '@/lib/settings';
import { THEME_LIST, type ThemeId } from '@/themes';

export function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: EffectiveShopSettings;
}) {
  const t = useTranslations('admin.settings');
  const router = useRouter();
  const { resolvedMode, setThemeId, clearThemeOverride } = useTheme();
  const { showToast } = useToast();

  const [activeTheme, setActiveTheme] = useState<ThemeId>(initialSettings.activeTheme);
  const [allowCustomerThemeSwitch, setAllowCustomerThemeSwitch] = useState(
    initialSettings.allowCustomerThemeSwitch
  );
  const [shopName, setShopName] = useState(initialSettings.shopName);
  const [tagline, setTagline] = useState(initialSettings.tagline);
  const [phone, setPhone] = useState(initialSettings.phone);
  const [whatsappNumber, setWhatsappNumber] = useState(initialSettings.whatsappNumber);
  const [address, setAddress] = useState(initialSettings.address);
  const [googleMapsLink, setGoogleMapsLink] = useState(initialSettings.googleMapsLink);
  const [gstNumber, setGstNumber] = useState(initialSettings.gstNumber);
  const [featureToggles, setFeatureToggles] = useState(initialSettings.featureToggles);
  const [saving, setSaving] = useState(false);

  const handleThemeSelect = (id: ThemeId) => {
    setActiveTheme(id);
    setThemeId(id, false);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activeTheme,
          allowCustomerThemeSwitch,
          shopName,
          tagline,
          phone,
          whatsappNumber,
          address,
          googleMapsLink,
          gstNumber,
          featureToggles,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || t('toastSaveError'), 'error');
        return;
      }

      clearThemeOverride();
      setThemeId(activeTheme, false);
      showToast(t('toastSaved'), 'success');
      router.refresh();
    } catch {
      showToast(t('toastNetworkError'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave}>
      <Stack gap="xl">
        <PageHeader
          kicker={t('kicker')}
          title={t('title')}
          description={t('description')}
          actions={
            <Button type="submit" variant="primary" size="md" loading={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{t('saveApply')}</span>
            </Button>
          }
        />

        {/* Live 8-Theme Preview Gallery */}
        <Card padding="lg">
          <Stack gap="lg">
            <Stack gap="xs">
              <h3>{t('themeSectionTitle')}</h3>
              <p className="text-sm text-muted">{t('themeSectionDesc')}</p>
            </Stack>

            <Grid cols={4} gap="md">
              {THEME_LIST.map((theme) => {
                const palette =
                  theme.defaultColorMode === 'dark' || resolvedMode === 'dark'
                    ? theme.dark
                    : theme.light;
                const selected = activeTheme === theme.id;

                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => handleThemeSelect(theme.id)}
                    className={`text-left theme-card p-4 transition-all cursor-pointer ${
                      selected
                        ? 'ring-2 ring-primary border-primary'
                        : 'hover:border-primary/60'
                    }`}
                  >
                    <Stack gap="sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground truncate">
                          {theme.name}
                        </span>
                        {selected ? (
                          <span
                            aria-label={t('activeThemeAria')}
                            className="h-5 w-5 rounded-full bg-primary text-primary-foreground inline-flex items-center justify-center shrink-0"
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                          </span>
                        ) : null}
                      </div>

                      {/* Live Miniature Storefront Preview Card */}
                      <div
                        className="p-3 rounded-theme-sm border"
                        style={{
                          backgroundColor: palette.background,
                          borderColor: palette.border,
                        }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className="text-xs font-semibold truncate"
                            style={{ color: palette.foreground }}
                          >
                            {shopName.split(' ')[0]}
                          </span>
                          <span
                            className="h-2 w-8 rounded-theme-sm"
                            style={{ backgroundColor: palette.accent }}
                          />
                        </div>
                        <div
                          className="p-2 rounded-theme-sm border mb-2"
                          style={{
                            backgroundColor: palette.surface,
                            borderColor: palette.border,
                          }}
                        >
                          <div
                            className="h-2 w-3/4 rounded-theme-sm mb-1"
                            style={{ backgroundColor: palette.foreground }}
                          />
                          <div
                            className="h-1.5 w-1/2 rounded-theme-sm"
                            style={{ backgroundColor: palette.muted }}
                          />
                        </div>
                        <div
                          className="h-5 rounded-theme-sm flex items-center justify-center text-xs font-medium"
                          style={{
                            backgroundColor: palette.primary,
                            color: palette.primaryForeground,
                          }}
                        >
                          {t('previewButtonLabel')}
                        </div>
                      </div>

                      <p className="text-xs text-muted line-clamp-2">{theme.subtitle}</p>
                      <p className="text-xs text-muted">
                        {theme.fonts.headingLabel} + {theme.fonts.bodyLabel}
                      </p>
                    </Stack>
                  </button>
                );
              })}
            </Grid>

            <label className="inline-flex items-center gap-3 text-sm text-foreground cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={allowCustomerThemeSwitch}
                onChange={(e) => setAllowCustomerThemeSwitch(e.target.checked)}
              />
              <span>{t('allowSwitchCheckbox')}</span>
            </label>
          </Stack>
        </Card>

        {/* Shop Identity & Contact */}
        <Card padding="lg">
          <Stack gap="lg">
            <h3>{t('identityTitle')}</h3>
            <Grid cols={2} gap="md">
              <Field label={t('shopNameLabel')} htmlFor="s-name" required>
                <Input
                  id="s-name"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                />
              </Field>
              <Field label={t('gstLabel')} htmlFor="s-gst">
                <Input
                  id="s-gst"
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value)}
                />
              </Field>
              <Field label={t('phoneLabel')} htmlFor="s-phone">
                <Input
                  id="s-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </Field>
              <Field
                label={t('whatsappLabel')}
                htmlFor="s-wa"
                hint={t('whatsappHint')}
              >
                <Input
                  id="s-wa"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                />
              </Field>
            </Grid>

            <Field label={t('taglineLabel')} htmlFor="s-tagline">
              <Input
                id="s-tagline"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
              />
            </Field>

            <Field label={t('addressLabel')} htmlFor="s-address">
              <Textarea
                id="s-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </Field>

            <Field label={t('mapsLabel')} htmlFor="s-maps">
              <Input
                id="s-maps"
                type="url"
                value={googleMapsLink}
                onChange={(e) => setGoogleMapsLink(e.target.value)}
              />
            </Field>
          </Stack>
        </Card>

        {/* Feature Toggles */}
        <Card padding="lg">
          <Stack gap="md">
            <h3>{t('togglesTitle')}</h3>
            <Grid cols={3} gap="md">
              {(
                [
                  ['retailPricing', t('toggleRetail')],
                  ['wholesalePricing', t('toggleWholesale')],
                  ['stockTracking', t('toggleStock')],
                  ['brokerMode', t('toggleBroker')],
                  ['onlineOrders', t('toggleOnlineOrders')],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="p-4 rounded-theme-sm border border-border bg-surface-alt flex items-center gap-3 text-sm text-foreground cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={featureToggles[key]}
                    onChange={(e) =>
                      setFeatureToggles((prev) => ({
                        ...prev,
                        [key]: e.target.checked,
                      }))
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </Grid>
          </Stack>
        </Card>
      </Stack>
    </form>
  );
}
