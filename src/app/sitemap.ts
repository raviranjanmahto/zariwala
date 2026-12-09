import type { MetadataRoute } from 'next';
import { shopConfig } from '@/config/shop.config';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { Product } from '@/models/Product';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/catalog`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    ...shopConfig.categories.map((cat) => ({
      url: `${baseUrl}/catalog?category=${encodeURIComponent(cat.slug)}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];

  if (isDatabaseConfigured()) {
    try {
      await connectDB();
      const products = await Product.find({ published: true })
        .select('slug updatedAt')
        .lean();
      for (const p of products) {
        entries.push({
          url: `${baseUrl}/product/${p.slug}`,
          lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
          changeFrequency: 'weekly',
          priority: 0.7,
        });
      }
    } catch {
      // Skip product entries if DB is unreachable at sitemap time
    }
  }

  return entries;
}
