# Low-Level Design

## Authentication

- `POST /auth/login`
- Reads `ADMIN_LOGIN_ID` and `ADMIN_PASSWORD_HASH` or `ADMIN_PASSWORD`
- On success signs `{ id, role }` with `JWT_SECRET`
- Stores JWT in an HTTP-only cookie
- Production cookies set `secure: true` and `SameSite: Strict`
- Protected routes verify cookies and attach `req.user`

## Validation Utilities

`backend/utils/validation.js` provides:

- `isNonNegativeNumber`
- `normalizeUsedItems`

Used-item normalization:

1. Reject non-array input
2. Trim item names
3. Reject empty names
4. Reject non-integer or non-positive quantities
5. Merge duplicate names

## Inventory Movements

`InventoryMovement` fields:

| Field | Purpose |
|---|---|
| `item` | Catalog item name |
| `type` | purchase, consumption, adjustment, or reversal |
| `quantity` | Positive purchase or negative consumption |
| `referenceType` | Source domain entity |
| `referenceId` | Source entity object ID |
| `actorId` | Authenticated actor |
| `reason` | Human-readable reason |
| timestamps | Audit timing |

## Reorder Forecast

`backend/utils/reorderForecast.js`:

1. Select transactions in the last 30 days
2. Sum consumed quantities per catalog item
3. Divide observed demand by 30 days
4. Project 30-day demand
5. Subtract available purchased quantity
6. Clamp reorder quantity to zero or more
7. Rank items by suggested reorder quantity

Confidence:

- High: at least 10 observed transactions
- Medium: 3-9 observed transactions
- Low: fewer than 3 observed transactions

The result is advisory and never updates inventory or creates purchases.

## API Contracts

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/login` | Authenticate |
| GET | `/auth/logout` | Clear cookie |
| GET | `/auth/authenticationstate` | Verify session |
| POST | `/maketransaction` | Create transaction and consume stock |
| POST | `/makepickdatetransaction` | Create backdated transaction |
| POST | `/buystock` | Record purchase |
| POST | `/futureorder` | Record future order |
| GET | `/insights/reorder` | Get reorder recommendations |
| GET | `/health/live` | Liveness |
| GET | `/health/ready` | MongoDB readiness |

## Error Contract

Current endpoints return JSON:

```json
{
  "success": false,
  "message": "Human-readable description"
}
```

Preferred status groups:

- `400`: invalid input
- `401`: unauthenticated
- `404`: configured record absent
- `409`: inventory/catalog conflict
- `500`: unexpected server failure
- `503`: not ready
