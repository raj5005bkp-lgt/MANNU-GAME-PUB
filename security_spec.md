# Firestore Security Specification — Mannu Games

## 1. Data Invariants
1. Every document under `/games/{gameId}` must have `id == gameId` matching `^[a-zA-Z0-9_\-]+$` (1–128 chars).
2. Public storefront visitors (mobile and desktop) may read `/games/{gameId}` documents, and list queries only return valid game documents bounded with client limits.
3. Only verified administrators (`request.auth != null && request.auth.token.email_verified == true` with the bootstrapped admin email `raj5005bkp@gmail.com` or an `/admins/{uid}` record) may create, update, or delete `/games/{gameId}` entries.
4. `updatedBy` must always match `request.auth.uid`.
5. `createdAt` and `lastSyncedAt` must match `request.time` on creation; on updates `createdAt` and `id` remain immutable while `lastSyncedAt == request.time`.
6. Unknown shadow fields and oversized media payloads (`icon > 350KB`, `banner > 450KB`) are rejected by strict `keys().hasAll(...)`, `keys().hasOnly(...)`, and `affectedKeys().hasOnly(...)` rules.
7. `/admins/{adminId}` documents are locked against client writes to prevent privilege escalation.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Create**: Anonymous visitor tries `setDoc(doc(db, 'games', 'hacked'), validGame)`.
2. **Unauthenticated Update**: Anonymous visitor tries `updateDoc(doc(db, 'games', 'paper-boat-river-drift'), { apkUrl: 'https://evil.example/a.apk' })`.
3. **Unauthenticated Delete**: Anonymous visitor tries `deleteDoc(doc(db, 'games', 'paper-boat-river-drift'))`.
4. **Non-Admin Signed-In User**: Authenticated user with `other@example.com` (`email_verified: true`) tries to write `/games/new-game`.
5. **Unverified Admin Email Spoof**: User with `raj5005bkp@gmail.com` and `email_verified: false` tries to write `/games/new-game`.
6. **Shadow Field Injection**: Admin writes `/games/test-game` with an extra field `{ isVerifiedAdminOverride: true }`.
7. **ID Poisoning**: Admin tries creating `/games/../../etc/passwd` or a 200-char document ID or `data.id != gameId`.
8. **Identity Spoofing**: Admin sets `updatedBy` to another UID (`'victim-uid-123'`).
9. **Immutable Field Mutation**: Admin updates `id` or `createdAt` on an existing `/games/{gameId}` document.
10. **Client Timestamp Forgery**: Admin sets `lastSyncedAt` to a past/future client timestamp instead of `request.time`.
11. **Payload Size Exhaustion**: Admin sends a 1MB `icon` or `banner` string exceeding schema bounds, or a `highlights` list > 12 items.
12. **Privilege Escalation**: Any signed-in user tries creating `/admins/{uid}` to grant themselves admin permissions.
