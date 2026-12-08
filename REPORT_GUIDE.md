# MediSlot — PDF Report Capture Checklist (`[RollNo]_SetB_Report.pdf`)

Follow these exact steps to capture all **7 required screenshots** (plus the Mongoose error-mapping screenshot asked in Task 4) for your `[RollNo]_SetB_Report.pdf` submission.

---

## Quick Pre-Flight
1. Set your real `MONGO_URI` (MongoDB Atlas or local `mongod`) in `backend/.env`.
2. Seed the database:
   ```bash
   cd backend
   npm run seed
   npm start
   ```
3. Start the React frontend in a second terminal:
   ```bash
   cd frontend
   npm run dev
   ```
4. Import `MediSlot_Postman_Collection.json` into Postman.

---

## Required Screenshots Checklist

### 1. `MyAppointmentsPage` with `AppointmentCard`s, Status Badges, and Both Filters
- Open `http://localhost:5173`.
- Click **Patient Portal** quick-fill (`patient@medislot.in` / `Patient@123`) → **Continue to MediSlot**.
- You land on `/my-appointments` showing seeded `AppointmentCard`s across all 5 colour-coded statuses (`booked`, `checked-in`, `in-consultation`, `completed`, `cancelled`), `VIDEO` badges, `DD/MM/YYYY` dates, `Cancel` button on `booked` cards, and both Status & Visit Type filter dropdowns.
- **Take Screenshot #1.**

### 2. Postman: `POST /api/v1/appointments` Returning `201 Created`
- In Postman, run **Login Demo Patient** (automatically stores `patientToken`) and **List Doctors** (automatically stores `doctorId`).
- Run **Book Appointment — 201 Created**.
- Notice the body sends `fee: 1`, yet the response returns `201 Created` with the server-computed 80% video fee and generated `appointmentNo`.
- **Take Screenshot #2.**

### 3. Postman: `409 Conflict` for a Double-Booked Slot
- Immediately run **Double-Book Same Slot — 409 Conflict** in Postman (same `doctorId`, `date`, `timeSlot`).
- Verify `409 Conflict` with `{ "success": false, "message": "Slot 10:00 on ... is already booked..." }`.
- **Take Screenshot #3.**

### 4. Build Output Showing Separate `DoctorPanel` Chunk + DevTools Network Tab (Slow 3G)
- **Part A (Terminal):** Run `npm run build` in `/frontend` and screenshot the terminal output showing `dist/assets/DoctorPanel-*.js`.
- **Part B (Browser DevTools):**
  1. Run `npm run preview` in `/frontend` (opens `http://localhost:4173`) — *production preview shows the real split chunk!*.
  2. Open Chrome DevTools → **Network** tab → filter by **JS** → set throttling dropdown to **Slow 3G**.
  3. Sign in as Doctor (`doctor@medislot.in` / `Doctor@123`).
  4. Watch `"Loading doctor tools..."` appear briefly and `DoctorPanel-*.js` download in the Network tab ONLY when `/doctor` opens!
- **Take Screenshot #4a & #4b.**

### 5. Postman Headers Showing `X-Cache: MISS` Then `X-Cache: HIT`
- Run **Toggle Doctor Availability** (or restart backend) to start with a cold cache.
- Run **List Doctors** → open the **Headers** tab in the Postman response pane → verify **`X-Cache: MISS`** and note the response time in ms.
- Run **List Doctors** again immediately → verify **`X-Cache: HIT`** and note the faster response time in ms.
- Repeat 3 times and fill your exact 3 MISS & 3 HIT numbers into the table in `README.md`!
- **Take Screenshot #5a (`MISS`) & #5b (`HIT`).**

### 6. Console Log Showing `POST /api/v1/appointments` Logged Before `[REMINDER] done`
- Look at your backend terminal right after running **Book Appointment — 201 Created** in Postman.
- Capture the console lines showing:
  1. `[REMINDER] start | ...`
  2. `[POST] [/api/v1/appointments] [201] [... ms]`
  3. `[REMINDER] done | ...` *(~2 seconds later!)*
- **Take Screenshot #6.**

### 7. MongoDB Compass / Atlas Showing a Saved `Appointment` Document
- Open **MongoDB Compass** (already installed on your PC!) and connect to your `MONGO_URI`.
- Open database **`medislot`** → collection **`appointments`**.
- Screenshot a saved appointment document showing `appointmentNo`, `patientId`, `doctorId`, `date` (midnight UTC), `timeSlot`, `visitType`, `fee`, `status`, `createdAt`, `updatedAt`.
- **Take Screenshot #7.**

### 8. Bonus (Task 4 Error Mapping Evidence)
- Run any request in folder **4. Error Mapping Checks** in Postman (e.g., **Duplicate Email -> 409**, **Invalid Phone ValidationError -> 400**, or **Invalid ObjectId -> 400 CastError**) and include a screenshot showing clean JSON `{ success: false, message }` with no stack trace!

---

## Final GitHub Push Checklist
1. Create a public GitHub repo named exactly: `itue301-exam-[roll-number]-[batch]` (e.g., `itue301-exam-24it045-A`).
2. Confirm `backend/.env` and `frontend/.env` are NOT tracked (`git status` should NOT list any `.env` file, only `.env.example`!).
3. Commit and push:
   ```bash
   git init
   git add .
   git commit -m "Complete MediSlot Clinic Appointment Booking System (ITUE301 Set B)"
   git branch -M main
   git remote add origin https://github.com/<your-username>/itue301-exam-<roll-number>-<batch>.git
   git push -u origin main
   ```
4. Copy the final commit SHA (`git rev-parse HEAD`) and submit both the GitHub URL + SHA and `[RollNo]_SetB_Report.pdf` via the faculty Google Form.
