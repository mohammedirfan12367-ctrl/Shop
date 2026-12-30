# Architecture Decision Records

## ADR-001: Modular Monolith

Decision: Keep the application as a modular monolith rather than splitting into microservices.

Reason:

- Transaction volume and team scope do not justify distributed services.
- MongoDB transactions span the inventory and transaction domains.
- A monolith reduces operational, deployment, and consistency complexity.

Future trigger: extract forecasting or reporting if independent scaling, ownership, or failure isolation is required.

## ADR-002: MongoDB Transactions for Inventory

Decision: Use MongoDB replica-set transactions and conditional balance updates.

Benefits:

- Cross-document atomicity
- Concurrency-safe quantity decrement
- Idempotent replay records

Trade-off:

- Requires a replica set, not standalone MongoDB.
- Transactions have retry and operational overhead.

## ADR-003: Explainable Moving-Average Forecast

Decision: Start with a transparent 30-day moving average instead of a trained external model.

Benefits:

- Works with existing sparse data.
- Deterministic and auditable.
- No external AI dependency or data egress.

Future evolution:

- Backtested seasonal model
- Lead-time-aware reorder points
- Model registry and drift monitoring

## ADR-004: HTTP-Only JWT Cookie

Decision: Keep JWT in an HTTP-only cookie.

Benefits:

- Browser JavaScript cannot read the token.
- Existing API and SPA behavior remains compatible.

Trade-offs:

- CSRF protection requires same-site production cookies and explicit origin policy.
- The current single-admin model is not a complete enterprise identity platform.
