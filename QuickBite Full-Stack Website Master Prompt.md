# Build a Complete Premium QuickBite Food Ordering System

Build a complete, fully functional, premium full-stack web application called **QuickBite**, a modern online food ordering platform.

This is an academic Advanced Web Development Frameworks practical examination project, so the implementation must strictly follow the required technical stack and functionality while also having an excellent, premium, modern UI.

## 1. STRICT TECH STACK

Use ONLY:

### Frontend
- React
- Vite
- React Router DOM
- Axios or Fetch API
- React Context API for authentication state
- Plain CSS or CSS Modules for styling

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- dotenv

Do not use another database.

The project must have this exact high-level structure:

```text
quickbite/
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

Keep the code simple, modular, readable, and easy for a student to explain during viva. Do not unnecessarily over-engineer anything.

---

# 2. WEBSITE CONCEPT AND UI DESIGN

Create a premium, polished food ordering platform called **QuickBite**.

The UI should look like a modern real-world food-tech startup, inspired by premium food delivery platforms, but should have its own visual identity.

## Design system

### Overall style
- Premium modern dark interface
- Deep charcoal/near-black background
- Warm orange-red primary accent
- Soft off-white text
- Subtle glassmorphism where appropriate
- Large rounded corners
- Elegant shadows
- Smooth transitions and micro-interactions
- Spacious layout
- Professional typography
- No clutter

### Visual feeling
The website should immediately feel:
- Fast
- Modern
- Premium
- Reliable
- Food-focused
- Production-quality

### Suggested color palette
- Background: `#0B0D0E`
- Secondary background: `#151819`
- Card background: `#1B1F20`
- Primary accent: `#FF5A36`
- Secondary accent: `#FF8A4C`
- Primary text: `#F7F7F2`
- Muted text: `#9CA3AF`
- Success/Open: green
- Closed/Error: red

Use the accent colors intelligently. Do not make every element orange.

---

# 3. NAVIGATION

Create a reusable `Navbar` component.

The navigation should contain React Router links to:

- Home
- Restaurants
- Order
- Admin

Also include an authentication section:

### When not logged in
Display:
- “Sign In” button

For simplicity, clicking Sign In can show a simple login area/modal/form or navigate to the HomePage login section.

### When logged in
Display:
- Customer name
- Small account/avatar indicator
- Logout button

Important:
Use React Router `<Link>` or `<NavLink>` so navigation happens without a full-page reload.

The navbar should have:
- sticky positioning
- subtle blur/transparency
- active navigation indication
- responsive mobile layout

---

# 4. HOMEPAGE

Create a visually impressive `HomePage`.

## Hero section

Use a large premium hero section.

Main heading:

**Good Food. Delivered Faster.**

Supporting text:

“Discover your favorite restaurants, choose what you love, and let QuickBite bring it straight to your door.”

Include two CTA buttons:

1. Browse Restaurants → `/restaurants`
2. Start Ordering → `/order`

The second CTA should respect authentication. If the user is not logged in, explain through the protected route redirect or encourage login.

## Add premium visual elements
- Abstract food imagery or tasteful food-related gradient visual
- Floating cuisine cards
- Subtle background blur effects
- Smooth entrance animations using CSS only if possible
- Small trust indicators such as:
  - Fast delivery
  - Curated restaurants
  - Secure ordering

## Featured section

Show a small preview of restaurants or explain:

### How QuickBite Works

Three premium steps:

1. Discover
   Browse restaurants and cuisines.

2. Choose
   Select your favorite food and customize your order.

3. Enjoy
   Place the order and track its progress.

Keep this section elegant and not too long.

---

# 5. RESTAURANTS PAGE — VERY IMPORTANT

Create `RestaurantsPage.jsx`.

This page must fetch restaurants from:

```text
GET /api/v1/restaurants
```

Use `useEffect()` to fetch the data when the component mounts.

Maintain these three important states:

```javascript
const [restaurants, setRestaurants] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
```

Also create:

```javascript
const [searchTerm, setSearchTerm] = useState("");
```

## Required behavior

### Loading state
While the API request is running:
Display a premium loading spinner and text:

“Finding great food near you…”

### Error state
If the API fails:
Display a clean error message with an optional Retry button.

### Success state
Render the restaurants received from the backend.

Do NOT hardcode the restaurant list inside the React component.

### Search
Add a prominent search input:

“Search restaurants or cuisines…”

The search must filter the already-fetched restaurants array by:
- restaurant name
- cuisine

Do not make another API request when searching.

Use something simple and explainable such as:

```text
filteredRestaurants = restaurants.filter(...)
```

## Page UI

At the top:
- Premium page heading:
  **Find Your Next Favorite Bite**
- Short supporting text
- Search bar
- Restaurant count

Below that:
- Responsive restaurant card grid

---

# 6. RESTAURANTCARD COMPONENT

Create a reusable:

```text
RestaurantCard.jsx
```

It must accept exactly these important props:

```javascript
name
cuisine
rating
isOpen
```

The parent `RestaurantsPage` must pass the API restaurant data to the component through props.

The card should display all four values:
- Restaurant name
- Cuisine
- Rating
- Open/closed status

## Dynamic status requirement

Use a conditional or ternary operator.

When:

```javascript
isOpen === true
```

Show:

```text
Open Now
```

Use a success/green appearance.

When:

```javascript
isOpen === false
```

Show:

```text
Closed
```

Use a red/dim appearance.

Example visual layout:

```text
┌─────────────────────────────┐
│        Food Image Area      │
│                             │
│ Restaurant Name        ★4.5 │
│ Indian • North Indian       │
│                             │
│ ● Open Now                  │
└─────────────────────────────┘
```

Cards should have:
- subtle hover lift
- smooth transition
- premium shadow
- rounded corners

Do not make the component unnecessarily complex.

---

# 7. AUTHENTICATION

Create an `AuthContext`.

The context should hold:

```javascript
{
  customer,
  token,
  login,
  logout
}
```

Use `useState`.

The basic login flow:

1. User enters customer information such as email.
2. Frontend sends:

```text
POST /api/v1/auth/login
```

3. Backend finds the customer.
4. Backend returns:
   - customer information
   - a demo authentication token

5. Save customer and token in AuthContext.

The token can be a simple demo token generated by the backend because the examination requirement is focused on custom Bearer token validation, not necessarily implementing a full JWT system.

Keep the implementation easy to explain.

Example response:

```json
{
  "message": "Login successful",
  "customer": {
    "id": "...",
    "name": "Hitansh"
  },
  "token": "quickbite-demo-token"
}
```

---

# 8. PROTECTED ROUTE

Create:

```text
ProtectedRoute.jsx
```

The Order page must be protected.

Logic:

```text
User tries to visit /order
        ↓
Check AuthContext token/customer
        ↓
Authenticated?
    ↙ Yes       No ↘
Render OrderPage  Redirect to /
```

Use:

```javascript
<Navigate to="/" />
```

If the user is not authenticated.

Keep the implementation clean and easy to explain.

---

# 9. ORDER PAGE

Create `OrderPage.jsx`.

This must be a protected route.

The page should contain a premium order form.

Required fields:

1. Selected Restaurant
2. Item Name
3. Quantity
4. Delivery Address

Use multiple `useState` values meaningfully.

Recommended state:

```javascript
const [selectedRestaurant, setSelectedRestaurant] = useState("");
const [itemName, setItemName] = useState("");
const [quantity, setQuantity] = useState(1);
const [deliveryAddress, setDeliveryAddress] = useState("");
```

Optionally also maintain:
- `cartItems`
- `submitting`
- `message`

Display live information as state changes.

For example, show an order summary card:

```text
ORDER SUMMARY

Restaurant: Pizza Palace
Item: Margherita Pizza
Quantity: 2
Deliver to: Anand, Gujarat
```

This proves that React state is actively controlling the UI.

## On submit

Send:

```text
POST /api/v1/orders
```

Include:

```http
Authorization: Bearer <token>
```

The backend should validate and save the order.

Show:
- submitting state
- success message
- error message if something goes wrong

On successful order creation:
- show order confirmation
- optionally reset the form

---

# 10. ADMIN PANEL

Create:

```text
AdminPanel.jsx
```

This page must be lazy-loaded.

Use:

```javascript
const AdminPanel = React.lazy(() => import("./pages/AdminPanel"));
```

Wrap the route using:

```javascript
<Suspense fallback={...}>
```

Display a premium loading component while the Admin Panel chunk loads.

## Admin dashboard UI

Create a simple but premium admin overview.

Show:
- Total Restaurants
- Total Orders
- Open Restaurants
- Recent Orders

The dashboard can fetch data from the existing APIs.

Use clean metric cards:

```text
┌──────────────────┐
│ Total Orders     │
│       24         │
└──────────────────┘
```

Add a recent orders table:

- Customer
- Restaurant
- Total Amount
- Status

If practical, allow status update using:

```text
PATCH /api/v1/orders/:id/status
```

This demonstrates the backend status endpoint.

Do not create unnecessary complex admin authentication unless required.

---

# 11. REACT ROUTING

Configure these exact routes:

```text
/             → HomePage
/restaurants  → RestaurantsPage
/order        → OrderPage (Protected)
/admin        → AdminPanel (Lazy Loaded)
```

Use React Router properly.

The Order route must use `ProtectedRoute`.

The AdminPanel must use:
- `React.lazy`
- `Suspense`

---

# 12. BACKEND SERVER

Create an Express server.

Use environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Never hardcode the MongoDB connection string.

Also create:

```text
.env.example
```

Example:

```env
PORT=5000
MONGO_URI=
```

Connect to MongoDB using Mongoose.

Use an async connection function with `try/catch`.

The server should:
1. Load environment variables.
2. Connect to MongoDB.
3. Apply global middleware.
4. Apply routes.
5. Apply global error middleware LAST.
6. Start listening on the configured port.

---

# 13. REQUEST LOGGER MIDDLEWARE

Create:

```text
middleware/requestLogger.js
```

It must run globally for every request.

Log in this format:

```text
[METHOD] [PATH] [TIMESTAMP]
```

Example:

```text
[GET] /api/v1/restaurants [2026-08-24T10:15:20.000Z]
```

Implementation concept:

```text
Request arrives
    ↓
requestLogger runs
    ↓
Log method + path + timestamp
    ↓
next()
    ↓
Continue to route
```

Apply it globally using `app.use()`.

---

# 14. AUTH GUARD MIDDLEWARE

Create:

```text
middleware/authGuard.js
```

The middleware should:

1. Read the `Authorization` header.
2. Check whether it starts with:

```text
Bearer
```

3. Extract the token.
4. Validate it.
5. If missing or invalid, return:

```http
401 Unauthorized
```

6. If valid, call:

```javascript
next()
```

Apply this to all protected order routes.

Public routes:
- `/api/v1/auth/login`
- `GET /api/v1/restaurants`

Protected routes:
- `POST /api/v1/orders`
- `GET /api/v1/orders`
- `PATCH /api/v1/orders/:id/status`

Use clean route-level middleware wiring.

---

# 15. GLOBAL ERROR HANDLER

Create:

```text
middleware/errorHandler.js
```

This must be registered as the LAST middleware.

It must never expose the raw error stack to the client.

Return structured JSON:

```json
{
  "success": false,
  "message": "Something went wrong"
}
```

For validation errors, return a meaningful message.

Use appropriate status codes:
- 200 → successful GET
- 201 → successful POST/create
- 400 → validation/bad request
- 401 → missing or invalid authentication
- 500 → unexpected server error

---

# 16. REQUIRED REST API ENDPOINTS

Implement these exact endpoints.

## Authentication

### POST
```text
/api/v1/auth/login
```

Purpose:
Authenticate a customer and issue a token.

---

## Restaurants

### GET
```text
/api/v1/restaurants
```

Public endpoint.

Return all restaurants.

Example response:

```json
{
  "success": true,
  "count": 3,
  "data": []
}
```

---

## Orders

### POST
```text
/api/v1/orders
```

Protected.

Create and save a new order.

Must return:

```http
201 Created
```

on successful creation.

---

### GET
```text
/api/v1/orders
```

Protected.

Return orders for the logged-in customer.

Use:

```javascript
.populate("customerId", "name email")
.populate("restaurantId", "name cuisine")
```

---

### PATCH
```text
/api/v1/orders/:id/status
```

Protected.

Update an order's status.

Only allow these statuses:

```text
pending
preparing
out-for-delivery
delivered
cancelled
```

---

# 17. MONGOOSE MODELS

Create exactly these three models:

```text
Customer
Restaurant
Order
```

## Customer schema

Fields:

```javascript
name
email
phone
address
```

Requirements:
- name → required
- email → required
- email → unique
- phone → String
- address → String

---

## Restaurant schema

Fields:

```javascript
name
cuisine
rating
isOpen
```

Requirements:
- name → required
- cuisine → required
- rating → Number
- isOpen → Boolean
- isOpen default → true

Optionally add a suitable validation such as minimum rating 0, but do not violate the required schema.

---

## Order schema

Fields:

```javascript
customerId
restaurantId
items
totalAmount
status
```

Requirements:

### customerId
Mongoose reference to:

```text
Customer
```

### restaurantId
Mongoose reference to:

```text
Restaurant
```

### items
Required array.

Recommended item object:

```javascript
{
  name: String,
  quantity: Number
}
```

### totalAmount
- Number
- minimum value: 0

### status
Must use enum:

```text
pending
preparing
out-for-delivery
delivered
cancelled
```

Default:

```text
pending
```

Use schema-level validation.

---

# 18. ORDER CREATION FLOW

The POST order flow should work like this:

```text
User fills OrderPage form
        ↓
React state updates live
        ↓
User clicks Place Order
        ↓
Axios/Fetch sends POST request
        ↓
Bearer token is attached
        ↓
requestLogger logs request
        ↓
authGuard validates token
        ↓
Request body is validated
        ↓
Mongoose creates Order document
        ↓
MongoDB stores order
        ↓
Backend returns 201
        ↓
React displays success confirmation
```

This is an important flow that should be clearly represented in the code structure and README.

---

# 19. API CONSUMPTION

Create a clean API service file:

```text
services/api.js
```

Centralize the API base URL.

Example concept:

```text
API_BASE_URL = backend URL
```

Use this for all frontend requests.

For protected requests, attach:

```http
Authorization: Bearer <token>
```

Do not duplicate unnecessary API URL strings across every component.

Keep it simple.

---

# 20. SAMPLE DATA

Provide a simple way to create/sample restaurants, either through a seed section or clear MongoDB instructions.

Use at least 5 restaurant records such as:

1. Spice Symphony
   - Indian
   - Rating 4.7
   - Open

2. Napoli Kitchen
   - Italian
   - Rating 4.5
   - Open

3. Tokyo Bowl
   - Japanese
   - Rating 4.8
   - Open

4. Burger Theory
   - American
   - Rating 4.3
   - Closed

5. Green Leaf Kitchen
   - Vegetarian
   - Rating 4.6
   - Open

These are database records and must be returned through the API, not hardcoded in the RestaurantsPage.

---

# 21. RESPONSIVE DESIGN

Make the complete application responsive.

### Desktop
- Multi-column restaurant grid
- Full navigation
- Spacious hero

### Tablet
- Adjust grid to 2 columns
- Maintain readable spacing

### Mobile
- Single-column restaurant cards
- Responsive navigation
- Full-width form fields
- Proper touch targets
- No horizontal overflow

---

# 22. MICRO-INTERACTIONS

Add subtle, professional interactions only.

Examples:
- Restaurant card hover lift
- Buttons slightly lift or change brightness
- Input focus glow
- Smooth route/page transitions using CSS if simple
- Status badge transitions

Avoid excessive animations.

The UI must feel premium, not distracting.

---

# 23. README

Create a complete `README.md`.

Include:

## Project name
QuickBite Food Ordering System

## Technology stack
- React
- Express.js
- MongoDB
- Mongoose

## Folder structure

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

## Backend setup

```bash
cd backend
npm install
npm start
```

Ensure backend can also be started with:

```bash
node server.js
```

or document the correct `npm start` command.

## MongoDB setup

Explain:
1. Create MongoDB Atlas/local MongoDB database.
2. Add connection string to `.env`.
3. Never commit the real `.env`.
4. Use `.env.example`.

## API endpoints

Document all five required endpoints.

---

# 24. CODE QUALITY REQUIREMENTS

This is extremely important.

Generate code that:
- is fully functional
- is simple enough to explain in viva
- has meaningful variable names
- separates frontend and backend cleanly
- uses reusable components
- uses proper React state
- uses proper props
- uses Context API
- uses React Router
- uses React.lazy and Suspense
- uses useEffect for API calls
- handles loading and errors
- validates MongoDB data
- uses middleware correctly
- returns structured JSON responses
- does not expose raw errors
- uses correct HTTP status codes

Do not create unnecessarily advanced abstractions.

Do not use TypeScript.

Do not add Redux.

Do not add unnecessary authentication complexity.

Do not use a different database.

Do not replace required functionality with fake static UI.

Everything should actually work.

---

# 25. FINAL VERIFICATION CHECKLIST

Before considering the project complete, verify:

### React
- [ ] HomePage exists
- [ ] RestaurantsPage exists
- [ ] OrderPage exists
- [ ] RestaurantCard is reusable
- [ ] RestaurantCard receives name, cuisine, rating, isOpen as props
- [ ] Open/closed status changes dynamically
- [ ] React Router works without page reload
- [ ] OrderPage is protected
- [ ] AuthContext contains customer and token
- [ ] Unauthenticated users are redirected to `/`
- [ ] AdminPanel is lazy-loaded
- [ ] Suspense fallback works

### API
- [ ] POST `/api/v1/auth/login`
- [ ] GET `/api/v1/restaurants`
- [ ] POST `/api/v1/orders`
- [ ] GET `/api/v1/orders`
- [ ] PATCH `/api/v1/orders/:id/status`

### Middleware
- [ ] requestLogger is global
- [ ] authGuard protects required routes
- [ ] errorHandler is last middleware
- [ ] invalid/missing token returns 401

### Frontend API
- [ ] RestaurantsPage uses useEffect
- [ ] Loading state exists
- [ ] Error state exists
- [ ] Restaurant data comes from API
- [ ] Search filters already-fetched data
- [ ] Search does not create a new API request

### MongoDB
- [ ] Customer model exists
- [ ] Restaurant model exists
- [ ] Order model exists
- [ ] Customer validation works
- [ ] Restaurant validation works
- [ ] Order validation works
- [ ] customerId references Customer
- [ ] restaurantId references Restaurant
- [ ] Order status enum works
- [ ] default status is pending
- [ ] totalAmount has minimum validation
- [ ] GET orders uses populate

### Submission
- [ ] frontend folder
- [ ] backend folder
- [ ] README.md
- [ ] .env.example
- [ ] public GitHub repository
- [ ] Restaurant page screenshot
- [ ] POST order returning 201 screenshot
- [ ] MongoDB saved document screenshot

Build the project file-by-file. After creating each major file, briefly explain what that file does and how it connects with the rest of the application. Do not skip any required functionality.