# Masco Operations Portal (`masco-web-app`)

A responsive, accessible React JS + Firebase serverless web application built for the **Masco** case study (Web Engineering 2221).

## Tech Stack
- **Front-end:** React 18, Vite 6, React Router 6, semantic HTML5, responsive CSS (mobile/tablet/desktop), `lucide-react` icons.
- **Back-end / Database:** Firebase Authentication (Email/Password) and Cloud Firestore (full CRUD with owner-scoped security rules).
- **Hosting:** Netlify (includes `public/_redirects` for SPA routing).

## Views (5 Wireframe Routes)
1. **Home (`/`)** — Masco overview, value proposition, architecture snapshot, and quick navigation.
2. **Catalog (`/catalog`)** — Public searchable/filterable list of Masco records loaded from Cloud Firestore.
3. **Record Detail (`/catalog/:id`)** — Single record specification view with Edit and Delete actions (with confirmation modal) visible only to the record owner.
4. **Create / Edit Record (`/manage`, `/manage/:id`)** — Protected form with client-side validation and error messages. Guests are redirected to `/auth` while preserving their intended destination.
5. **Auth / Account (`/auth`)** — Sign In, Sign Up, and authenticated Account summary with Sign Out.

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Firebase environment variables:**
   Copy `.env.example` to `.env` and fill in your Firebase Web App config values:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
   > Never commit `.env` or `.env.local` to Git or include them in submission zips.

3. **Enable Firebase services:**
   - In the Firebase Console, enable **Authentication → Sign-in method → Email/Password**.
   - Create a **Cloud Firestore** database.
   - Publish the rules from [`firestore.rules`](./firestore.rules).

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Build for production:**
   ```bash
   npm run build
   ```

## Sample / Demo Data Helper
To help markers evaluate the app quickly with zero guesswork:
1. Sign up or sign in at `/auth`.
2. Navigate to `/catalog`.
3. When the `mascoItems` collection is empty, click **Load Demo Data** to batch-insert 5 realistic Masco records owned by your signed-in account.
4. You can then immediately test search, category/status filtering, detail view, editing, and deletion (with confirmation modal).

## Firestore Collection & Schema (`mascoItems`)
| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `title` | `string` | Yes | Record title (3–120 chars) |
| `sku` | `string` | No | Stock-keeping unit code (uppercase, max 40 chars) |
| `category` | `string` | Yes | One of: Plumbing, Architectural Hardware, Smart Fixtures, Cabinetry, Industrial, Services |
| `status` | `string` | Yes | `Active`, `Draft`, or `Discontinued` |
| `price` | `number` | Yes | Unit price in GBP (`>= 0`) |
| `unit` | `string` | No | Pricing unit (e.g., `unit`, `set`, `visit`) |
| `stockQty` | `number` | No | Non-negative whole number quantity |
| `location` | `string` | No | Warehouse hub or service region |
| `summary` | `string` | Yes | Short card summary (10–280 chars) |
| `description` | `string` | Yes | Full specification description (10–4000 chars) |
| `imageUrl` | `string` | No | Optional `http(s)` image URL |
| `tags` | `string[]` | No | Searchable lowercase tags (up to 10) |
| `ownerId` | `string` | Yes | Firebase Auth UID of the creator (enforced in rules) |
| `ownerEmail` | `string` | No | Creator email for attribution |
| `ownerName` | `string` | No | Creator display name |
| `createdAt` | `Timestamp` | Yes | Firestore `serverTimestamp()` on creation |
| `updatedAt` | `Timestamp` | Yes | Firestore `serverTimestamp()` on create/update |

## Netlify Deployment
1. Push the repository (without `.env`, `node_modules/`, or `dist/`).
2. In Netlify, set:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
3. Add all 6 environment variables listed in `.env.example` under **Site settings → Environment variables**.
4. `public/_redirects` automatically deploys to `dist/_redirects` with `/* /index.html 200` so direct visits and refreshes on nested routes (e.g., `/catalog`, `/manage`) resolve cleanly.

## Security Notes
- No API keys, credentials, or passwords are hardcoded in source files or documentation.
- `firestore.rules` permits public reads on `mascoItems`, requires authentication for creates (verifying `request.resource.data.ownerId == request.auth.uid`), and restricts updates/deletes to the owner (`request.auth.uid == resource.data.ownerId`).
- When zipping `masco-web-app` for Canvas submission, exclude `node_modules/`, `dist/`, `.env`, and `.env.local`.
