# Production topology audit report

Updated: 2026-11-29 (Africa/Lagos). Source/configuration review only; no production request, deployment, or environment value was changed.

## Verified source configuration

| Area | Evidence | Status |
|---|---|---|
| Browser REST API | Frontend `API_BASE_URL` is empty in production, so API paths are same-origin `/api/...`. | Implemented in source. |
| Vercel proxy | `vercel.json` rewrites `/api/:path*` to `https://linkprosoft-backend-hxmc.onrender.com/api/:path*`. | Matches approved topology. |
| Direct Render browser references | Source search found the Render hostname only in `vercel.json`; browser clients use `API_BASE_URL`. | No direct browser REST reference found. |
| Cookies | Backend auth controller still determines `secure`/`sameSite` from `NODE_ENV` and sets no explicit domain. Actual public-proxy `Set-Cookie` behavior is unverified. | Requires staging/browser evidence. |
| CORS | Backend maintains an allowlist, including public domains and development origins, with credentials enabled. | Needs tightening/production environment validation. |
| CSRF | No unsafe-method Origin/CSRF middleware was found. | LP-SEC-005 open. |
| Trusted proxy | No explicit Express `trust proxy` configuration was found. | LP-SEC-004 open. |
| OAuth | Callback comes from `GOOGLE_REDIRECT_URI`; OAuth state/nonce remains process-local. Registered provider callback is not verifiable from source. | LP-BE-004 open. |
| Redis | Redis client may continue without Redis. Source does not prove Render connectivity, TLS, authentication, or shared availability. | Infrastructure verification required. |
| Socket.IO | Client calls `io(API_BASE_URL)`; production therefore attempts same-origin Vercel socket traffic. REST rewrite is not proof of WebSocket upgrade support. | LP-BE-005 blocked pending staging verification. |

## Required non-secret production checks

1. Render environment: `NODE_ENV=production`, `FRONTEND_URL=https://linkprosoft.com`, correct Redis URL/TLS/auth, and registered Google redirect URI.
2. Vercel environment: no production `VITE_API_BASE_URL` that bypasses `/api`.
3. Browser staging smoke through `https://linkprosoft.com/api`: login, refresh, logout, and cookie attributes.
4. Exact proxy-chain confirmation before setting Express `trust proxy`.
5. Google OAuth callback/provider registration confirmation and multi-instance state-store test.
6. Socket.IO browser connection, send/read/reconnect, and upgrade-path verification; use a dedicated socket origin only after documented evidence that Vercel cannot proxy upgrades.

## Security conclusion

The approved REST topology is represented in source, but it has not met deployment acceptance criteria. Do not mark LP-BE-004, LP-OPS-003, LP-SEC-004, LP-SEC-005, or LP-BE-005 resolved until the public-proxy tests and environment checks above are executed.
