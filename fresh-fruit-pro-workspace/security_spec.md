# Fresh Fruit Pro — Security Specification (Phase 0)

## 1. Data Invariants
1. **PII Isolation**: User profiles (`/users/{userId}`), saved delivery addresses (`/addresses/{addressId}`), cart items (`/cart/{userId}/items/{itemId}`), and orders (`/orders/{orderId}`) may only be read or listed by their owning `request.auth.uid` or an active verified Admin.
2. **Role-Based Admin Access**: Admin privileges are derived strictly from `/admins/{uid}` existence or verified runtime bootstrap email (`amankr970874@gmail.com` with `email_verified == true`). Users cannot self-assign admin status.
3. **Catalog Integrity**: Only Admins can create, update, or delete `/products`, `/categories`, and `/banners`. Product prices (`pricePerKg > 0`) and stock (`stockKg >= 0`) are strictly typed and bounded.
4. **Order Integrity & Terminal State Locking**: Customers can create orders only for themselves (`userId == request.auth.uid`) with initial status `'Placed'`, server-validated timestamps (`createdAt == request.time`), and positive totals. Once an order reaches `'Delivered'` or `'Cancelled'`, customer updates are locked; only Admins may transition delivery status.
5. **Path Hardening**: All document IDs are validated against `^[a-zA-Z0-9_\-]+$` with max length 128.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Cross-user profile read**: `GET /users/other_uid` by non-owner customer.
2. **Privilege escalation on user create**: `CREATE /users/uid` with extra `role: "admin"` shadow field.
3. **Self-promotion in admins collection**: `CREATE /admins/attacker_uid` by non-admin.
4. **Unauthenticated order creation**: `CREATE /orders/ord1` with `request.auth == null`.
5. **Order spoofing**: `CREATE /orders/ord2` where `userId != request.auth.uid`.
6. **Order status shortcutting**: `CREATE /orders/ord3` with initial `status: "Delivered"`.
7. **Terminal order tampering**: `UPDATE /orders/ord_delivered` by customer after `status == "Delivered"`.
8. **Product catalog tampering**: `UPDATE /products/mango` changing `pricePerKg: 1` by non-admin customer.
9. **Cart cross-tenant write**: `CREATE /cart/victim_uid/items/mango` by `attacker_uid`.
10. **Blanket order scraping**: `LIST /orders` without `where("userId", "==", uid)` by non-admin.
11. **Path ID poisoning**: `CREATE /addresses/<1500-char string>` exceeding 128-char regex ID guard.
12. **Timestamp spoofing**: `CREATE /reviews/rev1` with backdated client `createdAt` not equal to `request.time`.
