# RouteOps

> Field-sales operations platform — interactive map dashboard + mobile-first rep app for coordinating store visits across distributed retail networks.

**🟢 Live demo:** _add your Vercel URL here after deploy_

This is a portfolio demo built to showcase a production-style internal tool I designed and shipped for a multi-brand field-sales operation. The original product runs against Airtable (3 brand bases), Supabase + PostGIS, and Google OAuth; **this open version replaces those services with a bundled JSON dataset of 100 real Florida chain restaurants and a role switch in the UI** so anyone can run it without keys, accounts, or backend infrastructure.

---

## What it demonstrates

| Capability | How |
|---|---|
| **Multi-mode UI** | Single SPA serves two distinct UIs: a desktop admin dashboard and a mobile-first field rep view, switched live via a role toggle. |
| **Interactive map** | Google Maps `AdvancedMarkerElement` with DOM-built status-colored pins (4 statuses, color-coded). Auto-fit bounds, click-to-select, dark color scheme. |
| **Filter pipeline** | Pure filter functions over the dataset — search by name/address, plus single-select dropdowns for city, cuisine, and status. Filter chip counters update live. |
| **Optimistic UI + local persistence** | Status changes from either view write to `localStorage`; the map re-renders instantly with the new color. |
| **Mobile rep flow** | Touch-friendly bottom sheet for checking in (status + notes), "Nearby" horizontal carousel that ranks the 10 closest stores to the rep's location. |
| **Route planning (utility)** | `optimizeRoute()` in `@routeops/map-utils` implements Nearest-Neighbor + 2-opt over haversine distances — the same algorithm that drives the production app's route planner. |
| **Monorepo discipline** | Turborepo workspaces: `apps/web` (Next.js 14), `packages/types` (shared domain), `packages/map-utils` (pure geo helpers). |

---

## Tech stack

- **Next.js 14** (App Router, Server / Client Components, strict TypeScript)
- **Turborepo** monorepo with workspace packages
- **Google Maps JS SDK** via `@vis.gl/react-google-maps`
- **No backend** — bundled JSON + `localStorage` for the demo
- **Vercel** ready (one-click deploy config included)

---

## Run locally

```bash
# 1. Clone & install
git clone <this-repo>
cd routeops
npm install

# 2. Add a Google Maps API key
cp apps/web/.env.example apps/web/.env.local
# edit apps/web/.env.local and paste your key
# (get one free at https://console.cloud.google.com/google/maps-apis)

# 3. Start the dev server
npm run dev
# → http://localhost:3000
```

That's it. No database, no auth, no Airtable. The 100 mock restaurants are bundled in `apps/web/data/restaurants.json`.

---

## Deploy to Vercel

```bash
# Push to GitHub, then:
vercel --prod
```

In the Vercel dashboard, set the environment variable:
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` = your Google Maps JS API key

The included `vercel.json` configures the monorepo build (`turbo run build --filter=@routeops/web`).

---

## Project structure

```
routeops/
├── apps/web/                    # Next.js 14 app
│   ├── app/                     # App Router routes
│   ├── components/
│   │   ├── Dashboard/AdminView  # desktop map + sidebar + status filters
│   │   ├── Rep/RepView          # mobile rep map + check-in sheet + carousel
│   │   ├── Map/MapView          # shared Google Maps wrapper
│   │   ├── Map/StoreDetail      # floating store detail card
│   │   └── Layout/              # Sidebar, RoleSwitch
│   ├── data/restaurants.json    # 100 real FL chain restaurants
│   ├── hooks/useRole.tsx        # role context (admin ↔ rep)
│   └── lib/data.ts              # JSON + localStorage data layer
├── packages/types/              # @routeops/types — Restaurant, VisitLog, etc.
├── packages/map-utils/          # @routeops/map-utils — haversine, optimizeRoute
├── turbo.json
└── vercel.json
```

---

## What the production version adds (not in this demo)

- **3 Airtable base orchestration** for multi-brand store data + visit logs (Lucy, Silly Farms, Kumi 6)
- **Supabase + PostGIS** for GPS pings, visit proofs, and geo-queries
- **Google OAuth** via NextAuth with email-based role gating in middleware
- **Cron geocoding job** (Vercel cron) that keeps 3,000+ store coordinates fresh
- **In-app turn-by-turn navigation** with Google Directions API
- **Real-time visited-today overlay** via Supabase Realtime
- **CSV import / bulk edit** for admin store management
- **Brand-logo pin chips** showing which campaigns have visited each store

I made the conscious decision to strip those layers from the demo so the code stays the focus and there are zero external accounts to set up — but the same architecture patterns are evident throughout (e.g., the `data.ts` module is shaped exactly like the production data layer, just with `localStorage` instead of Supabase).

---

## License

MIT — feel free to fork and adapt for your own portfolio. The dataset under `apps/web/data/restaurants.json` was generated from the Google Places API (names + addresses are real, statuses and rep assignments are mock).
