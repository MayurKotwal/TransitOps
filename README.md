# TransitOps - Smart Transport Operations Platform

Production-style Transport Operations ERP inspired by Odoo Enterprise.

## Stack

- Frontend: React 19, Vite, TypeScript, Tailwind CSS, React Router, React Query, Axios, React Hook Form, Zod, Recharts, Lucide, Sonner.
- Backend: Java 21, Spring Boot 3, Spring Security, JWT, Spring Data JPA, Hibernate, Lombok, Validation, MapStruct, MySQL, Maven.

## Structure

- `backend/src/main/java/com/transitops/config`
- `backend/src/main/java/com/transitops/security`
- `backend/src/main/java/com/transitops/jwt`
- `backend/src/main/java/com/transitops/controller`
- `backend/src/main/java/com/transitops/service`
- `backend/src/main/java/com/transitops/serviceImpl`
- `backend/src/main/java/com/transitops/repository`
- `backend/src/main/java/com/transitops/entity`
- `backend/src/main/java/com/transitops/dto`
- `backend/src/main/java/com/transitops/mapper`
- `backend/src/main/java/com/transitops/exception`
- `backend/src/main/java/com/transitops/utils`
- `backend/src/main/java/com/transitops/enumtype`
- `backend/src/main/java/com/transitops/response`
- `frontend/src/assets`
- `frontend/src/components`
- `frontend/src/components/common`
- `frontend/src/layouts`
- `frontend/src/pages`
- `frontend/src/hooks`
- `frontend/src/context`
- `frontend/src/services`
- `frontend/src/routes`
- `frontend/src/utils`
- `frontend/src/constants`
- `frontend/src/types`
- `frontend/src/styles`
- `frontend/src/charts`
- `frontend/src/forms`

## Run

Backend:

```bash
cd backend
DB_USERNAME=root DB_PASSWORD=password mvn spring-boot:run
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Demo credentials seeded by backend:

- `admin@transitops.in` / `Password@123`
- `fleet.manager@transitops.in` / `Password@123`
- `driver@transitops.in` / `Password@123`
- `safety.officer@transitops.in` / `Password@123`
- `financial.analyst@transitops.in` / `Password@123`

## Business Rules Enforced In Service Layer

- Vehicle registration number is unique.
- Retired vehicles cannot be assigned.
- In-shop vehicles cannot be assigned.
- Expired-license drivers cannot be assigned.
- Suspended drivers cannot be assigned.
- A vehicle already on trip cannot be reused.
- A driver already on trip cannot be reused.
- Cargo weight cannot exceed vehicle capacity.
- Dispatching changes vehicle and driver to `ON_TRIP`.
- Completing a trip changes vehicle and driver back to `AVAILABLE`.
- Cancelling a dispatched trip restores vehicle and driver to `AVAILABLE`.
- Active maintenance changes vehicle to `IN_SHOP`.
- Closing maintenance restores vehicle to `AVAILABLE` unless retired.

## Notes

- The frontend falls back to realistic demo data when the backend is not reachable, so UI review is still possible without MySQL running.
- PDF export, email notifications, document upload, dark mode, GPS, driver attendance, and geofencing are intentionally not implemented because the prompt marked them as bonus items not to implement now.
