# 🛒 Order & Inventory Management System (Multi-Warehouse)

A production-grade backend service built using **Node.js, Express, and MongoDB (Mongoose)**, designed to demonstrate scalable architecture, data consistency, and concurrency-safe operations.

---

## 🧱 Architecture

Layered architecture:

**Controller → Service → Repository → Database**

- **Controllers**: Request/response handling
- **Services**: Business logic, validation, transactions, concurrency control
- **Repositories**: Database interaction (Mongoose)

### Common Utilities

- Async handler (error-safe controllers)
- Centralized error handler
- Custom error class
- Order status constants and transitions

---

## 🔐 Authentication

Lightweight API key-based authentication for simulating user context.

- Header: `x-api-key`
- Injects `req.user` with `{ id, role }`
- Supports:
  - `customer`
  - `admin`

> Designed for simplicity. Replaceable with JWT-based auth in production.

---

## 📦 Modules

### Product

- Create, update, list products
- Pagination and text search
- Admin-restricted mutations

---

### Warehouse

- Create and list warehouses
- Used for inventory validation

---

### Inventory

- Stock tracking per product per warehouse
- Unique constraint: `(productId, warehouseId)`
- Atomic updates using `$gte` + `$inc`
- Prevents negative stock and overselling
- Admin-controlled

---

### Order

#### Creation

- Multi-item orders
- MongoDB transactions for consistency
- Atomic inventory deduction
- Price snapshot stored per item
- User-scoped orders

#### Idempotency

- Header: `request-id`
- Prevents duplicate order creation per user
- Enforced via compound uniqueness `(requestId, userId)`

#### Lifecycle

- `created → paid → fulfilled`
- `created → cancelled`
- Controlled via transition rules

#### Updates

- Item updates allowed only in `created` state
- Quantity diff handling:
  - Increase → stock deduction
  - Decrease → stock restoration

- Maintains price snapshot integrity

---

## 📊 Aggregations

- Top-selling products
- Revenue by day
- Customer order summary

(Admin-restricted)

---

## ⚔️ Concurrency & Consistency

- Atomic inventory updates prevent race conditions
- MongoDB transactions ensure all-or-nothing operations
- Idempotent order creation avoids duplicates
- Inventory operations are transaction-scoped (rollback-safe)

---

## 📈 Indexing Strategy

- **Products**: text index on `name`
- **Inventory**: unique `(productId, warehouseId)`
- **Orders**:
  - `userId`
  - `status`
  - `createdAt`
  - Compound unique `(requestId, userId)`

---

## 🧠 Key Design Decisions

- Inventory separated for multi-warehouse scalability
- Price snapshot ensures historical pricing accuracy
- Service-layer authorization for flexible access control
- Minimal authentication to maintain focus on core system design
- Layered architecture for maintainability and testability

---

## 🚫 Scope Exclusions

- Full authentication system (JWT, OAuth)
- Inventory reservation system
- Event-driven architecture

---

## 🔮 Future Improvements

- JWT-based authentication
- Inventory reservation mechanism
- Auto warehouse allocation
- Event-driven processing (queues)
- Rate limiting and observability

---

## 🚀 Getting Started

```bash
npm install
npm run dev
```

### Authentication Header

```
x-api-key: test-key-123
```

---

## 📡 API Response Format

### Success (List)

```json
{
  "success": true,
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```

### Success (Single)

```json
{
  "success": true,
  "data": {}
}
```

### Error

```json
{
  "success": false,
  "message": "Error message"
}
```

---
