# Security Specification — City Cab (Hubballi)

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every undefined Firestore path denies all reads and writes.
2. **Public Catalog, Admin Mutation**: Travel packages (`/packages/{packageId}`) and site settings (`/siteSettings/main`) are publicly readable so visitors see live packages, themes, fonts, and banners without signing in. Only verified admins may create, edit, or delete them.
3. **PII Isolation on Bookings**: Customer enquiries (`/bookings/{bookingId}`) contain PII (`customerName`, `phone`, `email`). Anyone may create a new enquiry strictly shaped as `status: "new"` with empty `adminNotes` and server timestamps. Reading, listing, updating, or deleting bookings is strictly restricted to verified admins.
4. **Bootstrapped Verified Admin**: Only `imrankhanp@gmail.com` with `email_verified == true`, or a UID explicitly present in `/admins/{uid}`, satisfies `isAdmin()`.
5. **Strict Schema & Bounds**: Every string field checks type and `.size()`; every array checks `.size() <= MAX`; every ID path parameter checks `isValidId(id)` on single-doc operations; create payloads enforce `hasAll` + `hasOnly`; update payloads enforce `isValid[Entity]` plus `affectedKeys().hasOnly(...)`.
6. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on create and remain immutable on update. `updatedAt` must equal `request.time` on create and update.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated read of customer bookings**: `GET /bookings` or `GET /bookings/b1` without admin auth.
2. **Authenticated non-admin listing bookings**: `LIST /bookings` as `attacker@example.com`.
3. **Email spoofing without verification**: `email == "imrankhanp@gmail.com"` with `email_verified: false` writing `/siteSettings/main`.
4. **Booking status injection on create**: `POST /bookings/b2` with `status: "confirmed"` instead of `"new"`.
5. **Booking shadow field injection**: `POST /bookings/b3` with extra ghost key `isPaid: true`.
6. **Booking adminNotes injection on create**: `POST /bookings/b4` with `adminNotes: "Approved by owner"`.
7. **Booking client timestamp forgery**: `POST /bookings/b5` with `createdAt: "2020-01-01T00:00:00Z"` instead of server timestamp.
8. **Non-admin modifying theme colors**: `UPDATE /siteSettings/main` as non-admin user.
9. **Non-admin modifying package price**: `UPDATE /packages/rajasthan` setting `price: 1`.
10. **ID poisoning attack**: `CREATE /bookings/` with 300-character ID containing invalid symbols (`$`, spaces, slashes).
11. **Denial-of-Wallet oversized payload**: `CREATE /bookings/b6` with 50,000-char `message`.
12. **Self-promotion to admin**: Non-admin writing `/admins/{ownUid}` to grant themselves admin access.
