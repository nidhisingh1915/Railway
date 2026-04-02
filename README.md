# Brand Performance Newsletters — Agency Dashboard

A Railway-deployable dashboard for tracking Agency brand performance, powered by FERMAT funnel data.

![Dashboard Preview](https://img.shields.io/badge/FERMAT-Agency_Dashboard-1a3524?style=for-the-badge)

## Features

- **Real-time funnel metrics** — sessions, revenue, purchases, CVR, AOV
- **Bi-weekly newsletter cards** — auto-generated for each brand
- **Search & filter** — by brand name, GM, or vertical
- **View Report** — detailed modal with all metrics
- **Copy Link** — shareable report URLs
- **Email** — one-click email with metrics summary
- **Responsive** — works on desktop, tablet, mobile

## Quick Start

```bash
# Clone and install
npm install

# Set env vars
cp .env.example .env
# Edit .env with your Fermat API credentials

# Run locally
npm start
# → http://localhost:3000
```

## Deploy to Railway

1. Push this repo to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Set environment variables:
   - `FERMAT_API_BASE_URL` — Your Fermat API base URL
   - `FERMAT_API_KEY` — Your Fermat API key
   - `PORT` — 3000 (Railway sets this automatically)
4. Deploy!

## Configuration

### Adding/Removing Brands

Edit `config/brands.js` to manage the agency brand list:

```js
{
  id: "org-uuid-here",        // Fermat org ID
  name: "Brand Name",          // Display name
  gm: "Growth Manager Name",   // GM filter
  vertical: "Category",        // Vertical filter
  logo: null,                   // Logo URL or null (shows initials)
  website: "brand.com"          // Brand website
}
```

### Newsletter Periods

By default, generates 4 bi-weekly newsletter periods. Adjust in `utils/fermat.js` → `getNewsletterPeriods()`.

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/config` | Dashboard configuration |
| `GET /api/brands` | List brands with search/filter |
| `GET /api/brands/:orgId/newsletters` | Newsletter cards for a brand |
| `GET /api/newsletter/:orgId/:from/:to` | Detailed report |

## Tech Stack

- **Backend:** Node.js + Express
- **Frontend:** Vanilla HTML/CSS/JS
- **Data:** FERMAT Analytics Pipeline (BigQuery → dbt → Cube.js)
- **Hosting:** Railway (Docker)
- **Fonts:** Playfair Display + DM Sans
