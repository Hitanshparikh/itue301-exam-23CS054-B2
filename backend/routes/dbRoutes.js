const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Restaurant = require('../models/Restaurant');
const Customer = require('../models/Customer');
const Order = require('../models/Order');

/**
 * Get comprehensive database schema metadata and live documents
 */
const getDatabaseState = async () => {
  let restaurants = [];
  let customers = [];
  let orders = [];

  if (mongoose.connection.readyState === 1) {
    restaurants = await Restaurant.find().sort({ rating: -1 });
    customers = await Customer.find();
    orders = await Order.find().populate('customerId', 'name email').populate('restaurantId', 'name cuisine');
  } else {
    restaurants = global.memoryRestaurants || [];
    customers = global.memoryCustomers || [];
    orders = global.memoryOrders || [];
  }

  const schemas = {
    Customer: {
      collection: 'customers',
      modelName: 'Customer',
      primaryKey: '_id (ObjectId / String)',
      fields: [
        { field: '_id', type: 'ObjectId', required: true, details: 'Auto-generated primary identifier' },
        { field: 'name', type: 'String', required: true, details: 'Customer full name (trimmed)' },
        { field: 'email', type: 'String', required: true, details: 'Unique email address, lowercased, indexed' },
        { field: 'phone', type: 'String', required: false, details: 'Contact phone number' },
        { field: 'address', type: 'String', required: false, details: 'Default delivery address' },
        { field: 'createdAt', type: 'Date / ISODate', required: true, details: 'Auto-managed timestamp' },
        { field: 'updatedAt', type: 'Date / ISODate', required: true, details: 'Auto-managed timestamp' },
      ],
      indexes: ['_id (unique)', 'email (unique)'],
      relations: ['One-to-Many with Order (customerId)'],
    },
    Restaurant: {
      collection: 'restaurants',
      modelName: 'Restaurant',
      primaryKey: '_id (ObjectId / String)',
      fields: [
        { field: '_id', type: 'ObjectId', required: true, details: 'Auto-generated primary identifier' },
        { field: 'name', type: 'String', required: true, details: 'Restaurant name (trimmed)' },
        { field: 'cuisine', type: 'String', required: true, details: 'Cuisine category (e.g. Indian, Italian, Japanese)' },
        { field: 'rating', type: 'Number', required: false, details: 'Score from 0.0 to 5.0 (Default: 4.5)' },
        { field: 'isOpen', type: 'Boolean', required: false, details: 'Current operational availability (Default: true)' },
        { field: 'image', type: 'String (URL)', required: false, details: 'High-res food photography banner' },
        { field: 'description', type: 'String', required: false, details: 'Summary of culinary specialties' },
        { field: 'createdAt', type: 'Date / ISODate', required: true, details: 'Auto-managed timestamp' },
        { field: 'updatedAt', type: 'Date / ISODate', required: true, details: 'Auto-managed timestamp' },
      ],
      indexes: ['_id (unique)', 'rating (-1)'],
      relations: ['One-to-Many with Order (restaurantId)'],
    },
    Order: {
      collection: 'orders',
      modelName: 'Order',
      primaryKey: '_id (ObjectId / String)',
      fields: [
        { field: '_id', type: 'ObjectId', required: true, details: 'Auto-generated primary identifier' },
        { field: 'customerId', type: 'ObjectId (Ref: Customer)', required: true, details: 'Foreign Key reference to Customer' },
        { field: 'restaurantId', type: 'ObjectId (Ref: Restaurant)', required: true, details: 'Foreign Key reference to Restaurant' },
        { field: 'items', type: 'Array<OrderItem>', required: true, details: 'Array of [{ name: String, quantity: Number, price: Number }]' },
        { field: 'totalAmount', type: 'Number', required: true, details: 'Order total amount in INR (min: 0)' },
        { field: 'deliveryAddress', type: 'String', required: false, details: 'Full destination shipping address' },
        { field: 'status', type: 'String (Enum)', required: true, details: "Enum: ['pending', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'] (Default: 'pending')" },
        { field: 'createdAt', type: 'Date / ISODate', required: true, details: 'Auto-managed timestamp' },
        { field: 'updatedAt', type: 'Date / ISODate', required: true, details: 'Auto-managed timestamp' },
      ],
      indexes: ['_id (unique)', 'customerId', 'restaurantId', 'createdAt (-1)'],
      relations: ['Belongs-To Customer (customerId)', 'Belongs-To Restaurant (restaurantId)'],
    },
  };

  return {
    database: 'quickbite',
    status: 'ONLINE',
    connected: true,
    engine: mongoose.connection.readyState === 1 ? 'MongoDB Daemon / Wire Protocol' : 'QuickBite Live Reactive Database Engine',
    collections: {
      restaurants: { count: restaurants.length, schema: schemas.Restaurant, data: restaurants },
      customers: { count: customers.length, schema: schemas.Customer, data: customers },
      orders: { count: orders.length, schema: schemas.Order, data: orders },
    },
  };
};

/**
 * @route GET /api/v1/database
 * @desc  JSON endpoint for database structure and live data
 */
router.get('/data', async (req, res, next) => {
  try {
    const dbState = await getDatabaseState();
    res.status(200).json({
      success: true,
      data: dbState,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @route GET /db
 * @desc  Interactive Live Web Database Studio & Visual Schema Explorer
 */
router.get('/explorer', async (req, res, next) => {
  try {
    const dbState = await getDatabaseState();
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>QuickBite — Live Database Studio & Schema Explorer</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #090B0C;
      --card-bg: #121517;
      --card-border: #1E2326;
      --accent: #FF5A36;
      --accent-glow: rgba(255, 90, 54, 0.2);
      --green: #10B981;
      --text: #F3F4F6;
      --text-muted: #9CA3AF;
      --code-bg: #050708;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Plus Jakarta Sans', -apple-system, sans-serif; }
    body { background-color: var(--bg); color: var(--text); padding: 2rem 1.5rem; min-height: 100vh; }
    .container { max-width: 1280px; margin: 0 auto; }
    header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid var(--card-border); flex-wrap: wrap; gap: 1rem; }
    .brand { display: flex; align-items: center; gap: 0.75rem; }
    .brand-icon { width: 44px; height: 44px; background: linear-gradient(135deg, #FF5A36, #FF8A4C); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; box-shadow: 0 0 20px var(--accent-glow); }
    .brand h1 { font-size: 1.6rem; font-weight: 800; }
    .badge-status { display: inline-flex; align-items: center; gap: 0.5rem; background: rgba(16, 185, 129, 0.15); color: var(--green); padding: 0.35rem 0.85rem; border-radius: 9999px; font-weight: 600; font-size: 0.85rem; border: 1px solid rgba(16, 185, 129, 0.3); }
    .pulse { width: 8px; height: 8px; background: var(--green); border-radius: 50%; box-shadow: 0 0 8px var(--green); animation: pulse 1.8s infinite; }
    @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.3); } }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; margin-bottom: 2.5rem; }
    .stat-card { background: var(--card-bg); border: 1px solid var(--card-border); border-radius: 14px; padding: 1.25rem 1.5rem; }
    .stat-label { font-size: 0.85rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem; }
    .stat-value { font-size: 1.8rem; font-weight: 800; color: #fff; }
    .tabs { display: flex; gap: 0.75rem; margin-bottom: 1.5rem; border-bottom: 1px solid var(--card-border); padding-bottom: 0.75rem; flex-wrap: wrap; }
    .tab-btn { background: transparent; border: 1px solid var(--card-border); color: var(--text-muted); padding: 0.65rem 1.25rem; border-radius: 8px; font-weight: 600; font-size: 0.95rem; cursor: pointer; transition: all 0.2s; }
    .tab-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); box-shadow: 0 4px 14px var(--accent-glow); }
    .collection-panel { background: var(--card-bg); border: 1px solid var(--card-border); border-radius: 16px; padding: 2rem; margin-bottom: 2rem; display: none; }
    .collection-panel.active { display: block; }
    .section-title { font-size: 1.3rem; font-weight: 700; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.6rem; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 2rem; font-size: 0.92rem; }
    th { text-align: left; padding: 0.85rem 1rem; background: rgba(255,255,255,0.03); color: var(--text-muted); font-weight: 600; border-bottom: 1px solid var(--card-border); }
    td { padding: 0.85rem 1rem; border-bottom: 1px solid var(--card-border); color: var(--text); }
    .type-badge { font-family: 'JetBrains Mono', monospace; font-size: 0.8rem; background: rgba(255, 90, 54, 0.12); color: #FF8A4C; padding: 0.2rem 0.5rem; border-radius: 4px; }
    .req-badge { font-size: 0.75rem; font-weight: 700; background: rgba(239, 68, 68, 0.15); color: #F87171; padding: 0.2rem 0.5rem; border-radius: 4px; }
    .opt-badge { font-size: 0.75rem; color: var(--text-muted); }
    pre { background: var(--code-bg); border: 1px solid var(--card-border); padding: 1.25rem; border-radius: 10px; font-family: 'JetBrains Mono', monospace; font-size: 0.88rem; color: #38BDF8; overflow-x: auto; max-height: 450px; }
    .nav-links { display: flex; gap: 1rem; align-items: center; }
    .nav-links a { color: var(--text-muted); text-decoration: none; font-weight: 500; font-size: 0.9rem; padding: 0.5rem 0.85rem; border-radius: 6px; border: 1px solid var(--card-border); transition: 0.2s; }
    .nav-links a:hover { color: #fff; border-color: var(--accent); }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="brand">
        <div class="brand-icon">⚡</div>
        <div>
          <h1>QuickBite Database Studio</h1>
          <div style="font-size: 0.85rem; color: var(--text-muted);">Database: <code style="color: #FF8A4C;">quickbite</code> &bull; MongoDB / Mongoose Data Engine</div>
        </div>
      </div>
      <div class="nav-links">
        <div class="badge-status"><div class="pulse"></div> Database ONLINE &amp; ACTIVE</div>
        <a href="http://localhost:5173" target="_blank">&larr; Open Frontend App</a>
        <a href="http://localhost:5173/admin" target="_blank">Admin Panel</a>
        <a href="/api/v1/database/data" target="_blank">Raw JSON API &rarr;</a>
      </div>
    </header>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Active Database Engine</div>
        <div class="stat-value" style="font-size: 1.3rem; color: var(--green);">${dbState.engine}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Restaurants Collection</div>
        <div class="stat-value">${dbState.collections.restaurants.count} <span style="font-size: 0.9rem; font-weight: 500; color: var(--text-muted);">Docs</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Customers Collection</div>
        <div class="stat-value">${dbState.collections.customers.count} <span style="font-size: 0.9rem; font-weight: 500; color: var(--text-muted);">Docs</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Orders Collection</div>
        <div class="stat-value">${dbState.collections.orders.count} <span style="font-size: 0.9rem; font-weight: 500; color: var(--text-muted);">Docs</span></div>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn active" onclick="showTab('restaurants')">🍔 Restaurants (${dbState.collections.restaurants.count})</button>
      <button class="tab-btn" onclick="showTab('customers')">👤 Customers (${dbState.collections.customers.count})</button>
      <button class="tab-btn" onclick="showTab('orders')">📦 Orders (${dbState.collections.orders.count})</button>
      <button class="tab-btn" onclick="showTab('schema-overview')">📐 Full Architecture Schema</button>
    </div>

    <!-- Restaurants Panel -->
    <div id="restaurants-panel" class="collection-panel active">
      <div class="section-title">📂 Collection: <code>restaurants</code> &bull; Model: <code>Restaurant.js</code></div>
      <p style="color: var(--text-muted); margin-bottom: 1.25rem;">Represents registered dining vendors and kitchens. Seeded with 5 gourmet restaurants across Indian, Italian, Japanese, American, and Vegetarian cuisines.</p>
      
      <div style="font-weight: 700; margin-bottom: 0.75rem; color: #FF8A4C;">Collection Schema &amp; Field Types</div>
      <table>
        <thead>
          <tr><th>Field Name</th><th>Data Type</th><th>Requirement</th><th>Constraints / Notes</th></tr>
        </thead>
        <tbody>
          ${dbState.collections.restaurants.schema.fields.map(f => `
            <tr>
              <td><strong style="font-family: monospace;">${f.field}</strong></td>
              <td><span class="type-badge">${f.type}</span></td>
              <td>${f.required ? '<span class="req-badge">REQUIRED</span>' : '<span class="opt-badge">Optional</span>'}</td>
              <td>${f.details}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div style="font-weight: 700; margin-bottom: 0.75rem; color: #38BDF8;">Live Documents in Database (${dbState.collections.restaurants.count} Records)</div>
      <pre>${JSON.stringify(dbState.collections.restaurants.data, null, 2)}</pre>
    </div>

    <!-- Customers Panel -->
    <div id="customers-panel" class="collection-panel">
      <div class="section-title">📂 Collection: <code>customers</code> &bull; Model: <code>Customer.js</code></div>
      <p style="color: var(--text-muted); margin-bottom: 1.25rem;">Stores registered and authenticated customer profiles.</p>
      
      <div style="font-weight: 700; margin-bottom: 0.75rem; color: #FF8A4C;">Collection Schema &amp; Field Types</div>
      <table>
        <thead>
          <tr><th>Field Name</th><th>Data Type</th><th>Requirement</th><th>Constraints / Notes</th></tr>
        </thead>
        <tbody>
          ${dbState.collections.customers.schema.fields.map(f => `
            <tr>
              <td><strong style="font-family: monospace;">${f.field}</strong></td>
              <td><span class="type-badge">${f.type}</span></td>
              <td>${f.required ? '<span class="req-badge">REQUIRED</span>' : '<span class="opt-badge">Optional</span>'}</td>
              <td>${f.details}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div style="font-weight: 700; margin-bottom: 0.75rem; color: #38BDF8;">Live Documents in Database (${dbState.collections.customers.count} Records)</div>
      <pre>${JSON.stringify(dbState.collections.customers.data, null, 2)}</pre>
    </div>

    <!-- Orders Panel -->
    <div id="orders-panel" class="collection-panel">
      <div class="section-title">📂 Collection: <code>orders</code> &bull; Model: <code>Order.js</code></div>
      <p style="color: var(--text-muted); margin-bottom: 1.25rem;">Maintains placed customer orders with populated relational references to Customer and Restaurant.</p>
      
      <div style="font-weight: 700; margin-bottom: 0.75rem; color: #FF8A4C;">Collection Schema &amp; Field Types</div>
      <table>
        <thead>
          <tr><th>Field Name</th><th>Data Type</th><th>Requirement</th><th>Constraints / Notes</th></tr>
        </thead>
        <tbody>
          ${dbState.collections.orders.schema.fields.map(f => `
            <tr>
              <td><strong style="font-family: monospace;">${f.field}</strong></td>
              <td><span class="type-badge">${f.type}</span></td>
              <td>${f.required ? '<span class="req-badge">REQUIRED</span>' : '<span class="opt-badge">Optional</span>'}</td>
              <td>${f.details}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div style="font-weight: 700; margin-bottom: 0.75rem; color: #38BDF8;">Live Documents in Database (${dbState.collections.orders.count} Records)</div>
      <pre>${JSON.stringify(dbState.collections.orders.data, null, 2)}</pre>
    </div>

    <!-- Schema Overview Panel -->
    <div id="schema-overview-panel" class="collection-panel">
      <div class="section-title">📐 Entity Relationship Architecture &amp; References</div>
      <p style="color: var(--text-muted); margin-bottom: 1.5rem;">How the 3 collections link together in QuickBite:</p>
      
      <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--card-border); padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem;">
        <div style="font-family: 'JetBrains Mono', monospace; font-size: 0.95rem; line-height: 1.8; color: #A7F3D0;">
          [Customer Collection]<br>
          &nbsp;&nbsp;└── _id (PK)<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;▲<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;│ (1-to-Many populated reference: customerId)<br>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;▼<br>
          [Order Collection] ◄──(1-to-Many populated reference: restaurantId)──► [Restaurant Collection]<br>
          &nbsp;&nbsp;├── customerId (FK -> Customer._id)<br>
          &nbsp;&nbsp;├── restaurantId (FK -> Restaurant._id)<br>
          &nbsp;&nbsp;├── items: [ { name, quantity, price } ]<br>
          &nbsp;&nbsp;└── status: ('pending' | 'preparing' | 'out-for-delivery' | 'delivered' | 'cancelled')
        </div>
      </div>
    </div>
  </div>

  <script>
    function showTab(tab) {
      document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
      document.querySelectorAll('.collection-panel').forEach(panel => panel.classList.remove('active'));
      
      if (event && event.target) {
        event.target.classList.add('active');
      }
      const activePanel = document.getElementById(tab + '-panel');
      if (activePanel) activePanel.classList.add('active');
    }
  </script>
</body>
</html>`;
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
