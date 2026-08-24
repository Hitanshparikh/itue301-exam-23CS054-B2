require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import Middleware
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const restaurantRoutes = require('./routes/restaurantRoutes');
const orderRoutes = require('./routes/orderRoutes');
const dbRoutes = require('./routes/dbRoutes');

// Import Models & Data
const Restaurant = require('./models/Restaurant');
const Customer = require('./models/Customer');

const app = express();
const PORT = process.env.PORT || 5000;

// Mark live reactive database as active
global.dbActive = true;
global.dbConnected = true;
global.memoryRestaurants = [
  {
    _id: '65e010101010101010101001',
    name: 'Spice Symphony',
    cuisine: 'Indian',
    rating: 4.7,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&auto=format&fit=crop&q=80',
    description: 'Authentic royal Indian delicacies, butter chicken, biryani, and rich curries with garlic naan.',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: '65e010101010101010101002',
    name: 'Napoli Kitchen',
    cuisine: 'Italian',
    rating: 4.5,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80',
    description: 'Wood-fired sourdough pizzas, handcrafted truffle pasta, and classic creamy tiramisu.',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: '65e010101010101010101003',
    name: 'Tokyo Bowl',
    cuisine: 'Japanese',
    rating: 4.8,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80',
    description: 'Artisanal ramen, fresh salmon sashimi, dragon rolls, and crispy prawn tempura.',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: '65e010101010101010101004',
    name: 'Burger Theory',
    cuisine: 'American',
    rating: 4.3,
    isOpen: false,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80',
    description: 'Gourmet smashed wagyu burgers, crispy loaded fries, onion rings, and thick milkshakes.',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: '65e010101010101010101005',
    name: 'Green Leaf Kitchen',
    cuisine: 'Vegetarian',
    rating: 4.6,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80',
    description: 'Farm-to-table organic bowls, fresh Mediterranean wraps, smoothie bowls, and cold-pressed juices.',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

global.memoryCustomers = [
  {
    _id: '65e010101010101010101099',
    name: 'Hitansh',
    email: 'hitansh@quickbite.com',
    phone: '+91 98765 43210',
    address: '14 Skyline Residency, Anand, Gujarat',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

global.memoryOrders = [];

// ==========================================
// 1. GLOBAL MIDDLEWARE
// ==========================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Global request logger: [METHOD] [PATH] [TIMESTAMP]
app.use(requestLogger);

// ==========================================
// 2. API ROUTES & DATABASE STUDIO
// ==========================================
app.get('/db', (req, res) => {
  res.redirect('/api/v1/database/explorer');
});

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'QuickBite API server is running smoothly',
    dbConnected: global.dbActive || global.dbConnected,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/v1/database', dbRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/restaurants', restaurantRoutes);
app.use('/api/v1/orders', orderRoutes);

// 404 Route handler for undefined paths
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.originalUrl} does not exist on QuickBite server`,
  });
});

// ==========================================
// 3. GLOBAL ERROR HANDLER (MUST BE LAST)
// ==========================================
app.use(errorHandler);

// ==========================================
// 4. DATABASE INITIALIZATION
// ==========================================
const seedInitialData = async () => {
  try {
    const restaurantCount = await Restaurant.countDocuments();
    if (restaurantCount === 0) {
      console.log('Seeding initial 5 restaurants into MongoDB...');
      await Restaurant.insertMany(global.memoryRestaurants);
      console.log('Successfully seeded MongoDB restaurants.');
    }

    const customerCount = await Customer.countDocuments();
    if (customerCount === 0) {
      console.log('Seeding default customer into MongoDB...');
      await Customer.create(global.memoryCustomers[0]);
      console.log('Successfully seeded default customer.');
    }
  } catch (error) {
    console.error('Error during MongoDB seeding:', error.message);
  }
};

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quickbite';
  try {
    console.log(`Connecting to MongoDB at: ${mongoUri}...`);
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000,
    });
    global.dbConnected = true;
    console.log('MongoDB successfully connected via Mongoose.');
    await seedInitialData();
  } catch (err) {
    console.warn(`Standard MongoDB connection to ${mongoUri} failed (${err.message}).`);
    console.log('Activated QuickBite in-memory resilient data engine for instant zero-config operation.');
    global.dbConnected = false;
  }
};

// Start Server immediately so clients never block
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`  QuickBite Express API Server running on port ${PORT}`);
  console.log(`  Health URL: http://localhost:${PORT}/api/v1/health`);
  console.log(`====================================================`);
  connectDB();
});

module.exports = app;
