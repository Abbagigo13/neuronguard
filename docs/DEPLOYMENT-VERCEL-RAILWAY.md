# Vercel + Railway deployment

NeuronGuard can run as a split deployment:

- **Vercel** serves the Vite/React frontend.
- **Railway** runs the Express backend and connects to managed MySQL.
- The frontend calls Railway through `VITE_API_BASE_URL` with credentialed requests.

## Railway backend

Create a Railway service from the `Abbagigo13/neuronguard` GitHub repository. Railway will use `railway.toml` and the root `Dockerfile`.

Set these variables on the Railway service:

- `NODE_ENV=production`
- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`
- `SESSION_SECRET` — generate a long random value for Railway-signed sessions
- `DATABASE_URL` — Railway MySQL connection string
- `BACKEND_ORIGIN=https://<railway-domain>`
- `FRONTEND_ORIGIN=https://<vercel-domain>`
- `BITTENSOR_RPC_URL=wss://test.finney.opentensor.ai:443`
- `APP_ORIGIN=https://<vercel-domain>` may be retained for compatibility, but `BACKEND_ORIGIN` is the OAuth callback origin and `FRONTEND_ORIGIN` is the post-login destination.

Railway must expose the generated public domain and route `/healthz`. Register this OAuth callback URL in a GitHub OAuth App:

`https://<railway-domain>/api/oauth/callback`

The backend sets `Access-Control-Allow-Origin` only to `FRONTEND_ORIGIN` and enables credentials. Do not use `*` with cookies.

## Vercel frontend

Import the same repository into Vercel. Vercel uses `vercel.json`, runs `npm run build`, and serves `dist`.

Set this Vercel variable for Production and Preview as appropriate:

- `VITE_API_BASE_URL=https://<railway-domain>`

Redeploy after changing the variable because Vite embeds `VITE_` values at build time.

## Acceptance checks

1. `https://<railway-domain>/healthz` returns `200` with `databaseReady: true`.
2. `https://<vercel-domain>/` loads the public landing page.
3. The login button points to Railway `/api/auth/login`.
4. GitHub OAuth returns to the Vercel `/app` route.
5. Browser requests to Railway include credentials and `/api/auth/me` reports the authenticated user.
6. `/api/network/observations?netuid=1` returns a typed metagraph after authentication.
7. Settings displays billing as **Coming soon**.
8. Wallet operations never request or store private keys.

Do not put `SESSION_SECRET`, `DATABASE_URL`, GitHub client secrets, or Stripe secrets in Vercel. Only the public Railway URL belongs in `VITE_API_BASE_URL`.
