# Backup and Migration Procedures

## Migration

Run migration before starting a new backend version:

```powershell
cd backend
npm run migrate
```

Migration `001_inventory_balances` initializes inventory balances from the stock catalog, purchase batches, and legacy used-stock aggregate.

## Backup

For MongoDB:

```powershell
mongodump --uri="$MONGODB_URI" --archive=shop-backup.archive --gzip
```

At minimum:

- Daily full backup
- Replica-set point-in-time backup according to retention policy
- Test restoration quarterly
- Store backups outside the application host

## Restore

```powershell
mongorestore --uri="$MONGODB_URI" --archive=shop-backup.archive --gzip --drop
```

Destructive restoration requires operator approval and a maintenance window.

## Rollback

1. Stop application traffic.
2. Restore the previous application container.
3. Restore or replay database changes according to migration compatibility.
4. Run readiness and reconciliation checks.
5. Verify transaction and inventory totals.
