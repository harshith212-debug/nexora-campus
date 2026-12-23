# Nexora Campus V2 — Milestone 1

Source: uploaded EduSphere OS Advanced project. Existing backend, API endpoints, routes and feature modules remain in place.

## Implemented
- Rebranded homepage, authenticated header, authentication screens and loading screen to Nexora Campus.
- Updated HTML title and installable PWA manifest identity.
- Created matching 192px and 512px application icons.
- Added Black Sapphire 2.0 design tokens and scoped responsive styling for the homepage, feature launcher and authentication pages.
- Added restrained hover effects and reduced-motion support.

## Not yet verified / remaining
- Full frontend build could not be verified: npm dependency installation did not finish in the available runtime.
- Browser and Windows/Android installation have not been tested.
- Authentication behavior still depends on the existing Spring Boot backend and its configuration; backend logic was not changed.
- Existing backend demo login uses its original demo credentials; do not change them without updating backend seed data.
- This is Milestone 1, not the complete V2 roadmap.

## Run locally
From `frontend`: `npm ci`, then `npm run dev`. Start the existing backend as before.
