# Security Specification & Dirty Dozen Verification

## Data Invariants
1. **Strict Ownership & Zero Cross-Tenant Leakage**: Every document in `/users/{userId}` and its subcollections (`userProfiles`, `medications`, `medicationLogs`, `hospitals`, `emergencyContacts`, `dailyProgress`, `exerciseRecommendations`) requires `ownerId == request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **Master Gate (Parent Existence)**: Subcollection `get`, `create`, `update`, `delete` operations require `/users/{userId}` to exist and belong to `request.auth.uid`.
3. **PII & Medical Data Isolation**: Detailed health profiles (`userProfiles/primary`), medication logs, emergency contacts, and hospitals are strictly restricted to the owning user. No blanket `isSignedIn()` reads exist anywhere.
4. **Schema Integrity & No Shadow Fields**: Every create and update enforces exact required and allowed keys via `hasAll` / `hasOnly` and `affectedKeys().hasOnly(...)`.
5. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on creation and never change on update; `updatedAt` must equal `request.time` on both create and update; `ownerId` and `dateKey` are immutable.

## The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Unauthenticated caller attempts to read `/users/userA/medications/med-1`.
2. **Email Spoofing (`email_verified: false`)**: Caller with unverified email token attempts to create `/users/userA`.
3. **Cross-Tenant Profile Access**: Authenticated `userB` attempts to read `/users/userA/userProfiles/primary` or list `/users/userA/medications`.
4. **OwnerId Spoofing**: `userA` creates a hospital under `/users/userA/hospitals/hosp-1` with `ownerId: "userB"`.
5. **Shadow / Ghost Field Injection**: `userA` writes a medication including `"isAdmin": true` or `"extraField": "x"`.
6. **Orphaned Subcollection Write**: `userA` creates `/users/userA/emergencyContacts/c-1` before `/users/userA` parent document exists.
7. **Immutable Field Tampering**: `userA` updates a medication log attempting to alter `ownerId` or `createdAt`.
8. **Client-Forged Timestamp**: `userA` creates a medication with `createdAt` forged in the past instead of `request.time`.
9. **Path ID Poisoning**: `userA` writes to a document ID containing invalid characters or exceeding 128 chars.
10. **Invalid Enum / Value Poisoning**: `userA` writes a medication with `frequency: "Hourly"` or `times: ["99:99"]` or `times: []`.
11. **Oversized Array Exhaustion**: `userA` writes `medications` with 20 times or `dailyProgress` with 25 items in `completedExerciseIds`.
12. **Out-of-Scope Profile/Recommendation ID**: `userA` tries to write `/users/userA/userProfiles/other` instead of `primary`, or `/users/userA/exerciseRecommendations/other` instead of `latest`.
