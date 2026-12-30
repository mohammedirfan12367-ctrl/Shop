# High-Level Design

## Goals

- Record repair-shop transactions and inventory changes reliably
- Preserve existing browser workflows
- Provide reporting and explainable reorder recommendations
- Support containerized deployment and horizontal API scaling

## Quality Attributes

| Attribute | Design response |
|---|---|
| Security | Environment-backed JWT/auth, HTTP-only cookies, CORS allow-list, server validation |
| Availability | Readiness and liveness checks, database startup failure handling, graceful shutdown |
| Consistency | Domain locks and inventory movement records; MongoDB transactions remain the target for replica-set deployments |
| Scalability | Stateless API and frontend static serving; MongoDB as shared persistence |
| Observability | Health endpoints, structured startup errors, and planned metrics/correlation IDs |
| Maintainability | Thin routes/controllers, pure validation and forecasting utilities, documented domain models |

## Logical Architecture

```mermaid
flowchart TD
  Browser --> Frontend
  Browser -->|/api| ReverseProxy
  ReverseProxy --> Backend
  Frontend -->|SPA routes| Browser
  Backend --> MongoDB
  Backend --> Auth
  Backend --> Inventory
  Backend --> Reporting
  Backend --> Forecast
```

## Core Workflows

### Transaction

```mermaid
sequenceDiagram
  actor Staff
  participant UI
  participant API
  participant MongoDB

  Staff->>UI: Enter customer and consumed items
  UI->>API: POST /maketransaction
  API->>API: Validate payload and normalize items
  API->>MongoDB: Read catalog and available inventory
  API->>MongoDB: Create transaction
  API->>MongoDB: Create consumption movements
  API->>MongoDB: Update legacy used-stock aggregate
  API-->>UI: Transaction result
```

### Reorder Insights

```mermaid
sequenceDiagram
  actor Staff
  participant UI
  participant API
  participant MongoDB

  Staff->>UI: Open insights
  UI->>API: GET /insights/reorder
  API->>MongoDB: Read catalog, purchases, and transactions
  API->>API: Calculate 30-day demand and confidence
  API-->>UI: Ranked advisory recommendations
```

## Deployment

The Docker Compose topology contains MongoDB, the Node API, and an Nginx-hosted frontend. The frontend proxies `/api/*` to the backend and serves SPA routes locally.

## Scaling and Failure Modes

- API replicas: supported after removing process-local only assumptions
- MongoDB: primary data store
- Database outage: server fails startup and readiness is unavailable
- Forecast outage: endpoint returns a structured `500` and does not mutate stock
- Oversell risk: prevented inside MongoDB transactions that decrement a durable balance only when quantity is available
