const mongoose = require('mongoose');
const {
  ALLOWED_TIME_SLOTS,
  VISIT_TYPES,
  normalizeDateToMidnightUTC,
  getTodayMidnightUTC,
} = require('../utils/constants');

/**
 * Validates POST /api/v1/appointments request body BEFORE any database call:
 * 1. doctorId must be a valid MongoDB ObjectId (mongoose.isValidObjectId)
 * 2. date must be a valid calendar date and not in the past
 * 3. timeSlot must be one of the 8 allowed clinic slots
 * 4. visitType (if supplied) must be 'in-person' or 'video'
 */
const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid doctorId is required.',
    });
  }

  const normalizedDate = normalizeDateToMidnightUTC(date);
  if (!normalizedDate) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid appointment date (YYYY-MM-DD).',
    });
  }

  const todayUTC = getTodayMidnightUTC();
  if (normalizedDate < todayUTC) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots are: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  const resolvedVisitType = visitType ?? 'in-person';
  if (!VISIT_TYPES.includes(resolvedVisitType)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid visitType. Allowed values are in-person or video.',
    });
  }

  // Attach sanitized values for the controller
  req.validatedAppointment = {
    doctorId,
    date: normalizedDate,
    timeSlot,
    visitType: resolvedVisitType,
  };

  return next();
};

module.exports = validateAppointment;
