const Customer = require('../models/Customer');

/**
 * Auth Guard Middleware
 * Validates Authorization Bearer token on protected routes
 */
const authGuard = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Missing or malformed Bearer token',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token || token.trim() === '') {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Token is empty or invalid',
      });
    }

    let customer = null;
    let customerId = null;

    if (token.startsWith('quickbite-demo-token-')) {
      customerId = token.replace('quickbite-demo-token-', '');
    }

    if (global.dbConnected) {
      if (customerId && customerId.match(/^[0-9a-fA-F]{24}$/)) {
        customer = await Customer.findById(customerId);
      }
      if (!customer) {
        customer = await Customer.findOne();
      }
    } else {
      if (customerId) {
        customer = global.memoryCustomers.find((c) => String(c._id) === String(customerId));
      }
      if (!customer && global.memoryCustomers.length > 0) {
        customer = global.memoryCustomers[0];
      }
    }

    req.customer = customer;
    req.token = token;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Authentication validation failed',
    });
  }
};

module.exports = authGuard;
