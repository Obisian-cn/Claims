# Insurance Claims Management System

This is a production-ready monorepo that uses **Pnpm Workspaces + Turborepo**.

## 🏗️ Monorepo Structure

* `apps/api`: Node.js Express Backend with Sequelize (PostgreSQL)
* `apps/web`: React + Vite + Tailwind Frontend
* `packages/types`: Shared Typescript types (`ClaimStatus`, `Role`, `Claim`, etc.)
* `packages/utils`: Shared formatting and utility scripts.

## 🚀 Setup & Final Run Instructions

### 1. Database Setup

Ensure you have a local **PostgreSQL** instance running.
Create a database called `claims_db`:
```bash
psql -U postgres -c "CREATE DATABASE claims_db;"
```
*(Optionally tweak `apps/api/src/config/database.ts` depending on your Postgres credentials)*

### 2. Install & Build Packages

At the root of the project (`d:\obisian\celarinn\Claims`), execute:

```bash
pnpm install
pnpm build
```

This ensures `types` and `utils` are properly compiled and ready for `apps/api` and `apps/web`.

### 3. Run Dev Mode

To start both the API and Web, run at the root:

```bash
pnpm run dev
```

* **Frontend**: `http://localhost:5173`
* **Backend**: `http://localhost:4000`

### 4. Test Accounts Provided

Upon starting, the database auto-syncs and seeds 3 users with the password `password`:
- **Vendor**: `vendor@test.com`
- **Validator**: `validator@test.com`
- **Manager**: `manager@test.com`

---

## 🎨 UI Features Included

- Claims Worklist Table matching enterprise design standards (Tailwind CSS, clean tables, dynamic badges based on status)
- Dedicated Modals using `Lucide React` icons
- Advanced Stepper UI tracking states: `REGISTERED` → `VALIDATED` → `APPROVED` → `PROCESSING` → `SETTLED` → `CLOSED`
- Smart Conditional Layout Actions checking current status and user's RBAC role.
