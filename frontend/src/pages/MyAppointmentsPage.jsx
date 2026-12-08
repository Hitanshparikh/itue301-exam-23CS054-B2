import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CalendarPlus,
  Filter,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { APPOINTMENT_STATUSES, getTimeGreeting } from '../utils/formatters';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  // Required 3 API states (Task 2)
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Two combinable client-side filters (Task 2) — no extra API call
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  // Cancellation UX feedback
  const [cancellingNo, setCancellingNo] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await apiRequest('/api/v1/appointments/my', {
        method: 'GET',
        token,
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!res.ok) {
        setError(true);
        return;
      }

      setAppointments(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => {
    if (role !== 'doctor') {
      fetchAppointments();
    }
  }, [role, fetchAppointments]);

  // Doctors belong in /doctor workspace rather than patient-only /my-appointments
  if (role === 'doctor') {
    return <Navigate to="/doctor" replace />;
  }

  /**
   * Task 1 & 2 integration:
   * AppointmentCard invokes onCancel(appointmentNo).
   * We resolve its MongoDB _id, call PATCH /api/v1/appointments/:id/cancel,
   * and update ONLY that appointment in state from the response (no full re-fetch).
   */
  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    setCancellingNo(appointmentNo);
    setActionFeedback(null);

    try {
      const res = await apiRequest(`/api/v1/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!res.ok) {
        setActionFeedback({
          type: 'error',
          text: res.data?.message || 'Unable to cancel this appointment.',
        });
        return;
      }

      const updatedAppointment = res.data?.data;
      if (updatedAppointment) {
        setAppointments((prev) =>
          prev.map((item) =>
            item._id === updatedAppointment._id ? updatedAppointment : item
          )
        );
        setActionFeedback({
          type: 'success',
          text: `Appointment ${appointmentNo} has been cancelled. The slot is immediately freed for other patients.`,
        });
      }
    } catch {
      setActionFeedback({
        type: 'error',
        text: 'Network error while cancelling appointment. Please try again.',
      });
    } finally {
      setCancellingNo(null);
    }
  };

  // Client-side combined filtering (Task 2)
  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  // Derived KPI counts
  const bookedCount = appointments.filter((a) => a.status === 'booked').length;
  const activeVisitCount = appointments.filter(
    (a) => a.status === 'checked-in' || a.status === 'in-consultation'
  ).length;
  const videoCount = appointments.filter((a) => a.visitType === 'video').length;

  const hasActiveFilter = statusFilter !== 'All' || visitTypeFilter !== 'All';
  const firstName = (user?.name || 'Patient').split(' ')[0];

  return (
    <main className="page-container">
      {/* Dramatic Dark Obsidian Editorial Banner with Live Stats */}
      <section className="editorial-banner">
        <div className="banner-row">
          <div>
            <div className="banner-eyebrow">
              <span className="banner-eyebrow-line" />
              Patient Visit Ledger
            </div>
            <h1 className="banner-title">
              {getTimeGreeting()}, <em>{firstName}</em>
            </h1>
            <p className="banner-subtitle">
              Track your upcoming clinic and video consultations, filter instantly by
              status or format, and manage your reservations in one place.
            </p>
          </div>

          <Link to="/book" className="btn btn-champagne btn-lg">
            <CalendarPlus size={16} />
            <span>Book New Visit</span>
          </Link>
        </div>

        <div className="banner-stats" aria-label="Appointment summary">
          <div className="banner-stat">
            <div className="banner-stat-label">Total Visits</div>
            <div className="banner-stat-value">{appointments.length}</div>
          </div>
          <div className="banner-stat">
            <div className="banner-stat-label">Upcoming Booked</div>
            <div className="banner-stat-value gold">{bookedCount}</div>
          </div>
          <div className="banner-stat">
            <div className="banner-stat-label">In Clinic Now</div>
            <div className="banner-stat-value">{activeVisitCount}</div>
          </div>
          <div className="banner-stat">
            <div className="banner-stat-label">Video Visits</div>
            <div className="banner-stat-value">{videoCount}</div>
          </div>
        </div>
      </section>

      {/* Client-side Filter Bar */}
      <section className="filter-toolbar" aria-label="Filter appointments">
        <div className="filter-controls">
          <div className="filter-field">
            <label htmlFor="status-filter">Status Filter</label>
            <select
              id="status-filter"
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {APPOINTMENT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="visit-type-filter">Visit Type</label>
            <select
              id="visit-type-filter"
              className="form-select"
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              <option value="All">All Visit Types</option>
              <option value="in-person">in-person</option>
              <option value="video">video</option>
            </select>
          </div>
        </div>

        <div className="filter-meta">
          <Filter size={14} color="var(--ink-muted)" />
          <span>
            Showing <strong className="mono">{filteredAppointments.length}</strong> of{' '}
            <strong className="mono">{appointments.length}</strong> visits
          </span>

          {hasActiveFilter && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setStatusFilter('All');
                setVisitTypeFilter('All');
              }}
            >
              <RotateCcw size={13} />
              Reset
            </button>
          )}
        </div>
      </section>

      {actionFeedback && (
        <div
          className={`alert ${
            actionFeedback.type === 'error' ? 'alert-error' : 'alert-success'
          }`}
          style={{ marginBottom: '22px' }}
          role="status"
        >
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{actionFeedback.text}</span>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="loading-panel" role="status" aria-live="polite">
          <div className="spinner" />
          <div style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
            Loading your appointments...
          </div>
          <div style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
            Retrieving your latest consultations from MediSlot
          </div>
        </div>
      )}

      {/* Error State (Task 2 exact copy) */}
      {!loading && error && (
        <div className="empty-state" role="alert">
          <AlertCircle size={32} color="var(--danger)" />
          <h3>Unable to load your appointments. Please try again.</h3>
          <p>
            Please ensure the MediSlot API is reachable and try refreshing your visit
            ledger.
          </p>
          <button type="button" className="btn btn-primary" onClick={fetchAppointments}>
            <RefreshCw size={15} />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Empty States */}
      {!loading && !error && appointments.length === 0 && (
        <div className="empty-state">
          <h3>No appointments booked yet</h3>
          <p>
            Reserve a morning consultation slot with any available specialist to see your
            visit pass here.
          </p>
          <Link to="/book" className="btn btn-primary">
            <CalendarPlus size={16} />
            <span>Book Your First Visit</span>
          </Link>
        </div>
      )}

      {!loading && !error && appointments.length > 0 && filteredAppointments.length === 0 && (
        <div className="empty-state">
          <h3>No matching appointments</h3>
          <p>
            No visits match status <strong>{statusFilter}</strong> and visit type{' '}
            <strong>{visitTypeFilter}</strong>.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setStatusFilter('All');
              setVisitTypeFilter('All');
            }}
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Appointment Cards Grid */}
      {!loading && !error && filteredAppointments.length > 0 && (
        <section className="appointments-grid" aria-label="Your appointments list">
          {filteredAppointments.map((appt, idx) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              index={idx}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Assigned Specialist'}
              specialization={appt.doctorId?.specialization}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
              isCancelling={cancellingNo === appt.appointmentNo}
            />
          ))}
        </section>
      )}
    </main>
  );
}
