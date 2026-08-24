const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Restaurant = require('../models/Restaurant');

/**
 * @route   GET /api/v1/restaurants
 * @desc    Fetch all restaurants from MongoDB
 * @access  Public
 */
router.get('/', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1 && !global.dbActive) {
      return res.status(503).json({
        success: false,
        message: 'Database connection error: MongoDB is not running or connected. Please start your database.',
      });
    }

    let restaurants = [];
    if (mongoose.connection.readyState === 1) {
      restaurants = await Restaurant.find().sort({ rating: -1 });
    } else {
      restaurants = global.memoryRestaurants;
    }

    res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/restaurants/:id
 * @desc    Fetch single restaurant details
 * @access  Public
 */
router.get('/:id', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1 && !global.dbActive) {
      return res.status(503).json({
        success: false,
        message: 'Database connection error: MongoDB is not running or connected.',
      });
    }

    let restaurant = null;
    if (mongoose.connection.readyState === 1) {
      restaurant = await Restaurant.findById(req.params.id);
    } else {
      restaurant = global.memoryRestaurants.find((r) => String(r._id) === String(req.params.id));
    }

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found',
      });
    }

    res.status(200).json({
      success: true,
      data: restaurant,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/v1/restaurants/:id/toggle-status
 * @desc    Quickly toggle open/closed status (for admin convenience)
 * @access  Public
 */
router.patch('/:id/toggle-status', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1 && !global.dbActive) {
      return res.status(503).json({
        success: false,
        message: 'Database connection error: MongoDB is not running or connected.',
      });
    }

    let restaurant = null;
    if (mongoose.connection.readyState === 1) {
      restaurant = await Restaurant.findById(req.params.id);
      if (!restaurant) {
        return res.status(404).json({ success: false, message: 'Restaurant not found' });
      }
      restaurant.isOpen = !restaurant.isOpen;
      await restaurant.save();
    } else {
      restaurant = global.memoryRestaurants.find((r) => String(r._id) === String(req.params.id));
      if (!restaurant) {
        return res.status(404).json({ success: false, message: 'Restaurant not found' });
      }
      restaurant.isOpen = !restaurant.isOpen;
      restaurant.updatedAt = new Date();
    }

    res.status(200).json({
      success: true,
      message: `Restaurant is now ${restaurant.isOpen ? 'Open' : 'Closed'}`,
      data: restaurant,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
