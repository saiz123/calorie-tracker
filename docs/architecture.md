# Architecture

## Overview

This app is a private, single-user calorie tracker designed for self-hosting on Ubuntu with Docker.

## Components

### Frontend
- React + Vite SPA
- Tailwind CSS for mobile-first styling
- ZXing browser scanner for barcode capture
- Recharts for weekly charts
- Calls backend API through `/api`

### Backend
- Express REST API
- JWT auth in password mode
- Proxy-auth mode supported for reverse-proxy-only protection
- SQLite with `better-sqlite3`
- Local cache table for OpenFoodFacts responses

### Database tables
- `settings`: goals and weight targets
- `foods`: reusable food catalog and frequent foods
- `food_cache`: cached barcode lookup payloads
- `daily_entries`: meal log entries by date and category

## Request flow
1. User signs in or is trusted by reverse proxy.
2. Frontend loads daily dashboard and weekly summary.
3. Barcode scans call backend.
4. Backend checks local food records first.
5. If missing, backend calls OpenFoodFacts.
6. Result is cached in SQLite and reused next time.
7. User logs the meal into breakfast/lunch/dinner/snacks.

## Deployment model
- `frontend` container serves the SPA and proxies `/api` to `backend`
- `backend` container owns the SQLite DB
- SQLite file lives in a persistent Docker volume
- App is exposed on host port `8080`
- Reverse proxy or Cloudflare Tunnel can route a private hostname to it
