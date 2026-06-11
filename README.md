# Private Calorie Tracker

A self-hosted, single-user calorie and macro tracking app built for personal use.

## Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: SQLite
- Barcode scanning: ZXing browser library
- Charts: Recharts
- Deployment: Docker Compose

## Features
- Daily calorie tracking
- Protein, carbs, fat tracking
- Barcode scanning from phone or laptop camera
- OpenFoodFacts barcode lookup
- Manual food entry
- Meal categories: breakfast, lunch, dinner, snacks
- Daily and weekly dashboard
- Weight and calorie goal settings
- Food history and frequently used foods
- Single-user private login

## Project structure

```text
calorie-tracker/
  backend/
    src/
      auth.js
      config.js
      db.js
      openfoodfacts.js
      repository.js
      server.js
      utils.js
      validation.js
    Dockerfile
    package.json
  frontend/
    src/
      components/
      hooks/
      lib/
      pages/
      styles/
      App.jsx
      main.jsx
    Dockerfile
    nginx.conf
    package.json
    vite.config.js
    tailwind.config.js
    postcss.config.js
  docker-compose.yml
  .env.example
  package.json
  README.md
```

## Authentication modes

### Option 1: password mode
Use one username and one bcrypt password hash from `.env`.

### Option 2: proxy mode
Set `AUTH_MODE=proxy` if you want the app protected externally by your reverse proxy or Cloudflare Access.

## Quick start

### 1. Create `.env`

```bash
cp .env.example .env
```

Update:
- `ADMIN_PASSWORD` or `ADMIN_PASSWORD_HASH`
- `JWT_SECRET`
- `CORS_ORIGIN`

If you prefer bcrypt instead of a plain env password, you can generate a hash with:

```bash
node -e "import bcrypt from 'bcryptjs'; bcrypt.hash('your-strong-password', 10).then(console.log)"
```

### 3. Start with Docker Compose

```bash
docker compose up -d --build
```

### 4. Open the app

Local:
- `http://SERVER_IP:8080`

Health check:
- `http://SERVER_IP:8080/api/health`

## Local development

### Install

```bash
npm install
npm install --workspace backend
npm install --workspace frontend
```

### Run backend

```bash
cd backend
cp ../.env.example ../.env
npm run dev
```

### Run frontend

```bash
cd frontend
npm run dev
```

Frontend dev URL:
- `http://localhost:5173`

Backend dev URL:
- `http://localhost:3001`

## Production deployment

### Ubuntu server steps

1. Install Docker and Docker Compose plugin.
2. Copy the `calorie-tracker` folder to the server.
3. Create `.env` from `.env.example`.
4. Build and start:

```bash
docker compose up -d --build
```

5. Confirm health:

```bash
curl http://127.0.0.1:8080/api/health
```

## Reverse proxy notes

### Nginx Proxy Manager
Point the proxy host for `tracker.saitejakavuri.com` to:
- Forward Hostname/IP: server running Docker
- Forward Port: `8080`
- Websockets: optional but safe to enable
- Block common exploits: enabled
- Force SSL: enabled

### Cloudflare Tunnel
If your tunnel already points to local services, add a new ingress rule for:
- hostname: `tracker.saitejakavuri.com`
- service: `http://localhost:8080`

Then restart cloudflared and verify the hostname resolves through the tunnel.

## Security notes
- No public signup
- Single-user auth only
- Password stored as bcrypt hash
- Login endpoint rate-limited
- Input validation with `express-validator`
- Security headers via `helmet`
- CORS restricted with `CORS_ORIGIN`
- SQLite stored in Docker volume only
- Database is never exposed as a public port

## Backups

### Backup SQLite database from the Docker volume

```bash
docker compose exec backend sh -lc 'cp /app/data/calorie-tracker.db /app/data/calorie-tracker.db.bak'
```

Or export it to the host:

```bash
docker cp calorie-tracker-backend:/app/data/calorie-tracker.db ./calorie-tracker-$(date +%F).db
```

## Restore

1. Stop the stack:

```bash
docker compose down
```

2. Copy the backup database back into the backend container volume.
3. Start the stack again:

```bash
docker compose up -d
```

## Updates

```bash
git pull
cd calorie-tracker
docker compose up -d --build
```

If schema changes are added later, the backend startup can handle them by extending `src/db.js` migrations.
