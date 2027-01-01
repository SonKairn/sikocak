# Gutta Moments

**Small Moments, Meaningful Memories.**

Gutta Moments is a commercial digital greeting marketplace. Customers choose a moment and a template, personalise an interactive greeting, pay by QRIS, and send payment proof on WhatsApp. The owner checks every payment by hand, publishes the greeting, and shares a private link. Recipients open a scrapbook-style experience that works on phones and desktops.

The whole product is bilingual: **Bahasa Indonesia (default)** and **English**. Use the `ID / EN` switch at the top of every public page, the dashboard, and the greeting page.

---

## 1. Owner checklist — from zero to live

Do these steps in order. You need an owner account for Firebase and Cloudinary. The app never needs your keys in chat or in a file that is committed to git.

### A. Firebase project

1. Go to <https://console.firebase.google.com> and create a project. Example name: `gutta-moments`.
2. In the project, open **Build → Authentication → Get started**.
3. Open the **Sign-in method** tab, choose **Email/Password**, enable it, and save. Do not enable public sign-up on the website — there is no sign-up page.
4. Open the **Users** tab and add one user with your email and a strong password. This is the only admin.
5. Copy that user's **UID**.
6. Open **Firestore Database → Create database**. Choose a region close to Indonesia (for example `asia-southeast2`) and start in production mode.
7. Open the **Rules** tab, paste the whole content of [`firestore.rules`](firestore.rules), and publish.
8. Create the collection `admins`. Add a document whose **Document ID** is the admin UID from step 5. Add a field `email` with your admin email. This allowlist is what lets the admin account into the dashboard.
9. Open **Project settings → General**, scroll to **Your apps**, and add a **Web app** (`</>`). Copy the values shown: `apiKey`, `authDomain`, `projectId`, `appId`. These are the `NEXT_PUBLIC_FIREBASE_*` values.
10. In **Authentication → Settings → Authorized domains**, add `guttamoments.vercel.app` and your local `localhost` if you test real Firebase login locally.
11. Open **Project settings → Service accounts**, choose **Node.js**, and click **Generate new private key**. Download the JSON file. Treat it like a bank password. You need `project_id`, `client_email`, and `private_key` for the `FIREBASE_*` server values.

### B. Cloudinary account

1. Go to <https://cloudinary.com> and create a free account.
2. Open the **Dashboard**. Copy **Cloud name**, **API Key**, and **API Secret**. These are the `CLOUDINARY_*` values. The API secret is server-only and must never get a `NEXT_PUBLIC_` prefix.
3. (Recommended) Open **Settings → Upload → Upload presets → Add upload preset**. Set signing mode to **Unsigned** only if you want to use it from the browser, name it for example `gutta_signed_limits`, and restrict it to images and audio with the size limits from the app. Put the preset name in `CLOUDINARY_UPLOAD_PRESET`. This preset is an extra firewall on Cloudinary's side; the app always signs uploads on its own server first.
4. No folders need to be created by hand. Uploads go to `guttamoments/template-covers`, `guttamoments/template-assets`, `guttamoments/customer-photos`, `guttamoments/customer-audio`, and `guttamoments/background-music`.

### C. Environment variables

Copy `.env.example` to `.env.local` for local work, or paste the values into Vercel. Fill at least the Firebase values and the Cloudinary values. Generate `CRON_SECRET` as a long random string. Never commit `.env.local`. Required names:

| Name | Where it is used | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public link in WhatsApp delivery messages. Use `https://guttamoments.vercel.app`. | No |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Browser login with Firebase Auth | Public web config |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Browser login | Public web config |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Browser login | Public web config |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Browser login | Public web config |
| `FIREBASE_PROJECT_ID` | Server Admin SDK | Yes |
| `FIREBASE_CLIENT_EMAIL` | Server Admin SDK | Yes |
| `FIREBASE_PRIVATE_KEY` | Server Admin SDK; keep the quotes and `\n` line breaks | Yes |
| `CLOUDINARY_CLOUD_NAME` | Upload signing and media library | No |
| `CLOUDINARY_API_KEY` | Upload signing and media library | Treat as private |
| `CLOUDINARY_API_SECRET` | Upload signing and media library | Yes |
| `CLOUDINARY_UPLOAD_PRESET` | Optional extra Cloudinary-side limits | No |
| `CRON_SECRET` | Protects the daily expiry sweep | Yes |
| `DATA_BACKEND` | Leave empty normally. `mock` is local only. | No |
| `ALLOW_MOCK_IN_PRODUCTION` | Local only: set `true` to preview a production build with mock data on your own machine. Never set on Vercel. | No |
| `ALLOWED_ORIGINS` | Optional comma-separated extra origins for a preview proxy or tunnel. Leave empty on Vercel. | No |

Production safety: in production (`NODE_ENV=production`) the app defaults to real Firebase. If Firebase keys are missing, the app shows a clear setup error. It never falls back to mock data in production. `DATA_BACKEND=mock` is blocked in production unless `ALLOW_MOCK_IN_PRODUCTION=true` is set on purpose.

### D. Vercel deployment

1. Put this project in a Git repository and import it in <https://vercel.com/new>. Use project name **`guttamoments`** so the address is `guttamoments.vercel.app`.
2. Add every environment variable from the table in **Project → Settings → Environment Variables** for Production (and Preview if wanted). Paste the Firebase private key as one line; Vercel accepts real newlines inside the value.
3. Deploy. The build command is `npm run build`; the framework preset is Next.js. No build-time database access is needed.
4. Open `https://guttamoments.vercel.app/admin`. Sign in with the Firebase admin account. If login fails, check that the `admins/{uid}` document exists and that the authorized domain includes `guttamoments.vercel.app`.
5. On **Overview → Launch preparation**, click **Install starter content**. This adds seven moments (only Birthday active), three packages (Basic Rp3.000/1 day, Standard Rp6.000/3 days, Premium Rp10.000/7 days), and default settings. Templates are deliberately not seeded. To create the first product, open **Templates → New**: the form is prefilled for **Menara Senja**, then save the metadata and upload `templates/menara-senja.html` on the following screen. The seed action is safe to run again: existing records are not overwritten or duplicated.
6. Open **Settings**. Paste the QRIS image link from catbox.moe (for example `https://files.catbox.moe/xxxxx.png`) into **Static QRIS image URL**. The seeded admin WhatsApp number stays as `083159696918`. Save. The QRIS image now appears at checkout and on order pages.
7. On **Settings → Customer reviews**, add real reviews only when you have them. Until then the home page shows an honest studio note. No reviews are invented.
8. Open the live site, create a small real test order, send proof to the admin WhatsApp, move it through **Payment verification → Review → Approve → Publish**, open the public link, then extend it once to verify expiry control.

The included `vercel.json` runs `/api/cron/expire` once a day. Expiry is also checked on every greeting request, so the cron is a cleanup job, not the only protection.

### E. Local development

Use **Node.js 24.12.0 or newer** (the current Firebase SDK dependency set declares this engine). The repository includes `.nvmrc` and the `engines.node` field so compatible environments can select the same runtime.

```bash
npm install
cp .env.example .env.local   # or use the included local mock .env.local
npm run dev
```

Open <http://localhost:3000>. Without Firebase/Cloudinary keys, development uses a local mock database (`.data/mock-db.json`) and local uploads (`.data/uploads`). A local admin session uses `MOCK_ADMIN_EMAIL` and `MOCK_ADMIN_PASSWORD`; the development fallback is `admin@guttamoments.local` / `gutta-local-admin`. **Mock mode is for local use only.** The login page labels it clearly.

```bash
npm test           # 44 unit + local storage flow tests
npm run lint       # TypeScript check
npm run build      # production build (passes without external keys)
npm run start      # serve the production build
# Preview the production build with mock data on your own machine only:
ALLOW_MOCK_IN_PRODUCTION=true npm run start
# Behind a preview proxy or tunnel, also pass ALLOWED_ORIGINS=your.host (and use localhost, not the proxy, when possible)
node scripts/build-index.mjs   # rebuild the standalone landing page index.html from scripts/index/*
node scripts/build-template-lilin.mjs   # rebuild templates/lilin-dan-harapan.html and its demo copy
node scripts/build-template-menara.mjs  # rebuild templates/menara-senja.html and its demo copy
python3 scripts/make_audio.py && ffmpeg ...      # rebuild original audio (see script header)
```

---

## 2. What is in the product

### Customer site

- `/` — landing page: navigation, hero, brand introduction, four-step process, template gallery (templates uploaded by the admin), seven occasions, live showcase of the first uploaded template, reasons to choose Gutta Moments, testimonials (honest note until real reviews exist), FAQ, final call to action, footer.
- `index.html` at the repository root — a separate, self-contained static landing page (images embedded, ID/EN toggle, WhatsApp links). Rebuild it with `node scripts/build-index.mjs` from `scripts/index/{style.css,body.html,app.js}`. It ships no template and links to WhatsApp for orders.
- `/moments` — visual moment picker. Only active moments are shown. All seven moments exist in the dashboard; Birthday is active at launch.
- `/moments/[slug]` — active templates for that moment.
- `/moments/[slug]/[templateSlug]` — real interactive demo plus price-from, features, package summary, and purchase button.
- `/customize/[templateId]` — dynamic personalisation form built from the template's configured fields, with photo/voice upload, music choice, validation, and automatic session draft recovery.
- `/preview/[templateId]` — renders the exact personalised HTML template with the customer's current name, messages, photos, and media before checkout. Customers can return to edit or continue to payment.
- `/checkout/[templateId]` — package choice, customer details, QRIS preview, final total, order creation.
- `/order/[private-key]` — private order page. Shows readable Order ID, status, QRIS, manual instructions, WhatsApp button with prefilled Order ID message, payment reference-free flow, publication link when live, and the status timeline. The key is a random 24-byte value, separate from the readable Order ID.
- `/g/[token]` — public greeting. Only active, non-expired publications load the template and content. Everything else, including unknown tokens, goes to the dedicated unavailable/expired page with no greeting data.

### Personalisation, payment, and publishing are separate records

The buyer's personalisation data is saved as a draft, rendered in `/preview/[templateId]`, and then submitted with the order. Checkout stores that data in the order snapshot; the payment record/status is not injected into the template. Payment remains manual: the customer scans the configured static QRIS and sends proof through WhatsApp, an admin marks the proof as received, checks it, approves or rejects the order, and only then publishes the greeting. Publishing copies the order's personalisation data and pinned template version into a private publication. That is why edits to a template later do not silently change an already-published greeting.

### Order statuses

`PENDING → WAITING_PAYMENT → PAYMENT_REVIEW → APPROVED | REJECTED → PUBLISHED → EXPIRED`

- Checkout creates `PENDING`.
- Opening the payment WhatsApp link marks `WAITING_PAYMENT` (nothing is marked paid).
- The admin marks **Proof received — check it** (`PAYMENT_REVIEW`) after the customer sends proof on WhatsApp.
- Only the admin can approve or reject. Only a `PAYMENT_REVIEW` order can be approved or rejected.
- Only an `APPROVED` order can be published. Database transactions block a second approval and a second publication. `APPROVED → PUBLISHED` creates the random token (32 random bytes, base64url), stores only its SHA-256 hash as the publication document ID, and records the expiry.
- Expiry is checked on the server before content is fetched. The daily cron also marks due publications inactive and their orders `EXPIRED`.
- Admin extension adds days from the current expiry, or from now if already expired. The old link becomes active again. Extension history is kept.

### Package rules

- Every template is either **free** (`price` 0) or **paid** (template price Rp1–Rp50.000), set in **Templates → Jenis harga template** in the admin panel.
- Order total = package price + template price. The server calculates it from the stored template and package; the browser never sends a price. Template cards and detail pages show the free badge or the extra template price, and checkout lists the two lines separately.
- Old templates without a price value count as free. Orders store `templatePrice` at order time.
- Duration: 1–7 days. Package price: Rp0–Rp10.000, whole rupiah only. Checked in the browser and again on the server.
- Seeds: Basic Rp3.000 / 1 day, Standard Rp6.000 / 3 days, Premium Rp10.000 / 7 days.

### Admin dashboard (`/admin`)

Private, cookie-protected, and server-verified on every request and mutation. One admin account, no public signup.

- **Overview** — total orders, payments waiting, orders needing review, approved orders, published greetings, active and expired publications, verified revenue (approved orders only), this month, average order, six-month chart, launch preparation and the idempotent starter-content button.
- **Orders** — search by Order ID, customer name, WhatsApp, email, template, or recipient; filter by status; open detail.
- **Order detail** — customer info, WhatsApp chat button, full personalised data with photo/audio previews, proof reference note, status timeline, and only the actions allowed for the current status. Publish shows the public link, delivery WhatsApp message, and copy button.
- **Payment Verification** — focused queue for `PAYMENT_REVIEW` plus a separate list of orders waiting for payment/proof.
- **Moments** — create/edit bilingual names, taglines, descriptions, cover, accent colour, icon, order, and active state.
- **Templates** — create/edit bilingual content, features, cover, active state, and dynamic fields. Upload a self-contained HTML file to create a new version. Preview the saved version in the same sandboxed iframe.
- **Packages** — create/edit bilingual name, duration, price, features, order, and active state.
- **Customers** — grouped automatically by WhatsApp number from orders; no customer accounts exist.
- **Published Greetings** — copy public link, open prefilled WhatsApp delivery message, open the greeting, extend by days, view expiry and total extensions.
- **Media Library** — list Cloudinary uploads by folder (or local files in mock mode), upload through signed server-issued uploads, copy URL, delete with confirmation.
- **Settings** — QRIS image URL with preview, admin WhatsApp number shown in local format (`083159696918`), launch note, music choices with licence notes, and real-only testimonials.

### Checkout and WhatsApp

- Order creation (`POST /api/orders`) re-reads the template, package, and settings on the server. The browser never sends the price or duration used for the order.
- WhatsApp link: `https://wa.me/6283159696918?text=...`, built from the Settings number (normalised from `083159696918`). Message includes Order ID, template, package, duration, total, recipient, and a request to send proof.
- Static QRIS is pasted by the owner in Settings. If no QRIS URL is set, checkout and order pages say so clearly. The admin must paste the QRIS link before taking real orders.
- The app never sets an order to paid automatically.

---

## 3. Template engine

The full creative and animation policy is included at [`docs/GUTTA_MOMENTS_ANIMATION_TEMPLATE_STANDARD.md`](docs/GUTTA_MOMENTS_ANIMATION_TEMPLATE_STANDARD.md). New templates should be reviewed against that standard before publication.

The engine is reusable and independent from individual templates. **No template is built in.** The admin creates a template in **Dashboard → Template** (name, moment, cover, features, personalisation fields) and uploads its `.html` file. After that, the template appears in the gallery on `/` and `/moments/[slug]`, and the demo and order flow open for it. Until the first upload, those pages show an empty gallery slot with a note for the admin.

### Upload format

- One self-contained `.html` or `.htm` file (HTML + CSS + JavaScript). Maximum **700 KiB**.
- No external `<script src>`, no `<link href>` stylesheets, no nested `<iframe>`, and a `<script>` block is required.
- **Python files cannot run on Vercel.** Upload the HTML exported from your `.py` script. The dashboard says this on the upload panel, and `.py` files are rejected with a clear message.
- A new upload creates a new immutable version (`versi-2`, `versi-3`, …). Existing publications keep the version they were sold with.

### Sandbox

Uploaded HTML is shown in an iframe with `sandbox="allow-scripts"` only. It has no same-origin access, no popups, no forms, no top navigation, and no access to the dashboard or parent page. Referrer data is not sent (`referrerPolicy="no-referrer"`). The document is wrapped with a Content-Security-Policy:

- `default-src 'none'`
- `script-src 'unsafe-inline'`, `style-src 'unsafe-inline'`
- `img-src` and `media-src`: HTTPS, localhost for development, `data:` and `blob:`
- `connect-src 'none'`, `frame-src 'none'`, `form-action 'none'`, `base-uri 'none'`

The engine injects `window.__GUTTA_DATA__` before the template runs. The file was uploaded by the trusted admin; customer-supplied values inside that data are JSON-escaped (`<`, `>` and line separators) so they cannot close the script tag.

### Data passed to a template

```json
{
  "fields": {
    "recipientName": "Nara",
    "senderName": "Raka",
    "message": "…",
    "specialDate": "2026-12-31",
    "photos": ["https://res.cloudinary.com/…"],
    "hiddenNote": "…",
    "voiceNote": "https://res.cloudinary.com/…",
    "music": "paper-waltz"
  },
  "settings": { "musicOptions": [{ "id": "paper-waltz", "name": { "id": "…", "en": "…" }, "url": "/audio/paper-waltz.mp3", "license": "…" }] },
  "locale": "id",
  "assetsBase": "https://guttamoments.vercel.app",
  "demo": false,
  "recipientName": "Nara",
  "senderName": "Raka",
  "expiresAt": "2027-01-07T…"
}
```

- Field keys and types are configured in **Templates → Personalisation fields**. Supported types: `text`, `textarea`, `date`, `photos`, `voice`, `music`. Each has Indonesian and English labels, a required toggle, optional max length for text/textarea, and a max photo count for photos (Menara Senja supports up to 8; the engine permits up to 10). Voice accepts 1 file.
- `assetsBase` is the origin of the current request. Build bundled asset URLs as `assetsBase + path`, or use absolute `https://` URLs from Cloudinary.
- Paths such as `/images/cake.jpg` or `/audio/paper-waltz.mp3` from seed data must be resolved with `assetsBase`.
- The frame reports its height with `window.parent.postMessage({ type: "gutta:resize", height }, "*")`.

### Template upload

Templates come only from the dashboard. A template is any self-contained HTML greeting that follows the upload format and reads its data from `window.__GUTTA_DATA__`. The five-step example in the sample data (`recipientName`, `senderName`, `message`, `specialDate`, `photos`, `hiddenNote`, `voiceNote`, `music`) is only a suggested field set for a Birthday template.

### Included sample template: Lilin & Harapan (Candles & Wishes)

`templates/lilin-dan-harapan.html` is a finished Birthday template that is ready to upload. It is **not seeded**, so the gallery stays empty until you add it. The flow: sealed envelope → birthday cake with five candles to blow out → letter with three polaroid photos → hidden-note pocket → ending with the song and a replay button. It has no external requests: fonts, SVG, CSS and JavaScript are inside the single file (295 KB). Bundled photo and music paths resolve with `assetsBase`. It speaks Indonesian and English from `locale`.

1. Dashboard → Templates → New. This editor is now prefilled with the first Gutta Moments product, **Menara Senja**. If you are creating Lilin & Harapan instead, set the fields for your own template.
2. For this older sample, use `photos` max 3, then save the metadata and upload `templates/lilin-dan-harapan.html`.
3. `templates/lilin-dan-harapan-demo.html` is the same file with sample data (Nara and Raka, three bundled photos, Paper Waltz). Use it only for a quick local preview; upload the non-demo file in the dashboard.

Rebuild both files with `node scripts/build-template-lilin.mjs [demoOrigin]` from `scripts/template-lilin/src.html` and the WOFF2 fonts in `scripts/template-lilin/fonts/` (Cormorant Garamond, Caveat, Manrope — SIL Open Font License, already listed in section 6).

### Included premium template: Menara Senja (The Dusk Tower)

`templates/menara-senja.html` (324 KB, self-contained) is the flagship Birthday story template. The crest of Gutta Moments is the seal on the tower gate. Flow: pull the ribbon at the gate → inside the tower, open four rooms (4F sealed letter read paragraph by paragraph, 3F photo deck with drag/swipe and lightbox, 2F curtains opened by holding a button, with a hidden star that reveals the secret note, 1F gift box with voice note/music) → climb to the top room and hold to blow out the candles → closing scene with the crest, names, date, song, and replay. Without photos it shows quote cards and a night-sky window; without a voice note or secret note the layout stays whole. Full documentation (fields, storyboard, scene specs) is in `templates/menara-senja.md`.

The **Templates → New** form is prefilled with its bilingual metadata, feature list, and all eight matching personalisation fields. Confirm the moment and price, save it, then upload `templates/menara-senja.html` from the template edit screen. `photos` is optional and configured for up to 8 photos; without uploads, the template uses its built-in quote-card and night-window fallback. `templates/menara-senja-demo.html` is the demo copy with sample data. Rebuild with `node scripts/build-template-menara.mjs [demoOrigin]` from `scripts/template-menara/{src.html,app.js,fonts/}`. Cloudinary-hosted photos are requested with automatic format/quality and a 1440px width cap; other URLs are left unchanged.

---

## 4. Architecture and security

```
src/app/                 Next.js App Router pages and route handlers
  (site)/                Customer pages with header and footer
  g/[token]/             Public greeting page (no site header)
  admin/login/           Admin login (outside the protected layout)
  admin/(dashboard)/     Protected admin pages
  api/                   Order, upload, auth session, locale, local media, cron
src/components/          Client views and shared UI
src/lib/                 Types, constants/seed, i18n, formatting, validation,
                         order state machine, greeting sandbox builder, tokens
src/server/              Firebase Admin, Cloudinary, Firestore/mock adapters,
                         seed installer
scripts/                 index.html builder, original audio synthesis, seed helper
tests/                   Vitest unit and mock-store integration tests
firestore.rules          Rules to paste into Firebase Console
```

- **Server-only secrets.** Firebase Admin and Cloudinary secret code lives in `src/server`. No `NEXT_PUBLIC_` variable holds a secret. The browser only receives the public Firebase web config.
- **Admin session.** The browser signs in using Firebase Auth (or local mock credentials). The server verifies the ID token, checks `admins/{uid}`, then sets an HTTP-only, SameSite=Lax, Secure-in-production cookie. Every protected page and server action verifies the cookie and the allowlist again.
- **Firestore access.** Admin SDK is used for all reads/writes. `firestore.rules` denies browser writes and limits public reads to active catalogue records and non-expired active publications. Orders, template source, private settings, and admin data are not publicly readable.
- **Server timestamps.** In Firestore, order creation/update/approval/publication/expiry fields use `FieldValue.serverTimestamp()`. Expiry fields are stored as Firestore Timestamps. Mock mode uses equivalent ISO server timestamps.
- **Public tokens.** 32 random bytes, base64url. Only SHA-256(token) is stored as the publication document ID. The raw token stays in the private order record. The greeting page checks existence, `active`, and `expiresAt` before fetching the template version or building any payload.
- **Uploads.** `POST /api/uploads/sign` validates purpose, type, extension, and byte limit before returning a short-lived Cloudinary signature bound to a fixed folder. The browser uploads directly to Cloudinary with that signature. Mock mode stores files under `.data/uploads` and serves them through `/api/media/local/[name]` with strict filename validation.
- **No automatic paid state.** Customer-facing code can only move `PENDING → WAITING_PAYMENT`. All other transitions are admin server actions with explicit allowed-from lists and transaction checks.
- **Template uploads.** Validated for extension, MIME, size, complete HTML, a script block, and forbidden external/embedded content. The upload version is immutable.
- **Bilingual.** UI strings live in `src/lib/i18n.ts` with parity tests. Database content stores `{ id, en }`. Content-negotiation is a cookie (`gm_locale`) with Indonesian default so shared links stay clean. The greeting payload carries the locale and the sandboxed template has its own bilingual dictionary.

### Collections

| Collection | Document ID | Notes |
| --- | --- | --- |
| `admins` | Firebase UID | Owner allowlist. Create by hand in Firebase Console. |
| `moments` | moment id | Seven seeded moments; Birthday active. Bilingual content, cover, accent, icon, order, active. |
| `templates` | template id | Public catalogue metadata plus `fields`, `latestVersion`, active/order. No HTML in this document. |
| `templateVersions` | version id | Immutable HTML source, version number, filename, size, SHA-256 checksum, uploader. |
| `packages` | package id | Bilingual name/features, `durationDays`, `price`, active, order. |
| `orders` | private access key | Full order, customer contact, template/package snapshots, custom data, status, proof reference, history, optional `publicToken`/`publicationId`. |
| `published` | SHA-256(token) | Publication snapshot, custom data, template version reference, `expiresAt`, active flag, extension history. |
| `settings` | `global` | QRIS URL, admin WhatsApp in local format, music options with licence notes, launch note, real-only testimonials. |

---

## 5. Testing status

### Checks completed for this revision

- Regenerated `templates/menara-senja.html` and `templates/menara-senja-demo.html`; the production template is about 324 KB, below the 700 KB upload limit.
- Parsed all 91 TypeScript/TSX source files with the TypeScript parser; no syntax diagnostics were found.
- Checked the Menara Senja source and build scripts with `node --check`.
- Updated the existing unit-test expectations for the new eight-photo birthday field and six-photo demo payload.

### Checks still required

A full `npm ci`, `npm test`, `npm run lint`, and `npm run build` could not be completed in the editing environment: dependency installation timed out, and the available Node runtime was 22.16.0 while the installed Firebase SDK packages require Node 24.12.0 or newer. Run the full checks after installing the version in `.nvmrc`.

The real service integrations also remain unverified until the owner supplies the Firebase Admin service-account values, Cloudinary API credentials, and QRIS image URL, then performs a real test order. Do not treat Firebase, Cloudinary, or Vercel as connected until that test succeeds.

### Production acceptance test

1. Install dependencies on Node 24.12.0 or newer, then run `npm test`, `npm run lint`, and `npm run build`.
2. Create a test template from the prefilled **Menara Senja** admin form, upload `templates/menara-senja.html`, and confirm it appears in the Birthday catalogue.
3. Submit a test personalisation with multiple photos, preview it, continue to checkout, and verify that the order keeps the same names, text, photos, and optional media.
4. Send a test payment proof through WhatsApp, move the order through manual review and approval, publish it, and open the private greeting link on a phone.
5. Verify that the greeting expires at the selected package duration and that admin extension works.

## 6. Asset licences and credits

| Asset | Source | Licence / note |
| --- | --- | --- |
| `public/images/cake.jpg` | Unsplash photo `photo-1464349095431-e9a21285b5f3` | Unsplash License (free commercial use; no selling unmodified copies as stock) |
| `public/images/flowers.jpg` | Unsplash photo `photo-1490750967868-88aa4486c946` | Unsplash License |
| `public/images/celebration.jpg` | Unsplash photo `photo-1513151233558-d860c5398176` | Unsplash License |
| `public/images/friends.jpg` | Unsplash photo `photo-1511632765486-a01980e01a18` | Unsplash License |
| `public/images/gift.jpg` | Unsplash photo `photo-1549465220-1a8b9238cd48` | Unsplash License |
| `public/images/table.jpg` | Unsplash photo `photo-1519225421980-715cb0215aed` | Unsplash License |
| `public/audio/paper-waltz.mp3` | Original composition, synthesized by `scripts/make_audio.py` | Original work for Gutta Moments; no third-party samples or melodies |
| `public/audio/slow-sunday.mp3` | Original composition, synthesized by `scripts/make_audio.py` | Original work for Gutta Moments |
| `public/images/gutta-crest.webp` | Crest image supplied by the Gutta Moments owner | Owner-provided brand artwork; optimised WebP used in the site header and social preview |
| Fonts: Cormorant Garamond, Manrope, Caveat | Google Fonts, loaded through `next/font` | SIL Open Font License 1.1 |
| Icons | Lucide (`lucide-react`) | ISC License |

No brand assets, logos, or specific template designs were copied. The Unsplash photos are used as editable demo/seed imagery under the Unsplash License; replace them with your own photos in the dashboard at any time. The originally planned AI-generated collage could not be generated during this build, so licensed stock photography was used and recorded here instead.

If you add music or images later, record the source and licence in **Settings → music licence note** and in this table.

---

## 7. Operational notes

- **QRIS**: set it in Settings before sharing the checkout. If it is empty, the order page tells the customer to contact the admin. No order is blocked from being created, but payment cannot finish until the QRIS is set.
- **WhatsApp admin number**: shown as `083159696918`. `wa.me` links use `6283159696918`. Change it only in Settings; the footer link is a static fallback to the same number.
- **Testimonials**: the empty state is intentional. Add real ones in Settings when available.
- **Expiry sweep**: `GET /api/cron/expire` requires `Authorization: Bearer $CRON_SECRET`. Vercel Cron supplies this automatically when `CRON_SECRET` is set. Without it the route returns 503. Greeting pages still enforce expiry on their own.
- **Backups**: Firestore and Cloudinary free tiers are not backups. Export Firestore data regularly before taking many orders.
- **Local data**: delete `.data/` to reset mock data and local uploads. Never copy `.data/` or `.env.local` to production.
- **Launch with only Birthday active**: activate the other moments only after each has at least one template with an uploaded HTML version; otherwise their collection pages would be empty.

---

## 8. Quick troubleshooting

| Symptom | Check |
| --- | --- |
| “Services are not connected yet” on Vercel | Firebase server variables are missing or contain literal `\n`. Re-save the private key with real newlines. |
| Admin login says account is not admin | The `admins/{uid}` document is missing or the UID is wrong. Create it in Firestore. |
| Publishes fail with permission errors | Publish `firestore.rules` and make sure the service account belongs to the same project. |
| Uploads say Cloudinary is not set up | Fill all three `CLOUDINARY_*` values and redeploy. In Vercel Preview/Production, local uploads are disabled. |
| Uploaded template shows a blank frame | Open it in a new tab? It cannot be opened directly. Check the preview on the template page and the browser console. Use `assetsBase + path` for bundled assets, avoid external scripts/styles, and keep the file under 700 KB. |
| Greeting link shows the expired page | The publication is inactive or past `expiresAt`. Extend it from **Published Greetings**. |
| Customer cannot find the order page | The order URL contains a private key, not the readable Order ID. Ask them to use the exact link from checkout. |

---

Built for Gutta Moments. **Small Moments, Meaningful Memories.**


## Product direction update — Gutta Studio

Gutta Moments is transitioning toward an asset-based, scene-driven visual editor. Existing standalone HTML templates remain supported for legacy greetings and previously published orders. New template development should follow `docs/GUTTA_STUDIO_PRODUCT_DIRECTION.md`: reusable image assets, editable layers, scene/storyboard configuration, animation presets, and a shared recipient-facing player.

The admin dashboard must remain multi-page. Desktop uses a persistent sidebar; mobile uses a fixed bottom navigation with safe-area support. The mobile Assets destination currently routes to the existing Media manager so there is one source of truth for uploads.

Important architecture note: the current implementation uses Firebase/Firestore. PostgreSQL + Prisma appears as a target in the original stack plan, but it has not been migrated. Do not claim PostgreSQL is active or dual-write order data without an approved migration.
