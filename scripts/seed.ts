import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { shopConfig } from '../config/shop.config';
import { slugifyText } from '../src/lib/validation';
import { Category } from '../src/models/Category';
import { Product } from '../src/models/Product';
import { Setting } from '../src/models/Setting';
import { StockLog } from '../src/models/StockLog';

dotenv.config({ path: '.env.local' });
dotenv.config();

interface SeedProductSpec {
  designNumber: string;
  name: string;
  category: string;
  fabric: string;
  workType: string;
  colors: string[];
  images: string[];
  soldAs: 'piece' | 'set' | 'meter' | 'lot';
  retailPrice: number;
  wholesalePrice: number;
  moq: number;
  stockQty: number;
  featured?: boolean;
  description: string;
}

const DEMO_PRODUCTS: SeedProductSpec[] = [
  {
    designNumber: 'ZR-1001',
    name: 'Royal Maroon Kadwa Zari Bridal Banarasi Saree',
    category: 'bridal-silk-sarees',
    fabric: 'Pure Banarasi Silk',
    workType: 'Zari Weaving',
    colors: ['Royal Maroon', 'Rani Pink', 'Antique Gold'],
    images: ['/images/cat-bridal-silk.jpg', '/images/detail-zari-bandhani.jpg'],
    soldAs: 'piece',
    retailPrice: 7850,
    wholesalePrice: 5450,
    moq: 4,
    stockQty: 26,
    featured: true,
    description:
      'Heirloom bridal Banarasi drape woven with dense antique gold zari pallu and running brocade blouse piece.',
  },
  {
    designNumber: 'ZR-1002',
    name: 'Emerald Meenakari Temple Border Kanjivaram Saree',
    category: 'banarasi-patola',
    fabric: 'Kanjivaram Silk',
    workType: 'Meenakari Border',
    colors: ['Emerald Green', 'Peacock Teal', 'Royal Maroon'],
    images: ['/images/detail-emerald-zari.jpg', '/images/cat-banarasi-patola.jpg'],
    soldAs: 'piece',
    retailPrice: 6950,
    wholesalePrice: 4850,
    moq: 4,
    stockQty: 18,
    featured: true,
    description:
      'Rich emerald Kanjivaram silk adorned with hand-knotted tassels and traditional meenakari zari temple borders.',
  },
  {
    designNumber: 'ZR-1003',
    name: 'Rose Blush Pearl & Resham Silk Organza Saree',
    category: 'organza-designer-sarees',
    fabric: 'Silk Organza',
    workType: 'Resham Embroidery',
    colors: ['Rose Blush', 'Champagne Ivory', 'Rani Pink'],
    images: ['/images/prod-terracotta-silk.jpg', '/images/detail-gold-silk.jpg'],
    soldAs: 'piece',
    retailPrice: 4650,
    wholesalePrice: 3150,
    moq: 6,
    stockQty: 34,
    featured: true,
    description:
      'Featherlight translucent organza featuring fine tonal resham botanical vines and scalloped zari edging.',
  },
  {
    designNumber: 'ZR-1004',
    name: 'Champagne Ivory Chanderi Zari Unstitched Suit Set',
    category: 'chanderi-dress-materials',
    fabric: 'Chanderi Silk',
    workType: 'Zari Weaving',
    colors: ['Champagne Ivory', 'Rose Blush', 'Antique Gold'],
    images: ['/images/prod-handloom-check.jpg', '/images/detail-brocade-border.jpg'],
    soldAs: 'set',
    retailPrice: 3450,
    wholesalePrice: 2250,
    moq: 4,
    stockQty: 42,
    featured: true,
    description:
      'Three-piece unstitched Chanderi silk kurta, santoon bottom, and full-width woven zari dupatta.',
  },
  {
    designNumber: 'ZR-1005',
    name: 'Saffron Marigold Bandhani Gota Patti Festive Saree',
    category: 'bandhani-festive-wear',
    fabric: 'Pure Georgette',
    workType: 'Gota Patti',
    colors: ['Saffron Gold', 'Rani Pink', 'Royal Maroon'],
    images: ['/images/hero-couture-mobile.jpg', '/images/cat-wholesale-lots.jpg'],
    soldAs: 'piece',
    retailPrice: 4250,
    wholesalePrice: 2890,
    moq: 6,
    stockQty: 29,
    featured: false,
    description:
      'Hand-tied Gujarati bandhej motifs over pure flowing georgette finished with shimmering antique gota patti.',
  },
  {
    designNumber: 'ZR-1006',
    name: 'Zardozi Heritage Bridal Sindoori Silk Saree',
    category: 'bridal-silk-sarees',
    fabric: 'Pure Banarasi Silk',
    workType: 'Hand Zardozi',
    colors: ['Royal Maroon', 'Antique Gold'],
    images: ['/images/prod-plum-handloom.jpg', '/images/detail-zari-bandhani.jpg'],
    soldAs: 'piece',
    retailPrice: 9400,
    wholesalePrice: 6850,
    moq: 3,
    stockQty: 4,
    featured: true,
    description:
      'Signature bridal edition showcasing hand-stitched dabka zardozi medallions along a 6-inch woven zari border.',
  },
  {
    designNumber: 'ZR-1007',
    name: 'Surat Patola Double-Ikat Inspired Emerald Silk Saree',
    category: 'banarasi-patola',
    fabric: 'Pure Banarasi Silk',
    workType: 'Zari Weaving',
    colors: ['Emerald Green', 'Royal Maroon', 'Peacock Teal'],
    images: ['/images/detail-emerald-zari.jpg', '/images/cat-banarasi-patola.jpg'],
    soldAs: 'piece',
    retailPrice: 5850,
    wholesalePrice: 4100,
    moq: 6,
    stockQty: 22,
    description:
      'Geometric Navratna patola motifs woven in Surat silk with rich contrast pallu and silk tassels.',
  },
  {
    designNumber: 'ZR-1008',
    name: 'Pastel Petal Cutdana Border Organza Drape',
    category: 'organza-designer-sarees',
    fabric: 'Silk Organza',
    workType: 'Mirror & Cutdana',
    colors: ['Rose Blush', 'Champagne Ivory', 'Peacock Teal'],
    images: ['/images/prod-terracotta-silk.jpg', '/images/detail-gold-silk.jpg'],
    soldAs: 'piece',
    retailPrice: 5100,
    wholesalePrice: 3550,
    moq: 6,
    stockQty: 15,
    description:
      'Cocktail-ready pastel silk organza with delicate hand-beaded cutdana border and matching raw silk blouse.',
  },
  {
    designNumber: 'ZR-1009',
    name: 'Ivory & Antique Gold Zari Weave Suit Material',
    category: 'chanderi-dress-materials',
    fabric: 'Chanderi Silk',
    workType: 'Resham Embroidery',
    colors: ['Champagne Ivory', 'Emerald Green', 'Rose Blush'],
    images: ['/images/prod-handloom-check.jpg', '/images/detail-brocade-border.jpg'],
    soldAs: 'set',
    retailPrice: 2950,
    wholesalePrice: 1920,
    moq: 4,
    stockQty: 38,
    description:
      'Boutique unstitched dress material with yoke embroidery and sheer Banarasi organza dupatta.',
  },
  {
    designNumber: 'ZR-1010',
    name: 'Haldi Marigold Foil & Bandhani Georgette Saree',
    category: 'bandhani-festive-wear',
    fabric: 'Pure Georgette',
    workType: 'Bandhani Tie-Dye',
    colors: ['Saffron Gold', 'Rani Pink'],
    images: ['/images/hero-couture-mobile.jpg', '/images/cat-wholesale-lots.jpg'],
    soldAs: 'piece',
    retailPrice: 3150,
    wholesalePrice: 2150,
    moq: 6,
    stockQty: 44,
    description:
      'Vibrant haldi and mehendi ceremony saree crafted on breathable Surat georgette with foil border.',
  },
  {
    designNumber: 'ZR-1011',
    name: 'Mill-Direct Raw Banarasi Brocade Running Fabric',
    category: 'wholesale-fabrics-lots',
    fabric: 'Pure Banarasi Silk',
    workType: 'Zari Weaving',
    colors: ['Royal Maroon', 'Emerald Green', 'Midnight Navy', 'Antique Gold'],
    images: ['/images/prod-terracotta-silk.jpg', '/images/cat-chanderi-suits.jpg'],
    soldAs: 'piece',
    retailPrice: 890,
    wholesalePrice: 590,
    moq: 20,
    stockQty: 160,
    description:
      '44-inch wide heavy zari brocade yardage ideal for couture lehengas, blouses, and sherwanis.',
  },
  {
    designNumber: 'ZR-1012',
    name: 'Assorted 8-Piece Bridal Zari Catalogue Lot',
    category: 'wholesale-fabrics-lots',
    fabric: 'Kanjivaram Silk',
    workType: 'Zari Weaving',
    colors: ['Royal Maroon', 'Emerald Green', 'Rani Pink', 'Saffron Gold'],
    images: ['/images/prod-plum-handloom.jpg', '/images/prod-crimson-weave.jpg'],
    soldAs: 'lot',
    retailPrice: 32000,
    wholesalePrice: 26800,
    moq: 1,
    stockQty: 9,
    description:
      'Complete 8-colour bridal showroom catalogue bundle with printed lookbook folder for retail counters.',
  },
  {
    designNumber: 'ZR-1013',
    name: 'Wine Maroon Zari Booti Katan Silk Saree',
    category: 'bridal-silk-sarees',
    fabric: 'Pure Banarasi Silk',
    workType: 'Zari Weaving',
    colors: ['Royal Maroon', 'Obsidian Black'],
    images: ['/images/prod-terracotta-silk.jpg', '/images/cat-chanderi-suits.jpg'],
    soldAs: 'piece',
    retailPrice: 6450,
    wholesalePrice: 4480,
    moq: 6,
    stockQty: 19,
    description:
      'Soft-fall katan silk embellished with evenly spaced antique paisley zari bootis throughout the body.',
  },
  {
    designNumber: 'ZR-1014',
    name: 'Deep Forest Emerald Jangla Brocade Saree',
    category: 'banarasi-patola',
    fabric: 'Pure Banarasi Silk',
    workType: 'Meenakari Border',
    colors: ['Emerald Green', 'Midnight Navy'],
    images: ['/images/detail-emerald-zari.jpg', '/images/cat-banarasi-patola.jpg'],
    soldAs: 'piece',
    retailPrice: 7250,
    wholesalePrice: 5150,
    moq: 4,
    stockQty: 3,
    description:
      'All-over jangla floral vine weave in gold zari over lustrous deep emerald silk.',
  },
  {
    designNumber: 'ZR-1015',
    name: 'Dusty Rose Floral Digital & Zari Organza Saree',
    category: 'organza-designer-sarees',
    fabric: 'Silk Organza',
    workType: 'Digital Print & Foil',
    colors: ['Rose Blush', 'Champagne Ivory'],
    images: ['/images/prod-terracotta-silk.jpg', '/images/detail-gold-silk.jpg'],
    soldAs: 'piece',
    retailPrice: 2850,
    wholesalePrice: 1850,
    moq: 8,
    stockQty: 52,
    description:
      'Watercolour botanical digital print layered with subtle metallic zari border for daytime festivities.',
  },
  {
    designNumber: 'ZR-1016',
    name: 'Sandstone Cream Cotton-Silk Embroidered Suit Set',
    category: 'chanderi-dress-materials',
    fabric: 'Cotton Silk',
    workType: 'Resham Embroidery',
    colors: ['Champagne Ivory', 'Saffron Gold', 'Peacock Teal'],
    images: ['/images/prod-handloom-check.jpg', '/images/detail-brocade-border.jpg'],
    soldAs: 'set',
    retailPrice: 2450,
    wholesalePrice: 1580,
    moq: 6,
    stockQty: 48,
    description:
      'All-season cotton silk unstitched dress set with fine neckline resham motifs and woven dupatta.',
  },
  {
    designNumber: 'ZR-1017',
    name: 'Kesaria Gota Patti Bridal Chunri Saree',
    category: 'bandhani-festive-wear',
    fabric: 'Pure Georgette',
    workType: 'Gota Patti',
    colors: ['Saffron Gold', 'Royal Maroon'],
    images: ['/images/hero-couture-mobile.jpg', '/images/cat-wholesale-lots.jpg'],
    soldAs: 'piece',
    retailPrice: 4950,
    wholesalePrice: 3450,
    moq: 6,
    stockQty: 21,
    description:
      'Traditional Rajasthani-Gujarati auspicious chunri with intricate gota patti corners and silk lace.',
  },
  {
    designNumber: 'ZR-1018',
    name: 'Dyed Pure Silk Organza Boutique Yardage',
    category: 'wholesale-fabrics-lots',
    fabric: 'Silk Organza',
    workType: 'Digital Print & Foil',
    colors: ['Rose Blush', 'Champagne Ivory', 'Emerald Green', 'Saffron Gold'],
    images: ['/images/prod-terracotta-silk.jpg', '/images/detail-gold-silk.jpg'],
    soldAs: 'piece',
    retailPrice: 540,
    wholesalePrice: 360,
    moq: 25,
    stockQty: 240,
    description:
      'Crisp 44-inch organza base fabric dyed in curated pastel and jewel shades for designer studios.',
  },
  {
    designNumber: 'ZR-1019',
    name: 'Crimson Velvet Pallu Bridal Satin Crepe Saree',
    category: 'bridal-silk-sarees',
    fabric: 'Satin Crepe',
    workType: 'Hand Zardozi',
    colors: ['Royal Maroon', 'Rani Pink'],
    images: ['/images/prod-terracotta-silk.jpg', '/images/cat-chanderi-suits.jpg'],
    soldAs: 'piece',
    retailPrice: 6150,
    wholesalePrice: 4290,
    moq: 6,
    stockQty: 14,
    description:
      'Fluid satin crepe reception drape with antique hand zardozi scallop border.',
  },
  {
    designNumber: 'ZR-1020',
    name: 'Peacock Teal Kanjivaram Tissue Zari Saree',
    category: 'banarasi-patola',
    fabric: 'Kanjivaram Silk',
    workType: 'Zari Weaving',
    colors: ['Peacock Teal', 'Emerald Green', 'Midnight Navy'],
    images: ['/images/detail-emerald-zari.jpg', '/images/cat-banarasi-patola.jpg'],
    soldAs: 'piece',
    retailPrice: 7600,
    wholesalePrice: 5400,
    moq: 4,
    stockQty: 16,
    description:
      'Dual-tone tissue zari sheen woven into supple Kanjivaram silk with contrasting korvai border.',
  },
  {
    designNumber: 'ZR-1021',
    name: 'Blush Tussar Silk Handloom Zari Border Saree',
    category: 'organza-designer-sarees',
    fabric: 'Tussar Silk',
    workType: 'Zari Weaving',
    colors: ['Rose Blush', 'Champagne Ivory', 'Antique Gold'],
    images: ['/images/prod-terracotta-silk.jpg', '/images/detail-gold-silk.jpg'],
    soldAs: 'piece',
    retailPrice: 5350,
    wholesalePrice: 3750,
    moq: 6,
    stockQty: 24,
    description:
      'Organic textured tussar silk finished with muted antique zari selvedges and hand-rolled edges.',
  },
  {
    designNumber: 'ZR-1022',
    name: 'Festive Muslin Cotton Gota Work Suit Material',
    category: 'chanderi-dress-materials',
    fabric: 'Muslin Cotton',
    workType: 'Gota Patti',
    colors: ['Champagne Ivory', 'Saffron Gold', 'Rose Blush'],
    images: ['/images/prod-handloom-check.jpg', '/images/detail-brocade-border.jpg'],
    soldAs: 'set',
    retailPrice: 2290,
    wholesalePrice: 1490,
    moq: 6,
    stockQty: 56,
    description:
      'Soft breathable Surat muslin three-piece dress material with delicate gota patti daman detailing.',
  },
  {
    designNumber: 'ZR-1023',
    name: 'Navratri Mirror & Bandhani Silk Georgette Saree',
    category: 'bandhani-festive-wear',
    fabric: 'Pure Georgette',
    workType: 'Mirror & Cutdana',
    colors: ['Saffron Gold', 'Rani Pink', 'Emerald Green'],
    images: ['/images/hero-couture-mobile.jpg', '/images/cat-wholesale-lots.jpg'],
    soldAs: 'piece',
    retailPrice: 4600,
    wholesalePrice: 3190,
    moq: 6,
    stockQty: 2,
    description:
      'Festive mirror-embellished border over traditional bandhani print tailored for garba and sangeet nights.',
  },
  {
    designNumber: 'ZR-1024',
    name: 'Chanderi Unstitched Wholesale 10-Set Boutique Lot',
    category: 'wholesale-fabrics-lots',
    fabric: 'Chanderi Silk',
    workType: 'Resham Embroidery',
    colors: ['Champagne Ivory', 'Rose Blush', 'Peacock Teal', 'Emerald Green'],
    images: ['/images/prod-handloom-check.jpg', '/images/detail-brocade-border.jpg'],
    soldAs: 'lot',
    retailPrice: 21500,
    wholesalePrice: 17400,
    moq: 1,
    stockQty: 12,
    description:
      'Curated 10-piece assorted Chanderi suit set lot packed in individual zip pouches for retail boutiques.',
  },
  {
    designNumber: 'ZR-1025',
    name: 'Maharani Antique Gold Tissue Banarasi Bridal Saree',
    category: 'bridal-silk-sarees',
    fabric: 'Pure Banarasi Silk',
    workType: 'Zari Weaving',
    colors: ['Antique Gold', 'Royal Maroon'],
    images: ['/images/prod-plum-handloom.jpg', '/images/prod-crimson-weave.jpg'],
    soldAs: 'piece',
    retailPrice: 8950,
    wholesalePrice: 6450,
    moq: 4,
    stockQty: 11,
    description:
      'Luminous golden tissue silk bridal saree woven with fine floral jaal motifs and velvet-piped border.',
  },
  {
    designNumber: 'ZR-1026',
    name: 'Midnight Navy & Champagne Zari Reception Silk Saree',
    category: 'banarasi-patola',
    fabric: 'Kanjivaram Silk',
    workType: 'Zari Weaving',
    colors: ['Midnight Navy', 'Obsidian Black', 'Emerald Green'],
    images: ['/images/detail-emerald-zari.jpg', '/images/cat-banarasi-patola.jpg'],
    soldAs: 'piece',
    retailPrice: 6750,
    wholesalePrice: 4690,
    moq: 4,
    stockQty: 20,
    description:
      'Evening reception silk in deep midnight navy contrasted with understated champagne gold zari weaving.',
  },
  {
    designNumber: 'ZR-1027',
    name: 'Pearl Ivory Tissue Organza Scallop Saree',
    category: 'organza-designer-sarees',
    fabric: 'Silk Organza',
    workType: 'Resham Embroidery',
    colors: ['Champagne Ivory', 'Rose Blush'],
    images: ['/images/prod-terracotta-silk.jpg', '/images/detail-gold-silk.jpg'],
    soldAs: 'piece',
    retailPrice: 4850,
    wholesalePrice: 3350,
    moq: 6,
    stockQty: 28,
    description:
      'Minimalist couture organza saree with pearl-toned resham florals and shimmering tissue sheen.',
  },
  {
    designNumber: 'ZR-1028',
    name: 'Banarasi Silk Dupatta & Kurta Unstitched Ensemble',
    category: 'chanderi-dress-materials',
    fabric: 'Pure Banarasi Silk',
    workType: 'Meenakari Border',
    colors: ['Champagne Ivory', 'Royal Maroon', 'Emerald Green'],
    images: ['/images/prod-handloom-check.jpg', '/images/detail-brocade-border.jpg'],
    soldAs: 'set',
    retailPrice: 4150,
    wholesalePrice: 2790,
    moq: 4,
    stockQty: 31,
    description:
      'Festive three-piece dress material starring a heavy meenakari woven Banarasi silk dupatta.',
  },
  {
    designNumber: 'ZR-1029',
    name: 'Rani & Saffron Leheriya Georgette Festive Saree',
    category: 'bandhani-festive-wear',
    fabric: 'Pure Georgette',
    workType: 'Gota Patti',
    colors: ['Saffron Gold', 'Rani Pink'],
    images: ['/images/hero-couture-mobile.jpg', '/images/cat-wholesale-lots.jpg'],
    soldAs: 'piece',
    retailPrice: 3650,
    wholesalePrice: 2450,
    moq: 6,
    stockQty: 36,
    description:
      'Diagonal festive leheriya stripes over fluid Surat georgette trimmed with hand-applied gota patti.',
  },
  {
    designNumber: 'ZR-1030',
    name: 'Surat Silk Satin Crepe Plain Dyed Running Fabric',
    category: 'wholesale-fabrics-lots',
    fabric: 'Satin Crepe',
    workType: 'Digital Print & Foil',
    colors: ['Royal Maroon', 'Emerald Green', 'Midnight Navy', 'Rose Blush', 'Obsidian Black'],
    images: ['/images/prod-terracotta-silk.jpg', '/images/cat-chanderi-suits.jpg'],
    soldAs: 'piece',
    retailPrice: 460,
    wholesalePrice: 295,
    moq: 30,
    stockQty: 310,
    description:
      'High-drape 44-inch Surat satin crepe fabric stocked in 10 core boutique shades for bulk tailoring.',
  },
];

async function main() {
  const isDryRun = process.argv.includes('--dry-run');

  if (isDryRun) {
    const seenDesignNumbers = new Set<string>();
    const seenSlugs = new Set<string>();

    for (let i = 0; i < shopConfig.categories.length; i++) {
      const cat = shopConfig.categories[i];
      await new Category({
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: i,
        active: true,
      }).validate();
    }

    await new Setting({
      key: 'shop_settings',
      activeTheme: shopConfig.defaultTheme,
      allowCustomerThemeSwitch: shopConfig.allowCustomerThemeSwitch,
      shopName: shopConfig.shopName,
      tagline: shopConfig.tagline,
      phone: shopConfig.phone,
      whatsappNumber: shopConfig.whatsappNumber,
      address: shopConfig.address,
      googleMapsLink: shopConfig.googleMapsLink,
      gstNumber: shopConfig.gstNumber,
      featureToggles: shopConfig.featureToggles,
    }).validate();

    for (const item of DEMO_PRODUCTS) {
      const slug = `${slugifyText(item.name)}-${slugifyText(item.designNumber)}`;
      if (seenDesignNumbers.has(item.designNumber)) {
        throw new Error(`Duplicate designNumber in seed data: ${item.designNumber}`);
      }
      if (seenSlugs.has(slug)) {
        throw new Error(`Duplicate slug in seed data: ${slug}`);
      }
      seenDesignNumbers.add(item.designNumber);
      seenSlugs.add(slug);

      const doc = new Product({
        designNumber: item.designNumber,
        slug,
        name: item.name,
        description: item.description,
        category: item.category,
        fabric: item.fabric,
        workType: item.workType,
        colors: item.colors,
        images: item.images.map((url) => ({ url, alt: item.name })),
        soldAs: item.soldAs,
        retailPrice: item.retailPrice,
        wholesalePrice: item.wholesalePrice,
        moq: item.moq,
        stockQty: item.stockQty,
        lowStockThreshold: 5,
        published: true,
        featured: Boolean(item.featured),
      });
      await doc.validate();

      await new StockLog({
        productId: doc._id,
        designNumber: doc.designNumber,
        productName: doc.name,
        change: doc.stockQty,
        previousQty: 0,
        newQty: doc.stockQty,
        reason: 'import',
        note: 'Initial 30-product Surat demo catalog seed',
        actorEmail: 'seed-script',
      }).validate();
    }

    console.log(
      `Dry-run validation PASSED: ${shopConfig.categories.length} categories, 1 shop setting, and ${DEMO_PRODUCTS.length} unique products + stock logs verified against Mongoose schemas.`
    );
    return;
  }

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.error('Error: MONGODB_URI is required to run the seed script.');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB Atlas.');

  await Promise.all([
    Category.syncIndexes(),
    Setting.syncIndexes(),
    Product.syncIndexes(),
    StockLog.syncIndexes(),
  ]);

  // 1. Seed Categories
  for (let i = 0; i < shopConfig.categories.length; i++) {
    const cat = shopConfig.categories[i];
    await Category.findOneAndUpdate(
      { slug: cat.slug },
      {
        $set: {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          imageUrl: cat.imageUrl,
          sortOrder: i,
          active: true,
        },
      },
      { upsert: true }
    );
  }
  console.log(`Upserted ${shopConfig.categories.length} categories.`);

  // 2. Seed Default Shop Settings if absent
  await Setting.findOneAndUpdate(
    { key: 'shop_settings' },
    {
      $setOnInsert: {
        key: 'shop_settings',
        activeTheme: shopConfig.defaultTheme,
        allowCustomerThemeSwitch: shopConfig.allowCustomerThemeSwitch,
        shopName: shopConfig.shopName,
        tagline: shopConfig.tagline,
        phone: shopConfig.phone,
        whatsappNumber: shopConfig.whatsappNumber,
        address: shopConfig.address,
        googleMapsLink: shopConfig.googleMapsLink,
        gstNumber: shopConfig.gstNumber,
        featureToggles: shopConfig.featureToggles,
      },
    },
    { upsert: true }
  );

  // 3. Seed 30 Surat Textile Products
  let createdCount = 0;
  for (const item of DEMO_PRODUCTS) {
    const slug = `${slugifyText(item.name)}-${slugifyText(item.designNumber)}`;
    const existing = await Product.findOne({ designNumber: item.designNumber });
    if (existing) {
      continue;
    }

    const created = await Product.create({
      designNumber: item.designNumber,
      slug,
      name: item.name,
      description: item.description,
      category: item.category,
      fabric: item.fabric,
      workType: item.workType,
      colors: item.colors,
      images: item.images.map((url) => ({ url, alt: item.name })),
      soldAs: item.soldAs,
      retailPrice: item.retailPrice,
      wholesalePrice: item.wholesalePrice,
      moq: item.moq,
      stockQty: item.stockQty,
      lowStockThreshold: 5,
      published: true,
      featured: Boolean(item.featured),
    });

    await StockLog.create({
      productId: created._id,
      designNumber: created.designNumber,
      productName: created.name,
      change: created.stockQty,
      previousQty: 0,
      newQty: created.stockQty,
      reason: 'import',
      note: 'Initial 30-product Surat demo catalog seed',
      actorEmail: 'seed-script',
    });

    createdCount++;
  }

  console.log(
    `Seed complete: ${createdCount} new products created (${DEMO_PRODUCTS.length} total demo designs checked).`
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Seed script failed:', err);
  process.exit(1);
});
