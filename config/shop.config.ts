import type { ThemeId } from '@/themes/types';

export type LocaleCode = 'en' | 'hi' | 'gu';
export type SoldAsOption = 'piece' | 'set' | 'meter' | 'lot';

export interface ShopCategoryConfig {
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
}

export interface FeatureToggles {
  wholesalePricing: boolean;
  retailPricing: boolean;
  stockTracking: boolean;
  brokerMode: boolean;
  onlineOrders: boolean;
}

export interface MoqRules {
  defaultWholesaleMoq: number;
  minSetOrder: number;
  minMeterOrder: number;
  minLotOrder: number;
  wholesaleNote: string;
}

export interface ShopConfig {
  shopName: string;
  shortName: string;
  tagline: string;
  description: string;
  logoUrl: string;
  heroImageUrl: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  city: string;
  state: string;
  businessHours: string;
  googleMapsLink: string;
  gstNumber: string;
  establishedYear: number;
  defaultTheme: ThemeId;
  allowCustomerThemeSwitch: boolean;
  languages: readonly LocaleCode[];
  defaultLanguage: LocaleCode;
  categories: ShopCategoryConfig[];
  fabricTypes: string[];
  workTypes: string[];
  colorSwatches: Array<{ name: string; hex: string }>;
  soldAsOptions: readonly SoldAsOption[];
  featureToggles: FeatureToggles;
  moqRules: MoqRules;
  currency: {
    code: 'INR';
    symbol: '₹';
    locale: 'en-IN';
  };
}

export const shopConfig: ShopConfig = {
  shopName: 'Zariwala Heritage Silk',
  shortName: 'Zariwala',
  tagline: 'Heirloom Banarasi Sarees, Bridal Silks & Fine Surat Dress Materials',
  description:
    'Surat mill-direct bridal sarees, pure silk organza, Chanderi dress materials, and wholesale textile lots with transparent MOQ pricing and pan-India dispatch.',
  logoUrl: '/icon.svg',
  heroImageUrl: '/images/hero-couture-desktop.jpg',
  phone: '+91 261 234 8910',
  whatsappNumber: '919825048910',
  email: 'orders@zariwalaheritage.in',
  address: 'Shop 204–208, Millennium Textile Market, Ring Road, Surat, Gujarat 395002',
  city: 'Surat',
  state: 'Gujarat',
  businessHours: 'Mon – Sat, 10:00 AM – 8:00 PM IST',
  googleMapsLink: 'https://maps.google.com/?q=Millennium+Textile+Market+Ring+Road+Surat+Gujarat',
  gstNumber: '24AABCM8241K1Z5',
  establishedYear: 1986,
  defaultTheme: 'royal-maroon-gold',
  allowCustomerThemeSwitch: true,
  languages: ['en', 'hi', 'gu'] as const,
  defaultLanguage: 'en',
  categories: [
    {
      slug: 'bridal-silk-sarees',
      name: 'Bridal Silk Sarees',
      description: 'Heavy antique zari weaves crafted for wedding trousseaus and bridal couture.',
      imageUrl: '/images/cat-bridal-silk.jpg',
    },
    {
      slug: 'banarasi-patola',
      name: 'Banarasi & Patola',
      description: 'Heritage kadwa motifs and traditional Gujarati patola silk drapes.',
      imageUrl: '/images/cat-banarasi-patola.jpg',
    },
    {
      slug: 'organza-designer-sarees',
      name: 'Organza & Designer Sarees',
      description: 'Sheer hand-embroidered organza and contemporary boutique drapes.',
      imageUrl: '/images/cat-organza-designer.jpg',
    },
    {
      slug: 'chanderi-dress-materials',
      name: 'Chanderi Dress Materials',
      description: 'Unstitched three-piece suit sets paired with woven zari dupattas.',
      imageUrl: '/images/cat-chanderi-suits.jpg',
    },
    {
      slug: 'bandhani-festive-wear',
      name: 'Bandhani & Festive Wear',
      description: 'Vibrant georgette bandhej and gota patti sarees for festive celebrations.',
      imageUrl: '/images/cat-bandhani-festive.jpg',
    },
    {
      slug: 'wholesale-fabrics-lots',
      name: 'Wholesale Fabrics & Lots',
      description: 'Mill-direct running yardage and assorted catalogue sets for boutique resellers.',
      imageUrl: '/images/cat-wholesale-lots.jpg',
    },
  ],
  fabricTypes: [
    'Pure Banarasi Silk',
    'Kanjivaram Silk',
    'Silk Organza',
    'Chanderi Silk',
    'Pure Georgette',
    'Cotton Silk',
    'Tussar Silk',
    'Satin Crepe',
    'Muslin Cotton',
  ],
  workTypes: [
    'Zari Weaving',
    'Hand Zardozi',
    'Resham Embroidery',
    'Gota Patti',
    'Bandhani Tie-Dye',
    'Meenakari Border',
    'Digital Print & Foil',
    'Mirror & Cutdana',
  ],
  colorSwatches: [
    { name: 'Royal Maroon', hex: '#6E1423' },
    { name: 'Emerald Green', hex: '#0E5A42' },
    { name: 'Rose Blush', hex: '#D89BA6' },
    { name: 'Champagne Ivory', hex: '#E6D9C3' },
    { name: 'Saffron Gold', hex: '#D97706' },
    { name: 'Midnight Navy', hex: '#1B365D' },
    { name: 'Rani Pink', hex: '#B82964' },
    { name: 'Peacock Teal', hex: '#0F6674' },
    { name: 'Antique Gold', hex: '#B8860B' },
    { name: 'Obsidian Black', hex: '#1A1A1E' },
  ],
  soldAsOptions: ['piece', 'set', 'meter', 'lot'] as const,
  featureToggles: {
    wholesalePricing: true,
    retailPricing: true,
    stockTracking: true,
    brokerMode: true,
    onlineOrders: true,
  },
  moqRules: {
    defaultWholesaleMoq: 6,
    minSetOrder: 4,
    minMeterOrder: 20,
    minLotOrder: 1,
    wholesaleNote:
      'Wholesale mill rates apply automatically when order quantity meets or exceeds the product MOQ.',
  },
  currency: {
    code: 'INR',
    symbol: '₹',
    locale: 'en-IN',
  },
};
