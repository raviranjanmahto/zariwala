import { ImageResponse } from 'next/og';
import { shopConfig } from '@/config/shop.config';

export const alt = `${shopConfig.shopName} — ${shopConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FAF7F2',
          color: '#231618',
          padding: '64px',
          border: '16px solid #731627',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 22,
            color: '#9A6F18',
            letterSpacing: '0.08em',
          }}
        >
          <span>SURAT TEXTILE HOUSE · EST. {shopConfig.establishedYear}</span>
          <span>RETAIL & WHOLESALE MOQ</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              lineHeight: 1.08,
              color: '#731627',
            }}
          >
            {shopConfig.shopName}
          </div>
          <div
            style={{
              fontSize: 30,
              lineHeight: 1.4,
              color: '#524043',
              maxWidth: '920px',
            }}
          >
            {shopConfig.tagline}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid #E5DACB',
            paddingTop: '24px',
            fontSize: 22,
            color: '#665356',
          }}
        >
          <span>{shopConfig.address}</span>
          <span style={{ color: '#731627', fontWeight: 600 }}>
            Order on WhatsApp
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
