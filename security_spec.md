# Maza Wok — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: Every unmatched path under `/databases/{database}/documents` is denied for both read and write.
2. **Public Catalog vs. Private PII**: `categories`, `menuItems`, `settings/public`, `gallery`, and `reviews` hold public storefront content only. `orders`, `bookings`, and `enquiries` contain customer PII (names, phone numbers, delivery addresses) and are strictly readable only by verified `owner` or active `staff` accounts.
3. **Verified Identity & RBAC**: No client custom claims are trusted. Bootstrapped owners (`mazawook@gmail.com`, `mazawok@gmail.com`) and database-registered staff in `/staff/{email}` require `request.auth != null && request.auth.token.email_verified == true`.
4. **No Self-Privilege Escalation**: Non-owners cannot create, update, delete, or list `/staff` documents. A verified user may only `get` their own `/staff/{email}` record.
5. **Relational Integrity**: Every `menuItems` document references a valid `categories/{categoryId}` that exists (or is created in the same atomic batch via `existsAfter`).
6. **Tiered Updates**:
   - `owner`: full CRUD on catalog, settings, gallery, reviews, staff; status correction & delete on orders/bookings/enquiries.
   - `staff`: may toggle `available` on `menuItems` (plus `updatedAt`) and advance non-terminal `status` on `orders`, `bookings`, and `enquiries` (plus `updatedAt`).
7. **Terminal State Locking**: Once an order is `completed` or `cancelled`, a booking is `completed` or `declined`, or an enquiry is `archived`, `staff` cannot mutate it further; only `owner` can override.
8. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on create and remain immutable on update. `updatedAt` must equal `request.time` on every create and update.
9. **Public Submission Hardening**: Public `create` on `orders`, `bookings`, and `enquiries` enforces strict `hasAll`/`hasOnly` allowlists, exact initial status (`new`/`pending`), `isValidId()` path validation (`<= 128` chars, alphanumeric/`_`/`-`), bounded string lengths, and bounded `items` arrays (`1..30`).

## 2. The "Dirty Dozen" Adversarial Payloads (All MUST Return PERMISSION_DENIED)

1. **PII Read by Unauthenticated Visitor**: `GET /orders` or `GET /orders/ord_1` with `auth = null` → DENIED.
2. **PII Read by Signed-In Customer**: `GET /orders` with verified non-staff `customer@example.com` → DENIED.
3. **Email Spoofing (Unverified Admin Email)**: `GET /orders` with `email = "mazawok@gmail.com"`, `email_verified = false` → DENIED.
4. **Self-Assigned Owner Role**: `SET /staff/attacker@example.com` `{ "email": "attacker@example.com", "role": "owner", "active": true, ... }` by non-owner → DENIED.
5. **Shadow / Ghost Field on Order Create**: `CREATE /orders/ord_x` including `"isPaid": true` or `"discount": 9999` → DENIED by `hasOnly()`.
6. **Order Status Shortcutting on Create**: `CREATE /orders/ord_x` with `"status": "completed"` instead of `"new"` → DENIED.
7. **ID Poisoning (Oversized/Malicious Document ID)**: `CREATE /enquiries/../../staff/evil` or 200-char ID → DENIED by `isValidId()`.
8. **Staff Price Tampering**: `UPDATE /menuItems/item_1` changing `singlePrice` from `550` to `1` as `role: "staff"` → DENIED (`affectedKeys().hasOnly(['available', 'updatedAt'])`).
9. **Staff Reopening Completed Order**: `UPDATE /orders/ord_1` changing `status` from `"completed"` to `"new"` as `role: "staff"` → DENIED by terminal lock.
10. **Order Total Tampering / Immutability Breach**: `UPDATE /orders/ord_1` changing `totalPkr` or `createdAt` while also sending `status` → DENIED by `affectedKeys()` & immutability.
11. **Backdated Timestamp**: `CREATE /bookings/bk_1` with `createdAt = Timestamp(2020-01-01)` instead of `request.time` → DENIED.
12. **Orphaned Menu Item / Unbounded Array**: `CREATE /menuItems/m_1` referencing nonexistent `categoryId: "ghost_cat"` (or `orders` with `items.size() == 31`) → DENIED.

## 3. Red Team Audit Checklist
- [x] Shadow Update Test: `hasOnly()` on every `create`, `affectedKeys().hasOnly()` on every `update`.
- [x] Email Spoofing Test: `request.auth.token.email_verified == true` enforced inside `isVerifiedUser()`.
- [x] PII Blanket Test: `orders`, `bookings`, `enquiries` allow `get`/`list` exclusively when `isStaffOrOwner()`; `staff` allows `list` exclusively when `isOwner()`.
- [x] Query Trust Test: Zero `allow list: if isSignedIn();` rules exist.
- [x] Value Poisoning Test: Every `allow update` calls `isValid[Entity](incoming())` and enforces `.size()` on every string and list.
- [x] Denial-of-Wallet Ordering: Auth check → static key/ID/schema validation → Firestore `exists()`/`get()` lookups.
