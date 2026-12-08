import { Video, Calendar, Clock, Building2, XCircle } from 'lucide-react';
import {
  STATUS_COLOUR_MAP,
  formatDateDDMMYYYY,
  formatINR,
} from '../utils/formatters';

/**
 * Reusable, purely presentational AppointmentCard component (Task 1).
 * Accepts props: appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel
 * Never calls the API itself; delegates cancellation via onCancel(appointmentNo).
 */
export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  specialization,
  isCancelling = false,
  index = 0,
}) {
  const statusStyle = STATUS_COLOUR_MAP[status] || STATUS_COLOUR_MAP.booked;
  const formattedDate = formatDateDDMMYYYY(date);
  const isVideo = visitType === 'video';
  const canCancel = status === 'booked' && typeof onCancel === 'function';

  return (
    <article
      className="appointment-card"
      data-status={status}
      style={{ animationDelay: `${Math.min(index * 55, 320)}ms` }}
    >
      <div
        className="appointment-accent-bar"
        style={{ backgroundColor: statusStyle.accent }}
        aria-hidden="true"
      />

      <div className="appointment-card-body">
        <div className="appointment-top-row">
          <span className="appointment-no">{appointmentNo}</span>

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
              aria-hidden="true"
            />
            {statusStyle.label}
          </span>
        </div>

        <div className="appointment-doctor-block">
          <div>
            <h3 className="appointment-doctor-name">{doctorName}</h3>
            {specialization && (
              <div className="appointment-doctor-spec">{specialization}</div>
            )}
          </div>

          {isVideo && (
            <span className="video-tag" title="Telehealth Video Consultation">
              <Video size={12} />
              VIDEO
            </span>
          )}
        </div>

        <div className="appointment-meta-grid">
          <div>
            <div className="meta-cell-label">Date</div>
            <div
              className="meta-cell-value mono"
              style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
            >
              <Calendar size={13} color="var(--ink-muted)" />
              {formattedDate}
            </div>
          </div>

          <div>
            <div className="meta-cell-label">Slot</div>
            <div
              className="meta-cell-value mono"
              style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
            >
              <Clock size={13} color="var(--ink-muted)" />
              {timeSlot}
            </div>
          </div>

          <div>
            <div className="meta-cell-label">Visit Type</div>
            <div
              className="meta-cell-value"
              style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
            >
              {isVideo ? (
                <Video size={13} color="var(--forest)" />
              ) : (
                <Building2 size={13} color="var(--ink-muted)" />
              )}
              <span>{visitType === 'in-person' ? 'In-Person' : 'Video'}</span>
            </div>
          </div>
        </div>

        <div className="appointment-footer">
          <div className="fee-block">
            <span className="fee-caption">Consultation Fee</span>
            <span className="fee-value">{formatINR(fee)}</span>
          </div>

          {canCancel && (
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={() => onCancel(appointmentNo)}
              disabled={isCancelling}
            >
              <XCircle size={14} />
              <span>{isCancelling ? 'Cancelling...' : 'Cancel'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
