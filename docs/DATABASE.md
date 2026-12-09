# MongoDB architecture
Current code retains existing collection/model names to avoid a silent migration. All timestamps are managed by Mongoose. IDs are ObjectIds. API rules in `backend/src/models.js` are the authoritative current input validation.

| Model | Core fields | Indexes / relations |
|---|---|---|
| Admin | email, passwordHash (excluded by default), version, disabled | unique email |
| AdminSession | digest (excluded by default), adminId, version, expiresAt | unique digest, adminId, TTL on expiry |
| AuditLog | actor, action, resource, recordId, outcome | actor index |
| batches | name, regularPrice, offerPrice, status, image, features, counts, support, bonus | references from students/payments |
| students | name, phone, telegram, batchId, status | batchId/status |
| payments | studentId, batchId, method, transactionId, amount, status | unique method/transactionId, studentId/batchId |
| notices | title, body, published | published via API filter |
| resources | title, kind, url, published | published via API filter |
| media | title, url | URL catalog |
| settings | key=site, hero fields, logo, communityImage, links, FAQ | unique key |

```mermaid
erDiagram
 ADMIN ||--o{ ADMIN_SESSION : authenticates
 ADMIN ||--o{ AUDIT_LOG : acts
 BATCH ||--o{ STUDENT : contains
 BATCH ||--o{ PAYMENT : relates
 STUDENT ||--o{ PAYMENT : pays
 BATCH ||--o{ EXAM : planned
 EXAM ||--o{ ATTEMPT : planned
 STUDENT ||--o{ ATTEMPT : planned
 ATTEMPT ||--o| RESULT : planned
```

## Future exam schemas (not implemented)
- studentCredentials: studentId unique, normalized code unique, pinHash, credentialVersion, disabled; separate from public data. enrollment: batchId/studentId unique, eligibility start/end, state.
- subjects/chapters: normalized labels, parent relationship. questions: subjectId, chapterId, prompt, four options with stable ids, correctOptionId, explanation, asset links, difficulty, revision.
- exams: batchId, slug unique, state, UTC opensAt/closesAt, durationSeconds, published immutable question snapshots with marks in scaled integer units, resultReleaseAt, version.
- attempts: unique examId/studentId; examVersion, startedAt, deadlineAt, sessionGeneration, answerMap keyed by question id, revision, savedAt, status, submittedAt. Atomic conditional revision/state/deadline updates; no per-answer collection needed.
- results: unique attemptId, examId/studentId, correct/wrong/skipped, scoreUnits, maximumUnits, elapsedSeconds, scoringVersion. Index examId + scoreUnits descending + correct descending + wrong ascending + elapsedSeconds ascending. Results and finalization use transaction or single authoritative attempt record with idempotent derived view.
- rankingSnapshots: exam or batch scope, version, publishedAt, list of student ids and ranks; admin-only full payload. Corrections retain reason and before/after values in a transactional audit design.

## Migration / integrity
Back up before deploying. Existing case-sensitive transaction IDs must be reviewed for case collisions before canonical uppercase normalization; no automatic historical rewrite included. The current check-before-write relation checks prevent common sequential mistakes, not all concurrent races; use transactional workflows or soft-deletion with atomic coordination before multi-admin production. Verified payments cannot be edited/deleted in this version; future audited reversal workflow required. Session expiry is checked on every request independent of TTL cleanup delay. Do not put private Telegram links into public settings/resources (obvious invite URLs are rejected, but redirects and arbitrary links still require admin review).
