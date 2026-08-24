const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');

// Apply authGuard to all order endpoints as strictly required
router.use(authGuard);

/**
 * @route   POST /api/v1/orders
 * @desc    Create a new order (Protected)
 * @access  Protected (authGuard)
 */
router.post('/', async (req, res, next) => {
  try {
    const { restaurantId, items, totalAmount, deliveryAddress } = req.body;

    if (!restaurantId) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant ID is required to place an order',
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item',
      });
    }

    if (totalAmount === undefined || totalAmount === null || Number(totalAmount) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid total amount is required',
      });
    }

    if (mongoose.connection.readyState !== 1 && !global.dbActive) {
      return res.status(503).json({
        success: false,
        message: 'Database connection error: MongoDB is not connected. Please start your database.',
      });
    }

    // Verify restaurant
    let restaurant = null;
    if (mongoose.connection.readyState === 1) {
      restaurant = await Restaurant.findById(restaurantId);
    } else {
      restaurant = global.memoryRestaurants.find((r) => String(r._id) === String(restaurantId));
    }

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Selected restaurant was not found',
      });
    }

    // Determine customer context
    const customer = req.customer || global.memoryCustomers[0];
    const customerId = customer._id || customer.id;

    if (mongoose.connection.readyState === 1) {
      const newOrder = new Order({
        customerId: customerId,
        restaurantId: restaurantId,
        items: items.map((it) => ({
          name: it.name || 'Signature Dish',
          quantity: Number(it.quantity) || 1,
          price: Number(it.price) || 0,
        })),
        totalAmount: Number(totalAmount),
        deliveryAddress: deliveryAddress || customer.address || '14 Skyline Residency, Anand, Gujarat',
        status: 'pending',
      });

      const savedOrder = await newOrder.save();

      const populatedOrder = await Order.findById(savedOrder._id)
        .populate('customerId', 'name email phone address')
        .populate('restaurantId', 'name cuisine rating');

      return res.status(201).json({
        success: true,
        message: 'Order placed successfully!',
        data: populatedOrder,
      });
    } else {
      const newOrder = {
        _id: '65e020' + Date.now().toString(16).padStart(18, '0').slice(-18),
        customerId: {
          _id: customerId,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
        },
        restaurantId: {
          _id: restaurant._id,
          name: restaurant.name,
          cuisine: restaurant.cuisine,
          rating: restaurant.rating,
        },
        items: items.map((it) => ({
          name: it.name || 'Signature Dish',
          quantity: Number(it.quantity) || 1,
          price: Number(it.price) || 0,
        })),
        totalAmount: Number(totalAmount),
        deliveryAddress: deliveryAddress || customer.address || '14 Skyline Residency, Anand, Gujarat',
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      global.memoryOrders.unshift(newOrder);

      return res.status(201).json({
        success: true,
        message: 'Order placed successfully!',
        data: newOrder,
      });
    }
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/orders
 * @desc    Fetch orders with populate (Protected)
 * @access  Protected (authGuard)
 */
router.get('/', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1 && !global.dbActive) {
      return res.status(503).json({
        success: false,
        message: 'Database connection error: MongoDB is not connected. Please start your database.',
      });
    }

    if (mongoose.connection.readyState === 1) {
      const query = {};
      if (req.query.customerOnly && req.customer) {
        query.customerId = req.customer._id;
      }

      const orders = await Order.find(query)
        .populate('customerId', 'name email')
        .populate('restaurantId', 'name cuisine')
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: orders.length,
        data: orders,
      });
    } else {
      let orders = [...global.memoryOrders];
      if (req.query.customerOnly && req.customer) {
        orders = orders.filter((o) => String(o.customerId?._id) === String(req.customer._id));
      }

      return res.status(200).json({
        success: true,
        count: orders.length,
        data: orders,
      });
    }
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/v1/orders/:id/status
 * @desc    Update order status (Protected)
 * @access  Protected (authGuard)
 */
router.patch('/:id/status', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1 && !global.dbActive) {
      return res.status(503).json({
        success: false,
        message: 'Database connection error: MongoDB is not connected.',
      });
    }

    const { status } = req.body;
    const allowedStatuses = ['pending', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed statuses are: ${allowedStatuses.join(', ')}`,
      });
    }

    if (mongoose.connection.readyState === 1) {
      const order = await Order.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
      )
        .populate('customerId', 'name email')
        .populate('restaurantId', 'name cuisine');

      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Order not found',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Order status updated successfully',
        data: order,
      });
    } else {
      const order = global.memoryOrders.find((o) => String(o._id) === String(req.params.id));
      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Order not found',
        });
      }

      order.status = status;
      order.updatedAt = new Date();

      return res.status(200).json({
        success: true,
        message: 'Order status updated successfully',
        data: order,
      });
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;
