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