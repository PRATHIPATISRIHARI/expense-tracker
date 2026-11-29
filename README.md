# SpendWise — Personal Finance Application

SpendWise is a full-stack personal finance application with a responsive React frontend and a Spring Boot REST API backend supporting PostgreSQL and Flyway schema migrations, with zero-setup in-memory H2 development support.

## Project Structure

- `frontend/` — React 19, Vite, Tailwind CSS, Recharts, and Lucide React UI
- `backend/` — Java 21, Spring Boot 3.4, Spring Data JPA, Flyway, PostgreSQL & H2
- `docs/` — Project documentation

---

## Running the Application

### 1. Backend (Spring Boot)

#### Option A: Quick In-Memory Dev Mode (Zero setup, seeded data)
Uses H2 in-memory database with pre-seeded demo ledger and sample budgets:

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```
The backend starts on `http://localhost:8080`. H2 web console is accessible at `http://localhost:8080/h2-console`.

#### Option B: Production Mode with PostgreSQL & Flyway
1. Create a PostgreSQL database (e.g. `spendwise`):
   ```sql
   CREATE DATABASE spendwise;
   ```
2. Configure credentials using environment variables (never hardcoded):
   ```bash
   export SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/spendwise"
   export SPRING_DATASOURCE_USERNAME="your_postgres_username"
   export SPRING_DATASOURCE_PASSWORD="your_postgres_password"
   ```
3. Start the application:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
   Flyway will automatically execute migrations under `src/main/resources/db/migration` (e.g. `V1__initial_schema.sql`), establishing tables and indexes with validation.

#### Running Backend Tests:
```bash
cd backend
./mvnw clean test
```

---

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```
The frontend launches at `http://localhost:5173`.

To build for production:
```bash
cd frontend
npm run build
```

---

## Database & Migration Notes

- **Flyway Migrations**: Located at `backend/src/main/resources/db/migration/`.
  - `V1__initial_schema.sql`: Creates `transactions` and `budgets` tables with decimal precision (`NUMERIC(14,2)`), indexes, and category uniqueness constraints.
  - `V2__add_users_table.sql`: Adds `users` table, creates demo user account (`demo@spendwise.local`), associates foreign keys `user_id` on transactions and budgets, and enforces per-user constraints (`uq_budgets_user_category_month`).
- **Multi-User Authentication**:
  - Secure Spring Security + JWT authentication architecture with BCrypt password hashing.
  - Endpoints:
    - `POST /api/auth/register`: Create a new user account.
    - `POST /api/auth/login`: Authenticate and obtain a JWT bearer token.
    - `GET /api/auth/me`: Retrieve current authenticated user profile.
  - Data isolation: Every transaction, budget, and dashboard metric is strictly isolated to the authenticated user's ID.
  - Pre-seeded Demo Credentials:
    - **Email**: `demo@spendwise.local`
    - **Password**: `demo123`
- **Profiles**:
  - `default`: Targets PostgreSQL with `spring.jpa.hibernate.ddl-auto=update` and Flyway active.
  - `dev`: In-memory H2 with seed data for rapid local UI and API testing.
  - `test`: In-memory H2 with unit and integration tests.

