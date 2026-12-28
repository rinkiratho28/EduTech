# EduTech Firestore Security Specification

## 1. Data Invariants
1. A username reservation (`/usernames/{usernameLower}`) stores **only** `uid` and `createdAt` (zero PII) and can only be created atomically alongside `/users/{uid}`.
2. A student profile (`/users/{userId}`) is readable, creatable, updatable, and deletable strictly by `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
3. Every daily to-do document (`/users/{userId}/todos/{dateKey}`) belongs to `userId`, stores `ownerId == request.auth.uid`, caps `tasks` at 50 items, and enforces ISO date IDs (`YYYY-MM-DD`).
4. Every tracker document (`/users/{userId}/tracker/{recordId}`) belongs to `userId`, restricts `className` to Class 8/9/10, `subject` to the 5 allowed subjects, `status` to Completed/Partial/Pending, and enforces `ownerId == request.auth.uid`.
5. No `list` query is permitted on `/users` or `/usernames` to prevent account enumeration or PII scraping.
6. All timestamps (`createdAt`, `updatedAt`) strictly match `request.time`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Unverified email write**: `create /users/{uid}` when `request.auth.token.email_verified == false` -> DENIED.
2. **Cross-user profile read**: `get /users/{otherUid}` as student A -> DENIED.
3. **Profile enumeration**: `list /users` as any signed-in student -> DENIED.
4. **Username scraping**: `list /usernames` as any signed-in student -> DENIED.
5. **Orphan username squat**: `create /usernames/alice99` without matching `users/{uid}` in same batch -> DENIED.
6. **Username collision / hijack**: `update /usernames/existing` by non-owner -> DENIED.
7. **Ghost / shadow field injection**: `create /users/{uid}` with extra `isAdmin: true` -> DENIED (`hasOnly`).
8. **Invalid class injection**: `create /users/{uid}` with `selectedClass: "Class 12"` -> DENIED.
9. **Short username bypass**: `create /users/{uid}` with `username: "abc"` (< 6 chars) -> DENIED.
10. **Forged client timestamp**: `create /users/{uid}/todos/2026-12-27` with past `updatedAt` != `request.time` -> DENIED.
11. **Disallowed tracker subject**: `create /users/{uid}/tracker/rec1` with `subject: "Hindi"` -> DENIED.
12. **Unbounded array / ID poisoning**: `create /users/{uid}/todos/2026-12-27` with 51 tasks or 500-char doc ID -> DENIED.

## 3. Red Team Audit Summary
- **Identity Spoofing**: Closed via `request.auth.uid == userId`, `incoming().userId == request.auth.uid`, and `incoming().ownerId == request.auth.uid`.
- **Email Spoofing**: Closed via `request.auth.token.email_verified == true` AND `incoming().email == request.auth.token.email`.
- **Shadow Updates**: Closed via strict `keys().hasAll` + `keys().hasOnly` on create and `diff().affectedKeys().hasOnly(...)` on update.
- **Query Trust Leak**: Closed because `allow list` on `todos` and `tracker` enforces `resource.data.ownerId == request.auth.uid` on the server side.
- **Note**: Review and tighten rules further before broad public deployment.
