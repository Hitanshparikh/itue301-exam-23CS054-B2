export const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export const APPOINTMENT_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

export const STATUS_FLOW = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
];

/**
 * Colour-map object for AppointmentCard status pills (Task 1).
 * blue = booked, teal = checked-in, orange = in-consultation,
 * green = completed, grey = cancelled
 */
export const STATUS_COLOUR_MAP = {
  booked: {
    label: 'Booked',
    bg: '#EFF6FF',
    text: '#1D4ED8',
    border: '#BFDBFE',
    dot: '#2563EB',
    accent: '#2563EB',
    pulse: false,
  },
  'checked-in': {
    label: 'Checked-In',
    bg: '#ECFEFF',
    text: '#0F766E',
    border: '#99F6E4',
    dot: '#0D9488',
    accent: '#0D9488',
    pulse: true,
  },
  'in-consultation': {
    label: 'In Consultation',
    bg: '#FFF7ED',
    text: '#C2410C',
    border: '#FED7AA',
    dot: '#EA580C',
    accent: '#EA580C',
    pulse: true,
  },
  completed: {
    label: 'Completed',
    bg: '#F0FDF4',
    text: '#15803D',
    border: '#BBF7D0',
    dot: '#16A34A',
    accent: '#16A34A',
    pulse: false,
  },
  cancelled: {
    label: 'Cancelled',
    bg: '#F5F5F4',
    text: '#57534E',
    border: '#D6D3D1',
    dot: '#78716C',
    accent: '#A8A29E',
    pulse: false,
  },
};

/**
 * Curated architectural accent palette per medical department
 */
export const SPECIALTY_TONES = {
  Cardiology: { bg: '#FDF2F0', ink: '#9A3412', border: '#F5CFC4' },
  'General Medicine': { bg: '#EBF3EE', ink: '#12372A', border: '#C1D9CC' },
  Dermatology: { bg: '#F2F5EC', ink: '#3F6212', border: '#D2E0BC' },
  Orthopaedics: { bg: '#FEF6E7', ink: '#92400E', border: '#F3D8A8' },
  Paediatrics: { bg: '#EDF6F8', ink: '#115E59', border: '#BCE0E4' },
  Neurology: { bg: '#F1F2F8', ink: '#3730A3', border: '#CFD2EB' },
};

export function getSpecialtyTone(spec = '') {
  return (
    SPECIALTY_TONES[spec] || {
      bg: '#EBF3EE',
      ink: '#12372A',
      border: '#C1D9CC',
    }
  );
}

/**
 * Formats an ISO date string or Date object strictly as DD/MM/YYYY (UTC-safe).
 */
export function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function getTodayInputDate() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '₹—';
  }
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function getDoctorInitials(name = '') {
  const cleaned = name.replace(/^Dr\.?\s*/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
