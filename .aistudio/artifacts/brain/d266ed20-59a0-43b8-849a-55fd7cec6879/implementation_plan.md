# Zariwala Heritage Silk — White-Label Surat Textile Storefront & Admin Template

A single-tenant, config-driven luxury textile storefront and operations platform built for Surat saree, dress material, and fabric merchants on Next.js 16 App Router, MongoDB Atlas, and Cloudinary. Rebranding the entire storefront, catalog rules, languages, and visual identity for a new client requires updating only the central shop configuration and environment variables, while shop owners can switch between 8 boutique themes live from the admin panel with zero redeployment.

## User Review & Critical Decisions

> [!IMPORTANT]
> The plan below locks in your confirmed Phase 1 choices and highlights the environment prerequisites needed for live execution. Please review and approve before we migrate the workspace and begin coding.

- **Confirmed Framework Runtime**: Migrate the workspace to **Next.js 16 App Router** (`next@16.5.x`, React 19, TypeScript, Tailwind CSS v4) with Route Handlers and Server Actions (no separate Express server), ready for direct Vercel deployment.
- **Confirmed Database Posture**: **Live MongoDB Atlas required from the start** via Mongoose with a cached serverless connection helper and zero mock fallbacks. If `MONGODB_URI` is not yet configured in the environment, database-backed storefront pages will present a clean, actionable setup guide while the hidden design system verification route remains immediately inspectable.
- **Confirmed Default Demo Brand & Theme**: Pre-configured as **Zariwala Heritage Silk** (Surat Ring Road textile house) using the **Royal Maroon & Gold** heritage theme by default.
- **Confirmed Pricing Mode**: Both **Retail Pricing** and **Wholesale Pricing with MOQ rules** enabled out of the box (alongside toggleable stock tracking, broker mode, and online WhatsApp ordering).

> [!NOTE]
> **Environment Variables Required to Run Live Data**: To populate and test live catalog, image uploads, and admin login after build, supply `MONGODB_URI`, `AUTH_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in your environment, then run the provided admin creation and 30-product seed scripts.

---

## 1. Overview & Core Concept

- **What It Does**: Delivers an installable, mobile-first boutique catalog and WhatsApp commerce platform paired with a protected shop-owner admin suite. Customers browse textiles by design number, fabric, work type, and color in English, Hindi, or Gujarati, view retail and wholesale MOQ pricing, and submit structured orders directly to WhatsApp while automatically logging the order and customer record in MongoDB.
- **Target Audience / Persona**:
  - **Resellers & Agencies**: Onboarding Surat textile wholesalers and retail boutiques in under one hour via a single configuration file and seed scripts.
  - **Boutique Buyers & Wholesale Traders**: Mobile-heavy buyers comparing design numbers, zooming into zari/embroidery craftsmanship, checking MOQ tiers, and confirming lots via WhatsApp.
  - **Shop Owners & Staff**: Managing multi-image catalogs, bulk CSV/Excel inventory updates, stock audit logs, order fulfillment stages, and live storefront branding without touching code.
- **Key Value**: Combines couture-grade visual craft with Surat wholesale practicality—replacing messy WhatsApp photo broadcasts with a searchable, multilingual, themeable digital showroom that drives structured WhatsApp orders.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Public Storefront Discovery (Home → Catalog → Product Detail)**
   - **Home**: Opens with a refined editorial hero banner introducing Zariwala Heritage Silk, followed by featured textile categories, a curated new arrivals grid, a trust strip (Surat mill-direct assurance, GST billing, pan-India dispatch, wholesale MOQ transparency), and a contact strip with Google Maps and WhatsApp quick actions.
   - **Catalog**: Responsive product grid with fixed 3:4 portrait imagery, live search across design numbers and product names, multi-facet filters (category, fabric, color, price range, work type), and sorting (newest, price low/high, design number).
   - **Product Detail**: Two-column desktop layout (interactive gallery with swipe and pinch/click zoom on the left; contiguous purchase module on the right) and a mobile sticky bottom "Order on WhatsApp" action bar. Displays design number, fabric composition, color options, retail price, wholesale price with MOQ badge/tier breakdown, live stock status, "Add to Inquiry Cart", "Order on WhatsApp", and "Share on WhatsApp".
2. **Payment-Free WhatsApp Cart Checkout**
   - Buyers review itemized pieces/sets/meters/lots in a slide-over cart or dedicated cart view, adjust quantities respecting MOQ rules, enter Name and City (plus optional business/broker note when broker mode is enabled), and tap **Send Order on WhatsApp**.
   - The server validates items and stock, saves the order and upserts the customer record in MongoDB, clears the cart, shows an order confirmation reference, and opens a neatly formatted `wa.me` message containing design numbers, quantities, rates, and total INR estimate.
3. **Multilingual & Theme Experience**
   - Language switcher toggles seamlessly between **English (`en`)**, **Hindi (`hi`)**, and **Gujarati (`gu`)** across all storefront copy, filters, and checkout messages.
   - Light/dark mode respects system preference on first visit and executes an inline pre-paint script so there is zero flash of incorrect theme. If enabled in shop configuration, customers can also sample themes live.
4. **Admin Operations (`/admin`)**
   - Credentials-protected dashboard showing total products, low-stock alerts, pending WhatsApp orders, and recent activity.
   - **Products**: Full create/edit/publish/delete workflow with Cloudinary multi-image upload, color/fabric/work-type attributes, retail & wholesale MOQ pricing, and CSV/Excel bulk import with row-level validation preview.
   - **Stock Management**: Quick stock adjustments (inward, outward, manual correction) with low-stock threshold alerts and a full chronological StockLog audit trail.
   - **Orders & Customers**: Filterable order queue with one-click status transitions (`New` → `Confirmed` → `Dispatched` → `Done`) and a searchable customer directory auto-populated from orders.
   - **Settings**: Live shop profile overrides and an 8-theme visual gallery where each theme renders a live miniature preview card (palette swatches, heading/body typography sample, button preview) and applies instantaneously site-wide via MongoDB with no redeploy.
5. **Hidden Design System Audit (`/design-system`)**
   - Dedicated internal verification route showcasing every semantic color token, `h1`–`h6` and body typographic scale (including Hindi & Gujarati script rendering), button styles, form controls, product/stat cards, skeletons, empty/error states, and toasts—with a live switcher across all 8 themes and light/dark modes.

### Visual Identity & 8-Theme Token Engine

- **Aesthetic Direction**: Refined Indian couture house meets modern editorial catalog—generous whitespace, crisp hairline dividers, single-level elevation, zero pill-badge clutter (metadata rendered as quiet typographic runs separated by `·`), tabular numerals for all INR prices and stock counts, and subtle motion (`100–200ms` compositor-only transforms respecting `prefers-reduced-motion`).
- **Strict Semantic Token Architecture**: Every component consumes only semantic CSS variables mapped into Tailwind CSS v4 (`@theme inline`)—`background`, `surface`, `surface-alt`, `foreground`, `muted`, `border`, `primary`, `primary-foreground`, `accent`, `success`, `warning`, `danger`, and `ring`. Zero hardcoded hex or Tailwind palette classes exist in UI components.
- **8 Boutique Themes** (each defining light & dark WCAG AA palettes, heading/body font pairing, border radius scale, shadow elevation, and button geometry):
  1. **Royal Maroon & Gold** *(Default)*: Deep bridal maroon (`primary`), antique burnished gold (`accent`), warm ivory parchment canvas (`background`), Playfair Display + Poppins, softly rounded heritage corners.
  2. **Ivory Minimal**: Alabaster studio canvas, espresso ink typography, muted champagne brass accent, Cormorant Garamond + Plus Jakarta Sans, sharp architectural corners.
  3. **Midnight Luxe**: Deep obsidian velvet default atmosphere, luminous champagne gold accent, warm charcoal structural surfaces, Playfair Display + Plus Jakarta Sans, subtle luminous hairline borders.
  4. **Emerald Heritage**: Rich Banarasi emerald green, antique cream parchment, warm gold highlights, Cormorant Garamond + Poppins, classic boutique framing.
  5. **Rose Blush**: Soft blush rose petal tint, deep plum-burgundy primary, rose-gold accent, Cormorant Garamond + Plus Jakarta Sans, graceful rounded edges.
  6. **Saffron Festive**: Auspicious marigold-saffron primary, vermilion festive accent, warm sandstone canvas, Playfair Display + Poppins, celebratory crisp elevation.
  7. **Ocean Navy**: Corporate wholesale deep navy, champagne silver-gold accent, cool crisp slate surfaces, Plus Jakarta Sans + DM Sans, structured precision geometry.
  8. **Monochrome Editorial**: High-fashion gallery black and pure white, razor-sharp 0–2px corners, high-contrast Playfair Display + DM Sans, zero decorative shadows.
- **Typography & Indic Script Fidelity**: Loaded via `next/font/google` (`Playfair Display`, `Cormorant Garamond`, `Poppins`, `Plus Jakarta Sans`, `DM Sans`) with `Noto Sans Devanagari` and `Noto Sans Gujarati` wired into every font stack so Hindi and Gujarati copy render with balanced editorial weight instead of system fallbacks.

### Spacing Consistency & Responsive Ergonomics

- **Strict 4px / 8px Spacing Scale & Layout Primitives**: All spacing tokens (mobile/desktop section padding, container max-width and gutters, card padding, grid/stack/form gaps) are centralized and enforced through six reusable layout primitives used across both storefront and admin: `<Container>`, `<Section>`, `<Stack>`, `<Grid>`, `<Card>`, and `<PageHeader>`.
- **Automated Spacing Guardrail**: A dedicated verification script and ESLint rule automatically fail the build/check if any component uses arbitrary Tailwind spacing values (such as `p-[13px]`, `mt-[37px]`) or inline `style` margin/padding attributes.
- **Navigation & Mobile-First PWA**:
  - Desktop uses a clean 3-zone sticky top bar (Brand wordmark, concise navigation links, search/cart/language controls without overcrowding).
  - Mobile provides a thumb-zone bottom navigation bar (Home, Catalog, Search, Cart) and a sticky product-page WhatsApp CTA while keeping combined sticky surfaces within 15% of viewport height and touch targets at least 44×44px.
  - Installable PWA with native Next.js manifest, PNG app icons (192px, 512px, maskable, 180px Apple touch icon), an in-app install button (with iOS Safari guidance), and an offline connectivity banner.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Next.js 16 App Router with `proxy.ts` Request Pipeline**
  - *Chosen Approach*: Upgrade the workspace cleanly to Next.js 16 (`next@16.5.x`) using App Router, Route Handlers, Server Actions, async request APIs (`params`, `searchParams`, `cookies`), and Next.js 16's `proxy.ts` convention (replacing deprecated `middleware.ts`).
  - *Why*: Matches the exact Vercel deployment target and eliminates deprecated APIs, while keeping server-only code (Mongoose, Cloudinary, bcrypt) cleanly separated from edge/proxy checks.
  - *Alternatives Considered*: Keeping the Vite + Express scaffold—passed over per your confirmation so the repository deploys directly to Vercel with zero rewrites.
- **Decision 2: Cookie-Backed `next-intl` Localization Without Mandatory URL Prefixes**
  - *Chosen Approach*: Configure `next-intl` v4 to resolve the active locale (`en`, `hi`, `gu`) from a persisted cookie (defaulting to the shop configuration's default language), paired with an instant client-triggered locale switcher that updates the cookie and refreshes Server Components.
  - *Why*: Preserves clean, single canonical URLs (`/catalog`, `/product/ZR-1042`, `/admin`) that work reliably for WhatsApp Open Graph previews, PWA `start_url`, and SEO sitemaps without duplicating admin routes across locale folders.
  - *Alternatives Considered*: Path-prefixed routes (`/en/...`, `/hi/...`, `/gu/...`)—adds unnecessary complexity to admin protection and WhatsApp share links for a single-region Surat shop.
- **Decision 3: Live MongoDB Atlas Only with Explicit Configuration Diagnostics**
  - *Chosen Approach*: Use a cached global Mongoose connection helper for serverless Vercel functions. When `MONGODB_URI` is missing or unreachable, server components and API routes fail gracefully with a clear configuration notice rather than silently serving mock data.
  - *Why*: Aligns with your strict live-database requirement and prevents any confusion during client onboarding about whether data is real or mocked.
  - *Alternatives Considered*: Hybrid in-memory demo fallback—explicitly skipped per your preference.
- **Decision 4: CSS Variable Theme Registry + MongoDB Runtime Override**
  - *Chosen Approach*: Define all 8 themes as strongly typed TypeScript token definitions compiled into deterministic CSS variable rules, read the active theme from MongoDB `Setting` (falling back to `shop.config.ts`) in the root layout, and pair with an inline pre-paint script for light/dark mode.
  - *Why*: Guarantees zero flash of unstyled or wrong-themed content on initial paint and enables instant admin theme switching without rebuilding or redeploying.
  - *Alternatives Considered*: Tailwind runtime class swapping or rebuilding per theme—causes FOUC or requires a full deployment on every change.
- **Decision 5: High-Fidelity Textile Imagery & Cloudinary Media Pipeline**
  - *Chosen Approach*: Generate bespoke studio-grade Surat textile visuals for the initial seed/showcase assets alongside full signed/server-side Cloudinary upload and optimization support (`next/image` with fixed 3:4 and 16:9 aspect ratios and resilient fallback frames).
  - *Why*: Delivers boutique editorial polish immediately after seeding while supporting real shop-owner multi-image uploads in production.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System Architecture & Component Hierarchy

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                     NEXT.JS 16 APP ROUTER (VERCEL)                         │
├────────────────────────────────────────────────────────────────────────────┤
│  White-Label Shop Config  +  8-Theme Token Engine  +  next-intl (EN/HI/GU) │
│  Pre-Paint Theme Script (Zero FOUC)   │   PWA Manifest + Install Prompt    │
├───────────────────────────────┬────────────────────────────────────────────┤
│      PUBLIC STOREFRONT        │           ADMIN PANEL (/admin)             │
│  ┌─────────────────────────┐  │  ┌──────────────────────────────────────┐  │
│  │ Layout Primitives Layer │  │  │ Auth.js v5 Guard (proxy + Server)    │  │
│  │ Container/Section/Stack │  │  ├──────────────────────────────────────┤  │
│  │ Grid / Card / PageHeader│  │  │ Dashboard & Low-Stock Alerts         │  │
│  ├─────────────────────────┤  │  │ Product CRUD + Cloudinary + CSV/XLSX │  │
│  │ Home (Hero/Cats/New)    │  │  │ Stock Manager & StockLog Audit       │  │
│  │ Catalog (Search/Filter) │  │  │ Order Pipeline (New→Confirmed→Done)  │  │
│  │ Product (Zoom/MOQ/WA)   │  │  │ Customers Directory                  │  │
│  │ Cart (WhatsApp + DB)    │  │  │ Settings (Shop Info + 8-Theme Live)  │  │
│  │ /design-system (Audit)  │  │  └──────────────────┬───────────────────┘  │
│  └────────────┬────────────┘  │                     │                      │
├───────────────┴───────────────┴─────────────────────┴──────────────────────┤
│           NEXT.JS ROUTE HANDLERS (/api/*) & SERVER ACTIONS                 │
│   Public Read APIs (published only) │ Protected Write APIs (admin auth)    │
│   Zod Request Validation            │ Login Rate Limiter & Bcrypt Verify   │
│   SEO Sitemap + Dynamic WhatsApp OpenGraph Image Generator                 │
├─────────────────────────────────────┬──────────────────────────────────────┤
│     MONGODB ATLAS (MONGOOSE 9)      │        EXTERNAL INTEGRATIONS         │
│  Cached Serverless Connection       │  • Cloudinary (Multi-Image Upload)   │
│  Product · Category · Customer      │  • WhatsApp wa.me Deep-Link Orders   │
│  Order · StockLog · Setting · Admin │  • Google Maps Store Directions      │
└─────────────────────────────────────┴──────────────────────────────────────┘
```

### Data Model & State

- **Product**: `designNumber` (unique index), `slug` (unique), `name`, `description`, `category` (indexed), `fabric`, `workType`, `colors[]`, `images[]` (Cloudinary URL + publicId), `soldAs` (`piece | set | meter | lot`), `retailPrice`, `wholesalePrice`, `moq`, `stockQty`, `lowStockThreshold`, `published` (boolean), `featured` (boolean), timestamps. Compound text index across `designNumber`, `name`, `fabric`, `workType`, and `description`.
- **Category**: `name`, `slug` (unique), `description`, `imageUrl`, `sortOrder`, `active`.
- **Customer**: `name`, `phone`, `city`, `businessName` (optional for wholesale/broker buyers), `totalOrders`, `lastOrderAt`, timestamps.
- **Order**: `orderNumber` (unique human-readable ID), `customer` (ref + snapshot name/city/phone/brokerNote), embedded `items[]` (`productId`, `designNumber`, `name`, `color`, `soldAs`, `pricingTier`, `unitPrice`, `quantity`, `lineTotal`), `totalAmount`, `status` (`New | Confirmed | Dispatched | Done`), `whatsappMessage`, timestamps.
- **StockLog**: `productId`, `designNumber`, `change` (delta), `previousQty`, `newQty`, `reason` (`restock | order | adjustment | import`), `note`, `actorEmail`, timestamps.
- **Setting**: Singleton document holding runtime overrides for `activeTheme`, `allowCustomerThemeSwitch`, shop contact/address/GST/WhatsApp overrides, and feature toggles—merged on top of `shop.config.ts` defaults.
- **AdminUser**: `email` (unique), `name`, `passwordHash` (bcrypt), `role`, timestamps.
- **Client State**: Lightweight React context for the Inquiry Cart (persisted in `localStorage` with MOQ validation), Toast notification queue, Theme/Color-Mode preference, and Mobile Drawer/Zoom states.

### Interactive Component & State Mapping

- **Catalog Filtering & Search**: Query parameters (`q`, `category`, `fabric`, `color`, `workType`, `minPrice`, `maxPrice`, `sort`) synchronize with URL state so filtered views are shareable and trigger clean skeleton loading, empty-state reset actions, and published-only MongoDB queries.
- **Product Gallery & Purchase Module**: Swiping or selecting thumbnails updates the active image; tapping opens a full-screen zoom modal; selecting a color updates the WhatsApp inquiry payload and cart line item; switching between Retail and Wholesale automatically enforces the configured MOQ stepper.
- **WhatsApp Cart Checkout**: Form validation via Zod ensures Name and City are present before submitting to the order API; upon MongoDB confirmation, the response returns the saved order number and sanitized `wa.me` URL, updates stock/logs when stock tracking is active, triggers a toast, and presents an instant WhatsApp launch confirmation.
- **Admin Bulk Import & Product Form**: File upload parses CSV (`papaparse`) or Excel (`exceljs`), validates every row with Zod, previews valid vs. invalid rows, and upserts products while recording initial stock entries in `StockLog`.
- **Admin Live Theme Picker**: Clicking any of the 8 live preview cards previews the theme immediately and persists the selection to MongoDB `Setting`, triggering cache revalidation so all storefront visitors receive the new theme on next load.

### Security & Quality Safeguards

- **Server-Side Secrets & Auth**: Database credentials, `AUTH_SECRET`, Cloudinary API secrets, and admin bootstrap credentials remain strictly on the server via environment variables; admin passwords are stored exclusively as bcrypt hashes, and every admin write route and Server Action verifies the Auth.js v5 session server-side.
- **Abuse & Input Protection**: Admin login enforces per-IP/email sliding-window rate limiting to block brute-force attempts; all API payloads and query filters are validated with strict Zod schemas to prevent malformed or NoSQL-operator payloads, and all user-provided URLs/WhatsApp parameters are strictly sanitized.
- **Spacing, SEO & Onboarding Tooling**: Includes an automated layout-lint verification script banning arbitrary Tailwind spacing and inline spacing styles, dynamic metadata + sitemap + WhatsApp Open Graph image route, a 30-product Surat textile seed script, an env-driven admin creation script, and a client onboarding README covering setup, adding new themes, and 1-hour client launch steps.
