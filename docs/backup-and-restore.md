# Backup and Restore Guide

## What to back up
- The SQLite database file inside `/app/data/calorie-tracker.db`
- Your `.env` file
- Optionally the whole `calorie-tracker/` project folder

## Backup commands

### Copy database to host
```bash
docker cp calorie-tracker-backend:/app/data/calorie-tracker.db ./backup-calorie-tracker-$(date +%F).db
```

### Archive project files
```bash
tar -czf calorie-tracker-project-$(date +%F).tar.gz calorie-tracker/
```

## Restore steps
1. Stop the app:
```bash
cd calorie-tracker
docker compose down
```

2. Restore the database file into the backend container volume.
3. Start the app:
```bash
docker compose up -d
```

## Suggested backup routine
- Database: daily
- Full project archive: weekly
- Keep at least 7 daily DB backups and 4 weekly archives
