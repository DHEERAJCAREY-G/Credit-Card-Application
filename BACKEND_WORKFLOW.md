# Backend Workflow Guide

This guide explains step by step how a request flows through the Credit Card Application & Approval System backend.

---

## 1. Request Entry → Controller
1. An HTTP request arrives from the React frontend (`http://localhost:5173`), Postman, or Swagger UI.
2. **Spring Security (`SecurityConfig`)** runs first:
   - Processes CORS preflight `OPTIONS` requests using the `CorsConfigurationSource` bean (`CorsConfig`).
   - Allows stateless requests to `/api/health`, `/api/applications/**`, `/api/credit-scores/**`, `/api/cards/**`, and Swagger routes (CSRF disabled for stateless JSON APIs).
3. Spring MVC's `DispatcherServlet` routes the request to the matching `@RestController` method (`ApplicationController`, `CreditScoreController`, `CardController`, or `HealthController`).

## 2. DTO Deserialization & Validation
1. Jackson deserializes JSON into the request DTO (`ApplicationRequestDTO` or `PinChangeRequestDTO`).
2. `@Valid` triggers Jakarta Bean Validation annotations (`@NotBlank`, `@Email`, `@Pattern`, `@DecimalMin`, `@Min`, `@Past`, `@Size`).
3. If any rule fails, Spring throws `MethodArgumentNotValidException` **before** calling any service method. `GlobalExceptionHandler` turns it into HTTP `400 Bad Request` with a `fieldErrors` map.

## 3. Service Orchestration (`POST /api/applications`)
Inside `ApplicationService.submitApplication(...)` (`@Transactional`):
1. Normalizes `documentNumber` (`trim` + uppercase) and `email` (`trim` + lowercase).
2. Calls `CustomerRepository.findByDocumentTypeAndDocumentNumber(...)` to check if the customer already exists.
3. If existing and `app.application.duplicate-check-enabled=true`, checks `ApplicationRepository.existsByCustomerCustomerIdAndStatusIn(...)` and throws `DuplicateApplicationException` (`409`) if blocked.
4. Saves the `Customer` and creates an initial `CreditCardApplication` (`status = PENDING`, generating a UUID `applicationId`).
5. Calls **`CreditScoreService.getOrCalculateCreditScore(savedCustomer)`**.
6. Calls **`CardApprovalService.processApproval(savedApplication, score)`**.
7. Returns `ApplicationResponseDTO` (`201 Created`). Temporary credentials are included **only once** when `app.security.expose-temporary-credentials=true` (local `dev` profile only).

## 4. Credit Score Calculation (`CreditScoreService`)
Exact priority order using `BigDecimal.compareTo(...)`:
1. **Existing score in DB** → return immediately (never recalculated or overwritten).
2. **`existingCardCount >= 2`** → score `300` (overrides salary).
3. **`annualSalary > 200000`** → score `500`.
4. **`50000 <= annualSalary <= 200000` (inclusive)** → score `150`.
5. **`annualSalary < 50000`** → score `50`.

Negative or `null` inputs throw `IllegalArgumentException` (`400 Bad Request`). Newly calculated scores are persisted to `credit_scores`.

## 5. Card Approval (`CardApprovalService`)
| Score | Status | Card Type | Credit Limit | Card & PIN Generated? |
| --- | --- | --- | --- | --- |
| `500` | `APPROVED` | `PLATINUM` | `40000.00` USD | Yes |
| `300` | `APPROVED` | `GOLD` | `20000.00` USD | Yes |
| `150` | `APPROVED` | `VISA` | `10000.00` USD | Yes |
| `50` | `DOCUMENTS_REQUIRED` | `null` | `null` | No |
| Any other | Throws `UnsupportedCreditScoreException` (`422`) | — | — | No |

For approved cards:
- `CardNumberGenerator` creates a unique 16-digit mock card number with `SecureRandom` (checked via `existsByCardNumber`).
- `PinGenerator` creates a 4-digit temporary PIN with `SecureRandom` (`String.format("%04d", ...)` preserves leading zeros).
- `BCryptPasswordEncoder` hashes the PIN; only the hash is saved with `firstTimeLogin = true`.

## 6. First-Time PIN Change (`PinService`)
Inside `@Transactional(noRollbackFor = {InvalidPinException, InvalidDocumentException, TooManyPinAttemptsException})`:
1. Validates 16-digit card number format.
2. Loads the card with `findByCardNumberForUpdate(...)` (`SELECT ... FOR UPDATE` pessimistic write lock + `join fetch c.customer`).
3. Rejects with `409 Conflict` if `firstTimeLogin` is already `false`.
4. Rejects with `429 Too Many Requests` if `failedPinAttempts >= maxFailedAttempts`.
5. Verifies `temporaryPin` with `passwordEncoder.matches(...)`.
6. Verifies normalized `documentNumber` using constant-time `MessageDigest.isEqual(...)`.
7. Validates `newPin` (4 digits), `newPin == confirmPin`, and prevents reusing the temporary PIN.
8. Hashes `newPin` with BCrypt, replaces `pinHash` (invalidating the temporary PIN), sets `firstTimeLogin = false`, resets `failedPinAttempts = 0`.
9. Saves a `PinAudit` record (`action = "PIN_CHANGE"`, `status = "SUCCESS"` or `"FAILED"`) with **no** plaintext or hashed PINs.

> `noRollbackFor` ensures failed-attempt increments and `FAILED` audit rows are **committed** even when verification throws an exception.

## 7. Repositories & Hibernate → Database
- Spring Data JPA generates implementations for all 5 repository interfaces at startup.
- Hibernate translates entity operations and JPQL into SQL using the active dialect (`H2Dialect` with `MODE=PostgreSQL` in `dev`/`test`, `PostgreSQLDialect` in `neon`).
- `spring.jpa.open-in-view=false` prevents database connections from lingering during JSON serialization.

## 8. Global Exception Handling (`GlobalExceptionHandler`)
`@RestControllerAdvice` catches domain exceptions, validation failures, invalid JSON, UUID type mismatches, database constraint violations (`409`), optimistic lock conflicts (`409`), and unexpected errors (`500`). Every response uses `ErrorResponseDTO` with zero stack traces, SQL queries, or secrets exposed.
