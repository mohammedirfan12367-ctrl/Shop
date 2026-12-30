# Shop Management System

A production-oriented repair-shop management application built with React, Express, MongoDB, and explainable reorder forecasting.

## Technology

- React 19 + Vite
- Express 5
- MongoDB + Mongoose
- Docker Compose
- GitHub Actions

## Development

```powershell
cd backend
npm install
npm run dev
```

```powershell
cd frontend
npm install
npm run dev
```

## Verification

```powershell
cd backend
npm test
npm audit --omit=dev

cd ../frontend
npm run lint
npm run build
npm audit --omit=dev
```

MongoDB integration tests require `MONGODB_TEST_URI` and a replica-set database.

## Deployment

See [DEPLOYMENT.md](docs/DEPLOYMENT.md), [HLD.md](docs/HLD.md), [LLD.md](docs/LLD.md), [openapi.yaml](docs/openapi.yaml), and [BACKUP_RESTORE.md](docs/BACKUP_RESTORE.md).
