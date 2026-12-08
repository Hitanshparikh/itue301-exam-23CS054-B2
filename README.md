# MediSlot — Multi-Speciality Clinic Appointment Booking System

> **ITUE301: Advanced Web Development Frameworks · Open-Book Practical Examination (Set B)**  
> CSPIT / DEPSTAR, Charotar University of Science and Technology (CHARUSAT)

MediSlot replaces error-prone phone-register booking with a conflict-free, full-stack clinic appointment platform built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)**. Patients register, browse specialist availability, preview live consultation fees (with automatic 20% telehealth reduction for video visits), book conflict-free 30-minute morning slots, filter/cancel bookings, and receive non-blocking SMS reminders. Doctors manage visit progression through a lazy-loaded Doctor Panel and toggle specialist availability with automatic cache invalidation.

---

## Tech Stack

- **Frontend:** React 19 (Vite 6), React Router v7, Context API (`AuthContext`), `React.lazy` + `Suspense`, Lucide icons
- **Backend:** Node.js, Express.js, Mongoose, `jsonwebtoken` (1h JWT), `bcrypt` (10 rounds), `node-cache` (60s TTL), Node.js `EventEmitter`
- **Database:** MongoDB with Mongoose schemas, schema-level validation, and compound indexes

---

## Project Structure

```text
.
├── .env.example                      # Safe environment variable template (never commit real .env)
├── .gitignore
├── README.md
├── VIVA_GUIDE.md                     # Line-by-line viva explanation guide
├── REPORT_GUIDE.md                   # Checklist for capturing [RollNo]_SetB_Report.pdf screenshots
├── MediSlot_Postman_Collection.json  # Ready-to-import Postman test suite
├── backend/
│   ├── server.js                     # Starts Express API (run via `node server.js` or `npm start`)
│   ├── seed.js                       # Seeds 6 doctors (1 unavailable), patient/doctor/admin users, sample bookings
│   ├── benchmark-cache.js            # Helper script to record 3 MISS vs 3 HIT timings
│   ├── config/db.js
│   ├── models/                       # User.js, Doctor.js, Appointment.js
│   ├── middleware/                   # requestLogger.js, authGuard.js, authorize.js, validateAppointment.js, notFoundHandler.js, errorHandler.js
│   ├── controllers/                  # authController.js, doctorController.js, appointmentController.js
│   ├── routes/                       # authRoutes.js, doctorRoutes.js, appointmentRoutes.js
│   ├── events/appointmentEvents.js   # Custom EventEmitter subclass (shared instance)
│   ├── listeners/reminderListener.js # Non-blocking 2-second simulated SMS reminder listener
│   └── utils/                        # cache.js (node-cache), constants.js (fee rule, slots, UTC midnight date)
└── frontend/
    └── src/
        ├── App.jsx                   # Routes + React.lazy(() => import('./pages/DoctorPanel')) + Suspense
        ├── context/AuthContext.jsx   # { user, token, role, login(), logout() }
        ├── components/               # AppointmentCard.jsx, NavBar.jsx, ProtectedRoute.jsx
        ├── pages/                    # LoginPage.jsx, BookAppointmentPage.jsx, MyAppointmentsPage.jsx, DoctorPanel.jsx
        └── utils/                    # api.js (VITE_API_URL), formatters.js (DD/MM/YYYY, status colour-map)
```

---

## MongoDB Setup Steps

### Option A: MongoDB Atlas (Recommended for Compass / Cloud)
1. Create a free M0 cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow your current IP (or `0.0.0.0/0` for lab testing).
4. Click **Connect → Drivers** and copy your connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/medislot?retryWrites=true&w=majority
   ```
5. Paste that URI as `MONGO_URI` inside `backend/.env` (and connect MongoDB Compass using the same URI to inspect `users`, `doctors`, and `appointments`).

### Option B: Local MongoDB Community Server
1. Start the local `mongod` service on port `27017`.
2. Set `MONGO_URI=mongodb://127.0.0.1:27017/medislot` inside `backend/.env`.

---

## Running the Project

### 1. Configure Environment Variables
Copy `.env.example` into `backend/.env` and `frontend/.env`:

```bash
# backend/.env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_strong_random_secret_key
CLIENT_URL=http://localhost:5173

# frontend/.env
VITE_API_URL=http://localhost:5000
```

### 2. Seed Initial Data & Start Backend (`node server.js` or `npm start`)

```bash
cd backend
npm install
npm run seed       # Seeds 6 doctors (1 unavailable), demo patient/doctor/admin, and 6 sample appointments
npm start          # Or: node server.js
```

> **Demo Accounts Created by `seed.js`:**
> - **Patient:** `patient@medislot.in` / `Patient@123`
> - **Doctor:** `doctor@medislot.in` / `Doctor@123` *(created directly in MongoDB with `role: 'doctor'`; `POST /api/v1/auth/register` always assigns `role: 'patient'`)*
> - **Admin:** `admin@medislot.in` / `Admin@123`

### 3. Start Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev        # Runs on http://localhost:5173
```

To create a production build and verify code-splitting:
```bash
cd frontend
npm run build
```

---

## REST API Endpoints (`/api/v1/`)

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hashed password, role always forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password, return 1-hour JWT containing `{ id, role }` |
| `GET` | `/api/v1/doctors` | Public | List doctors with consultation fees (`node-cache` 60s TTL, `X-Cache: HIT \| MISS`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate `doctors:all` cache key |
| `POST` | `/api/v1/appointments` | Patient | Validate body pre-DB, check availability & slot clash (`409`), compute fee server-side, emit `appointment-booked`, return `201` |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments sorted newest first, populated with doctor `name` & `specialization` |
| `GET` | `/api/v1/appointments` | Doctor / Admin | List all clinic appointments populated with patient & doctor details for the Doctor Panel queue |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment (`403` if non-owner, `400` if not `booked`), freeing the slot |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status strictly forward-only: `booked` → `checked-in` → `in-consultation` → `completed` (`400` on skip/backward) |

---

## Task 2: Lazy Loading Bundle-Size Evidence

`DoctorPanel` is loaded dynamically via `React.lazy(() => import('./pages/DoctorPanel'))` wrapped in `<Suspense fallback={<DoctorFallback />}>` (`"Loading doctor tools..."`). Running `npm run build` in `/frontend` before and after introducing lazy loading produced the following measured Vite production bundle sizes:

| Build Configuration | Main JS Bundle (`index-*.js`) | Gzipped Main JS | Separate Lazy Chunk (`DoctorPanel-*.js`) |
| --- | ---: | ---: | ---: |
| Before Lazy Loading (static import) | **318.87 kB** | 97.12 kB | None (bundled into main chunk) |
| After Lazy Loading (`React.lazy` + `Suspense`) | **311.88 kB** | 95.98 kB | **8.40 kB** (gzip: 2.74 kB) |

**Observation:** Splitting `DoctorPanel` removed **6.99 kB** of doctor-only code from the initial bundle downloaded by patients on `/`, `/book`, and `/my-appointments`. The `DoctorPanel-*.js` chunk is fetched over the network only when an authenticated doctor navigates to `/doctor`.

---

## Task 3: Richardson Maturity Model Analysis

**Level Reached: Level 2 (Resources + HTTP Verbs + Meaningful Status Codes).**  
MediSlot exposes noun-oriented, versioned resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`), pairs them with semantically accurate HTTP verbs (`GET`, `POST`, `PATCH`), and returns precise HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because JSON responses do not embed hypermedia control links (HATEOAS) for runtime state discovery.

---

## Task 5(b): In-Memory Cache Timing Evidence (`GET /api/v1/doctors`)

`GET /api/v1/doctors` caches the specialist directory under key `'doctors:all'` for 60 seconds using `node-cache` and sets the `X-Cache` header to `MISS` (MongoDB query) or `HIT` (RAM lookup). Calling `PATCH /api/v1/doctors/:id` executes `cache.del('doctors:all')` so the next `GET` is a `MISS` with fresh availability.

Measured live against MongoDB 8.2.6 (`127.0.0.1:27017/medislot`):

| Run | `X-Cache: MISS` (MongoDB) | `X-Cache: HIT` (`node-cache`) |
| --- | ---: | ---: |
| Run 1 | 29.51 ms | 2.74 ms |
| Run 2 | 13.50 ms | 1.85 ms |
| Run 3 | 3.89 ms | 1.71 ms |
| **Average** | **15.63 ms** | **2.10 ms** |

**Interpretation:** Cache `HIT` responses averaged **2.10 ms** compared to **15.63 ms** on `MISS` (**~7.4× faster**), because serving the doctor directory directly from Node.js RAM eliminates MongoDB query execution, network round-trips, and BSON deserialization during morning clinic rush hours.

---

## Task 5(c): Non-Blocking Event-Driven Reminder Verification

When `POST /api/v1/appointments` saves a booking, it emits `'appointment-booked'` on the shared `AppointmentEventEmitter` (`events/appointmentEvents.js`) and immediately returns HTTP `201` without awaiting the 2-second simulated SMS job in `listeners/reminderListener.js`:

```text
[REMINDER] start | 2026-12-08T09:06:58.853Z | MS1796720818835424 | Dr. Aarav Mehta | 2026-12-25 10:00
[POST] [/api/v1/appointments] [201] [35.15 ms] (2026-12-08T09:06:58.854Z)
[REMINDER] done  | 2026-12-08T09:07:00.867Z | MS1796720818835424 | SMS sent for Dr. Aarav Mehta on 2026-12-25 at 10:00
```

The `requestLogger` line confirms the client receives HTTP `201` in **35.15 ms** (`09:06:58.854Z`), over **2 seconds before** `[REMINDER] done` completes in the background (`09:07:00.867Z`).

---

## Task 5(d): Horizontal Scaling Analysis (3 Instances Behind a Load Balancer)

Running MediSlot across 3 load-balanced Node.js instances breaks all three in-process mechanisms because they store state inside local process memory, violating **stateless service design**: (1) **`node-cache`** becomes inconsistent across nodes—when Instance 1 invalidates `'doctors:all'` on `PATCH /doctors/:id`, Instances 2 and 3 continue serving stale availability until TTL expiry—so it must be replaced with a shared external cache such as **Redis**; (2) the in-process **`EventEmitter`** loses pending 2-second SMS jobs if an instance crashes or restarts and cannot distribute/retry work across instances, so it must be replaced with a durable message broker/queue such as **BullMQ (Redis)**, **RabbitMQ**, or **Kafka**; (3) the application-level **`findOne()` then `create()` slot-clash check** suffers from a check-then-act race condition when two patients book the same slot on different instances at the exact same millisecond, so we must enforce a **MongoDB unique partial compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` (or a distributed Redis lock) so the database atomically rejects the second booking with `11000` (mapped to HTTP `409`). Externalizing cache, background queues, and concurrency constraints keeps every Express instance completely stateless and safe to scale horizontally.
