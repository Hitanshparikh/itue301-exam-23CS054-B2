# QuickBite Food Ordering System 🍔⚡

A modern, full-stack online food ordering web application built with **React**, **Express.js**, **MongoDB**, and **Node.js**. Designed for high performance, intuitive ordering workflows, robust authentication, and an aesthetic dark-themed UI.

---

## 📋 Table of Contents

- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [Project Architecture & Directory Structure](#-project-architecture--directory-structure)
- [Installation & Getting Started](#-installation--getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#1-backend-setup)
  - [Frontend Setup](#2-frontend-setup)
- [MongoDB Configuration](#-mongodb-configuration)
- [REST API Reference](#-rest-api-reference)
- [Authentication & Protected Routes](#-authentication--protected-routes)
- [Middleware Implementation](#-middleware-implementation)
- [Viva & Technical Examination Highlights](#-viva--technical-examination-highlights)

---

## ✨ Key Features

- **Food Discovery & Live Search**: Instant in-memory filtering by restaurant name and cuisine without unnecessary API calls.
- **Dynamic Status Indicator**: Real-time conditional rendering of Open/Closed operational badges.
- **Controlled Order Flow**: Real-time synchronized Live Order Summary reacting to user inputs.
- **Protected Routing**: Seamless `ProtectedRoute` guarding checkout access, redirecting unauthenticated users to `/`.
- **Lazy-Loaded Admin Dashboard**: Optimized code splitting with `React.lazy` and `<Suspense>` for metric cards and live dispatching.
- **Order Lifecycle Management**: Full status transitions (`pending` → `preparing` → `out-for-delivery` → `delivered` / `cancelled`).
- **Zero-Config Database**: Auto-seeds 5 curated restaurants and demo customers, with automated MongoDB memory fallback.

---

## 🛠 Technology Stack

### Frontend
- **Framework**: React 18
- **Tooling**: Vite
- **Routing**: React Router DOM v6
- **State Management**: React Context API (`AuthContext`)
- **Styling**: Pure CSS Design System (`index.css`) with CSS Variables & Glassmorphism

### Backend
- **Runtime**: Node.js
- **Server**: Express.js
- **Database**: MongoDB & Mongoose ODM
- **Environment**: dotenv & cors
- **Middleware**: Custom Global Request Logger, Bearer Auth Guard, Centralized Error Handler

---

## 📂 Project Architecture & Directory Structure

```text
AWDF/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── RestaurantCard.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── Footer.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── RestaurantsPage.jsx
│   │   │   ├── OrderPage.jsx
│   │   │   └── AdminPanel.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── styles/
│   │   │   └── index.css
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── .env
│
├── backend/
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Restaurant.js
│   │   └── Order.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── restaurantRoutes.js
│   │   └── orderRoutes.js
│   │
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   └── errorHandler.js
│   │
│   ├── server.js
│   ├── package.json
│   ├── .env
│   └── .env.example
│
└── README.md
```

---

## 🚀 Installation & Getting Started

### Prerequisites
- **Node.js**: v18.0 or higher
- **NPM**: v9.0 or higher
- **MongoDB**: Local MongoDB instance or MongoDB Atlas connection URI

---

### 1. Backend Setup

1. Open your terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables in `backend/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/quickbite
   ```
4. Start the Express server:
   ```bash
   npm start
   # or
   node server.js
   ```
   *The server will run on `http://localhost:5000` and automatically populate seed data.*

---

### 2. Frontend Setup

1. Open a new terminal tab and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`.

---

## 🗄️ MongoDB Configuration

The backend connects to MongoDB using Mongoose with standard asynchronous error handling.

### Sample Collections & Validation Rules:

1. **Customer Schema (`models/Customer.js`)**
   - `name`: String, required
   - `email`: String, required, unique
   - `phone`: String
   - `address`: String

2. **Restaurant Schema (`models/Restaurant.js`)**
   - `name`: String, required
   - `cuisine`: String, required
   - `rating`: Number, min 0, max 5
   - `isOpen`: Boolean, default `true`

3. **Order Schema (`models/Order.js`)**
   - `customerId`: Ref to `Customer`, required
   - `restaurantId`: Ref to `Restaurant`, required
   - `items`: Array of `{ name, quantity, price }`, min length 1
   - `totalAmount`: Number, min 0, required
   - `status`: Enum (`['pending', 'preparing', 'out-for-delivery', 'delivered', 'cancelled']`), default: `'pending'`

---

## 📡 REST API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Public | Authenticates customer & returns Bearer token |
| `GET` | `/api/v1/restaurants` | Public | Retrieves all restaurants from database |
| `POST` | `/api/v1/orders` | Protected | Creates a new order (`201 Created`) |
| `GET` | `/api/v1/orders` | Protected | Fetches populated orders |
| `PATCH`| `/api/v1/orders/:id/status` | Protected | Updates order status (`pending` -> `delivered`) |

### Example Payloads:

#### 1. Customer Login (`POST /api/v1/auth/login`)
```json
{
  "email": "hitansh@quickbite.com",
  "name": "Hitansh"
}
```
**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "customer": {
    "id": "64f1...",
    "name": "Hitansh",
    "email": "hitansh@quickbite.com"
  },
  "token": "quickbite-demo-token-64f1..."
}
```

#### 2. Create Order (`POST /api/v1/orders`)
**Header:** `Authorization: Bearer <token>`
```json
{
  "restaurantId": "64f1...",
  "items": [
    { "name": "Wood-Fired Margherita Pizza", "quantity": 2, "price": 450 }
  ],
  "totalAmount": 900,
  "deliveryAddress": "14 Skyline Residency, Anand, Gujarat"
}
```
**Response (201 Created):**
```json
{
  "success": true,
  "message": "Order placed successfully!",
  "data": {
    "_id": "64f2...",
    "status": "pending",
    "totalAmount": 900
  }
}
```

---

## 🛡️ Authentication & Protected Routes

1. **Auth Context (`AuthContext.jsx`)**:
   Provides `customer`, `token`, `login()`, `logout()`, and `isAuthenticated` throughout the React component tree.
2. **Protected Route Component (`ProtectedRoute.jsx`)**:
   Wraps `/order`. If `isAuthenticated === false`, users are redirected to `/`.

---

## ⚙️ Middleware Implementation

1. **`requestLogger.js`**:
   Logs all incoming HTTP traffic in `[METHOD] [PATH] [TIMESTAMP]` format.
2. **`authGuard.js`**:
   Inspects `Authorization: Bearer <token>`, validates token authenticity, and responds with `401 Unauthorized` if invalid.
3. **`errorHandler.js`**:
   Placed as the final Express middleware to format all errors into clean `{ success: false, message: ... }` JSON responses without exposing internal server stacks.

---

## 🎓 Viva & Technical Examination Highlights

- **Dynamic State vs Hardcoding**: Restaurant cards and menus are dynamically retrieved via `useEffect` and mapped from MongoDB documents.
- **Zero Redundant Requests**: Real-time search bar filters the existing state array in memory.
- **Code-Splitting**: `AdminPanel` is asynchronously bundled using `React.lazy()` and rendered within a `<Suspense>` boundary.
- **Database Population**: `GET /api/v1/orders` resolves references using `.populate("customerId", "name email").populate("restaurantId", "name cuisine")`.

---

© 2026 QuickBite — Advanced Web Development Frameworks (AWDF)
