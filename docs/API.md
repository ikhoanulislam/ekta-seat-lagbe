# REST API contract (current)
Base `/api`. JSON. Admin requests use `Authorization: Bearer <opaque token>`. No cookies. Standard errors `{ "error": "message" }`. No-store auth/admin; public response no-cache. Allowed frontend origins configured explicitly. IDs are 24 hex characters.

| Method/path | Access | Payload / result |
|---|---|---|
| GET /health | Public | 200 or 503, {ok:boolean} |
| GET /public | Public | {batches,notices,resources,settings}; drafts/unpublished omitted |
| POST /auth/login | Public, rate limited | {email,password} -> {token,expiresIn:3600} |
| GET /auth/me | Admin | {email} |
| POST /auth/logout | Admin | {ok:true}, revokes current session |
| POST /auth/password | Admin | {current,newPassword} -> {ok:true}; previous sessions invalidated |
| GET /admin/dashboard | Admin | {students,batches,pending,revenue} |
| GET /admin/audit?limit=50 | Admin | newest records, limit 1–200 |
| GET /admin/{collection} | Admin | array, up to 1000 records |
| POST /admin/{collection} | Admin | full validated record; 201 |
| PUT /admin/{collection}/:id | Admin | full validated replacement fields; 200 |
| DELETE /admin/{collection}/:id | Admin | {ok:true} |
| PUT /admin/settings | Admin | singleton upsert |

Collections: batches, students, payments, notices, resources, media. Settings supports GET and singleton PUT only. Field definitions in `models.js` and the frontend Admin form. Unknown top-level fields rejected; data type, length, enum, URL, ObjectId and price consistency enforced by Zod. Payment provider+transactionId unique. Verified payments locked. 400 invalid, 401 unauthorized, 403 disallowed origin, 404 missing, 409 duplicate/locked, 413 oversized, 429 throttled, 500 unexpected. No pagination yet; list cap is not a complete export.

Example: `POST /api/auth/login` with `{ "email":"owner@example.com", "password":"your-local-password" }`; use returned token only in Authorization. Never log it.

## Planned exam contract (not yet implemented)
POST /student/auth/login -> scoped session from ID/PIN; POST /exams/:slug/start -> attemptId, deadlineAt, serverNow, question snapshot without keys; GET /attempts/:id -> own resumable attempt; PUT /attempts/:id/answers -> {revision,changes} with server revision response; POST /attempts/:id/submit -> idempotent own result; GET /results/:id -> own score; GET /results/:id/rank -> own provisional/final rank and participant count; GET /exams/:slug/solutions -> enrolled access after release; GET /student/performance -> own overall history. Admin endpoints for credentials/import, question bank, exams, publish, corrections, full ranking and export. Every path must enforce ownership and exam lifecycle; frontend route guards alone do not authorize access.
