import { connectDB, isDatabaseConfigured } from '@/lib/db';
import type { SerializedProduct } from '@/lib/types';
import { sanitizeRegex } from '@/lib/validation';
import { Product, type ProductDocument } from '@/models/Product';

export function serializeProduct(doc: ProductDocument | Record<string, unknown>): SerializedProduct {
  const raw = doc as Record<string, unknown>;
  const id =
    typeof raw._id === 'object' && raw._id !== null && 'toString' in raw._id
      ? String((raw._id as { toString: () => string }).toString())
      : String(raw._id ?? '');

  const imagesRaw = Array.isArray(raw.images) ? raw.images : [];
  const images = imagesRaw.map((img) => {
    const item = img as Record<string, unknown>;
    return {
      url: String(item.url ?? ''),
      publicId: item.publicId ? String(item.publicId) : undefined,
      alt: item.alt ? String(item.alt) : undefined,
    };
  });

  return {
    id,
    designNumber: String(raw.designNumber ?? ''),
    slug: String(raw.slug ?? ''),
    name: String(raw.name ?? ''),
    description: String(raw.description ?? ''),
    category: String(raw.category ?? ''),
    fabric: String(raw.fabric ?? ''),
    workType: String(raw.workType ?? ''),
    colors: Array.isArray(raw.colors) ? raw.colors.map(String) : [],
    images,
    soldAs: (raw.soldAs as SerializedProduct['soldAs']) || 'piece',
    retailPrice: Number(raw.retailPrice ?? 0),
    wholesalePrice: Number(raw.wholesalePrice ?? 0),
    moq: Number(raw.moq ?? 1),
    stockQty: Number(raw.stockQty ?? 0),
    lowStockThreshold: Number(raw.lowStockThreshold ?? 5),
    published: Boolean(raw.published),
    featured: Boolean(raw.featured),
    createdAt: raw.createdAt ? new Date(String(raw.createdAt)).toISOString() : new Date().toISOString(),
    updatedAt: raw.updatedAt ? new Date(String(raw.updatedAt)).toISOString() : new Date().toISOString(),
  };
}

export interface CatalogQueryParams {
  q?: string;
  category?: string;
  fabric?: string;
  workType?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'design';
  limit?: number;
}

export async function getNewArrivals(limit = 8): Promise<{
  dbReady: boolean;
  products: SerializedProduct[];
  error?: string;
}> {
  if (!isDatabaseConfigured()) {
    return { dbReady: false, products: [] };
  }

  try {
    await connectDB();
    const docs = await Product.find({ published: true })
      .sort({ featured: -1, createdAt: -1 })
      .limit(limit)
      .lean();
    return {
      dbReady: true,
      products: docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>)),
    };
  } catch (err) {
    return {
      dbReady: false,
      products: [],
      error: err instanceof Error ? err.message : 'Database connection error',
    };
  }
}

export async function queryPublishedCatalog(params: CatalogQueryParams): Promise<{
  dbReady: boolean;
  products: SerializedProduct[];
  error?: string;
}> {
  if (!isDatabaseConfigured()) {
    return { dbReady: false, products: [] };
  }

  try {
    await connectDB();
    const filter: Record<string, unknown> = { published: true };

    if (params.category) {
      filter.category = params.category;
    }
    if (params.fabric) {
      filter.fabric = params.fabric;
    }
    if (params.workType) {
      filter.workType = params.workType;
    }
    if (params.color) {
      filter.colors = params.color;
    }
    if (typeof params.minPrice === 'number' || typeof params.maxPrice === 'number') {
      const priceRange: Record<string, number> = {};
      if (typeof params.minPrice === 'number' && !Number.isNaN(params.minPrice)) {
        priceRange.$gte = params.minPrice;
      }
      if (typeof params.maxPrice === 'number' && !Number.isNaN(params.maxPrice)) {
        priceRange.$lte = params.maxPrice;
      }
      if (Object.keys(priceRange).length > 0) {
        filter.retailPrice = priceRange;
      }
    }

    if (params.q && params.q.trim().length > 0) {
      const safe = sanitizeRegex(params.q.trim());
      const regex = new RegExp(safe, 'i');
      filter.$or = [
        { designNumber: regex },
        { name: regex },
        { fabric: regex },
        { workType: regex },
      ];
    }

    let sortSpec: Record<string, 1 | -1> = { createdAt: -1 };
    if (params.sort === 'price-asc') {
      sortSpec = { retailPrice: 1 };
    } else if (params.sort === 'price-desc') {
      sortSpec = { retailPrice: -1 };
    } else if (params.sort === 'design') {
      sortSpec = { designNumber: 1 };
    }

    const docs = await Product.find(filter)
      .sort(sortSpec)
      .limit(params.limit ?? 60)
      .maxTimeMS(5000)
      .lean();

    return {
      dbReady: true,
      products: docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>)),
    };
  } catch (err) {
    return {
      dbReady: false,
      products: [],
      error: err instanceof Error ? err.message : 'Unable to query catalog',
    };
  }
}

export async function getPublishedProductBySlug(slug: string): Promise<{
  dbReady: boolean;
  product: SerializedProduct | null;
  related: SerializedProduct[];
}> {
  if (!isDatabaseConfigured()) {
    return { dbReady: false, product: null, related: [] };
  }

  try {
    await connectDB();
    const doc = await Product.findOne({ slug, published: true }).lean();
    if (!doc) {
      return { dbReady: true, product: null, related: [] };
    }

    const product = serializeProduct(doc as unknown as Record<string, unknown>);
    const relatedDocs = await Product.find({
      published: true,
      category: product.category,
      slug: { $ne: product.slug },
    })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean();

    return {
      dbReady: true,
      product,
      related: relatedDocs.map((d) =>
        serializeProduct(d as unknown as Record<string, unknown>)
      ),
    };
  } catch {
    return { dbReady: false, product: null, related: [] };
  }
}
