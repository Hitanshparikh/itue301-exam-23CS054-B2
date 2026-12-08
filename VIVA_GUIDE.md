# MediSlot — Viva Voce & Code Explanation Guide (ITUE301 · Set B)

This guide explains every architectural decision, file, and concept in **MediSlot** so you can confidently explain every line of code during your viva examination.

---

## 1. Folder Architecture at a Glance

```text
├── .env.example                      # Safe template of environment variables (committed)
├── .gitignore                        # Ensures real .env and node_modules are never committed
├── README.md                         # Setup, run instructions, and all measured tables/analyses
├── MediSlot_Postman_Collection.json  # Ready-to-import Postman test suite
├── backend/
│   ├── server.js                     # Express app entry point (registers middleware, routes, listener)
│   ├── seed.js                       # Seeds 6 doctors (1 unavailable), demo patient/doctor/admin, sample bookings
│   ├── config/db.js                  # Mongoose connection using process.env.MONGO_URI
│   ├── models/
│   │   ├── User.js                   # User schema (bcrypt password select:false, 10-digit phone regex, role enum)
│   │   ├── Doctor.js                 # Doctor schema (consultationFee 100–5000, isAvailable boolean)
│   │   └── Appointment.js            # Appointment schema + 2 compound indexes
│   ├── middleware/
│   │   ├── requestLogger.js          # Global logger using res.on('finish') -> [METHOD] [PATH] [STATUS] [TIME ms]
│   │   ├── authGuard.js              # Verifies Bearer JWT -> attaches req.user = { id, role } (401 on fail)
│   │   ├── authorize.js              # Role-based access factory authorize(...roles) (403 on fail)
│   │   ├── validateAppointment.js    # Validates POST /appointments body BEFORE any DB call (400 on fail)
│   │   ├── notFoundHandler.js        # 404 JSON { success: false, message } for unknown routes
│   │   └── errorHandler.js           # Global error handler mapping ValidationError, 11000, CastError (no stack trace)
│   ├── controllers/
│   │   ├── authController.js         # Register (forces role:'patient', bcrypt) & Login (JWT 1h)
│   │   ├── doctorController.js       # Cached GET /doctors (X-Cache) & PATCH /doctors/:id (cache.del)
│   │   └── appointmentController.js  # Book (clash check, server fee, EventEmitter), My, Cancel, Status progression
│   ├── routes/                       # Express routers mounted at /api/v1/{auth,doctors,appointments}
│   ├── events/appointmentEvents.js   # Custom EventEmitter subclass exporting a single shared instance
│   ├── listeners/reminderListener.js # Async 2s simulated SMS listener with try/catch error isolation
│   └── utils/
│       ├── cache.js                  # Shared node-cache instance (60s TTL, key 'doctors:all')
│       └── constants.js              # Time slots, fee formula, UTC midnight normalization, status flow
└── frontend/
    └── src/
        ├── App.jsx                   # React Router + React.lazy(() => import('./pages/DoctorPanel')) + Suspense
        ├── context/AuthContext.jsx   # Global auth state { user, token, role, login, logout }
        ├── utils/api.js              # Fetch helper reading import.meta.env.VITE_API_URL
        ├── utils/formatters.js       # DD/MM/YYYY UTC formatter, INR formatter, STATUS_COLOUR_MAP
        ├── components/
        │   ├── NavBar.jsx            # Client-side navigation via React Router <Link> (no page reload)
        │   ├── ProtectedRoute.jsx    # Redirects unauthenticated to / and wrong roles to /my-appointments
        │   └── AppointmentCard.jsx   # Pure presentational card accepting 7 fields + onCancel(appointmentNo)
        └── pages/
            ├── LoginPage.jsx         # Sign In / Register + live specialist preview
            ├── BookAppointmentPage.jsx # Controlled form + render-derived Payable fee + POST /appointments
            ├── MyAppointmentsPage.jsx  # GET /appointments/my + 2 client-side filters + in-place cancel
            └── DoctorPanel.jsx       # Lazy-loaded doctor queue + availability toggles
```

---

## 2. Likely Viva Questions & Crisp Answers

### Task 1 & 2 — React Architecture, State & Lazy Loading

**Q1: Why is `payableFee` derived during render in `BookAppointmentPage.jsx` instead of stored in `useState`?**  
Storing derived values in separate state creates two sources of truth and requires extra `useEffect` synchronization, which causes redundant re-renders and risks stale values. Computing `const payableFee = selectedDoctor ? (visitType === 'video' ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee) : null;` directly during render guarantees it is always 100% in sync with `doctorId` and `visitType`.

**Q2: Why is `AppointmentCard.jsx` kept presentational?**  
Keeping `AppointmentCard` purely presentational (receiving `appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel` as props and never calling `fetch` directly) decouples UI rendering from API/state logic. It makes the component reusable, easy to test, and lets `MyAppointmentsPage` manage state updates cleanly when `onCancel(appointmentNo)` fires.

**Q3: How do the two filters in `MyAppointmentsPage.jsx` work without calling the API again?**  
`appointments` is fetched once inside `useEffect` on mount. Both dropdowns (`statusFilter`, `visitTypeFilter`) update local state, and `filteredAppointments` is computed synchronously on render via:
```js
appointments.filter(
  (a) =>
    (statusFilter === 'All' || a.status === statusFilter) &&
    (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
);
```

**Q4: How does cancelling an appointment update the UI without re-fetching all appointments?**  
When `PATCH /api/v1/appointments/:id/cancel` succeeds, the server returns the updated appointment document. We replace only that item in React state using `setAppointments((prev) => prev.map((item) => (item._id === updated._id ? updated : item)))`.

**Q5: How does `React.lazy` + `Suspense` reduce initial bundle size?**  
In `App.jsx`, `const DoctorPanel = lazy(() => import('./pages/DoctorPanel'))` tells Vite/Rollup to split `DoctorPanel` into its own JavaScript chunk (`DoctorPanel-*.js`). Patients visiting `/`, `/book`, or `/my-appointments` never download `DoctorPanel` code. Only when a doctor navigates to `/doctor` does the browser fetch that chunk, displaying `<Suspense fallback={<DoctorFallback />}>` ("Loading doctor tools...") in the meantime.

---

### Task 3 — Express Middleware Pipeline & JWT Auth

**Q6: Why does `requestLogger` use `res.on('finish', ...)`?**  
When `requestLogger` runs at the start of a request, the route handler has not executed yet, so `res.statusCode` is not finalized and elapsed time is unknown. Listening to the `'finish'` event fires right after the response headers and body have been flushed, giving the exact final HTTP status code and true response duration via `process.hrtime.bigint()`.

**Q7: Why does `POST /api/v1/auth/register` ignore `req.body.role`?**  
To prevent privilege escalation (mass assignment). If a client sent `{ role: "doctor" }` or `{ role: "admin" }`, trusting it would let any stranger access doctor-only endpoints. Therefore `role: 'patient'` is hardcoded in `authController.js`, and doctor accounts are created directly in MongoDB (e.g., via `seed.js`).

**Q8: Why is `password` marked `select: false` in `User.js`?**  
Marking `select: false` ensures Mongoose omits the bcrypt hash from every `User.find*()` query by default, preventing accidental password hash leakage. Only `login` explicitly opts in using `.select('+password')` solely to run `bcrypt.compare()`.

**Q9: Why does `validateAppointment` run before the controller?**  
It rejects malformed input (`!mongoose.isValidObjectId(doctorId)`, past date, invalid `timeSlot`, invalid `visitType`) with HTTP `400` **before making any database round-trip**, protecting MongoDB from unnecessary load and invalid queries.

**Q10: Why are `notFoundHandler` and `errorHandler` registered last in `server.js`?**  
Express matches middleware and routes in registration order. Registering `notFoundHandler` after all routes catches any unmatched URL as `404`. Registering the 4-argument `errorHandler(err, req, res, next)` very last allows any route or middleware calling `next(err)` to funnel into one central error mapper that strips stack traces and translates Mongoose errors (`ValidationError` → 400, `code 11000` → 409, `CastError` → 400).

---

### Task 4 — MongoDB, Mongoose & Business Rules

**Q11: Why are dates normalized to midnight UTC (`00:00:00.000Z`)?**  
If Patient A books `"2026-12-20T09:15:00Z"` and Patient B books `"2026-12-20T14:30:00Z"`, exact equality on `date` would fail even though both are the same calendar day. Normalizing every date to midnight UTC ensures both dates compare identically in the slot-clash query and compound index.

**Q12: Why do we create the two compound indexes on `Appointment`?**  
1. `{ doctorId: 1, date: 1, timeSlot: 1 }` directly accelerates the clash-check query (`Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } })`), turning a collection scan into an index lookup.
2. `{ patientId: 1, date: -1 }` directly satisfies `GET /api/v1/appointments/my` (filtering by `patientId` and sorting by `date` descending) without an in-memory sort.

**Q13: Why does the server compute `fee` instead of accepting it from the frontend?**  
Client-side requests can be tampered with (e.g., via Postman or DevTools sending `fee: 1`). Recomputing `fee` on the server from the authoritative `Doctor.consultationFee` in MongoDB guarantees billing integrity.

**Q14: How does cancellation free up a slot for another patient?**  
The clash check filters with `status: { $ne: 'cancelled' }`. Once an appointment's status becomes `'cancelled'`, it is excluded from active clashes, allowing another patient to book that exact `(doctorId, date, timeSlot)` without deleting the historical cancelled record.

---

### Task 5 — Caching, EventEmitter & Scaling

**Q15: How does caching + invalidation work on `/api/v1/doctors`?**  
`GET /api/v1/doctors` checks `cache.get('doctors:all')`. On a **HIT**, it returns cached JSON immediately with `X-Cache: HIT` and zero MongoDB queries. On a **MISS**, it queries MongoDB, stores the result with a 60-second TTL, and responds with `X-Cache: MISS`. When a doctor toggles availability via `PATCH /api/v1/doctors/:id`, the controller calls `cache.del('doctors:all')` so the very next `GET` refreshes fresh availability from MongoDB instead of serving stale data.

**Q16: Why doesn't the 2-second SMS reminder slow down `POST /api/v1/appointments`?**  
In `bookAppointment`, `appointmentEvents.emit('appointment-booked', ...)` triggers the `async` listener in `reminderListener.js` synchronously up to its first `await delay(2000)`, which schedules a timer on Node's event loop and immediately yields control back to the controller. The controller sends `res.status(201).json(...)` right away (~10–30 ms), while `[REMINDER] done` logs ~2000 ms later. Wrapping the listener body in `try/catch` prevents any unhandled promise rejection from crashing Node.

**Q17: What breaks when running 3 instances behind a load balancer?**  
1. **`node-cache` is per-process**: invalidating cache on Instance 1 leaves Instances 2 and 3 serving stale doctor availability → replace with shared **Redis**.
2. **In-process `EventEmitter` is ephemeral & local**: if an instance crashes mid-reminder, the job is lost and cannot be retried/distributed → replace with a durable message queue (**BullMQ/Redis**, **RabbitMQ**, or **Kafka**).
3. **Application-level `findOne()` then `create()` clash check has a TOCTOU race condition**: two simultaneous bookings on different instances both pass `findOne()` before either inserts → enforce a **MongoDB unique partial index** (`{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }`) or distributed lock so the database atomically rejects the second insert with duplicate key `11000` (mapped to `409`).
All three fixes move state out of Node processes to achieve **stateless horizontal scaling**.
