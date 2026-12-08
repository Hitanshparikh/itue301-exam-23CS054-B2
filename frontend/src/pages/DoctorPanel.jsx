import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Stethoscope,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import {
  STATUS_COLOUR_MAP,
  STATUS_FLOW,
  formatDateDDMMYYYY,
  formatINR,
} from '../utils/formatters';

const NEXT_ACTION_LABEL = {
  booked: 'Check In Patient',
  'checked-in': 'Start Consultation',
  'in-consultation': 'Complete Visit',
};

/**
 * Lazy-loaded DoctorPanel (Task 2).
 * Bundled into its own JS chunk via React.lazy() + Suspense.
 * Allows doctors to advance patient visit statuses forward-only
 * (booked -> checked-in -> in-consultation -> completed) and toggle physician
 * availability (invalidating node-cache).
 */
export default function DoctorPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const loadClinicalData = useCallback(async () => {
    setLoading(true);
    try {
      const [apptRes, docRes] = await Promise.all([
        apiRequest('/api/v1/appointments', { token }),
        apiRequest('/api/v1/doctors'),
      ]);

      if (apptRes.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (apptRes.ok) {
        setAppointments(apptRes.data?.data || []);
      }
      if (docRes.ok) {
        setDoctors(docRes.data?.data || []);
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Unable to load clinic queue. Please verify the API is online.',
      });
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => {
    if (role === 'doctor') {
      loadClinicalData();
    }
  }, [role, loadClinicalData]);

  // Task 2: if the logged-in role is not doctor, redirect to /my-appointments
  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const handleAdvanceStatus = async (appointment) => {
    const idx = STATUS_FLOW.indexOf(appointment.status);
    if (idx === -1 || idx >= STATUS_FLOW.length - 1) return;

    const nextStatus = STATUS_FLOW[idx + 1];
    setBusyId(appointment._id);
    setFeedback(null);

    try {
      const res = await apiRequest(`/api/v1/appointments/${appointment._id}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: res.data?.message || 'Could not update appointment status.',
        });
        return;
      }

      const updated = res.data?.data;
      if (updated) {
        setAppointments((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
        setFeedback({
          type: 'success',
          text: res.data?.message || `Updated status to ${nextStatus}.`,
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error while updating appointment status.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleAvailability = async (doctor) => {
    setBusyId(doctor._id);
    setFeedback(null);

    try {
      const res = await apiRequest(`/api/v1/doctors/${doctor._id}`, {
        method: 'PATCH',
        token,
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: res.data?.message || 'Failed to toggle doctor availability.',
        });
        return;
      }

      const updatedDoc = res.data?.data;
      if (updatedDoc) {
        setDoctors((prev) =>
          prev.map((d) => (d._id === updatedDoc._id ? updatedDoc : d))
        );
        setFeedback({
          type: 'success',
          text: res.data?.message || 'Doctor availability updated and cache invalidated.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error while updating availability.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const countByStatus = (st) => appointments.filter((a) => a.status === st).length;

  return (
    <main className="page-container">
      {/* Dark Obsidian Clinical Command Banner */}
      <section className="editorial-banner">
        <div className="banner-row">
          <div>
            <div className="banner-eyebrow">
              <span className="banner-eyebrow-line" />
              Clinical Command Suite · Lazy-Loaded Chunk
            </div>
            <h1 className="banner-title">
              Doctor <em>Panel</em>
            </h1>
            <p className="banner-subtitle">
              Advance patients forward through each clinical stage and toggle live
              specialist availability with immediate <code className="mono">node-cache</code>{' '}
              invalidation.
            </p>
          </div>

          <button type="button" className="btn btn-champagne" onClick={loadClinicalData}>
            <RefreshCw size={15} />
            <span>Refresh Queue</span>
          </button>
        </div>

        <div className="banner-stats" aria-label="Clinical shift overview">
          <div className="banner-stat">
            <div className="banner-stat-label">Booked</div>
            <div className="banner-stat-value">{countByStatus('booked')}</div>
          </div>
          <div className="banner-stat">
            <div className="banner-stat-label">Checked-In</div>
            <div className="banner-stat-value gold">{countByStatus('checked-in')}</div>
          </div>
          <div className="banner-stat">
            <div className="banner-stat-label">In Consultation</div>
            <div className="banner-stat-value">{countByStatus('in-consultation')}</div>
          </div>
          <div className="banner-stat">
            <div className="banner-stat-label">Completed</div>
            <div className="banner-stat-value">{countByStatus('completed')}</div>
          </div>
        </div>
      </section>

      {feedback && (
        <div
          className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
          style={{ marginBottom: '22px' }}
          role="status"
        >
          {feedback.type === 'error' ? (
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          ) : (
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="loading-panel">
          <div className="spinner" />
          <div style={{ fontWeight: 600 }}>Loading clinic schedule...</div>
        </div>
      ) : (
        <div className="doctor-panel-grid">
          {/* Left: Patient Queue & Status Progression */}
          <section aria-label="Patient status updates">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <h2 className="serif" style={{ margin: 0, fontSize: '32px' }}>
                Patient Visit Progression
              </h2>
              <span className="mono" style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>
                booked → checked-in → in-consultation → completed
              </span>
            </div>

            {appointments.length === 0 ? (
              <div className="empty-state">
                <Stethoscope size={30} color="var(--forest)" />
                <h3>No appointments in queue</h3>
                <p>New patient bookings will appear here for clinical progression.</p>
              </div>
            ) : (
              <div className="queue-list">
                {appointments.map((appt) => {
                  const statusStyle =
                    STATUS_COLOUR_MAP[appt.status] || STATUS_COLOUR_MAP.booked;
                  const currentIdx = STATUS_FLOW.indexOf(appt.status);
                  const canAdvance =
                    currentIdx !== -1 && currentIdx < STATUS_FLOW.length - 1;

                  return (
                    <article key={appt._id} className="queue-card">
                      <div className="appointment-top-row">
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <span className="appointment-no">{appt.appointmentNo}</span>
                          {appt.visitType === 'video' && (
                            <span className="video-tag">
                              <Video size={11} /> VIDEO
                            </span>
                          )}
                          <span
                            className="mono"
                            style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}
                          >
                            {formatDateDDMMYYYY(appt.date)} · {appt.timeSlot}
                          </span>
                        </div>

                        <span
                          className="status-pill"
                          style={{
                            backgroundColor: statusStyle.bg,
                            color: statusStyle.text,
                            borderColor: statusStyle.border,
                          }}
                        >
                          <span
                            className={`status-dot ${statusStyle.pulse ? 'pulsing' : ''}`}
                            style={{ backgroundColor: statusStyle.dot }}
                          />
                          {statusStyle.label}
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '14px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '17px' }}>
                            {appt.patientId?.name || 'Registered Patient'}
                          </div>
                          <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
                            With <strong>{appt.doctorId?.name || 'Doctor'}</strong> (
                            {appt.doctorId?.specialization || 'Clinic'}) ·{' '}
                            <span className="mono">{formatINR(appt.fee)}</span>
                          </div>
                        </div>

                        {canAdvance && (
                          <button
                            type="button"
                            className="btn btn-primary"
                            disabled={busyId === appt._id}
                            onClick={() => handleAdvanceStatus(appt)}
                          >
                            <span>
                              {busyId === appt._id
                                ? 'Updating...'
                                : NEXT_ACTION_LABEL[appt.status]}
                            </span>
                            <ArrowRight size={15} />
                          </button>
                        )}
                      </div>

                      {/* 4-Stage Forward-Only Clinical Stepper */}
                      <div className="stepper" aria-label="Visit stage progress">
                        {STATUS_FLOW.map((stage, i) => {
                          const isCancelled = appt.status === 'cancelled';
                          const isDone = !isCancelled && i < currentIdx;
                          const isCurrent = !isCancelled && i === currentIdx;
                          return (
                            <div key={stage} className="step-segment">
                              <div
                                className={`step-bar ${
                                  isCancelled
                                    ? 'cancelled'
                                    : isDone
                                    ? 'done'
                                    : isCurrent
                                    ? 'current'
                                    : ''
                                }`}
                              />
                              <span
                                className={`step-caption ${
                                  isCurrent || isDone ? 'active' : ''
                                }`}
                              >
                                {stage}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right: Doctor Availability & Cache Invalidation */}
          <aside className="roster-toggle-card" aria-label="Doctor availability">
            <h2 className="serif" style={{ margin: '0 0 6px', fontSize: '28px' }}>
              Physician Availability
            </h2>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--ink-secondary)' }}>
              Toggling availability calls{' '}
              <code className="mono">PATCH /api/v1/doctors/:id</code> and immediately
              invalidates the <code className="mono">doctors:all</code> cache key.
            </p>

            <div>
              {doctors.map((doc) => (
                <div key={doc._id} className="roster-toggle-item">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '14px' }}>{doc.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                      {doc.specialization} ·{' '}
                      <span className="mono">{formatINR(doc.consultationFee)}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: doc.isAvailable ? 'var(--success)' : 'var(--ink-muted)',
                      }}
                    >
                      {doc.isAvailable ? 'Open' : 'Off'}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={doc.isAvailable}
                      aria-label={`Toggle availability for ${doc.name}`}
                      className={`toggle-switch ${doc.isAvailable ? 'on' : ''}`}
                      disabled={busyId === doc._id}
                      onClick={() => handleToggleAvailability(doc)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
