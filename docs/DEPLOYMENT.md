# Deployment and Operations

## Local Development

Frontend:

```powershell
cd frontend
npm install
npm run dev
```

Backend:

```powershell
cd backend
Copy-Item config\config.env.example config\config.env
npm install
npm run dev
```

MongoDB must be reachable at `MONGODB_URI`.

## Docker Compose

Set required values:

```powershell
$env:JWT_SECRET="replace-with-a-long-random-secret"
$env:ADMIN_LOGIN_ID="shop-admin"
$env:ADMIN_PASSWORD_HASH="generate-and-paste-a-bcrypt-hash"
docker compose up --build
```

Open `http://localhost`.

Docker validation could not be executed in this environment because the Docker CLI is not installed.

## Health Checks

- `GET /health/live`: process liveness
- `GET /health/ready`: MongoDB-ready state

Use liveness for restart decisions and readiness for traffic routing.

## Secrets

Do not commit:

- `JWT_SECRET`
- `ADMIN_PASSWORD`
- `ADMIN_PASSWORD_HASH`
- MongoDB credentials

Use environment variables or a secret manager. `ADMIN_PASSWORD_HASH` is preferred over `ADMIN_PASSWORD`.

## CI

GitHub Actions runs backend tests, frontend lint/build, and dependency audit.

## Operational Checks

1. Verify MongoDB backup schedule
2. Verify `/health/ready`
3. Reconcile legacy used-stock totals against inventory movements
4. Review reorder forecasts for false positives
5. Review logs for authentication and inventory failures
