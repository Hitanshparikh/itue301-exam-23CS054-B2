const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Customer = require('../models/Customer');

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate customer or create demo session & return token
 * @access  Public
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, name, phone, address } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email address to sign in',
      });
    }

    if (mongoose.connection.readyState !== 1 && !global.dbActive) {
      return res.status(503).json({
        success: false,
        message: 'Database connection error: MongoDB is offline or unreachable. Please start your database.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    let customer = null;

    if (mongoose.connection.readyState === 1) {
      customer = await Customer.findOne({ email: normalizedEmail });
      if (!customer) {
        customer = await Customer.create({
          name: name ? name.trim() : normalizedEmail.split('@')[0],
          email: normalizedEmail,
          phone: phone ? phone.trim() : '+1 (555) 019-2834',
          address: address ? address.trim() : '221B Baker Street, London',
        });
      }
    } else {
      customer = global.memoryCustomers.find((c) => c.email.toLowerCase() === normalizedEmail);
      if (!customer) {
        customer = {
          _id: '65e010' + Date.now().toString(16).padStart(18, '0').slice(-18),
          name: name ? name.trim() : normalizedEmail.split('@')[0],
          email: normalizedEmail,
          phone: phone ? phone.trim() : '+1 (555) 019-2834',
          address: address ? address.trim() : '221B Baker Street, London',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        global.memoryCustomers.push(customer);
      }
    }

    const customerId = customer._id || customer.id;
    const token = `quickbite-demo-token-${customerId}`;

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      customer: {
        id: customerId,
        _id: customerId,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
      },
      token: token,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
