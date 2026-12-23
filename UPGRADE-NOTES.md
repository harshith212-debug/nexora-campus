# EduSphere UI upgrade

This is a source-code upgrade of the supplied project, not a replacement architecture.

## Changes
- Homepage: stronger campus photo, blue editorial hero, bordered icon directory with five columns on desktop and responsive layout.
- Signed-in workspace: horizontal icon navigation on all screen sizes, with separate existing routes.
- Authentication: split photo/form layout, unchecked terms by default, restricted redirect path and functional remember-me storage.
- Loading: cropped student artwork from the supplied approved mockup, accessible indeterminate progress, no false completed status indicators.
- Existing academic tools and backend models retained.
- Security: existing compiler uses host ProcessBuilder, not a real isolation boundary. Server-side execution is now disabled by default. A production sandbox integration remains required. The existing allow-unsafe-local configuration is only for trusted local development, never public use.

## Run
Use the original README startup steps. Run `npm install` then `npm run dev` in frontend; start the Spring Boot backend separately. Rebuild with `npm run build` before deployment. Old dist output is intentionally omitted.

## Verification / limitations
Dependency installation could not complete in the editing environment (missing cached npm dependencies and network timeout). Build, browser rendering and backend integration were not verified. Existing advanced tools are retained, not independently certified or all newly implemented. Real compiler isolation, external AI credentials, OAuth, full offline sync and collaboration need separate implementation/configuration and testing. Do not deploy publicly before a security review.

## Homepage v2
Updated the landing page using cropped photographic regions from the approved mockup (not a screenshot used as the UI). Compact hero, left-only gradient, horizontal feature cards, and About/benefits section. Build and browser verification still required.
