const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const VISIT_TYPES = ['in-person', 'video'];

const APPOINTMENT_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

/**
 * Forward-only clinical workflow order for doctor status updates.
 * Any backward, same-state, or skipped transition is rejected with HTTP 400.
 */
const STATUS_TRANSITION_ORDER = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
];

/**
 * Computes consultation fee on the server according to the MediSlot rule:
 * - in-person: 100% of doctor's consultationFee
 * - video: 80% of doctor's consultationFee, rounded to the nearest rupee
 */
const calculatePayableFee = (consultationFee, visitType = 'in-person') => {
  if (visitType === 'video') {
    return Math.round(consultationFee * 0.8);
  }
  return Math.round(consultationFee);
};

/**
 * Normalizes a date string (YYYY-MM-DD or ISO) to midnight UTC (00:00:00.000Z)
 * so two bookings for the same calendar day compare equal in MongoDB queries.
 */
const normalizeDateToMidnightUTC = (dateInput) => {
  if (!dateInput) return null;

  // Handle YYYY-MM-DD directly to avoid timezone drift
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    const [year, month, day] = dateInput.trim().split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      return null;
    }
    return parsed;
  }

  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
};

/**
 * Returns today's calendar date at midnight UTC for past-date validation.
 */
const getTodayMidnightUTC = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0));
};

module.exports = {
  ALLOWED_TIME_SLOTS,
  VISIT_TYPES,
  APPOINTMENT_STATUSES,
  STATUS_TRANSITION_ORDER,
  calculatePayableFee,
  normalizeDateToMidnightUTC,
  getTodayMidnightUTC,
};
