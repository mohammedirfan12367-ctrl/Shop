# Phase 1 - Project Audit

## Repository Summary

Shop Management System is a two-process repair-shop application:

- Frontend: React 19, React Router 7, Vite 6, Axios, jsPDF
- Backend: Node.js ES modules, Express 5, Mongoose 8
- Database: MongoDB
- Authentication: JWT stored in an HTTP-only cookie
- Hosting model: local development, no container or CI configuration

## Repository Structure

```text
backend/
  app.js                 Express application composition
  server.js              HTTP server bootstrap
  config/config.env      Environment configuration
  database/db.js         MongoDB connection
  controllers/           HTTP use-case implementation
  middlewares/           JWT authentication
  models/                Mongoose schemas
  routers/               Route definitions
frontend/
  src/App.jsx            Route and authentication provider
  src/components/        Navigation
  src/pages/             Feature screens
  src/stylesheets/       Page styles
```

## Business Features Discovered

1. Login/logout and authentication-state check
2. Add and configure stock items
3. Record stock purchases
4. Record customer transactions and consumed stock
5. Record transactions against historical dates
6. Staff salary records
7. Daily and date-selected reports
8. Future stock orders
9. Credit reports and credit balance updates
10. Replacement records
11. PDF report generation in the frontend

## Architecture Baseline

```mermaid
flowchart LR
  U[Shop staff] --> F[React/Vite frontend]
  F -->|HTTP cookie + JSON| A[Express API]
  A -->|JWT verify| M[MongoDB]
  F -->|Generated PDF| P[Browser download]
```

The current architecture is a monolithic API and a single-page frontend. It has no explicit service or repository layer, and controllers directly access Mongoose models.

## Critical Findings

| Severity | Finding | Evidence / impact |
|---|---|---|
| Critical | Shared hard-coded credentials and JWT secret | `authControllers.js` checks a literal login/password and `config.env` contains a weak secret. Exposure enables unauthorized access. |
| Critical | Stock transaction calculations are vulnerable to race conditions | Stock availability is read, the transaction is created, and used-stock is updated in separate operations. Concurrent requests can oversell stock. |
| Critical | MongoDB connection failure is not fatal or awaited | Startup can accept traffic before MongoDB is available and only logs connection errors. |
| Critical | Secrets and environment-specific values are committed | `config.env` is present in the repository with database and secret values. |
| High | No server-side input validation or schema normalization | Price, quantity, phone, date, report, and stock names are accepted inconsistently. Negative values and malformed structures can corrupt data. |
| High | No authorization model or route-level roles | One hard-coded identity grants access to every operation. |
| High | CORS is tied to one exact localhost origin | Deployment requires code changes and all routes use hard-coded localhost URLs. |
| High | Cookie security is incomplete | Cookies are `secure: false` and logout omits matching cookie options. |
| High | Delete credit report does not return a response or existence result | `deleteReport` can leave the caller in a false success state and has no not-found handling. |
| High | Several stock endpoints assume stock configuration exists | `getStockItems` and transaction endpoints dereference possibly missing documents. |
| High | State consistency is split across stock, used-stock, and transaction collections | The used-stock aggregate can drift from transaction data and backdated transactions are counted incorrectly relative to reporting. |
| High | Frontend routes are not protected | Direct navigation to private screens is possible while UI content is hidden only by display checks. |
| Medium | Dependency vulnerabilities in frontend and backend | Baseline `npm audit` reports 8 frontend vulnerabilities and 11 backend vulnerabilities. |
| Medium | No automated tests | Neither package has a test runner or test script. |
| Medium | Frontend lint baseline fails | 49 errors and 2 warnings are present, including an invalid stock-name module. |
| Medium | Production bundle warning | The frontend build produces a main chunk over 500 KB. |
| Medium | No Docker, compose, health checks, or CI/CD | No deployment-ready runtime contract exists. |
| Medium | No structured logging, metrics, or tracing | Errors are written inconsistently with `console.log/error`. |
| Medium | No pagination or bounded query limits | Transaction, stock, credit, and report reads fetch complete collections. |
| Medium | No audit trail or immutable business events | Records have timestamps but no actor or mutation history. |
| Medium | No database indexes or constraints | No explicit indexes are defined for report dates or frequent lookups. |
| Medium | Frontend API base URL is duplicated across 20+ calls | Localhost coupling prevents environment-independent deployment. |

## Data Integrity Findings

- `usedStockSchema.quantities` stores one global array rather than inventory movements.
- Stock purchase and use are aggregates, not inventory ledger entries.
- Stock can be oversold when two requests pass the availability check concurrently.
- Adding stock item names only appends names and does not migrate or validate existing quantity arrays.
- Backdated transactions consume current inventory totals but are then represented in used-stock aggregates.
- Duplicate stock item names are possible.
- Prices and quantities use untyped arrays, allowing mismatched lengths and invalid values.
- Credit updates do not validate amount bounds or return the updated record.
- Replacement records have no timestamps or foreign-key relationship.

## Baseline Verification

Executed 2026-12-30:

- Frontend production build: passed, with a 710.93 KB main chunk warning
- Frontend lint: failed with 49 errors and 2 warnings
- Backend syntax: passed for checked application source
- Frontend `npm audit --omit=dev`: 8 vulnerabilities
- Backend `npm audit --omit=dev`: 11 vulnerabilities
- Automated tests: unavailable
- Docker/CI: unavailable

## Compatibility Constraints

Before changes:

- Preserve `/get*`, `/post*`, `/maketransaction`, `/buystock`, and existing page routes.
- Preserve response fields `success`, `message`, `stocksData`, `transactions`, `creditReports`, `stockItems`, `replacements`, and `futureStocksData`.
- Preserve current MongoDB collection names and existing Mongoose documents where possible.
- Add validation and stricter behavior without silently rewriting existing records.
- Use additive fields and backward-compatible endpoints before deprecating legacy endpoints.
