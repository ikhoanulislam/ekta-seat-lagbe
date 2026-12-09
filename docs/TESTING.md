# Test evidence and release checklist

Executed on Node v22.16.0 in the build environment:
- Backend `npm run check`: PASS (server, app, security, models, seed syntax).
- Backend `npm test`: PASS, six dependency-free tests (tokens, bearer parser, password byte limit, expiry/version, configuration valid/invalid).
- `npm run test:integration`: SKIPPED, no TEST_MONGODB_URI. Test is supplied for actual HTTP + isolated MongoDB auth, invalid credentials/input, draft filtering, reference checks, duplicate payment, verified payment protection, audit, logout and password revocation.
- Frontend TypeScript `tsc --noEmit`: PASS using dependencies extracted from uploaded frontend ZIP, not shipped.
- Frontend Vite production build: BLOCKED by absent Linux Rollup native package; npm registry DNS failed (EAI_AGAIN), preventing fresh dependency install and API runtime testing. Windows dependencies from upload cannot substitute for Linux packages.
- Original four images matched uploaded ZIP byte-for-byte. Header/Home/Footer, CSS and animations matched previous full-stack ZIP byte-for-byte. Browser visual verification NOT run.

Before deployment: fresh npm install/ci, dependency audit, isolated integration tests, seed check, full frontend build, browser/mobile visual checks, invalid origins/credentials, session expiry, logout/password change, all CRUD and public filtering, verify backup and restore. Future exam acceptance: timer boundaries, concurrent start/save/submit, expired attempts after restart, versioned questions, scoring/negative/skip/percentage, ranking/ties, student ownership, solution embargo, Bengali/Math PDF, 50/70/100 concurrent load and 150 stress/recovery. No production readiness claim until these pass.
