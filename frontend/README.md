# Shop Management Frontend

React/Vite frontend for the repair shop management system.

## Development

```powershell
npm install
npm run dev
```

The Vite development server proxies `/api` to `http://localhost:3000`.

## Validation

```powershell
npm run lint
npm run build
npm audit --omit=dev
```

Set `VITE_API_URL` to override the API base URL. The Docker/Nginx deployment uses `/api`.
