# PixoraFE deployment

Build the independent Vite frontend from the `PixoraFE` project root:

- Install: `npm ci`
- Build: `npm run build`
- Static output: `dist`

Set these Vite variables in the frontend host before building:

- `VITE_API_BASE_URL`: deployed backend origin plus `/pixora/api`
- `VITE_SOCKET_URL`: deployed backend origin without the API path

Serve `dist` over HTTPS and configure the host to rewrite application routes to `/index.html`. The included Firebase Hosting config already has an SPA rewrite; Firebase Hosting can publish the same `dist` directory. Add the final frontend origin to the backend CORS environment configuration.

The frontend does not need payment-provider secrets. Customers pay providers directly; PIXORA records declarations and provider confirmations without holding funds.
