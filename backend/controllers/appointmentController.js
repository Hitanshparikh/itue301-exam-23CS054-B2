const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');
const {
  STATUS_TRANSITION_ORDER,
  calculatePayableFee,
  normalizeDateToMidnightUTC,
} = require('../utils/constants');

/**
 * Generates a unique human-readable appointment number, e.g. MS1741234567890412
 */
const generateAppointmentNo = () => {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `MS${Date.now()}${randomDigits}`;
};

/**
 * POST /api/v1/appointments
 * Patient-only booking endpoint.
 * Pre-validated by validateAppointment middleware before reaching the database.
 */
const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.validatedAppointment;

    // (a) Verify doctor exists and is currently available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor does not exist.',
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: `${doctor.name} is currently unavailable for appointments.`,
      });
    }

    // (b) Slot-clash check: ignore cancelled appointments so freed slots can be re-booked
    const existingBooking = await Appointment.findOne({
      doctorId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: `Slot ${timeSlot} on ${date.toISOString().split('T')[0]} with ${doctor.name} is already booked. Please choose another time.`,
      });
    }

    // (c) Compute fee strictly on the server (ignore any fee sent by client)
    const computedFee = calculatePayableFee(doctor.consultationFee, visitType);

    // (d) Generate unique appointment number
    const appointmentNo = generateAppointmentNo();

    // (e) Persist appointment
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee: computedFee,
      status: 'booked',
    });

    await appointment.populate('doctorId', 'name specialization');

    // Emit asynchronous reminder event — DO NOT await so HTTP 201 returns immediately
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      data: appointment,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/v1/appointments/my
 * Lists the logged-in patient's appointments sorted newest first,
 * with doctor name and specialization populated.
 */
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/v1/appointments
 * Doctor/Admin queue view listing all appointments with patient and doctor details.
 */
const getAllAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .sort({ date: -1, timeSlot: 1 })
      .populate('doctorId', 'name specialization consultationFee')
      .populate('patientId', 'name email phone');

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/v1/appointments/:id/cancel
 * Owner-only cancellation. Allowed only while status is 'booked'.
 * Cancelled slots immediately become available for other patients to book.
 */
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel another patient’s appointment.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status '${appointment.status}'. Only 'booked' appointments can be cancelled.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      data: appointment,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/v1/appointments/:id/status
 * Doctor-only status progression. Strictly forward-only, one step at a time:
 * booked -> checked-in -> in-consultation -> completed
 * Any backward, same-state, cancelled, or skipped move returns HTTP 400.
 */
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const currentIndex = STATUS_TRANSITION_ORDER.indexOf(appointment.status);
    if (currentIndex === -1) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance status from '${appointment.status}'.`,
      });
    }

    if (currentIndex === STATUS_TRANSITION_ORDER.length - 1) {
      return res.status(400).json({
        success: false,
        message: 'Appointment is already completed and cannot be advanced further.',
      });
    }

    const expectedNextStatus = STATUS_TRANSITION_ORDER[currentIndex + 1];
    const requestedStatus = req.body?.status;

    if (requestedStatus !== undefined && requestedStatus !== expectedNextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${appointment.status}' to '${requestedStatus}'. Next allowed status is '${expectedNextStatus}'.`,
      });
    }

    appointment.status = expectedNextStatus;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization consultationFee');
    await appointment.populate('patientId', 'name email phone');

    return res.status(200).json({
      success: true,
      message: `Appointment ${appointment.appointmentNo} moved to '${expectedNextStatus}'.`,
      data: appointment,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/v1/appointments/booked-slots?doctorId=...&date=YYYY-MM-DD
 * Returns already-taken time slots for a doctor on a given date (non-cancelled)
 * so the booking UI can show real-time slot occupancy.
 */
const getBookedSlots = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;
    const normalizedDate = normalizeDateToMidnightUTC(date);

    if (!doctorId || !normalizedDate) {
      return res.status(200).json({ success: true, data: [] });
    }

    const activeBookings = await Appointment.find({
      doctorId,
      date: normalizedDate,
      status: { $ne: 'cancelled' },
    })
      .select('timeSlot -_id')
      .lean();

    return res.status(200).json({
      success: true,
      data: activeBookings.map((b) => b.timeSlot),
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  getAllAppointments,
  getBookedSlots,
  cancelAppointment,
  updateAppointmentStatus,
};
