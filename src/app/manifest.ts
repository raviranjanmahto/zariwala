import type { MetadataRoute } from 'next';
import { shopConfig } from '@/config/shop.config';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: shopConfig.shopName,
    short_name: shopConfig.shortName.slice(0, 12),
    description: shopConfig.description,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#FAF7F2',
    theme_color: '#731627',
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
