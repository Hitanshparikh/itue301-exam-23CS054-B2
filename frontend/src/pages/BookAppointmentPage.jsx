import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import {
  ALLOWED_TIME_SLOTS,
  formatDateDDMMYYYY,
  formatINR,
  getDoctorInitials,
  getSpecialtyTone,
  getTodayInputDate,
} from '../utils/formatters';

export default function BookAppointmentPage() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  // Specialists fetched from GET /api/v1/doctors
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  // Controlled form inputs (Task 1)
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayInputDate());
  const [timeSlot, setTimeSlot] = useState('09:30');
  const [visitType, setVisitType] = useState('in-person');

  // Live slot occupancy indicator for the selected doctor + date
  const [bookedSlots, setBookedSlots] = useState([]);

  // Submission feedback
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedResult, setBookedResult] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorsError('');
      try {
        const res = await apiRequest('/api/v1/doctors');
        if (!active) return;

        if (!res.ok) {
          setDoctorsError('Unable to load specialists right now. Please refresh.');
          return;
        }

        const list = res.data?.data || [];
        setDoctors(list);

        const firstAvailable = list.find((d) => d.isAvailable);
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch {
        if (active) {
          setDoctorsError('Unable to reach the server to load specialists.');
        }
      } finally {
        if (active) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Fetch already-booked slots whenever doctorId or date changes
  useEffect(() => {
    if (!doctorId || !date || !token) {
      setBookedSlots([]);
      return;
    }

    let active = true;
    (async () => {
      try {
        const res = await apiRequest(
          `/api/v1/appointments/booked-slots?doctorId=${encodeURIComponent(
            doctorId
          )}&date=${encodeURIComponent(date)}`,
          { token }
        );
        if (active && res.ok && Array.isArray(res.data?.data)) {
          setBookedSlots(res.data.data);
        }
      } catch {
        // Non-critical visual indicator
      }
    })();

    return () => {
      active = false;
    };
  }, [doctorId, date, token, bookedResult]);

  /**
   * Task 1 requirement: Payable fee MUST be derived during render from the
   * selected doctor and visit type — NOT stored in a separate useState variable.
   */
  const selectedDoctor = doctors.find((d) => d._id === doctorId) || null;
  const baseFee = selectedDoctor ? selectedDoctor.consultationFee : null;
  const payableFee =
    baseFee !== null
      ? visitType === 'video'
        ? Math.round(baseFee * 0.8)
        : baseFee
      : null;
  const savings =
    baseFee !== null && payableFee !== null ? baseFee - payableFee : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setBookedResult(null);

    if (!doctorId) {
      setSubmitError('Please select a specialist before confirming.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/v1/appointments', {
        method: 'POST',
        token,
        body: {
          doctorId,
          date,
          timeSlot,
          visitType,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!res.ok) {
        setSubmitError(
          res.data?.message || 'Could not book this appointment. Please try another slot.'
        );
        return;
      }

      setBookedResult(res.data?.data || null);
    } catch {
      setSubmitError('Network error while booking appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-container">
      {/* Dark Obsidian Editorial Header */}
      <section className="editorial-banner">
        <div className="banner-row">
          <div>
            <div className="banner-eyebrow">
              <span className="banner-eyebrow-line" />
              Appointment Atelier
            </div>
            <h1 className="banner-title">
              Reserve your <em>consultation</em>
            </h1>
            <p className="banner-subtitle">
              Choose your specialist, morning time slot, and visit format. Video visits
              receive an instant 20% telehealth reduction, verified server-side.
            </p>
          </div>

          <Link to="/my-appointments" className="btn btn-dark-ghost">
            <span>View My Appointments</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {role !== 'patient' && (
        <div className="alert alert-info" style={{ marginBottom: '22px' }}>
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            You are signed in as <strong>{role}</strong>. Booking appointments via{' '}
            <code className="mono">POST /api/v1/appointments</code> requires a{' '}
            <strong>patient</strong> account.
          </span>
        </div>
      )}

      <form className="booking-layout" onSubmit={handleSubmit}>
        {/* Left Column: 3-Step Controlled Form */}
        <div>
          {/* Step 01: Specialist */}
          <section className="booking-section">
            <div className="step-heading">
              <div className="step-heading-left">
                <span className="step-num">01</span>
                <h2 className="step-title">Select Specialist</h2>
              </div>
              <span className="mono" style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                {doctors.filter((d) => d.isAvailable).length} open today
              </span>
            </div>

            {doctorsError && (
              <div className="alert alert-error" style={{ marginBottom: '14px' }}>
                <AlertCircle size={16} />
                <span>{doctorsError}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="doctor-select" className="form-label">
                Physician Directory
              </label>
              <select
                id="doctor-select"
                className="form-select"
                value={doctorId}
                onChange={(e) => {
                  setDoctorId(e.target.value);
                  setSubmitError('');
                  setBookedResult(null);
                }}
                disabled={loadingDoctors}
                required
              >
                <option value="">
                  {loadingDoctors ? 'Loading specialists...' : 'Choose a doctor'}
                </option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                    {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            {!loadingDoctors && doctors.length > 0 && (
              <div className="doctor-grid" role="group" aria-label="Choose a specialist">
                {doctors.map((doc) => {
                  const isSelected = doc._id === doctorId;
                  const tone = getSpecialtyTone(doc.specialization);
                  return (
                    <button
                      key={doc._id}
                      type="button"
                      disabled={!doc.isAvailable}
                      className={`doctor-card ${isSelected ? 'selected' : ''} ${
                        !doc.isAvailable ? 'unavailable' : ''
                      }`}
                      onClick={() => {
                        setDoctorId(doc._id);
                        setSubmitError('');
                        setBookedResult(null);
                      }}
                    >
                      <span
                        className="doctor-monogram"
                        style={{
                          backgroundColor: tone.bg,
                          color: tone.ink,
                          borderColor: tone.border,
                        }}
                      >
                        {getDoctorInitials(doc.name)}
                      </span>

                      <span className="doctor-card-info">
                        <div className="doctor-card-name">{doc.name}</div>
                        <div className="doctor-card-spec">{doc.specialization}</div>
                        <div className="doctor-card-footer">
                          <span className="doctor-fee-tag">
                            {formatINR(doc.consultationFee)}
                          </span>
                          {doc.isAvailable ? (
                            <span className="doctor-video-hint">
                              Video {formatINR(Math.round(doc.consultationFee * 0.8))}
                            </span>
                          ) : (
                            <span className="unavail-pill">Unavailable</span>
                          )}
                        </div>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Step 02: Date & Time Slot */}
          <section className="booking-section">
            <div className="step-heading">
              <div className="step-heading-left">
                <span className="step-num">02</span>
                <h2 className="step-title">Date &amp; Morning Slot</h2>
              </div>
              {bookedSlots.length > 0 && (
                <span className="mono" style={{ fontSize: '11.5px', color: 'var(--terracotta)' }}>
                  {bookedSlots.length} slot{bookedSlots.length > 1 ? 's' : ''} already reserved
                </span>
              )}
            </div>

            <div className="form-group" style={{ maxWidth: '280px', marginBottom: '18px' }}>
              <label htmlFor="appointment-date" className="form-label">
                Appointment Date
              </label>
              <input
                id="appointment-date"
                type="date"
                className="form-input mono"
                min={getTodayInputDate()}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setSubmitError('');
                  setBookedResult(null);
                }}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeslot-select" className="form-label">
                Clinic Time Slot (09:00 – 12:30)
              </label>
              <select
                id="timeslot-select"
                className="form-select mono"
                style={{ maxWidth: '280px', marginBottom: '6px' }}
                value={timeSlot}
                onChange={(e) => {
                  setTimeSlot(e.target.value);
                  setSubmitError('');
                  setBookedResult(null);
                }}
              >
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot} {slot.startsWith('12') ? 'PM' : 'AM'}
                    {bookedSlots.includes(slot) ? ' (Already Booked)' : ''}
                  </option>
                ))}
              </select>

              <div className="slot-grid">
                {ALLOWED_TIME_SLOTS.map((slot) => {
                  const isTaken = bookedSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      className={`slot-btn ${timeSlot === slot ? 'selected' : ''} ${
                        isTaken ? 'taken' : ''
                      }`}
                      onClick={() => {
                        setTimeSlot(slot);
                        setSubmitError('');
                        setBookedResult(null);
                      }}
                    >
                      <span>{slot}</span>
                      <span className="slot-sub">
                        {isTaken ? 'Booked' : slot.startsWith('12') ? 'Noon' : 'Morning'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Step 03: Visit Format */}
          <section className="booking-section" style={{ marginBottom: 0 }}>
            <div className="step-heading">
              <div className="step-heading-left">
                <span className="step-num">03</span>
                <h2 className="step-title">Consultation Format</h2>
              </div>
            </div>

            <div className="visit-type-grid" role="radiogroup" aria-label="Visit type">
              <button
                type="button"
                role="radio"
                aria-checked={visitType === 'in-person'}
                className={`visit-option ${visitType === 'in-person' ? 'selected' : ''}`}
                onClick={() => {
                  setVisitType('in-person');
                  setSubmitError('');
                }}
              >
                <div className="visit-option-top">
                  <span className="visit-option-title">
                    <Building2 size={17} color="var(--forest)" />
                    In-Person Clinic
                  </span>
                  <span className="mono" style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                    100% fee
                  </span>
                </div>
                <span className="visit-option-desc">
                  Arrive at MediSlot reception 10 minutes before your slot for smooth check-in.
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={visitType === 'video'}
                className={`visit-option ${visitType === 'video' ? 'selected' : ''}`}
                onClick={() => {
                  setVisitType('video');
                  setSubmitError('');
                }}
              >
                <div className="visit-option-top">
                  <span className="visit-option-title">
                    <Video size={17} color="var(--forest)" />
                    Video Consultation
                  </span>
                  <span className="discount-chip">Save 20%</span>
                </div>
                <span className="visit-option-desc">
                  Encrypted private video consultation billed at 80% of the specialist’s fee.
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Luxury Notched Appointment Pass */}
        <aside className="dossier-card" aria-label="Booking summary">
          <div className="dossier-head">
            <div className="dossier-eyebrow">MediSlot Boarding Pass</div>
            <h2 className="dossier-title">Visit Dossier</h2>
          </div>

          <div className="ticket-perforation" aria-hidden="true">
            <div className="ticket-perforation-line" />
          </div>

          <div className="dossier-body">
            <div className="dossier-rows">
              <div className="dossier-row">
                <span className="dossier-row-label">Specialist</span>
                <span className="dossier-row-value">
                  {selectedDoctor ? selectedDoctor.name : 'Not selected'}
                </span>
              </div>

              <div className="dossier-row">
                <span className="dossier-row-label">Department</span>
                <span className="dossier-row-value">
                  {selectedDoctor ? selectedDoctor.specialization : '—'}
                </span>
              </div>

              <div className="dossier-row">
                <span className="dossier-row-label">Date</span>
                <span
                  className="dossier-row-value mono"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Calendar size={13} color="var(--ink-muted)" />
                  {date ? formatDateDDMMYYYY(`${date}T00:00:00.000Z`) : '—'}
                </span>
              </div>

              <div className="dossier-row">
                <span className="dossier-row-label">Time Slot</span>
                <span
                  className="dossier-row-value mono"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Clock size={13} color="var(--ink-muted)" />
                  {timeSlot}
                </span>
              </div>

              <div className="dossier-row">
                <span className="dossier-row-label">Format</span>
                <span className="dossier-row-value">
                  {visitType === 'video' ? 'Video (Telehealth)' : 'In-Person Clinic'}
                </span>
              </div>

              {baseFee !== null && (
                <>
                  <div style={{ borderTop: '1px dashed var(--border-strong)', margin: '4px 0' }} />
                  <div className="dossier-row">
                    <span className="dossier-row-label">Standard Fee</span>
                    <span className="dossier-row-value mono">{formatINR(baseFee)}</span>
                  </div>
                  {savings > 0 && (
                    <div className="dossier-row">
                      <span className="dossier-row-label">Telehealth Rebate (20%)</span>
                      <span
                        className="dossier-row-value mono"
                        style={{ color: 'var(--terracotta)' }}
                      >
                        − {formatINR(savings)}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Live Derived Payable Fee (Task 1 exact text) */}
            <div className="payable-banner" aria-live="polite">
              <div>
                <div className="payable-label">
                  Payable fee: {payableFee !== null ? `₹${payableFee}` : '₹—'}
                </div>
                <div className="payable-sub">
                  {visitType === 'video'
                    ? '80% telehealth rate · verified on server'
                    : 'Standard consultation rate'}
                </div>
              </div>
              <span className="payable-amount">
                {payableFee !== null ? `₹${payableFee}` : '₹—'}
              </span>
            </div>

            {submitError && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{submitError}</span>
              </div>
            )}

            {bookedResult && (
              <div className="confirmation-ticket" role="status">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: '#15803d',
                    fontWeight: 700,
                  }}
                >
                  <CheckCircle2 size={18} />
                  <span>Slot Reserved &amp; Confirmed</span>
                </div>
                <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                  Appointment Reference Number:
                </div>
                <div className="confirmation-no">{bookedResult.appointmentNo}</div>
                <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                  Server-verified fee:{' '}
                  <strong className="mono">{formatINR(bookedResult.fee)}</strong> · SMS
                  reminder queued asynchronously.
                </div>
                <Link
                  to="/my-appointments"
                  className="btn btn-primary"
                  style={{ marginTop: '4px' }}
                >
                  <span>View in My Appointments</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-full"
              disabled={submitting || !doctorId || loadingDoctors}
            >
              <Sparkles size={16} />
              <span>{submitting ? 'Reserving Slot...' : 'Confirm Appointment'}</span>
            </button>
          </div>
        </aside>
      </form>
    </main>
  );
}
