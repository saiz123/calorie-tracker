# Deployment Notes

## Ubuntu prerequisites
```bash
sudo apt update
sudo apt install -y docker.io docker-compose-plugin
sudo systemctl enable --now docker
```

## Launch
```bash
cd calorie-tracker
cp .env.example .env
# edit .env
docker compose up -d --build
```

## Verify
```bash
docker compose ps
curl http://127.0.0.1:8080/api/health
```

## Cloudflare Tunnel target
- Hostname: `tracker.saitejakavuri.com`
- Service: `http://localhost:8080`

## Nginx Proxy Manager target
- Scheme: `http`
- Forward host: your Docker host
- Forward port: `8080`
