'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Monitor, Moon, Sparkles, Sun } from 'lucide-react';
import {
  Card,
  Container,
  Grid,
  Section,
  Stack,
} from '@/components/layout/primitives';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useToast } from '@/components/providers/ToastProvider';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Modal,
  Pagination,
  ProductCardSkeleton,
  Select,
  Skeleton,
  Tabs,
  Textarea,
  TextileImage,
} from '@/components/ui';
import { formatINR } from '@/lib/whatsapp';
import { THEME_LIST, getThemeById } from '@/themes';

const SEMANTIC_TOKENS = [
  { name: 'background', label: 'Background', swatchClass: 'bg-background', border: true },
  { name: 'surface', label: 'Surface', swatchClass: 'bg-surface', border: true },
  { name: 'surface-alt', label: 'Surface Alt', swatchClass: 'bg-surface-alt', border: true },
  { name: 'foreground', label: 'Foreground', swatchClass: 'bg-foreground', border: false },
  { name: 'muted', label: 'Muted', swatchClass: 'bg-muted', border: false },
  { name: 'border', label: 'Border', swatchClass: 'bg-border', border: false },
  { name: 'primary', label: 'Primary', swatchClass: 'bg-primary', border: false },
  { name: 'primary-foreground', label: 'Primary FG', swatchClass: 'bg-primary-foreground', border: true },
  { name: 'accent', label: 'Accent', swatchClass: 'bg-accent', border: false },
  { name: 'success', label: 'Success', swatchClass: 'bg-success', border: false },
  { name: 'warning', label: 'Warning', swatchClass: 'bg-warning', border: false },
  { name: 'danger', label: 'Danger', swatchClass: 'bg-danger', border: false },
  { name: 'ring', label: 'Focus Ring', swatchClass: 'bg-ring', border: false },
];

const SPACING_SPECIMENS = [
  { token: 'xs (8px)', barClass: 'w-2', usage: 'Tight label-to-input & icon gaps' },
  { token: 'sm (12px)', barClass: 'w-3', usage: 'Compact control & badge clusters' },
  { token: 'md (16px)', barClass: 'w-4', usage: 'Card compact padding, form stack & mobile gutter' },
  { token: 'lg (24px)', barClass: 'w-6', usage: 'Default card padding & product grid gap' },
  { token: 'xl (32px)', barClass: 'w-8', usage: 'Desktop container padding & section stacks' },
  { token: 'section (40/64px)', barClass: 'w-16', usage: 'Vertical breathing room between sections' },
];

export function DesignSystemShowcase() {
  const { themeId, colorMode, resolvedMode, setThemeId, setColorMode } = useTheme();
  const { showToast } = useToast();
  const [sampleName, setSampleName] = useState('Zariwala Bridal Edition');
  const [modalOpen, setModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(2);

  const activeTheme = getThemeById(themeId);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <Section spacing="sm" surface="surface" borderBottom className="pt-5 md:pt-6">
        <Container>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex flex-col gap-1 max-w-2xl">
              <p className="type-eyebrow text-accent">
                Internal Visual QA &amp; Token Verification
              </p>
              <h1 className="type-h2 text-foreground">
                Design System &amp; 8-Theme Matrix
              </h1>
              <p className="text-sm text-muted">
                Inspect all 8 boutique themes in light and dark modes to verify WCAG AA contrast,
                heading hierarchy, Indic script rendering, 4px/8px spacing primitives, and every
                base component.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="inline-flex items-center border border-border rounded-theme-sm bg-surface-alt p-0.5 gap-0.5">
                <button
                  type="button"
                  onClick={() => setColorMode('light')}
                  className={`h-8 px-2.5 text-xs font-medium rounded-theme-sm inline-flex items-center gap-1 transition-colors cursor-pointer ${
                    colorMode === 'light'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted hover:text-foreground'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setColorMode('dark')}
                  className={`h-8 px-2.5 text-xs font-medium rounded-theme-sm inline-flex items-center gap-1 transition-colors cursor-pointer ${
                    colorMode === 'dark'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted hover:text-foreground'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  Dark
                </button>
                <button
                  type="button"
                  onClick={() => setColorMode('system')}
                  className={`h-8 px-2.5 text-xs font-medium rounded-theme-sm inline-flex items-center gap-1 transition-colors cursor-pointer ${
                    colorMode === 'system'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted hover:text-foreground'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  System
                </button>
              </div>
              <Link href="/admin/dashboard">
                <Button variant="outline" size="sm">
                  Admin
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Store
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </Section>

      {/* 1. Interactive 8-Theme Preview Switcher */}
      <Section spacing="md" surface="background" borderBottom>
        <Container>
          <Stack gap="lg">
            <Stack gap="xs">
              <h2>8 Boutique Themes</h2>
              <p className="text-sm text-muted">
                Active theme: <strong className="text-foreground">{activeTheme.name}</strong> ·{' '}
                {activeTheme.fonts.headingLabel} + {activeTheme.fonts.bodyLabel} · Mode:{' '}
                <strong className="text-foreground capitalize">{resolvedMode}</strong>
              </p>
            </Stack>

            <Grid cols={4} gap="md">
              {THEME_LIST.map((theme) => {
                const palette = resolvedMode === 'dark' ? theme.dark : theme.light;
                const isActive = theme.id === themeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setThemeId(theme.id, true);
                      showToast(`Switched preview to ${theme.name}`, 'info');
                    }}
                    className={`text-left rounded-theme-sm border bg-surface p-3.5 transition-colors cursor-pointer ${
                      isActive ? 'border-primary bg-surface-alt/40' : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <Stack gap="sm">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold leading-snug text-foreground">
                          {theme.name}
                        </span>
                        {isActive ? (
                          <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                        ) : null}
                      </div>

                      <div className="grid grid-cols-4 gap-1 h-8 rounded-theme-sm overflow-hidden border border-border">
                        <span style={{ backgroundColor: palette.background }} />
                        <span style={{ backgroundColor: palette.surfaceAlt }} />
                        <span style={{ backgroundColor: palette.primary }} />
                        <span style={{ backgroundColor: palette.accent }} />
                      </div>

                      <p className="text-xs text-muted line-clamp-2">{theme.subtitle}</p>
                      <p className="text-xs text-muted">
                        {theme.fonts.headingLabel} · {theme.fonts.bodyLabel}
                      </p>
                    </Stack>
                  </button>
                );
              })}
            </Grid>
          </Stack>
        </Container>
      </Section>

      {/* 2. Semantic Color Tokens & Spacing Scale */}
      <Section spacing="md" surface="surface" borderBottom>
        <Container>
          <Stack gap="xl">
            <Stack gap="lg">
              <Stack gap="xs">
                <h2>Semantic Color Tokens</h2>
                <p className="text-sm text-muted">
                  Components strictly reference these 13 CSS variables—zero hardcoded palette classes.
                </p>
              </Stack>

              <Grid cols={4} gap="md">
                {SEMANTIC_TOKENS.map((token) => (
                  <Card key={token.name} padding="sm">
                    <Stack direction="horizontal" gap="sm" align="center">
                      <div
                        className={`h-12 w-12 rounded-theme-sm shrink-0 ${token.swatchClass} ${
                          token.border ? 'border border-border' : ''
                        }`}
                      />
                      <Stack gap="none" className="min-w-0">
                        <span className="text-sm font-medium text-foreground truncate">
                          {token.label}
                        </span>
                        <span className="text-xs text-muted font-mono truncate">
                          --{token.name}
                        </span>
                      </Stack>
                    </Stack>
                  </Card>
                ))}
              </Grid>
            </Stack>

            <Stack gap="md">
              <Stack gap="xs">
                <h3>Strict 4px / 8px Spacing Scale</h3>
                <p className="text-sm text-muted">
                  Enforced via Container, Section, Stack, Grid, Card, PageHeader and automated lint checks.
                </p>
              </Stack>
              <Card padding="md">
                <Stack gap="sm">
                  {SPACING_SPECIMENS.map((item) => (
                    <div
                      key={item.token}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 py-2 border-b border-border last:border-b-0"
                    >
                      <span className="text-xs font-mono font-medium text-foreground w-36 shrink-0">
                        {item.token}
                      </span>
                      <div className="flex items-center gap-3 flex-1">
                        <span className={`h-3 bg-primary rounded-theme-sm shrink-0 ${item.barClass}`} />
                        <span className="text-xs text-muted">{item.usage}</span>
                      </div>
                    </div>
                  ))}
                </Stack>
              </Card>
            </Stack>
          </Stack>
        </Container>
      </Section>

      {/* 3. Typography Hierarchy + Devanagari / Gujarati Specimens */}
      <Section spacing="md" surface="background" borderBottom>
        <Container>
          <Stack gap="lg">
            <Stack gap="xs">
              <h2>Typography & Indic Script Hierarchy</h2>
              <p className="text-sm text-muted">
                Heading serif and body sans fall back cleanly to Noto Sans Devanagari and Noto Sans Gujarati.
              </p>
            </Stack>

            <Card padding="lg">
              <Stack gap="md">
                <h1>H1 · Royal Surat Banarasi Heritage</h1>
                <h2>H2 · Curated Bridal & Wholesale Collections</h2>
                <h3>H3 · Pure Zari Handwoven Silk Sarees</h3>
                <h4>H4 · Design No. ZR-1001 · Retail {formatINR(4850)} · Wholesale {formatINR(3450)}</h4>
                <h5>H5 · Unstitched Three-Piece Chanderi Dress Materials</h5>
                <h6>H6 · Minimum Order Quantity · 6 Pieces per Assorted Set</h6>
                <p className="text-base text-muted max-w-2xl">
                  Body prose (16px / 1.6): Every weave is inspected at our Ring Road, Surat loom house for zari purity, colourfastness, and fall before dispatch across India.
                </p>
                <div className="pt-4 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Stack gap="xs">
                    <span className="text-xs font-medium text-accent">Hindi (Devanagari)</span>
                    <h3>ज़रीवाला हेरिटेज सिल्क — सूरत रिंग रोड</h3>
                    <p className="text-sm text-muted">
                      दुल्हन साड़ियों, बनारसी सिल्क और चंदेरी ड्रेस मटिरियल के थोक व खुदरा निर्माता।
                    </p>
                  </Stack>
                  <Stack gap="xs">
                    <span className="text-xs font-medium text-accent">Gujarati Script</span>
                    <h3>જરીવાલા હેરિટેજ સિલ્ક — સુરત રિંગ રોડ</h3>
                    <p className="text-sm text-muted">
                      લગ્ન પ્રસંગની સાડીઓ, બનારસી સિલ્ક અને ચંદેરી ડ્રેસ મટિરિયલના જથ્થાબંધ ઉત્પાદક.
                    </p>
                  </Stack>
                </div>
              </Stack>
            </Card>
          </Stack>
        </Container>
      </Section>

      {/* 4. Base Components: Buttons, Badges, Forms, Tabs, Modal, Toast, Pagination, Cards & States */}
      <Section spacing="md" surface="surface">
        <Container>
          <Stack gap="xl">
            <Stack gap="xs">
              <h2>Base Components & States</h2>
              <p className="text-sm text-muted">
                Button, Input, Select, Badge, Modal, Toast, Skeleton, Tabs, Pagination, and EmptyState.
              </p>
            </Stack>

            <Grid cols={2} gap="lg">
              <Card padding="lg">
                <Stack gap="md">
                  <h3>Buttons, Badges & Toast Triggers</h3>
                  <Stack direction="horizontal" gap="sm" wrap>
                    <Button variant="primary" onClick={() => showToast('Primary action confirmed', 'success')}>
                      Primary
                    </Button>
                    <Button variant="secondary" onClick={() => showToast('Wholesale tier info triggered', 'info')}>
                      Secondary
                    </Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="danger" onClick={() => showToast('Low stock alert preview', 'error')}>
                      Danger
                    </Button>
                  </Stack>
                  <Stack direction="horizontal" gap="sm" wrap>
                    <Button size="sm">Small (40px)</Button>
                    <Button size="md">Default (44px)</Button>
                    <Button size="lg">Large (48px)</Button>
                    <Button loading>Loading</Button>
                    <Button disabled>Disabled</Button>
                  </Stack>
                  <div className="pt-4 border-t border-border">
                    <Stack gap="sm">
                      <span className="text-xs font-medium text-muted">Semantic Badges</span>
                      <Stack direction="horizontal" gap="xs" wrap>
                        <Badge tone="neutral">Piece · 6.3m</Badge>
                        <Badge tone="primary">Bridal Edition</Badge>
                        <Badge tone="accent">Wholesale MOQ 6</Badge>
                        <Badge tone="success">In Stock (26)</Badge>
                        <Badge tone="warning">Low Stock (3)</Badge>
                        <Badge tone="danger">Out of Stock</Badge>
                      </Stack>
                    </Stack>
                  </div>
                  <div className="pt-4 border-t border-border">
                    <Stack direction="horizontal" gap="sm" wrap align="center">
                      <Button variant="outline" size="sm" onClick={() => setModalOpen(true)}>
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        Open Accessible Modal
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => showToast('Saved theme tokens successfully', 'success')}
                      >
                        Trigger Success Toast
                      </Button>
                    </Stack>
                  </div>
                </Stack>
              </Card>

              <Card padding="lg">
                <Stack gap="md">
                  <h3>Form Controls</h3>
                  <Field
                    label="Product Title"
                    htmlFor="ds-name"
                    required
                    hint="Displayed across catalog and WhatsApp inquiry"
                  >
                    <Input
                      id="ds-name"
                      value={sampleName}
                      onChange={(e) => setSampleName(e.target.value)}
                    />
                  </Field>
                  <Field label="Sold As Unit" htmlFor="ds-unit">
                    <Select id="ds-unit" defaultValue="piece">
                      <option value="piece">Piece</option>
                      <option value="set">Catalogue Set</option>
                      <option value="meter">Running Meter</option>
                      <option value="lot">Wholesale Lot</option>
                    </Select>
                  </Field>
                  <Field
                    label="Design Note"
                    htmlFor="ds-note"
                    error="Sample validation message for required field"
                  >
                    <Textarea id="ds-note" placeholder="Enter fabric weave and border notes..." />
                  </Field>
                </Stack>
              </Card>
            </Grid>

            <Grid cols={2} gap="lg">
              <Card padding="lg">
                <Stack gap="md">
                  <h3>Tabs Component</h3>
                  <Tabs
                    ariaLabel="Textile specification tabs"
                    items={[
                      {
                        id: 'fabric',
                        label: 'Fabric & Weave',
                        content: (
                          <p className="text-sm text-muted">
                            Pure Katan Banarasi silk woven in Surat with tested antique gold zari pallu and running 0.85m brocade blouse piece.
                          </p>
                        ),
                      },
                      {
                        id: 'moq',
                        label: 'Wholesale MOQ',
                        content: (
                          <p className="text-sm text-muted">
                            Mill-direct wholesale rate unlocks automatically at 6+ pieces. Assorted colour sets available for verified boutique buyers.
                          </p>
                        ),
                      },
                      {
                        id: 'dispatch',
                        label: 'Dispatch & Care',
                        content: (
                          <p className="text-sm text-muted">
                            Dispatched within 24 hours via Surat transport or insured courier. Dry clean only and store wrapped in unbleached muslin.
                          </p>
                        ),
                      },
                    ]}
                  />
                </Stack>
              </Card>

              <Card padding="lg">
                <Stack gap="md" justify="between" className="h-full">
                  <Stack gap="xs">
                    <h3>Pagination & Inline Skeletons</h3>
                    <p className="text-sm text-muted">
                      Active catalog page: <strong className="text-foreground tabular-nums">{currentPage}</strong> of 9
                    </p>
                  </Stack>
                  <Pagination
                    currentPage={currentPage}
                    totalPages={9}
                    onPageChange={setCurrentPage}
                  />
                  <div className="pt-4 border-t border-border">
                    <Stack gap="xs">
                      <span className="text-xs font-medium text-muted">Skeleton Block Specimen</span>
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </Stack>
                  </div>
                </Stack>
              </Card>
            </Grid>

            <Stack gap="md">
              <h3>Product Card, Skeleton & Empty / Error States</h3>
              <Grid cols={3} gap="lg">
                <Card padding="none" interactive className="group">
                  <TextileImage
                    src="/images/textile-bridal-maroon.jpg"
                    alt="Royal Maroon Banarasi Bridal Saree"
                    aspect="3/4"
                    hoverZoom
                    priority
                  />
                  <div className="p-4">
                    <Stack gap="xs">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-muted">ZR-1001 · Pure Banarasi Silk</p>
                        <Badge tone="success">In Stock</Badge>
                      </div>
                      <h4 className="text-foreground line-clamp-1">
                        Royal Maroon Kadwa Zari Bridal Saree
                      </h4>
                      <div className="flex items-baseline justify-between gap-2 pt-1 tabular-nums">
                        <span className="text-base font-semibold text-foreground">
                          {formatINR(6850)}
                        </span>
                        <span className="text-xs text-accent font-medium">
                          Wholesale {formatINR(4950)} · MOQ 6
                        </span>
                      </div>
                    </Stack>
                  </div>
                </Card>

                <ProductCardSkeleton />

                <Stack gap="md">
                  <EmptyState
                    title="Empty Collection State"
                    description="Shown when catalog filters return zero matching designs."
                    action={
                      <Button variant="outline" size="sm">
                        Reset Filters
                      </Button>
                    }
                  />
                  <ErrorState
                    title="Error Recovery State"
                    description="Clear recovery message when network or database calls fail."
                    onRetry={() => showToast('Retry action invoked', 'info')}
                  />
                </Stack>
              </Grid>
            </Stack>
          </Stack>
        </Container>
      </Section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Wholesale Enquiry Confirmation"
        description="Accessible modal dialog with Escape key handling, backdrop dismiss, and semantic surface elevation."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setModalOpen(false);
                showToast('Modal action confirmed', 'success');
              }}
            >
              Confirm Action
            </Button>
          </>
        }
      >
        <Stack gap="sm">
          <p className="text-sm text-muted">
            Design <strong className="text-foreground">ZR-1001</strong> qualifies for mill-direct
            wholesale pricing at <strong className="text-foreground tabular-nums">{formatINR(4950)}</strong> per
            piece (MOQ 6).
          </p>
          <Badge tone="accent">Zero hardcoded colors · Strict 4px/8px spacing</Badge>
        </Stack>
      </Modal>
    </div>
  );
}
