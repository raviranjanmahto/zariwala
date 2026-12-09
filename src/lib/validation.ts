import { z } from 'zod';
import { isValidThemeId } from '@/themes';

export function sanitizeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function isSafeImageUrl(url: string): boolean {
  if (url.startsWith('/')) return !url.startsWith('//');
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid admin email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const productImageSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1)
    .refine((val) => isSafeImageUrl(val), 'Image URL must be relative or http(s)'),
  publicId: z.string().trim().optional(),
  alt: z.string().trim().max(160).optional(),
});

export const productInputSchema = z.object({
  designNumber: z
    .string()
    .trim()
    .min(2, 'Design number is required')
    .max(40)
    .transform((v) => v.toUpperCase()),
  name: z.string().trim().min(2, 'Product name is required').max(140),
  description: z.string().trim().max(2000).default(''),
  category: z.string().trim().min(2, 'Category is required').max(80),
  fabric: z.string().trim().min(2, 'Fabric type is required').max(80),
  workType: z.string().trim().min(2, 'Work type is required').max(80),
  colors: z.array(z.string().trim().min(1).max(40)).default([]),
  images: z.array(productImageSchema).default([]),
  soldAs: z.enum(['piece', 'set', 'meter', 'lot']).default('piece'),
  retailPrice: z.coerce.number().min(0, 'Retail price cannot be negative'),
  wholesalePrice: z.coerce.number().min(0, 'Wholesale price cannot be negative'),
  moq: z.coerce.number().int().min(1, 'MOQ must be at least 1'),
  stockQty: z.coerce.number().int().min(0, 'Stock quantity cannot be negative'),
  lowStockThreshold: z.coerce.number().int().min(0).default(5),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
});

export const stockAdjustmentSchema = z.object({
  productId: z.string().trim().min(12),
  change: z.coerce.number().int().refine((v) => v !== 0, 'Change must be non-zero'),
  reason: z.enum(['restock', 'order', 'adjustment', 'import']).default('adjustment'),
  note: z.string().trim().max(300).default(''),
});

export const orderItemInputSchema = z.object({
  productId: z.string().trim().min(12),
  color: z.string().trim().max(50).default(''),
  pricingTier: z.enum(['retail', 'wholesale']).default('retail'),
  quantity: z.coerce.number().int().min(1).max(10000),
});

export const orderCreateSchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your name').max(100),
  customerCity: z.string().trim().min(2, 'Please enter your city').max(80),
  customerPhone: z.string().trim().max(24).optional().default(''),
  businessName: z.string().trim().max(120).optional().default(''),
  brokerName: z.string().trim().max(100).optional().default(''),
  note: z.string().trim().max(500).optional().default(''),
  items: z.array(orderItemInputSchema).min(1, 'Cart cannot be empty'),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(['New', 'Confirmed', 'Dispatched', 'Done']),
});

export const settingsUpdateSchema = z.object({
  activeTheme: z
    .string()
    .trim()
    .refine((val) => isValidThemeId(val), 'Invalid theme identifier'),
  allowCustomerThemeSwitch: z.boolean().optional(),
  shopName: z.string().trim().min(2).max(100).optional(),
  tagline: z.string().trim().max(200).optional(),
  phone: z.string().trim().max(30).optional(),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\d{10,15}$/, 'WhatsApp number must be 10-15 digits with country code')
    .optional(),
  address: z.string().trim().max(300).optional(),
  googleMapsLink: z
    .string()
    .trim()
    .refine((v) => !v || isSafeExternalUrl(v), 'Google Maps link must be http(s)')
    .optional(),
  gstNumber: z.string().trim().max(30).optional(),
  featureToggles: z
    .object({
      wholesalePricing: z.boolean(),
      retailPricing: z.boolean(),
      stockTracking: z.boolean(),
      brokerMode: z.boolean(),
      onlineOrders: z.boolean(),
    })
    .optional(),
});
