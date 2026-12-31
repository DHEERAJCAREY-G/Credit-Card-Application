# Credit Card Application & Approval System — Backend

Spring Boot REST backend developed for the HCLTech Hackathon (Member 2 responsibility).

## Team Responsibilities
- **Member 1:** React frontend (`http://localhost:5173`)
- **Member 2 (This Repo):** Backend APIs, credit scoring, approval rules, PIN management, validation, testing, and documentation
- **Member 3:** Neon PostgreSQL database setup, connection wiring, and frontend–backend integration

## Technology Stack
- Java 21 (target release in `pom.xml`)
- Spring Boot `4.2.1`
- Maven (Wrapper `3.10.2`)
- Spring Web MVC (`spring-boot-starter-webmvc`)
- Spring Data JPA (`spring-boot-starter-data-jpa`) + Hibernate `7.4`
- Spring Security (`spring-boot-starter-security` + `BCryptPasswordEncoder`)
- Jakarta Bean Validation (`spring-boot-starter-validation`)
- PostgreSQL JDBC Driver (`runtime`) + H2 In-Memory DB (`runtime`, `optional` — local dev & tests only)
- Lombok
- JUnit 5, Mockito & MockMvc
- Springdoc OpenAPI / Swagger UI (`3.2.0`)

## Folder Structure
```text
src/main/java/com/bank/creditcard
├── config/       PasswordEncoderConfig, SecurityConfig, CorsConfig, SwaggerConfig
├── controller/   HealthController, ApplicationController, CreditScoreController, CardController
├── dto/          Request, response, and standardized error DTOs
├── entity/       Customer, CreditScore, CreditCardApplication, CreditCard, PinAudit
├── enums/        CardType, ApplicationStatus, DocumentType
├── exception/    Custom business exceptions & GlobalExceptionHandler
├── repository/   Spring Data JPA repository interfaces
├── service/      ApplicationService, CreditScoreService, CardApprovalService, PinService
├── util/         CardNumberGenerator, PinGenerator
└── CreditcardApplication.java
```

## Running Locally (No Neon Credentials Required)
By default, `application.properties` activates the `dev` profile using an in-memory H2 database (`MODE=PostgreSQL`).

```powershell
# Start backend locally on http://localhost:8080
.\mvnw.cmd spring-boot:run
```

Quick check:
- Health endpoint: `http://localhost:8080/api/health`
- Swagger UI (dev profile): `http://localhost:8080/swagger-ui/index.html`

> In the `dev` profile only, `POST /api/applications` includes one-time `temporaryCardNumber` and `temporaryPin` fields for hackathon demonstration. They are never logged and never returned by `GET /api/applications/{applicationId}`.

## Maven Commands
```powershell
# Compile main and test sources
.\mvnw.cmd test-compile

# Run unit, MockMvc, and H2 context tests (never touches Neon)
.\mvnw.cmd test

# Optional JDK 23 flag to suppress dynamic Mockito self-attach warning
.\mvnw.cmd test "-DargLine=-javaagent:$env:USERPROFILE\.m2\repository\net\bytebuddy\byte-buddy-agent\1.18.17\byte-buddy-agent-1.18.17.jar"

# Package executable JAR
.\mvnw.cmd package -DskipTests
```

## Neon PostgreSQL Configuration (Member 3)
1. Copy `.env.example` to your deployment environment (do **not** commit real secrets).
2. Create the tables in Neon matching [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md).
3. Activate the `neon` profile with environment variables:

```powershell
$env:SPRING_PROFILES_ACTIVE = "neon"
$env:DB_URL = "jdbc:postgresql://<neon-host>:5432/<database>?sslmode=require"
$env:DB_USERNAME = "<neon-username>"
$env:DB_PASSWORD = "<neon-password>"
.\mvnw.cmd spring-boot:run
```

`application-neon.properties` enforces `spring.jpa.hibernate.ddl-auto=none` — never use `create` or `create-drop` against Neon.

## Environment Variables
| Variable | Default | Purpose |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | `dev` | Active profile (`dev`, `neon`, `test`) |
| `DB_URL` | *(required in `neon`)* | Neon PostgreSQL JDBC URL |
| `DB_USERNAME` | *(required in `neon`)* | Neon PostgreSQL username |
| `DB_PASSWORD` | *(required in `neon`)* | Neon PostgreSQL password |
| `SHOW_SQL` | `false` | Optional SQL logging in `neon` profile |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated allowed frontend origins |
| `DUPLICATE_CHECK_ENABLED` | `true` | Block duplicate customer applications |
| `MAX_PIN_ATTEMPTS` | `5` | Max failed first-time PIN change attempts before HTTP `429` |
| `SWAGGER_ENABLED` | `false` (`true` in `dev`) | Enable `/v3/api-docs` and Swagger UI |
| `EMAIL_VERIFICATION_ENABLED` | `false` | Enable Abstract API email deliverability checks |
| `ABSTRACT_API_KEY` | *(empty)* | Abstract API Email Validation key (keep secret!) |
| `ABSTRACT_EMAIL_API_URL` | `https://emailvalidation.abstractapi.com/v1/` | Abstract API endpoint |
| `EMAIL_VERIFICATION_REJECT_DISPOSABLE` | `true` | Reject disposable/throwaway email domains |

## Additional Documentation
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) — Endpoint contracts, validation rules, error codes
- [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) — Tables, columns, constraints, Mermaid ER diagram, Member 3 notes
- [BACKEND_WORKFLOW.md](BACKEND_WORKFLOW.md) — Request lifecycle, scoring, approval, PIN change, error handling
- [postman_collection.json](postman_collection.json) — Ready-to-import Postman v2.1 collection
- [.env.example](.env.example) — Environment variable template
