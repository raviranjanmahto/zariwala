# Zariwala Heritage Silk — White-Label Surat Textile Storefront Template

A single-tenant, config-driven luxury boutique and wholesale textile web application built for Surat saree, dress material, and fabric businesses on **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **MongoDB Atlas (Mongoose)**, **Auth.js v5**, **Cloudinary**, and **next-intl** (`en`, `hi`, `gu`).

One deployment = one shop. Changing `/config/shop.config.ts` and environment variables rebrands the entire storefront, while shop owners can switch between **8 boutique themes** live from `/admin/settings` with zero redeploy.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Route Handlers, `proxy.ts`), React 19, Strict TypeScript
- **Styling & Design System**: Tailwind CSS v4 + CSS variable semantic token engine, strict 4px/8px layout primitives (`Container`, `Section`, `Stack`, `Grid`, `Card`, `PageHeader`), automated spacing/token linter (`npm run check:spacing`)
- **Database**: MongoDB Atlas + Mongoose 9 (serverless connection cache, unique `designNumber`, category & weighted text search indexes)
- **Authentication**: Auth.js v5 Credentials login (`bcryptjs` password hashing + sliding-window brute-force rate limiting)
- **Media**: Cloudinary multi-image uploads + `next/image` optimization
- **Localization**: `next-intl` v4 in English (`en`), Hindi (`hi`), and Gujarati (`gu`) with `Noto Sans Devanagari` & `Noto Sans Gujarati` font fallbacks
- **PWA & SEO**: Native `manifest.ts`, PNG & maskable icons, in-app install button (Chromium + iOS Safari guide), offline banner, dynamic `sitemap.ts`, `robots.ts`, Schema.org JSON-LD, and WhatsApp Open Graph preview images

---

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and supply your real credentials:
```bash
cp .env.example .env.local
```

Required variables:
- `MONGODB_URI` — MongoDB Atlas connection string
- `AUTH_SECRET` — 32-byte random secret (`openssl rand -base64 32`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary upload credentials
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` — Initial admin credentials for `npm run create-admin`
- `NEXT_PUBLIC_APP_URL` — Public site URL (used for canonical URLs, sitemap, and WhatsApp OG previews)

### 3. Create Admin Account & Seed 30 Surat Textile Designs
```bash
npm run create-admin
npm run seed
```

### 4. Run Development Server
```bash
npm run dev
```
- Public Storefront: `http://localhost:3000`
- Admin Panel: `http://localhost:3000/admin`
- Hidden Design System & 8-Theme QA Page: `http://localhost:3000/design-system`

### 5. Verify TypeScript, Build & Spacing Guardrail
```bash
npm run lint
npm run build
```

---

## How to Add a New Theme

Every theme lives in a single file inside `/themes/` and never requires touching component code.

1. **Create `/themes/your-theme-id.ts`** exporting a `ThemeDefinition` object with:
   - `id`, `name`, `subtitle`, `defaultColorMode` (`'light' | 'dark'`)
   - `fonts`: heading & body font CSS variable stacks (preserve `var(--font-devanagari)` and `var(--font-gujarati)` fallbacks)
   - `radius`: `sm`, `md`, `lg`, `button`
   - `shadows`: `card`, `elevated`
   - `buttonStyle`: `borderWidth`, `letterSpacing`, `fontWeight`
   - `light` and `dark` palettes defining all 13 semantic tokens (`background`, `surface`, `surfaceAlt`, `foreground`, `muted`, `border`, `primary`, `primaryForeground`, `accent`, `success`, `warning`, `danger`, `ring`) with WCAG AA contrast.
2. **Add the new theme ID** to the `ThemeId` union in `/themes/types.ts`.
3. **Register it** in `/themes/index.ts` (`THEMES` map and `THEME_LIST` array) and add the ID string to the `valid` list in `/src/app/layout.tsx`'s pre-paint script.
4. **Verify visually** across light and dark modes on `/design-system`.

---

## 1-Hour Client Onboarding Playbook (Vercel Deployment)

Follow this checklist to launch a brand-new Surat textile client in under 60 minutes:

1. **Clone & Create Client Repo (5 min)**
   - Fork/duplicate this repository into a client-specific repo (one deployment = one shop).
2. **Provision MongoDB Atlas & Cloudinary (10 min)**
   - Create a dedicated MongoDB Atlas database (`<client_slug>_store`) and copy `MONGODB_URI`.
   - Create a Cloudinary folder or sub-account and copy `CLOUDINARY_*` credentials.
3. **Rebrand via `/config/shop.config.ts` (15 min)**
   - Update `shopName`, `shortName` (≤ 12 chars), `tagline`, `phone`, `whatsappNumber` (digits with `91` prefix), `address`, `googleMapsLink`, `gstNumber`, `defaultTheme`, `allowCustomerThemeSwitch`, `languages`, `categories`, `fabricTypes`, `workTypes`, `soldAsOptions`, `featureToggles`, and `moqRules`.
   - Replace `/public/icon.svg` and hero/category images in `/public/images/` if desired.
4. **Deploy to Vercel (10 min)**
   - Import the repo in Vercel, add all environment variables from `.env.example` (including `NEXT_PUBLIC_APP_URL=https://clientdomain.com`), and deploy.
5. **Bootstrap Admin & Import Client Catalog (15 min)**
   - Run `npm run create-admin` pointing to the client's `MONGODB_URI` to create their login.
   - Sign in to `https://clientdomain.com/admin/products` and upload the client's existing Excel (`.xlsx`) or CSV sheet via **CSV / Excel Import**.
6. **Final Verification & Handover (5 min)**
   - Open `/admin/settings` with the client to pick their favorite theme live from the 8 preview cards.
   - Test a WhatsApp order from `/cart`, confirm it appears in `/admin/orders` and `/admin/customers`, and verify the WhatsApp link preview card.
