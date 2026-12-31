# API Documentation

Base URL (local dev): `http://localhost:8080`
Swagger UI (dev profile): `http://localhost:8080/swagger-ui/index.html`

All request and response bodies use `application/json`. Dates use ISO-8601 (`YYYY-MM-DD`); timestamps use UTC ISO-8601 (`Instant`).

---

## 1. Health Check

- **Method:** `GET`
- **Endpoint:** `/api/health`
- **Success Status:** `200 OK`

**Sample Response (`200 OK`):**
```json
{
  "status": "UP",
  "service": "creditcard-backend",
  "timestamp": "2026-12-31T10:30:00Z"
}
```

---

## 2. Submit Credit Card Application

- **Method:** `POST`
- **Endpoint:** `/api/applications`
- **Success Status:** `201 Created`

### Request Body (`ApplicationRequestDTO`)
| Field | Type | Mandatory | Validation Rules |
| --- | --- | --- | --- |
| `fullName` | `string` | Yes | Not blank, max 150 chars |
| `email` | `string` | Yes | Not blank, valid email, max 150 chars |
| `phoneNumber` | `string` | Yes | Not blank, 10–15 digits (`^[0-9]{10,15}$`) |
| `dateOfBirth` | `string` (`LocalDate`) | Yes | Not null, must be in the past (`YYYY-MM-DD`) |
| `address` | `string` | Yes | Not blank, max 500 chars |
| `employmentType` | `string` | Yes | Not blank, max 50 chars |
| `employerName` | `string` | No | Max 150 chars |
| `annualSalary` | `number` (`BigDecimal`) | Yes | Not null, `>= 0.00`, max 13 integer + 2 decimal digits |
| `existingCardCount` | `integer` | Yes | Not null, `>= 0` |
| `documentType` | `string` (enum) | Yes | `PASSPORT`, `AADHAAR`, `PAN`, `DRIVING_LICENSE`, `NATIONAL_ID` |
| `documentNumber` | `string` | Yes | Not blank, 4–50 chars, `^[A-Za-z0-9-]+$` |

> `creditScore` is **never** accepted from the frontend.

**Sample Request:**
```json
{
  "fullName": "Demo User",
  "email": "demo@example.com",
  "phoneNumber": "9000000000",
  "dateOfBirth": "2000-01-01",
  "address": "Hyderabad",
  "employmentType": "SALARIED",
  "employerName": "Example Technologies",
  "annualSalary": 250000,
  "existingCardCount": 1,
  "documentType": "PASSPORT",
  "documentNumber": "TEST12345"
}
```

**Sample Response — Approved (`201 Created`, `dev` profile):**
```json
{
  "applicationId": "9a1c3f12-4d3b-4c55-a1b2-3c4d5e6f7a8b",
  "customerId": "1b2c3d4e-5f6a-4789-b0c1-2d3e4f5a6b7c",
  "fullName": "Demo User",
  "creditScore": 500,
  "status": "APPROVED",
  "cardType": "PLATINUM",
  "creditLimit": 40000.00,
  "message": "Application approved for PLATINUM card with a credit limit of 40000.00 USD.",
  "maskedCardNumber": "************9012",
  "temporaryCardNumber": "0000123456789012",
  "temporaryPin": "0042",
  "firstTimeLogin": true,
  "createdAt": "2026-12-31T10:30:00Z",
  "updatedAt": "2026-12-31T10:30:00Z"
}
```

> `temporaryCardNumber` and `temporaryPin` are **omitted** outside the `dev` profile and on all `GET` requests.

**Sample Response — Documents Required (`201 Created`):**
```json
{
  "applicationId": "7f6e5d4c-3b2a-4109-8e7d-6c5b4a3f2e1d",
  "customerId": "2c3d4e5f-6a7b-4890-c1d2-3e4f5a6b7c8d",
  "fullName": "Demo User",
  "creditScore": 50,
  "status": "DOCUMENTS_REQUIRED",
  "message": "Additional documents are required to process this credit card application.",
  "createdAt": "2026-12-31T10:30:00Z",
  "updatedAt": "2026-12-31T10:30:00Z"
}
```

**Error Codes:** `400`, `409` (duplicate application), `422` (unsupported stored score), `500`

---

## 3. Get Application Details

- **Method:** `GET`
- **Endpoint:** `/api/applications/{applicationId}`
- **Path Variable:** `applicationId` (`UUID`, mandatory)
- **Success Status:** `200 OK`
- **Error Codes:** `400` (invalid UUID), `404` (application not found), `500`

Returns the same `ApplicationResponseDTO` structure as `POST /api/applications`, **never** including `temporaryCardNumber` or `temporaryPin`.

---

## 4. Get Customer Credit Score

- **Method:** `GET`
- **Endpoint:** `/api/credit-scores/{customerId}`
- **Path Variable:** `customerId` (`UUID`, mandatory)
- **Success Status:** `200 OK`

**Sample Response (`200 OK`):**
```json
{
  "customerId": "1b2c3d4e-5f6a-4789-b0c1-2d3e4f5a6b7c",
  "creditScore": 500,
  "createdAt": "2026-12-31T10:30:00Z",
  "updatedAt": "2026-12-31T10:30:00Z"
}
```

**Error Codes:** `400` (invalid UUID), `404` (credit score not found), `500`

---

## 5. First-Time PIN Change

- **Method:** `PUT`
- **Endpoint:** `/api/cards/change-pin`
- **Success Status:** `200 OK`

### Request Body (`PinChangeRequestDTO`)
| Field | Type | Mandatory | Validation Rules |
| --- | --- | --- | --- |
| `cardNumber` | `string` | Yes | Exactly 16 digits (`^[0-9]{16}$`) |
| `temporaryPin` | `string` | Yes | Exactly 4 digits (`^[0-9]{4}$`), preserves leading zeros |
| `documentNumber` | `string` | Yes | 4–50 chars, `^[A-Za-z0-9-]+$` |
| `newPin` | `string` | Yes | Exactly 4 digits, must differ from `temporaryPin` |
| `confirmPin` | `string` | Yes | Exactly 4 digits, must equal `newPin` |

**Sample Request:**
```json
{
  "cardNumber": "0000123456789012",
  "temporaryPin": "1234",
  "documentNumber": "TEST12345",
  "newPin": "5678",
  "confirmPin": "5678"
}
```

**Sample Response (`200 OK`):**
```json
{
  "maskedCardNumber": "************9012",
  "status": "SUCCESS",
  "message": "PIN changed successfully. First-time setup is complete.",
  "firstTimeLogin": false,
  "updatedAt": "2026-12-31T10:35:00Z"
}
```

**Error Codes:** `400` (invalid card format, PIN, mismatch, reuse, or document), `404` (card not found), `409` (already changed or concurrent conflict), `429` (too many failed attempts), `500`

---

## Standardized Error Response (`ErrorResponseDTO`)

```json
{
  "timestamp": "2026-12-31T10:30:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/applications",
  "fieldErrors": {
    "email": "Invalid email format"
  }
}
```

| HTTP Status | Meaning |
| --- | --- |
| `200` | Successful request |
| `201` | Application created |
| `400` | Validation / input / PIN / document error |
| `404` | Customer score, application, or card not found |
| `409` | Duplicate application, repeated PIN change, constraint or concurrency conflict |
| `422` | Unsupported stored credit score |
| `429` | Too many failed first-time PIN change attempts |
| `500` | Unexpected internal server error |
