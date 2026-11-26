# PeopleDesk – Motif UI Employee Dashboard

A responsive React + TypeScript employee management frontend built with Vite and the official `@motif-ui/react` provider/theme. The dashboard includes employee statistics, department distribution, employee directory, search, filters, pagination, employee profile, create/edit/delete, and CSV export.

## Requirements

- Node.js 20.19+ (or a compatible current LTS)
- React 19.2.7+
- Existing PeopleDesk Express API at `http://localhost:4000`

## Install and run

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

The included Vite proxy forwards `/api/*` to `http://localhost:4000/api/*`, avoiding browser CORS issues during local development. Start your Express backend separately.

## API contract

The frontend expects these routes:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/employees` | List employees |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |

The GET response can be a plain array, `{ "data": [...] }`, or `{ "employees": [...] }`.

The frontend sends employee fields in snake_case:
`first_name`, `last_name`, `email`, `department`, `role`, `location`, `status`, `joined_date`, `salary`.

The response normalizer accepts both snake_case and camelCase. Your existing database schema may only contain `id`, `first_name`, `last_name`, `email`, `department`, `salary`, and `created_at`. If so, add `role`, `location`, `status`, and `joined_date` columns to PostgreSQL or adjust `src/services/employeeApi.ts` to match your API DTO. Do not add columns blindly if your backend already maps these fields.

## API environment

Default: `VITE_API_URL=/api`

If the API is hosted elsewhere, set `VITE_API_URL` to its base URL and configure CORS on the backend. Restart Vite after changing `.env`.

## Demo mode

If the API cannot be reached at startup, the app loads sample records and shows a demo-mode warning. Create/edit/delete operations then update in-memory demo data only; they are not persisted to PostgreSQL. Fix the backend connection and refresh to use real API data.

## Build

```bash
npm run build
npm run preview
```

## Project structure

```text
src/
  components/EmployeeModal.tsx
  data/seed.ts
  services/employeeApi.ts
  App.tsx
  main.tsx
  styles.css
  types.ts
```
