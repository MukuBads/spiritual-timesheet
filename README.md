# Spiritual Timesheet (Bhakti Vriksha Sadhana Tracker)

## 1. Unzip All 3 Archives Into One Folder (Mac)
```bash
mkdir -p ~/spiritual-timesheet
unzip -o phase1-setup-db.zip -d ~
unzip -o phase2-backend-core.zip -d ~
unzip -o phase3-frontend-tests-deploy.zip -d ~
cd ~/spiritual-timesheet
```

## 2. Test Locally on Mac
```bash
# Run unit + Testcontainers integration tests (requires Docker Desktop)
cd backend && mvn verify

# Build & run the single-origin container locally
cd ..
docker build -f Dockerfile.vercel -t spiritual-timesheet:local .
docker run --rm -p 8080:8080 \
  -e PORT=8080 \
  -e SPRING_PROFILES_ACTIVE=local \
  -e DB_URL="jdbc:postgresql://host.docker.internal:5432/postgres?prepareThreshold=0" \
  -e FLYWAY_URL="jdbc:postgresql://host.docker.internal:5432/postgres" \
  -e DB_USER="postgres" \
  -e DB_PASSWORD="your-local-password" \
  -e JWT_SECRET="change-this-to-a-64-char-random-secret-key-for-hs256-signing-123456" \
  spiritual-timesheet:local
```

## 3. Deploy to Supabase & Vercel
1. In Supabase **Connect**, copy the **Transaction Pooler (port 6543)** URL for `DB_URL` (append `&prepareThreshold=0`) and **Session Pooler (port 5432)** URL for `FLYWAY_URL`.
2. Link and deploy on Vercel with `Dockerfile.vercel` and set `DB_URL`, `FLYWAY_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `COOKIE_SECURE=true`, `SPRING_PROFILES_ACTIVE=prod`.
