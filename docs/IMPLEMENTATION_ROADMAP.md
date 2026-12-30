# Prioritized Implementation Roadmap

## Priority 0 - Stop Data Loss and Security Exposure

- Replace hard-coded credentials and weak JWT secret with environment-backed configuration.
- Add startup environment validation and database startup failure handling.
- Add request payload validation for every mutating route.
- Add a required authentication context to mutation operations.
- Add secure cookie configuration for production.
- Remove committed secrets and add a checked-in `.env.example`.
- Return consistent HTTP statuses and structured errors.
- Fix `deleteReport` and missing stock configuration behavior.

Exit criteria:

- No hard-coded operator credentials or fallback secrets.
- Invalid requests receive `400` responses.
- Database unavailable causes readiness failure, not silent success.
- Production cookies use HTTPS and appropriate SameSite settings.

## Priority 1 - Preserve and Test Business Behavior

- Add backend unit/integration tests for auth, transactions, stock, credit, reports, and replacements.
- Add frontend route/API client tests for authentication and core workflows.
- Fix lint errors and the invalid stock-name module.
- Centralize API base URL and configure it with Vite environment variables.
- Add frontend protected routes while preserving existing URLs.
- Replace direct `console.log` diagnostics with structured logs.

Exit criteria:

- Core business flows have passing automated tests.
- `npm run lint` and production build pass.
- Existing endpoints remain backward-compatible.

## Priority 2 - Inventory Correctness

- Implement inventory movements with purchase, consumption, adjustment, and reversal types.
- Replace the read-modify-write used-stock flow with MongoDB transactions.
- Validate stock item names and quantity arrays against the catalog.
- Prevent duplicate and renamed catalog drift.
- Add database indexes for transaction dates and stock item lookup.
- Preserve legacy aggregate fields until data migration is validated.

Exit criteria:

- Concurrent transactions cannot oversell a product.
- Every stock change has a traceable reason and actor.
- Reconciliation report matches movements, purchases, and legacy used-stock totals.

## Priority 3 - AI/ML-Enhanced Business Insights

Start with deterministic, explainable forecasting rather than an external model:

- Daily/weekly demand per stock item
- Reorder points based on demand and lead time
- Low-stock and stockout risk
- Slow-moving item identification
- Credit risk flags based on overdue and repeated balances
- Suggested future-order quantities

Exit criteria:

- Predictions expose source data, methodology, and confidence
- Recommendations are advisory and never auto-purchase or mutate stock
- Forecast accuracy can be measured against a held-out period

## Priority 4 - Production Readiness

- Add multi-stage Docker builds for frontend and backend.
- Add Docker Compose for local MongoDB and application startup.
- Add `/health/live`, `/health/ready`, and graceful shutdown.
- Add request limits, rate limiting, and security headers.
- Add CI workflows for install, lint, test, build, and audit.
- Add environment-specific configuration and secrets documentation.
- Add observability: correlation IDs, metrics, and structured logs.

Exit criteria:

- Clean install/build/test from CI
- Containers start and pass readiness checks
- No runtime secret is required in source
- Rollback and restore procedures are documented

## Priority 5 - Scale and Architecture Evolution

- Introduce repository/service modules for domain isolation.
- Add API pagination and filtering.
- Add idempotency keys for financial and stock mutations.
- Add MongoDB indexes and query profiling.
- Split high-volume reporting or forecasting into scheduled jobs if required.
- Introduce tenant/shop identity only if multi-shop support becomes a requirement.

## Sequencing

1. Security and configuration
2. Validation and test coverage
3. Inventory transactions and migration
4. AI insights
5. Deployment automation
6. Scalability improvements
