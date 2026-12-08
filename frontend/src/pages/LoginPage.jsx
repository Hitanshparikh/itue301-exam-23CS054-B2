import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Stethoscope,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { formatINR } from '../utils/formatters';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Live specialist directory preview from GET /api/v1/doctors
  const [doctors, setDoctors] = useState([]);
  const [cacheHeader, setCacheHeader] = useState(null);

  useEffect(() => {
    if (token) {
      navigate(role === 'doctor' ? '/doctor' : '/my-appointments', {
        replace: true,
      });
    }
  }, [token, role, navigate]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest('/api/v1/doctors');
        if (active && res.ok && Array.isArray(res.data?.data)) {
          setDoctors(res.data.data);
          setCacheHeader(res.cacheHeader);
        }
      } catch {
        // Handled cleanly in roster preview
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
    if (nextMode === 'register') {
      setEmail('');
      setPassword('');
    }
  };

  const fillDemo = (accountType) => {
    setMode('login');
    setError('');
    setSuccessMsg('');
    if (accountType === 'patient') {
      setEmail('patient@medislot.in');
      setPassword('Patient@123');
    } else {
      setEmail('doctor@medislot.in');
      setPassword('Doctor@123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const endpoint =
        mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), phone: phone.trim(), password };

      const res = await apiRequest(endpoint, {
        method: 'POST',
        body: payload,
      });

      if (!res.ok) {
        setError(res.data?.message || 'Authentication failed. Please check your credentials.');
        return;
      }

      const { token: jwtToken, user } = res.data;
      login({ user, token: jwtToken, role: user.role });

      if (mode === 'register') {
        setSuccessMsg('Patient profile created. Entering MediSlot...');
      }

      navigate(user.role === 'doctor' ? '/doctor' : '/my-appointments', {
        replace: true,
      });
    } catch {
      setError('Unable to reach MediSlot API. Please ensure the backend server is running.');
    } finally {
      setSubmitting(false);
    }
  };

  const availableCount = doctors.filter((d) => d.isAvailable).length;

  return (
    <main className="auth-stage">
      {/* Left: Dramatic Dark Obsidian Botanical Atelier */}
      <section className="auth-atelier">
        <div className="auth-atelier-glow" aria-hidden="true" />

        <div>
          <div className="banner-eyebrow">
            <span className="banner-eyebrow-line" />
            MediSlot Multi-Speciality Clinic
          </div>

          <h1 className="atelier-hero-title">
            Unhurried care, <em>precisely</em> scheduled.
          </h1>

          <p className="atelier-lead">
            Reserve conflict-free morning slots with our senior specialists, enjoy an
            automatic 20% telehealth reduction on video consultations, and follow every
            visit stage from check-in to completion in real time.
          </p>
        </div>

        <div className="atelier-metrics">
          <div className="atelier-metric">
            <div className="atelier-metric-label">Morning OPD</div>
            <div className="atelier-metric-value mono">09:00 – 12:30</div>
          </div>
          <div className="atelier-metric">
            <div className="atelier-metric-label">Slot Precision</div>
            <div className="atelier-metric-value">Zero Double-Book</div>
          </div>
          <div className="atelier-metric">
            <div className="atelier-metric-label">Video Rebate</div>
            <div className="atelier-metric-value">20% Telehealth Off</div>
          </div>
        </div>

        <div className="dark-roster">
          <div className="dark-roster-head">
            <span className="dark-roster-title">
              Live Physician Roster · {availableCount} Available Today
            </span>
            {cacheHeader && (
              <span
                className={`cache-chip ${cacheHeader === 'HIT' ? 'hit' : ''}`}
                title="Served via Express node-cache (60s TTL)"
              >
                X-Cache: {cacheHeader}
              </span>
            )}
          </div>

          {doctors.length === 0 ? (
            <div style={{ fontSize: '13px', color: 'rgba(246,243,236,0.58)', padding: '8px 0' }}>
              Connecting to MediSlot specialist roster...
            </div>
          ) : (
            <div className="dark-roster-grid">
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  className={`dark-roster-item ${doc.isAvailable ? '' : 'unavailable'}`}
                >
                  <div>
                    <div className="dark-doc-name">{doc.name}</div>
                    <div className="dark-doc-sub">
                      {doc.specialization} ·{' '}
                      <span className="mono">{formatINR(doc.consultationFee)}</span>
                    </div>
                  </div>
                  <span
                    className={`avail-dot ${doc.isAvailable ? '' : 'off'}`}
                    title={doc.isAvailable ? 'Available today' : 'Currently unavailable'}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Right: Tactile Ivory Authentication Card */}
      <section className="auth-panel" aria-label="Account access">
        <div className="segmented-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`segmented-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`segmented-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            New Patient
          </button>
        </div>

        <div style={{ marginBottom: '22px' }}>
          <h2 className="serif" style={{ margin: 0, fontSize: '36px', lineHeight: 1.05 }}>
            {mode === 'login' ? 'Welcome back' : 'Create patient profile'}
          </h2>
          <p style={{ margin: '7px 0 0', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
            {mode === 'login'
              ? 'Access your patient dossier or doctor clinical workspace.'
              : 'Register once for instant slot booking and automated SMS reminders.'}
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: '16px' }}>
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success" style={{ marginBottom: '16px' }}>
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{successMsg}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-name" className="form-label">
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <User
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '13px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-muted)',
                  }}
                />
                <input
                  id="auth-name"
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  placeholder="e.g. Priya Patel"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email" className="form-label">
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={15}
                style={{
                  position: 'absolute',
                  left: '13px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--ink-muted)',
                }}
              />
              <input
                id="auth-email"
                type="email"
                className="form-input"
                style={{ paddingLeft: '38px' }}
                placeholder="name@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-phone" className="form-label">
                Mobile Number (10 digits)
              </label>
              <div style={{ position: 'relative' }}>
                <Phone
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '13px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-muted)',
                  }}
                />
                <input
                  id="auth-phone"
                  type="tel"
                  className="form-input mono"
                  style={{ paddingLeft: '38px' }}
                  placeholder="9876543210"
                  pattern="\d{10}"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-password" className="form-label">
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={15}
                style={{
                  position: 'absolute',
                  left: '13px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--ink-muted)',
                }}
              />
              <input
                id="auth-password"
                type="password"
                className="form-input"
                style={{ paddingLeft: '38px' }}
                placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-full"
            disabled={submitting}
            style={{ marginTop: '6px' }}
          >
            <span>
              {submitting
                ? 'Authenticating...'
                : mode === 'login'
                ? 'Continue to MediSlot'
                : 'Create Patient Account'}
            </span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="demo-box">
          <div className="demo-title">One-Click Demo Access</div>
          <div className="demo-actions">
            <button
              type="button"
              className="demo-pill"
              onClick={() => fillDemo('patient')}
            >
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={14} color="var(--forest)" />
                Patient Portal
              </strong>
              <span>patient@medislot.in</span>
            </button>
            <button
              type="button"
              className="demo-pill"
              onClick={() => fillDemo('doctor')}
            >
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Stethoscope size={14} color="var(--forest)" />
                Doctor Panel
              </strong>
              <span>doctor@medislot.in</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
