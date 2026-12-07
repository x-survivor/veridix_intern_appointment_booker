# Clinio — Appointment Booking System

A modern appointment booking and management system built with Next.js, designed to simplify appointment management between patients and doctors.

## Overview

Clinio is a full-stack appointment management application developed as part of a frontend development internship project. It provides an authenticated dashboard where users can create, view, search, edit, filter, and manage appointments.

The application uses Next.js API Route Handlers and MySQL for data management, with an authentication system based on access and refresh tokens. It also includes server-side filtering, pagination, appointment statistics, and safeguards against overlapping bookings.

## Features

### Authentication & Access Control
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication with access and refresh tokens.
- HTTP-only cookies for secure token storage.
- Automatic access-token renewal using refresh tokens.
- Protected appointment dashboard and API endpoints.
- Logout with authentication cookie expiration.
- Welcome email after successful registration.

### Appointment Management
- Create new appointments.
- View appointment details.
- Edit existing appointment information.
- Update appointment status.
- Cancel or mark appointments as completed.
- Retrieve individual appointments by ID.

### Search & Filtering
- Search appointments by doctor or patient name.
- Filter appointments by doctor, date, and status.
- Server-side filtering to improve data handling and scalability.

### Dashboard & Statistics
- View total appointments.
- Track booked appointments.
- Monitor completed and cancelled appointments.
- Statistics generated alongside appointment listings.

### Server-Side Pagination
- Paginated appointment listings.
- Configurable page sizes: 10, 20, 50, and 100 records.
- Pagination metadata, including total pages and navigation indicators.

### Responsive Interface
- Responsive layouts for desktop and mobile devices.
- Table-based appointment management on larger screens.
- Mobile-friendly appointment presentation.
- Light and dark theme support.

### Data Management & Validation
- MySQL database integration using MySQL2.
- REST-style API endpoints through Next.js.
- Request validation using Zod.
- Database transactions and locking for appointment updates.
- Overlapping appointment prevention.
- Axios-based API communication.

## Tech Stack

| Category | Technologies |
|---|---|
| Framework | Next.js 16 |
| Library | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| UI | Base UI, Shadcn UI tooling |
| Forms & Validation | React Hook Form, Zod |
| API Communication | Axios |
| Database | MySQL, MySQL2 |
| Authentication | JWT, bcrypt |
| Email | Nodemailer |
| Date Handling | date-fns |
| Theme Management | next-themes |
| Notifications | Sonner |
| Icons | Lucide React |

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- pnpm
- MySQL

### Installation

Clone the repository:

```bash
git clone https://github.com/x-survivor/veridix_intern_appointment_booker.git
```

Navigate to the project directory:

```bash
cd veridix_intern_appointment_booker
```

Install dependencies:

```bash
pnpm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=clinio_appointments

# Authentication
JWT_SECRET=your_secret_key_at_least_32_characters_long

# Email Configuration
STMP_HOST=your_smtp_host
STMP_PORT=587
STMP_USER=your_email
STMP_PASSWORD=your_email_password
```

**Note:** The email environment variable names currently use `STMP_` in the source code.

### Database Setup

Create the database in MySQL:

```sql
CREATE DATABASE clinio_appointments;
```

The application expects the following tables:

**appointments**

| Column | Description |
|---|---|
| id | Unique appointment identifier |
| patient_name | Patient's full name |
| patient_phone | Patient's contact number |
| doctor_name | Assigned doctor's name |
| date | Appointment date |
| start_time | Appointment start time |
| duration | Appointment duration |
| reason | Appointment reason (nullable) |
| status | booked, completed, or cancelled |
| created_at | Record creation timestamp |

**users**

| Column | Description |
|---|---|
| id | Unique user identifier |
| name | User's full name |
| email | User's email address |
| password | Hashed password |

### Run the Development Server

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

All appointment endpoints require authentication.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register` | Register a new user |
| POST | `/api/login` | Authenticate a user |
| POST | `/api/logout` | Log out the current user |
| POST | `/api/refresh` | Refresh the access token |

### Appointments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/appointments` | Retrieve appointments with filtering and pagination |
| POST | `/api/appointments` | Create a new appointment |
| GET | `/api/appointments/[id]` | Retrieve an appointment by ID |
| PATCH | `/api/appointments/[id]` | Update appointment details or status |
| GET | `/api/appointments/search` | Search appointments by doctor or patient name |

### Appointment Listing Query Parameters

The appointment listing endpoint supports the following query parameters:

| Parameter | Description |
|---|---|
| `page` | Current page number |
| `limit` | Records per page: 10, 20, 50, or 100 |
| `doctor` | Filter by doctor name |
| `date` | Filter by appointment date |
| `status` | Filter by appointment status |

### Create Appointment Example

**POST** `/api/appointments`

```json
{
  "patient_name": "John Doe",
  "patient_phone": "+923001234567",
  "doctor_name": "Dr. Sara",
  "date": "November 20th, 2026",
  "start_time": "09:00 AM",
  "duration": 30,
  "reason": "General consultation"
}
```

The request is validated using Zod before being processed.

### Search Appointments

**GET** `/api/appointments/search?value=John`

Searches appointments using the supplied value against patient and doctor names.

### Update Appointment

**PATCH** `/api/appointments/[id]`

Supports partial updates to appointment information, including:

- Patient details
- Doctor name
- Appointment date and time
- Duration
- Reason
- Appointment status

Supported statuses:

- `booked`
- `completed`
- `cancelled`

## Authentication Architecture

Clinio uses JWT-based authentication with separate access and refresh tokens.

| Token | Expiration | Purpose |
|---|---|---|
| Access Token | 15 minutes | Authenticates application requests |
| Refresh Token | 7 days | Generates a new access token |

Tokens are stored in HTTP-only cookies with appropriate security settings. The application uses a proxy to handle access-token renewal for protected appointment pages.

Passwords are hashed using bcrypt before being stored in the database.

## Appointment Conflict Prevention

The application implements database-level safeguards to prevent overlapping appointments.

- MySQL advisory locks help coordinate simultaneous booking requests for the same doctor and date.
- Existing booked appointments are checked for time conflicts.
- Database transactions and row-level locking help maintain consistency during appointment updates.
- Conflicting bookings are rejected instead of being saved.

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` | Build the application for production |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run linting checks |

## Project Structure

```text
clinio/
├── app/
│   ├── (public)/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   └── api/
│   │       ├── (auth)/
│   │       │   ├── login/
│   │       │   ├── register/
│   │       │   ├── logout/
│   │       │   └── refresh/
│   │       └── appointments/
│   ├── (secure)/
│   │   └── appointments/
│   ├── layout.tsx
│   └── page.tsx
├── features/
│   ├── (public)/
│   │   ├── login/
│   │   ├── register/
│   │   └── search/
│   └── (secure)/
│       └── appointments/
│           ├── components/
│           ├── hooks/
│           └── services/
├── shared/
│   ├── components/
│   ├── constants/
│   ├── lib/
│   ├── schemas/
│   ├── services/
│   └── utils/
├── proxy.ts
├── package.json
└── README.md
```
