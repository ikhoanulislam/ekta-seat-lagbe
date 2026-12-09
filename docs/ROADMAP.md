# Implementation sequence

1. Backend foundation: application factory, config, models, strict CRUD validation, health, error handling. Source implemented; runtime validation pending.
2. Admin security: opaque DB sessions, hash passwords, logout/revocation, audit and limits. Source implemented; integration pending.
3. Admin operations: polish existing forms, audit viewer, pagination, direct media upload, transactional payment reversals, safe reference updates, backup/export.
4. Student access: unique admin-issued ID/PIN, bulk import, rate limiting, enrollment and session generation, reset/block; no signup.
5. Academic data: subjects/chapters, validated MCQ import, image/equation support, immutable exam publication.
6. Exam engine: scheduling, one attempt, all questions, server deadline, revisioned saves, offline backup, resume, idempotent finalize.
7. Results/ranking: integer scoring, own result, live own rank, overall normalized score, versioned admin-only ranking and corrections.
8. PDF engine: Bengali shaping and math rendering, question/solution embargo, own reports, admin exports.
9. Integration/UI: existing design preserved, green/white/black theme, red only errors/wrong, accessibility and mobile testing.
10. Release: full integration, security/load/recovery tests, backups, staging, commercial hosting review, production deployment.

Each phase exits only after relevant acceptance tests pass. Source implementation is not the same as tested or deployed functionality.
