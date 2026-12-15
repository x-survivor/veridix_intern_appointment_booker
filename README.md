# Clinio — Healthcare Appointment, Patient & Practitioner Management System

A full-stack healthcare management platform built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **MySQL**, designed for managing doctor appointments, patient records, and FHIR-compliant practitioner profiles.

---

## Features

### Authentication & Session Management
- **Registration & Login (`/register`, `/login`):** Password hashing with `bcrypt` and welcome email delivery via `nodemailer`.
- **JWT Access & Refresh Tokens:** Custom HS256 JWT tokens (`15m` access token, `7d` refresh token) stored in `httpOnly` cookies and automatically refreshed via Next.js `proxy.ts` and Axios response interceptors.
- **Protected Routes & APIs:** Route protection via [proxy.ts](proxy.ts) and per-endpoint JWT verification on API Route Handlers.

### Appointment Management (`/appointments`)
- **Dashboard Statistics:** Live summary cards tracking **Total**, **Booked**, **Cancelled**, and **Completed** appointments.
- **Full-Height Paginated Table:** Sticky header, scrollable list, dynamic rows-per-page selector (`10`, `20`, `50`, `100` — enabled when multiple pages exist), and Shadcn Pagination controls.
- **Filtering & Search:** Filter by **Doctor**, **Status**, and **Date** with one-click reset, plus a global debounced **Search Dialog** (`Patient Name` or `Doctor Name`).
- **Create, Edit & Inline Status Updates:** Modal form for creating and editing appointments (sending only changed fields on `PATCH`), plus inline status transitions (`booked`, `completed`, `cancelled`).
- **Concurrency & Overlap Prevention:** MySQL advisory locks (`GET_LOCK`), row-level transactions (`FOR UPDATE`), and time-window overlap checks prevent double-booking a doctor.
- **Available Slots API:** Computes open 30-minute slots between `09:00 AM` and `05:00 PM` (`Asia/Karachi`).
- **Responsive UI:** Desktop table view paired with mobile appointment cards and a mobile filter menu.

### Patient / Client Management (`/clients`, `/clients/[id]`)
- **Full-Height Paginated Table:** Sticky header, scrollable patient list, refresh button, and shared pagination footer.
- **Add & Edit Patients:** Modular React Hook Form dialog with Zod validation, date-of-birth calendar picker, and cascading Country/State/City comboboxes.
- **Row Actions & Detail Page:** Clicking a patient's name navigates to `/clients/[id]` showing their full contact, personal, and address profile; row action popover provides Edit and Delete controls.
- **Duplicate Detection:** SHA-256 normalized `patient_hash` prevents duplicate patient records on both `POST` and `PATCH`.

### Practitioner Management — FHIR Standard (`/practitioner`, `/practitioner/[id]`)
- **FHIR `Practitioner` Resource Support:** Stores and serves practitioners using the FHIR `Practitioner` JSON structure (`resourceType`, `id`, `active`, `identifier`, `name`, `telecom`, `gender`, `birthDate`, `address`, `qualification`).
- **Backend ID Generation & Deduplication:** Automatically generates sequential Practitioner IDs (`PR001`, `PR002`, ...) and Doctor IDs (`DOC-1001`, `DOC-1002`, ...) under a MySQL advisory lock, with SHA-256 `practitioner_hash` duplicate protection.
- **Full-Height Table, Search & Detail Page:** Paginated practitioner table with Active/Inactive status badges, server-side search (`q`), Edit/Delete popover, modular create/edit form dialog, and full detail view at `/practitioner/[id]`.

### Navigation & Theme
- **Collapsible Sidebar:** Persists expanded/collapsed state in `localStorage` with active route indicators for **Home**, **Appointments**, **Clients**, and **Practitioners**.
- **Dark / Light Mode:** Powered by `next-themes` (dark mode default) with a sidebar theme toggle.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js `16.4.6` | App Router, Route Handlers, `proxy.ts`, Turbopack |
| React `19.3.0` | UI rendering and hooks |
| TypeScript `5` | End-to-end type safety |
| Tailwind CSS `4` | Styling and design tokens |
| Shadcn UI / Base UI (`@base-ui/react`) | Accessible UI primitives (Dialog, Table, Pagination, Select, Combobox, Popover, Calendar) |
| React Hook Form | Form state and dirty-field tracking |
| Zod `4` | Request, filter, patient, and FHIR practitioner schema validation |
| Axios | HTTP client with auth header and `401` token-refresh interceptors |
| MySQL2 | Pooled MySQL 8 database access and advisory locking |
| bcrypt | Password hashing |
| Nodemailer | Registration welcome emails |
| date-fns | Date parsing, validation, and formatting |
| next-themes | Dark/light theme management |
| Sonner | Toast notifications |
| Lucide React | Icons |

---

## Getting Started

### Prerequisites
- **Node.js** (v20+)
- **pnpm** (`10.x`)
- **MySQL 8.0+** (required for JSON columns and generated columns)

### 1. Clone and install dependencies

```bash
git clone https://github.com/x-survivor/veridix_intern_appointment_booker.git
cd veridix_intern_appointment_booker
pnpm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=appointment_booking

# JWT Authentication (must be at least 32 characters)
JWT_SECRET=your_super_secret_key_at_least_32_characters_long

# SMTP Email (Welcome emails on registration)
STMP_HOST=smtp.example.com
STMP_PORT=587
STMP_USER=your_email@example.com
STMP_PASSWORD=your_email_password
```

### 3. Set up the MySQL database

Create the database and tables (`users`, `appointments`, `patients`, `practitioners`):

```sql
CREATE DATABASE IF NOT EXISTS appointment_booking;
USE appointment_booking;

CREATE TABLE users (
  id VARCHAR(256) NOT NULL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(256) NOT NULL,
  password VARCHAR(256) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE appointments (
  id VARCHAR(255) NOT NULL PRIMARY KEY,
  patient_name VARCHAR(100) NOT NULL,
  patient_phone VARCHAR(255) NOT NULL,
  doctor_name VARCHAR(100) NOT NULL,
  reason TEXT,
  status VARCHAR(100) NOT NULL,
  created_at VARCHAR(255) NOT NULL,
  duration INT NOT NULL,
  date VARCHAR(255) DEFAULT NULL,
  start_time VARCHAR(100) DEFAULT NULL,
  active_slot TINYINT GENERATED ALWAYS AS (CASE WHEN status = 'booked' THEN 1 ELSE NULL END) STORED,
  UNIQUE KEY unique_doctor_slot (doctor_name, date, start_time, active_slot)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE patients (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) DEFAULT NULL,
  phone VARCHAR(255) NOT NULL,
  sex VARCHAR(100) NOT NULL,
  dob DATE NOT NULL,
  country VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  city VARCHAR(100) NOT NULL,
  street_address VARCHAR(255) NOT NULL,
  created_at DATE NOT NULL,
  patient_hash CHAR(64) DEFAULT NULL,
  UNIQUE KEY unique_patient_hash (patient_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE practitioners (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  resource_type VARCHAR(50) NOT NULL DEFAULT 'Practitioner',
  active TINYINT(1) NOT NULL DEFAULT 1,
  identifier JSON NOT NULL,
  name JSON NOT NULL,
  telecom JSON NOT NULL,
  email VARCHAR(255) DEFAULT NULL,
  gender ENUM('male','female','other','unknown') NOT NULL,
  birth_date DATE NOT NULL,
  address JSON NOT NULL,
  qualification JSON NOT NULL,
  doctor_id VARCHAR(100) GENERATED ALWAYS AS (JSON_UNQUOTE(JSON_EXTRACT(identifier, '$[0].value'))) STORED,
  practitioner_hash CHAR(64) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_doctor_id (doctor_id),
  UNIQUE KEY unique_practitioner_hash (practitioner_hash),
  UNIQUE KEY unique_practitioner_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

### 4. Start the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser (`/` redirects to `/appointments`).

---

## Application Routes

| Route | Description |
|---|---|
| `/login` | User sign-in page |
| `/register` | User registration page |
| `/appointments` | Appointments dashboard, stats, filters, and table |
| `/clients` | Patients table and add/edit modal |
| `/clients/[id]` | Single patient detail page |
| `/practitioner` | Practitioners table and FHIR add/edit modal |
| `/practitioner/[id]` | Single practitioner detail page |

---

## API Reference

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/register` | Register a new user and send welcome email |
| `POST` | `/api/login` | Authenticate user and set access/refresh cookies |
| `POST` | `/api/refresh` | Issue a new access token using the refresh cookie |
| `POST` | `/api/logout` | Clear auth cookies |

### Appointments
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/appointments` | Paginated list with optional `page`, `limit` (`10\|20\|50\|100`), `doctor`, `status`, `date` filters + aggregate counts |
| `POST` | `/api/appointments` | Create an appointment with Zod validation, advisory lock, and overlap check |
| `GET` | `/api/appointments/[id]` | Retrieve a single appointment by ID |
| `PATCH` | `/api/appointments/[id]` | Partially update appointment fields or status with overlap validation |
| `GET` | `/api/appointments/search` | Search appointments by `value` (doctor or patient name) |
| `GET` | `/api/appointments/available-slots` | Retrieve open 30-minute slots for `doctor_name` and `date` |

### Patients
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/patients` | Paginated list of patients (`page`, `limit`, `q`) |
| `POST` | `/api/patients` | Add a patient with Zod validation and duplicate hash check |
| `GET` | `/api/patients/[id]` | Retrieve a single patient by ID |
| `PATCH` | `/api/patients/[id]` | Partially update a patient and recompute `patient_hash` |

### Practitioners (FHIR)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/practitioner` | Paginated list of FHIR `Practitioner` resources (`page`, `limit`, optional `q` search) |
| `POST` | `/api/practitioner` | Create a practitioner (auto-generates `id` and `identifier` if omitted) |
| `GET` | `/api/practitioner/[id]` | Retrieve a single FHIR `Practitioner` by ID |
| `PATCH` | `/api/practitioner/[id]` | Partially update a practitioner and recompute `practitioner_hash` |

#### Example `POST /api/practitioner` Payload

```json
{
  "resourceType": "Practitioner",
  "active": true,
  "name": [
    {
      "use": "official",
      "family": "Khan",
      "given": ["Ahmed"]
    }
  ],
  "telecom": [
    { "system": "phone", "value": "+923001234567" },
    { "system": "email", "value": "ahmed@hospital.com" }
  ],
  "gender": "male",
  "birthDate": "1985-05-15",
  "address": [
    { "city": "Lahore", "country": "Pakistan" }
  ],
  "qualification": [
    {
      "code": { "text": "MBBS" },
      "issuer": { "display": "University of Health Sciences" }
    }
  ]
}
```

---

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Build the production bundle |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |

---

## Project Structure

```text
app/
├── (public)/
│   ├── (auth)/              # /login and /register pages
│   └── api/
│       ├── (auth)/          # login, register, refresh, logout
│       └── appointments/    # appointments CRUD, search, available-slots
└── (secure)/
    ├── api/
    │   ├── patients/        # patients list, create, detail, update
    │   └── practitioner/    # FHIR practitioner list, create, detail, update
    ├── appointments/        # /appointments page
    ├── clients/             # /clients and /clients/[id] pages
    └── practitioner/        # /practitioner and /practitioner/[id] pages

features/
├── (public)/
│   ├── login/
│   ├── register/
│   └── search/              # Global appointment search dialog
└── (secure)/
    ├── appointments/        # Table, filters, form, hooks, services
    ├── clients/             # Table, add/edit form, hooks, services
    └── practitioner/        # FHIR table, add/edit form, hooks, services

shared/
├── components/              # Layout header, stats cards, shared pagination footer, UI primitives
├── constants/               # Datasets and TypeScript types
├── lib/                     # Axios instance, MySQL pool, JWT, bcrypt, logout
├── schemas/                 # Zod schemas (appointments, filters, clients, practitioner)
├── services/                # Appointment locking, overlap checks, insertion, email
└── utils/                   # Slot calculation, cookies, debounce, hashing, deduplication

proxy.ts                     # Next.js 16 authentication & token-refresh proxy
```

---

**Project:** Clinio — Healthcare Management System
