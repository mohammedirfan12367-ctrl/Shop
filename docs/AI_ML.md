# AI/ML Architecture

## Current Capability

The reorder insights endpoint uses a 30-day moving-average forecast:

1. Read transaction usage by stock item.
2. Sum demand over the rolling window.
3. Divide demand by 30 calendar days.
4. Project 30-day demand.
5. Subtract the current available balance.
6. Return a clamped reorder quantity.

This is intentionally explainable and requires no external model or prompt-based decision system.

## Confidence

- High: at least 10 observed transactions
- Medium: 3-9 observed transactions
- Low: fewer than 3 observed transactions

## Business Safeguards

- Recommendations are advisory.
- The endpoint cannot mutate stock.
- Missing catalog and sparse data have visible low-confidence output.
- Forecast methodology is returned with each result.
- No customer or transaction data leaves the application.

## Future Evolution

1. Weekly seasonal time-series forecast with backtesting
2. Lead-time-aware reorder points
3. Purchase/order cost optimization
4. Credit delinquency prediction
5. Anomaly detection for unusual stock usage
6. Optional business assistant with grounded API tools

Model promotion should require held-out accuracy, calibration, drift monitoring, and rollback.
