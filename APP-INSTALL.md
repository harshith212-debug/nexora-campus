# EduSphere OS — Windows and Android (PWA)
This upgrade preserves the Black Sapphire React/Spring project and adds an installable Progressive Web App, not native EXE/APK packages.

## Local Windows test
Start the backend as in README.md. In another terminal:
```
cd frontend
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 5173
```
Open http://localhost:5173 in Edge or Chrome. Use the browser's Install app option if offered. The service worker is registered only in production builds, not npm run dev. Keep the backend running for server features.

## Android and cross-device use
Deploy the frontend dist directory at the root of an HTTPS origin, with SPA fallback to index.html for frontend routes and /api forwarded to the Spring backend on the same origin. Do not expose the development profile or sample credentials publicly. Configure production database, JWT secret, storage, authentication and secure compiler isolation before publishing. On Android Chrome open the HTTPS address, then menu > Install app or Add to Home screen (wording varies). Windows Edge/Chrome can install from the same address. Android localhost is the phone itself, not the PC. A plain LAN HTTP address is not sufficient for normal PWA service worker support.

## Scope and testing
The manifest, icons and build-time service worker cache the public static application shell. API requests and authenticated data are not cached by the service worker. Offline access to personal notes, AI, compiler, and server features is not guaranteed. Existing mobile layouts have not been independently audited. No native binaries, hosting, or production backend are supplied. The service worker generator was smoke-tested with a mock dist folder and syntax checked; full dependency installation/build and device installation were not verified.
