# Initial Architecture

## System Context

The Shop Management System serves one shop operator and provides:

- Sales and repair transactions
- Stock purchase and consumption
- Staff salary records
- Credit and replacement tracking
- Reporting

## Current Component Architecture

```mermaid
flowchart TD
  subgraph Client
    UI[React pages and components]
    AX[Axios API client]
  end

  subgraph API
    AR[Auth router]
    SR[Shop router]
    AM[JWT middleware]
    AC[Auth controllers]
    SC[Shop controllers]
  end

  DB[(MongoDB)]

  UI --> AX
  AX --> AR
  AX --> SR
  AR --> AM
  SR --> AM
  AM --> AC
  AM --> SC
  AC --> DB
  SC --> DB
```

## Runtime Processes

| Component | Process | Default address |
|---|---|---|
| Frontend | Vite development server | `http://localhost:5173` |
| Backend | Node/Express | `http://localhost:3000` |
| Database | MongoDB | `mongodb://localhost:27017/Shop` |

## Current Domain Models

| Model | Responsibility |
|---|---|
| Stock | Batch purchase prices and quantities |
| StockItems | Ordered stock item name catalog |
| UsedStock | Single aggregate quantity array |
| Transaction | Customer sale/service and consumed items |
| StaffSalary | Salary/payment array per record |
| FutureOrder | Scheduled purchase with prices and quantities |
| CreditReport | Customer receivable |
| Replacement | Returned/replaced item record |

## Current Data Relationships

```mermaid
erDiagram
  STOCK_ITEMS ||--o{ STOCK_PURCHASE : "indexes quantities and prices"
  STOCK_ITEMS ||--o{ TRANSACTION : "names consumed items"
  STOCK_PURCHASE {
    array prices
    array quantities
  }
  STOCK_ITEMS {
    array stock
  }
  TRANSACTION {
    string name
    number phone
    string service
    array usedItems
    string paymentType
    number amount
  }
  CREDIT_REPORT {
    string name
    number phone
    string service
    date takenOn
    date paymentOn
    number amount
  }
  FUTURE_ORDER {
    array prices
    array quantities
    date scheduledDate
  }
  REPLACEMENT {
    string item
    string reason
    date date
  }
```

## Target High-Level Shape

The implementation will evolve incrementally toward:

1. A thin Express HTTP adapter
2. Domain services for inventory, transaction, reporting, credit, and auth
3. A MongoDB-backed inventory ledger/movement model
4. Atomic stock reservation and transaction writes
5. Centralized validation and structured errors
6. Shared frontend API configuration
7. Protected frontend routes
8. Deterministic demand forecasting and reorder recommendations
9. Health, readiness, metrics, and auditability

## Target Deployment Shape

```mermaid
flowchart LR
  B[Browser] --> LB[Reverse proxy / ingress]
  LB --> FE[Frontend static bundle]
  LB --> API[Node API replicas]
  API --> DB[(MongoDB)]
  API --> LOG[Central logs]
  API --> MET[Metrics]
```

MongoDB transactions should be used for atomic stock updates once the inventory ledger is implemented. Horizontal API scaling is otherwise blocked by hard-coded auth and global mutable inventory aggregates.
