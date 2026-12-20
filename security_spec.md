# GreenPulse Security Specification

## 1. Data Invariants
1. **Owner Isolation**: Every user document (`users/{userId}`) and every user-owned record (`carbonRecords`, `customEmissionFactors`, `ecoActivities`, `userGoals`, `treeLogs`) belongs strictly to the authenticated user whose `request.auth.uid` equals `userId`.
2. **PII Protection**: User email addresses stored in `/users/{userId}` are readable and writable exclusively by the owning verified user (`request.auth.uid == userId`). No blanket authenticated reads are permitted.
3. **Immutable Ownership & Timestamps**: `userId` and `createdAt` can never be mutated after document creation. `createdAt` and `updatedAt` must strictly equal `request.time`.
4. **No Shadow Fields or Oversized Payloads**: Every `create` verifies `keys().hasAll(...)` and `keys().hasOnly(...)`. Every `update` verifies `affectedKeys().hasOnly(...)` and re-runs the full entity validator. All strings enforce `.size()` bounds and all numeric metrics enforce non-negative range limits.
5. **Query-Level Enforcement**: All `allow list` rules explicitly evaluate `resource.data.userId == request.auth.uid` so unauthorized queries are rejected even if the client is bypassed.
6. **Terminal Goal Protection**: Once a goal reaches `status: 'completed'`, subsequent updates cannot reopen or silently alter its historical target fields unless explicitly deleting the goal.
7. **ID Poisoning Guard**: All document ID path variables on `get`, `create`, `update`, and `delete` enforce `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Attack Payloads (All Expected: `PERMISSION_DENIED`)
1. Unauthenticated read of `/users/alice`.
2. Authenticated user `bob` reading `/users/alice` (PII cross-account leak).
3. Unverified email user creating `/carbonRecords/rec_1`.
4. Shadow field injection on `/users/alice` (`{ ..., isAdmin: true }`).
5. Identity spoofing on `/carbonRecords/rec_2` (`userId: "alice"` while signed in as `bob`).
6. Oversized document ID (`/treeLogs/${"a".repeat(200)}`).
7. Negative emission or negative tree count (`count: -5`, `totalKg: -10`).
8. Unbounded `list` query on `/carbonRecords` without `where('userId', '==', uid)`.
9. Client-forged timestamp on `/treeLogs/t1` (`createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`).
10. Reassigning ownership during update on `/userGoals/g1` (`userId: "other"`).
11. Updating a completed goal (`status == 'completed'`) to change `targetValue` or `status`.
12. Value poisoning on `/treeLogs/t2` (`species: 12345` or 2KB `growthNotes`).
