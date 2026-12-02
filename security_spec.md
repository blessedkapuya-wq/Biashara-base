# BiasharaBase Firestore Security Specification

## 1. Data Invariants
1. **Storefront Visibility Isolation**: Active products (`archived == false`) are readable by any storefront visitor; archived products are readable and listable only by verified BiasharaBase admins.
2. **Creator Write Authority**: Only a verified admin (`email_verified == true` and either bootstrapped creator `blessedkapuya@gmail.com` or an existing `/admins/{uid}` record) can create, update, or delete `/products/{productId}`.
3. **Zero PDFs & Valid Formats**: Product `category` is strictly restricted to `['Web Apps', 'Courses', 'Launch Kits']`, and `sandboxType` is strictly restricted to `['saas-billing', 'commerce', 'kanban', 'portal', 'cymatic', 'docs', 'course-syllabus']`.
4. **PII Isolation on Orders**: `/orders/{orderId}` contains buyer name and email. Anonymous and cross-user reads (`get` and `list`) are forbidden; only `existing().ownerId == request.auth.uid` or a verified admin may access an order.
5. **Immutable Identity & Timestamps**: `ownerId` and `createdAt` must equal `request.auth.uid` and `request.time` at creation and remain immutable on updates.
6. **Privilege Escalation Prevention**: `/admins/{adminId}` is strictly non-writable from client SDKs (`allow create, update, delete: if false`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Product Publish**: `create /products/prod-1` with `request.auth == null` -> `PERMISSION_DENIED`.
2. **Non-Admin Verified User Product Publish**: `create /products/prod-2` as `random@example.com` (`email_verified: true`) -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: `create /products/prod-3` with `email == 'blessedkapuya@gmail.com'` and `email_verified: false` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Product**: `create /products/prod-4` as admin with extra field `isOfficialOverride: true` -> `PERMISSION_DENIED`.
5. **Forbidden PDF Category Injection**: `create /products/prod-5` as admin with `category: 'PDFs & Guides'` -> `PERMISSION_DENIED`.
6. **Oversized ID Poisoning**: `create /products/${'a'.repeat(300)}` as admin -> `PERMISSION_DENIED`.
7. **Timestamp Forgery on Create**: `create /products/prod-6` with backdated client `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
8. **Value Poisoning on Price Update**: `update /products/prod-quiet-sales-engine` setting `basePrice: -50` or `basePrice: "free"` -> `PERMISSION_DENIED`.
9. **Immortal Owner Reassignment**: `update /products/prod-quiet-sales-engine` changing `ownerId` -> `PERMISSION_DENIED`.
10. **Guest Reading Archived Product**: `get /products/prod-ledgerpulse` (where `archived: true`) with `request.auth == null` -> `PERMISSION_DENIED`.
11. **Cross-User Order PII Snooping**: `get /orders/ORD-1` as User B when `ownerId == 'userA'` -> `PERMISSION_DENIED`.
12. **Self-Admin Privilege Escalation**: `create /admins/attackerUid` as authenticated attacker -> `PERMISSION_DENIED`.
