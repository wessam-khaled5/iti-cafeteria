# ITI Cafeteria — Interactive Portfolio Demo

This folder contains a **static, client-side interactive demo** built specifically for **Vercel**, **Portfolio**, and **LinkedIn** showcases — while keeping the full-stack PHP + MySQL application untouched in `../Project_PHP`.

## Features Simulated (via `localStorage`)
- **Customer View:** Morning Brews menu with real product images, live search, interactive tray (cart), room delivery validation, order placement, order history with date filters & cancel action, and editable profile.
- **Admin Dashboard:** KPI overview, recent orders, full order queue with live status updates (`processing` → `out for delivery` → `delivered`), manual order creation, spending checks/reports with filters, and full Products & Users CRUD.
- **Portfolio Demo Bar:** Instant one-click switching between **Customer View**, **Admin Dashboard**, **Login Page**, and **Reset Demo Data**.

## Deploy to Vercel (2 Minutes)
### Option A — Via GitHub + Vercel Dashboard (Recommended)
1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Set **Root Directory** to `demo`.
4. Leave **Framework Preset** as `Other` (no build command needed).
5. Click **Deploy** — you'll get a live HTTPS URL ready for LinkedIn and your portfolio.

### Option B — Via Vercel CLI
```bash
cd demo
npx vercel --prod
```
