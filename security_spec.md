# Firestore Security Specification & Attack Scenarios (TDD)

This document outlines the security invariants, access controls, and boundary limits for the Jumia Multivendor Marketplace.

## 1. Access Control Matrix & Invariants

| Path | Create | Read/Get | Update | Delete |
| :--- | :--- | :--- | :--- | :--- |
| `users/{userId}` | Authenticated (`userId == auth.uid`) | Authenticated (Self or Admin) | Authenticated (`userId == auth.uid`, role cannot change) | Denied |
| `products/{productId}`| Authenticated Vendor / Admin | Public (Approved) / Admin / Owner | Authenticated Vendor Owner or Admin | Owner Vendor / Admin |
| `orders/{orderId}` | Authenticated Shopper | Owner Shopper / Vendor items owner / Admin | Owner Shopper (Cancel) / Item Vendor (Status) / Admin | Denied |

### Core Invariants
- **No Self-Promoting Roles**: A user registering cannot self-assign the `admin` or change their `role` to `admin` or `vendor` without strict validation.
- **Vendor Sells Own Products**: A vendor can only create or update products where `vendorId == request.auth.uid`.
- **Shopper Checkout Integrity**: A shopper can only place orders where `shopperId == request.auth.uid`.
- **Order Status Transitions**: Only the vendor of at least one item in the order, or an admin, can update the order status, except when a shopper cancels their own pending order.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following attack payloads represent attempts to compromise system state or identity. Our Firestore security rules are designed to strictly reject all of them:

### A. Privilege Escalation & Impersonation
1. **User Role Spoofing (Create User)**
   - **Scenario**: A user registers their profile and attempts to inject `"role": "admin"`.
   - **Expectation**: `PERMISSION_DENIED` (users cannot self-assign role `admin` on create/update).

2. **Alternative Account Creation (Foreign Registration)**
   - **Scenario**: User `Alice` (UID `alice123`) attempts to register a profile under path `/users/bob456`.
   - **Expectation**: `PERMISSION_DENIED` (UID path parameter must match `request.auth.uid`).

3. **Immutable Field Modification (Email Spoofing)**
   - **Scenario**: An existing vendor attempts to change their registration email.
   - **Expectation**: `PERMISSION_DENIED` (`email` cannot be modified after registration).

### B. Vendor & Product Poisoning
4. **Foreign Product Hijack (Vendor Impersonation)**
   - **Scenario**: Vendor `Bob` attempts to create or update a product with `vendorId: "alice_vendor"` to redirect payments/credit.
   - **Expectation**: `PERMISSION_DENIED` (`vendorId` must strictly equal `request.auth.uid`).

5. **No-Approval Product Insertion (Shadow Approval)**
   - **Scenario**: A vendor attempts to bypass Admin review by setting `isApproved: true` at creation.
   - **Expectation**: `PERMISSION_DENIED` (`isApproved` must default to `false` for non-admins).

6. **Ghost Resource Poisoning (Massive Product Description Burst)**
   - **Scenario**: A malicious actor inserts a product listing with a 10MB description or a non-alphanumeric `productId`.
   - **Expectation**: `PERMISSION_DENIED` (`id` validation helper and `.size()` limits).

### C. Order & Transaction Hijack
7. **Foreign Order Ingestion (Checkout Impersonation)**
   - **Scenario**: Shopper `Bob` attempts to submit a purchase order with `shopperId: "alice_shopper"`.
   - **Expectation**: `PERMISSION_DENIED` (`shopperId` must strictly match `request.auth.uid`).

8. **Fictitional Discount / Double Spend Order Injection**
   - **Scenario**: A shopper attempts to force-create an order setting pricing/discount to negative numbers or modifying status to `delivered` immediately on checkout.
   - **Expectation**: `PERMISSION_DENIED` (status must begin as `pending` and price math checks).

9. **Foreign Order Status Tampering**
   - **Scenario**: Shopper `Alice` attempts to change status of another shopper's order to `shipped` or `delivered`.
   - **Expectation**: `PERMISSION_DENIED` (Only vendor of order items or system admins can alter delivery status).

10. **Shadow Order Field Modification (Order Hijacking)**
    - **Scenario**: Customer attempts to change the `totalAmount` of their order after creation to pay less.
    - **Expectation**: `PERMISSION_DENIED` (`totalAmount` and product lists are immutable after creation).

### D. Denial of Wallet & Access Abuse
11. **Bulk Data Scraping (Blanket Reads)**
    - **Scenario**: Anonymous crawler queries `/users` or `/orders` collections globally without credentials or filters.
    - **Expectation**: `PERMISSION_DENIED` (Rules block blanket global list queries; filters require owner matches).

12. **Malicious Long ID Creation**
    - **Scenario**: Malicious script spawns document with a 500-character gibberish ID path in `/products/xxxx...`.
    - **Expectation**: `PERMISSION_DENIED` (Blocked by ID validation helper constraint: size <= 128).
