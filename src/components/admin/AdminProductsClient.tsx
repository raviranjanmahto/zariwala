'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Download,
  ExternalLink,
  FileSpreadsheet,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { shopConfig, type SoldAsOption } from '@/config/shop.config';
import { Grid, Stack } from '@/components/layout/primitives';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DropdownSelect } from '@/components/ui/DropdownSelect';
import { Field, Input, Textarea } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/States';
import { TextileImage } from '@/components/ui/TextileImage';
import type { ProductImageItem, SerializedProduct } from '@/lib/types';
import { formatINR } from '@/lib/whatsapp';

interface ProductFormState {
  id?: string;
  designNumber: string;
  name: string;
  description: string;
  category: string;
  fabric: string;
  workType: string;
  colorsText: string;
  images: ProductImageItem[];
  soldAs: SoldAsOption;
  retailPrice: string;
  wholesalePrice: string;
  moq: string;
  stockQty: string;
  lowStockThreshold: string;
  published: boolean;
  featured: boolean;
}

const PRODUCTS_PER_PAGE = 10;

const EMPTY_FORM: ProductFormState = {
  designNumber: '',
  name: '',
  description: '',
  category: shopConfig.categories[0]?.slug || 'bridal-silk-sarees',
  fabric: shopConfig.fabricTypes[0] || 'Pure Banarasi Silk',
  workType: shopConfig.workTypes[0] || 'Zari Weaving',
  colorsText: 'Royal Maroon, Antique Gold',
  images: [],
  soldAs: 'piece',
  retailPrice: '4500',
  wholesalePrice: '3200',
  moq: String(shopConfig.moqRules.defaultWholesaleMoq),
  stockQty: '20',
  lowStockThreshold: '5',
  published: true,
  featured: false,
};

function isSafeImageInput(url: string): boolean {
  if (url.startsWith('/')) return !url.startsWith('//');
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function AdminProductsClient({
  initialProducts,
}: {
  initialProducts: SerializedProduct[];
}) {
  const t = useTranslations('admin.products');
  const tCat = useTranslations('categories');
  const tProd = useTranslations('product');
  const { showToast } = useToast();
  const [products, setProducts] = useState<SerializedProduct[]>(initialProducts);
  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);

  const [editorOpen, setEditorOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SerializedProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [saving, setSaving] = useState(false);

  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importReport, setImportReport] = useState<{
    created: number;
    updated: number;
    errors: Array<{ row: number; message: string }>;
  } | null>(null);

  const refreshProducts = async () => {
    const res = await fetch('/api/products?scope=admin');
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products ?? []);
    }
  };

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setManualImageUrl('');
    setEditorOpen(true);
  };

  const openEdit = (product: SerializedProduct) => {
    setForm({
      id: product.id,
      designNumber: product.designNumber,
      name: product.name,
      description: product.description,
      category: product.category,
      fabric: product.fabric,
      workType: product.workType,
      colorsText: product.colors.join(', '),
      images: product.images,
      soldAs: product.soldAs,
      retailPrice: String(product.retailPrice),
      wholesalePrice: String(product.wholesalePrice),
      moq: String(product.moq),
      stockQty: String(product.stockQty),
      lowStockThreshold: String(product.lowStockThreshold),
      published: product.published,
      featured: product.featured,
    });
    setManualImageUrl('');
    setEditorOpen(true);
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploadingImages(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append('files', file));

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || t('toastUploadError'), 'error');
        return;
      }
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...(data.images || [])],
      }));
      showToast(t('toastUploadSuccess', { count: data.images?.length ?? 0 }), 'success');
    } catch {
      showToast(t('toastUploadError'), 'error');
    } finally {
      setUploadingImages(false);
      event.target.value = '';
    }
  };

  const handleAddManualUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    if (!isSafeImageInput(trimmed)) {
      showToast(t('toastInvalidUrl'), 'error');
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, { url: trimmed }],
    }));
    setManualImageUrl('');
  };

  const handlePromoteCover = (index: number) => {
    setForm((prev) => {
      if (index <= 0 || index >= prev.images.length) return prev;
      const next = [...prev.images];
      const [chosen] = next.splice(index, 1);
      next.unshift(chosen);
      return { ...prev, images: next };
    });
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        designNumber: form.designNumber.trim().toUpperCase(),
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        fabric: form.fabric,
        workType: form.workType,
        colors: form.colorsText
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
        images: form.images,
        soldAs: form.soldAs,
        retailPrice: Number(form.retailPrice),
        wholesalePrice: Number(form.wholesalePrice),
        moq: Number(form.moq),
        stockQty: Number(form.stockQty),
        lowStockThreshold: Number(form.lowStockThreshold),
        published: form.published,
        featured: form.featured,
      };

      const url = form.id ? `/api/products/${form.id}` : '/api/products';
      const method = form.id ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || t('toastSaveError'), 'error');
        return;
      }

      await refreshProducts();
      setEditorOpen(false);
      showToast(form.id ? t('toastUpdated') : t('toastCreated'), 'success');
    } catch {
      showToast(t('toastNetworkSaveError'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
        showToast(t('toastDeleted', { design: deleteTarget.designNumber }), 'info');
        setDeleteTarget(null);
      } else {
        showToast(t('toastDeleteError'), 'error');
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleDownloadSampleCsv = () => {
    const csvLines = [
      'designNumber,name,description,category,fabric,workType,colors,soldAs,retailPrice,wholesalePrice,moq,stockQty,lowStockThreshold,published,featured,imageUrl',
      'ZR-2001,"Surat Bridal Paithani Zari Saree","Rich woven zari border Paithani saree with contrast blouse piece.",bridal-silk-sarees,"Pure Banarasi Silk","Zari Weaving","Royal Maroon|Antique Gold",piece,6800,4850,6,24,5,true,true,/images/textile-bridal-maroon.jpg',
      'ZR-2002,"Festive Organza Foil Print Dress Material","Unstitched 3-piece Surat organza suit set with embroidered dupatta.",chanderi-dress-materials,"Silk Organza","Gota Patti","Champagne Ivory|Rani Pink",set,2650,1850,4,18,5,true,false,/images/textile-emerald-silk.jpg',
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'surat-catalog-sample.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkImport = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!importFile) return;

    setImporting(true);
    setImportReport(null);
    try {
      const formData = new FormData();
      formData.append('file', importFile);

      const res = await fetch('/api/products/import', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || t('toastImportError'), 'error');
        return;
      }

      setImportReport({
        created: data.created,
        updated: data.updated,
        errors: data.errors ?? [],
      });
      await refreshProducts();
      showToast(
        t('toastImportSuccess', { created: data.created, updated: data.updated }),
        'success'
      );
    } catch {
      showToast(t('toastImportNetworkError'), 'error');
    } finally {
      setImporting(false);
    }
  };

  const filtered = products.filter((p) => {
    if (categoryFilter && p.category !== categoryFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.designNumber.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.fabric.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );

  return (
    <Stack gap="lg">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border">
        <div className="flex flex-col gap-1">
          <p className="type-eyebrow text-accent">{t('kicker')}</p>
          <h1 className="type-h2 text-foreground">{t('title')}</h1>
          <p className="text-sm text-muted">{t('description')}</p>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0">
          <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('importBtn')}</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('addBtn')}</span>
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative flex-1 min-w-0 sm:max-w-md transition-all duration-200">
          <Search
            className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t('searchPlaceholder')}
            className="pl-9"
          />
        </div>

        <div
          className={`items-center gap-2 sm:gap-3 shrink-0 sm:ml-auto ${
            searchFocused ? 'hidden sm:flex' : 'flex'
          }`}
        >
          <div className="w-44 sm:w-56">
            <DropdownSelect
              value={categoryFilter}
              onChange={(val) => {
                setCategoryFilter(val);
                setPage(1);
              }}
              options={[
                { value: '', label: t('colProduct') },
                ...shopConfig.categories.map((cat) => ({
                  value: cat.slug,
                  label: tCat.has(`${cat.slug}.name`) ? tCat(`${cat.slug}.name`) : cat.name,
                })),
              ]}
            />
          </div>
          <span className="hidden sm:inline text-xs text-muted whitespace-nowrap tabular-nums">
            {t('itemsCount', { count: filtered.length })}
          </span>
        </div>
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          title={t('emptyTitle')}
          description={t('emptyDesc')}
          action={
            <Button variant="primary" size="sm" onClick={openCreate}>
              {t('addBtn')}
            </Button>
          }
        />
      ) : (
        <Stack gap="md">
          {/* Mobile Product Cards (< md) */}
          <div className="md:hidden divide-y divide-border border-y border-border">
            {paginated.map((product) => (
              <div key={product.id} className="py-3.5 flex gap-3">
                <div className="w-16 shrink-0 rounded-theme-sm overflow-hidden border border-border bg-surface-alt">
                  <TextileImage
                    src={product.images[0]?.url}
                    alt={product.name}
                    aspect="3/4"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="type-eyebrow text-muted tabular-nums">
                        {product.designNumber}
                      </p>
                      <p className="text-sm font-medium text-foreground truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-muted tabular-nums">
                        {formatINR(product.retailPrice)} · {t('colWholesale')}:{' '}
                        {formatINR(product.wholesalePrice)} ({product.moq})
                      </p>
                    </div>
                    <Badge
                      tone={
                        product.stockQty === 0
                          ? 'danger'
                          : product.stockQty <= product.lowStockThreshold
                            ? 'warning'
                            : 'success'
                      }
                    >
                      {product.stockQty}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <Badge tone={product.published ? 'primary' : 'neutral'}>
                        {product.published ? t('published') : t('draft')}
                      </Badge>
                      {product.featured ? (
                        <Badge tone="accent">{t('featured')}</Badge>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-1">
                      {product.published ? (
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t('viewOnStore', { design: product.designNumber })}
                          className="h-9 w-9 inline-flex items-center justify-center rounded-theme-sm text-muted hover:text-foreground hover:bg-surface-alt"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      ) : null}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(product)}
                        aria-label={t('editItem', { design: product.designNumber })}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(product)}
                        aria-label={t('deleteItem', { design: product.designNumber })}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Product Table (md+) */}
          <div className="hidden md:block border border-border rounded-theme-sm bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-border bg-surface-alt text-xs text-muted">
                    <th className="p-3.5 font-medium">{t('colDesign')}</th>
                    <th className="p-3.5 font-medium">{t('colProduct')}</th>
                    <th className="p-3.5 font-medium text-right">{t('colRetail')}</th>
                    <th className="p-3.5 font-medium text-right">{t('colWholesale')}</th>
                    <th className="p-3.5 font-medium text-right">{t('colStock')}</th>
                    <th className="p-3.5 font-medium">{t('colStatus')}</th>
                    <th className="p-3.5 font-medium text-right">{t('colActions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((product) => (
                    <tr
                      key={product.id}
                      className="border-b border-border last:border-b-0 hover:bg-surface-alt/50"
                    >
                      <td className="p-3.5 font-semibold tabular-nums whitespace-nowrap">
                        {product.designNumber}
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 shrink-0 rounded-theme-sm overflow-hidden border border-border">
                            <TextileImage
                              src={product.images[0]?.url}
                              alt={product.name}
                              aspect="3/4"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate max-w-xs">
                              {product.name}
                            </p>
                            <p className="text-xs text-muted truncate">
                              {product.fabric} · {product.workType}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 text-right tabular-nums whitespace-nowrap">
                        {formatINR(product.retailPrice)}
                      </td>
                      <td className="p-3.5 text-right tabular-nums whitespace-nowrap text-accent font-medium">
                        {formatINR(product.wholesalePrice)} ({product.moq})
                      </td>
                      <td className="p-3.5 text-right">
                        <Badge
                          tone={
                            product.stockQty === 0
                              ? 'danger'
                              : product.stockQty <= product.lowStockThreshold
                                ? 'warning'
                                : 'success'
                          }
                        >
                          {product.stockQty}
                        </Badge>
                      </td>
                      <td className="p-3.5">
                        <div className="flex flex-wrap items-center gap-1">
                          <Badge tone={product.published ? 'primary' : 'neutral'}>
                            {product.published ? t('published') : t('draft')}
                          </Badge>
                          {product.featured ? (
                            <Badge tone="accent">{t('featured')}</Badge>
                          ) : null}
                        </div>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          {product.published ? (
                            <Link
                              href={`/product/${product.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={t('viewOnStore', { design: product.designNumber })}
                              className="h-9 w-9 inline-flex items-center justify-center rounded-theme-sm text-muted hover:text-foreground hover:bg-surface-alt"
                            >
                              <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          ) : null}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(product)}
                            aria-label={t('editItem', { design: product.designNumber })}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteTarget(product)}
                            aria-label={t('deleteItem', { design: product.designNumber })}
                          >
                            <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-muted whitespace-nowrap tabular-nums">
              {t('itemsCount', { count: filtered.length })}
            </span>
            {totalPages > 1 ? (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : null}
          </div>
        </Stack>
      )}

      {/* Product Create/Edit Modal (Native Bottom Sheet on Mobile) */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={
          form.id
            ? t('modalEditTitle', { design: form.designNumber })
            : t('modalCreateTitle')
        }
        description={t('modalDescription')}
        size="xl"
        mobileSheet
      >
        <form onSubmit={handleSave}>
          <Stack gap="lg">
            <Grid cols={2} gap="md">
              <Field label={t('fieldDesignNumber')} htmlFor="p-design" required>
                <Input
                  id="p-design"
                  required
                  value={form.designNumber}
                  onChange={(e) => setForm({ ...form, designNumber: e.target.value })}
                  placeholder="ZR-1031"
                />
              </Field>
              <Field label={t('fieldName')} htmlFor="p-name" required>
                <Input
                  id="p-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Banarasi Kadwa Zari Saree"
                />
              </Field>
              <Field label={t('fieldCategory')} htmlFor="p-cat" required>
                <DropdownSelect
                  id="p-cat"
                  value={form.category}
                  onChange={(val) => setForm({ ...form, category: val })}
                  options={shopConfig.categories.map((c) => ({
                    value: c.slug,
                    label: tCat.has(`${c.slug}.name`) ? tCat(`${c.slug}.name`) : c.name,
                  }))}
                />
              </Field>
              <Field label={t('fieldFabric')} htmlFor="p-fabric" required>
                <DropdownSelect
                  id="p-fabric"
                  value={form.fabric}
                  onChange={(val) => setForm({ ...form, fabric: val })}
                  options={shopConfig.fabricTypes.map((f) => ({
                    value: f,
                    label: f,
                  }))}
                />
              </Field>
              <Field label={t('fieldWorkType')} htmlFor="p-work" required>
                <DropdownSelect
                  id="p-work"
                  value={form.workType}
                  onChange={(val) => setForm({ ...form, workType: val })}
                  options={shopConfig.workTypes.map((w) => ({
                    value: w,
                    label: w,
                  }))}
                />
              </Field>
              <Field label={t('fieldSoldAs')} htmlFor="p-unit" required>
                <DropdownSelect
                  id="p-unit"
                  value={form.soldAs}
                  onChange={(val) => setForm({ ...form, soldAs: val as SoldAsOption })}
                  options={shopConfig.soldAsOptions.map((u) => ({
                    value: u,
                    label: tProd(`units.${u}`),
                  }))}
                />
              </Field>
              <Field label={t('fieldRetailPrice')} htmlFor="p-retail" required>
                <Input
                  id="p-retail"
                  type="number"
                  min={0}
                  required
                  value={form.retailPrice}
                  onChange={(e) => setForm({ ...form, retailPrice: e.target.value })}
                />
              </Field>
              <Field label={t('fieldWholesalePrice')} htmlFor="p-wholesale" required>
                <Input
                  id="p-wholesale"
                  type="number"
                  min={0}
                  required
                  value={form.wholesalePrice}
                  onChange={(e) => setForm({ ...form, wholesalePrice: e.target.value })}
                />
              </Field>
              <Field label={t('fieldMoq')} htmlFor="p-moq" required>
                <Input
                  id="p-moq"
                  type="number"
                  min={1}
                  required
                  value={form.moq}
                  onChange={(e) => setForm({ ...form, moq: e.target.value })}
                />
              </Field>
              <Field label={t('fieldStockQty')} htmlFor="p-stock" required>
                <Input
                  id="p-stock"
                  type="number"
                  min={0}
                  required
                  value={form.stockQty}
                  onChange={(e) => setForm({ ...form, stockQty: e.target.value })}
                />
              </Field>
              <Field label={t('fieldLowStockThreshold')} htmlFor="p-threshold" required>
                <Input
                  id="p-threshold"
                  type="number"
                  min={0}
                  required
                  value={form.lowStockThreshold}
                  onChange={(e) =>
                    setForm({ ...form, lowStockThreshold: e.target.value })
                  }
                />
              </Field>
              <Field label={t('fieldColors')} htmlFor="p-colors">
                <Input
                  id="p-colors"
                  value={form.colorsText}
                  onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
                />
              </Field>
            </Grid>

            <Field label={t('fieldDescription')} htmlFor="p-desc">
              <Textarea
                id="p-desc"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Field>

            {/* Multi-Image Cloudinary Upload */}
            <Stack gap="sm" className="p-4 bg-surface-alt rounded-theme-sm border border-border">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                  {t('galleryTitle', { count: form.images.length })}
                </span>
                <label className="theme-btn-base inline-flex items-center gap-2 min-h-11 px-3 py-2 text-xs bg-surface text-foreground border-border hover:bg-background cursor-pointer">
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>{uploadingImages ? t('uploading') : t('uploadCloudinary')}</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="sr-only"
                    disabled={uploadingImages}
                    onChange={handleImageUpload}
                  />
                </label>
              </div>

              <div className="flex items-center gap-2">
                <Input
                  value={manualImageUrl}
                  onChange={(e) => setManualImageUrl(e.target.value)}
                  placeholder={t('manualUrlPlaceholder')}
                />
                <Button variant="outline" size="md" onClick={handleAddManualUrl}>
                  {t('addUrl')}
                </Button>
              </div>

              {form.images.length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {form.images.map((img, idx) => (
                    <div
                      key={`${img.url}-${idx}`}
                      className="relative rounded-theme-sm overflow-hidden border border-border"
                    >
                      <TextileImage src={img.url} alt={img.alt || form.name} aspect="3/4" />
                      {idx === 0 ? (
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 text-xs font-medium rounded-theme-sm bg-primary text-primary-foreground">
                          {t('coverLabel')}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handlePromoteCover(idx)}
                          aria-label={t('setCover')}
                          className="absolute bottom-1 left-1 h-7 w-7 rounded-theme-sm bg-surface text-accent flex items-center justify-center cursor-pointer"
                        >
                          <Star className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label={t('removeImage')}
                        className="absolute top-1 right-1 h-7 w-7 rounded-theme-sm bg-surface text-danger flex items-center justify-center cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </Stack>

            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                <span>{t('publishCheckbox')}</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                <span>{t('featuredCheckbox')}</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
              <Button variant="outline" onClick={() => setEditorOpen(false)}>
                {t('cancel')}
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                {form.id ? t('saveChanges') : t('createProduct')}
              </Button>
            </div>
          </Stack>
        </form>
      </Modal>

      {/* CSV / Excel Bulk Import Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={t('importTitle')}
        description={t('importDesc')}
        size="md"
        mobileSheet
      >
        <form onSubmit={handleBulkImport}>
          <Stack gap="md">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-theme-sm bg-surface-alt border border-border">
              <span className="text-xs text-muted">{t('needHeaders')}</span>
              <Button variant="outline" size="sm" onClick={handleDownloadSampleCsv}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('sampleCsv')}</span>
              </Button>
            </div>

            <p className="text-xs text-muted">
              {t('columnsLabel')}{' '}
              <span className="font-mono text-foreground">
                designNumber, name, category, fabric, workType, colors, soldAs, retailPrice, wholesalePrice, moq, stockQty, imageUrl
              </span>
            </p>

            <Field label={t('selectFile')} htmlFor="bulk-file" required>
              <Input
                id="bulk-file"
                type="file"
                accept=".csv,.xlsx"
                required
                onChange={(e) => setImportFile(e.target.files?.[0] ?? null)}
              />
            </Field>

            {importReport ? (
              <div className="p-4 rounded-theme-sm bg-surface-alt border border-border text-xs">
                <p className="font-semibold text-foreground">
                  {t('importSummary', {
                    created: importReport.created,
                    updated: importReport.updated,
                    errors: importReport.errors.length,
                  })}
                </p>
                {importReport.errors.slice(0, 5).map((err, i) => (
                  <p key={i} className="text-danger mt-1">
                    {t('importRowError', { row: err.row, message: err.message })}
                  </p>
                ))}
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setImportOpen(false)}>
                {t('close')}
              </Button>
              <Button type="submit" variant="primary" loading={importing} disabled={!importFile}>
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{t('runImport')}</span>
              </Button>
            </div>
          </Stack>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={t('deleteTitle')}
        description={
          deleteTarget
            ? t('deleteDesc', {
                design: deleteTarget.designNumber,
                name: deleteTarget.name,
              })
            : undefined
        }
        size="sm"
        mobileSheet
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t('cancel')}
            </Button>
            <Button variant="danger" loading={deleting} onClick={confirmDelete}>
              {t('deleteConfirm')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">{t('deleteWarning')}</p>
      </Modal>
    </Stack>
  );
}
