import { shopConfig, type FeatureToggles } from '@/config/shop.config';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { Setting } from '@/models/Setting';
import { isValidThemeId, type ThemeId } from '@/themes';

export interface EffectiveShopSettings {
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
  activeTheme: ThemeId;
  allowCustomerThemeSwitch: boolean;
  featureToggles: FeatureToggles;
  moqRules: typeof shopConfig.moqRules;
  currency: typeof shopConfig.currency;
}

export function getDefaultShopSettings(): EffectiveShopSettings {
  return {
    shopName: shopConfig.shopName,
    shortName: shopConfig.shortName,
    tagline: shopConfig.tagline,
    description: shopConfig.description,
    logoUrl: shopConfig.logoUrl,
    heroImageUrl: shopConfig.heroImageUrl,
    phone: shopConfig.phone,
    whatsappNumber: shopConfig.whatsappNumber,
    email: shopConfig.email,
    address: shopConfig.address,
    city: shopConfig.city,
    state: shopConfig.state,
    businessHours: shopConfig.businessHours,
    googleMapsLink: shopConfig.googleMapsLink,
    gstNumber: shopConfig.gstNumber,
    establishedYear: shopConfig.establishedYear,
    activeTheme: shopConfig.defaultTheme,
    allowCustomerThemeSwitch: shopConfig.allowCustomerThemeSwitch,
    featureToggles: { ...shopConfig.featureToggles },
    moqRules: { ...shopConfig.moqRules },
    currency: { ...shopConfig.currency },
  };
}

export async function getEffectiveShopSettings(): Promise<EffectiveShopSettings> {
  const defaults = getDefaultShopSettings();
  if (!isDatabaseConfigured()) {
    return defaults;
  }

  try {
    await connectDB();
    const doc = await Setting.findOne({ key: 'shop_settings' }).lean();
    if (!doc) {
      return defaults;
    }

    const activeTheme: ThemeId =
      doc.activeTheme && isValidThemeId(doc.activeTheme)
        ? doc.activeTheme
        : defaults.activeTheme;

    return {
      ...defaults,
      activeTheme,
      allowCustomerThemeSwitch:
        typeof doc.allowCustomerThemeSwitch === 'boolean'
          ? doc.allowCustomerThemeSwitch
          : defaults.allowCustomerThemeSwitch,
      shopName: doc.shopName?.trim() || defaults.shopName,
      tagline: doc.tagline?.trim() || defaults.tagline,
      phone: doc.phone?.trim() || defaults.phone,
      whatsappNumber: doc.whatsappNumber?.trim() || defaults.whatsappNumber,
      address: doc.address?.trim() || defaults.address,
      googleMapsLink: doc.googleMapsLink?.trim() || defaults.googleMapsLink,
      gstNumber: doc.gstNumber?.trim() || defaults.gstNumber,
      featureToggles: {
        wholesalePricing:
          typeof doc.featureToggles?.wholesalePricing === 'boolean'
            ? doc.featureToggles.wholesalePricing
            : defaults.featureToggles.wholesalePricing,
        retailPricing:
          typeof doc.featureToggles?.retailPricing === 'boolean'
            ? doc.featureToggles.retailPricing
            : defaults.featureToggles.retailPricing,
        stockTracking:
          typeof doc.featureToggles?.stockTracking === 'boolean'
            ? doc.featureToggles.stockTracking
            : defaults.featureToggles.stockTracking,
        brokerMode:
          typeof doc.featureToggles?.brokerMode === 'boolean'
            ? doc.featureToggles.brokerMode
            : defaults.featureToggles.brokerMode,
        onlineOrders:
          typeof doc.featureToggles?.onlineOrders === 'boolean'
            ? doc.featureToggles.onlineOrders
            : defaults.featureToggles.onlineOrders,
      },
    };
  } catch {
    return defaults;
  }
}
