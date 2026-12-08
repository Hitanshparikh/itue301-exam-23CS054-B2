import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CalendarPlus, ClipboardList, Stethoscope, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const isActive = (path) => location.pathname === path;

  const initials = (user?.name || 'MS')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'}
          className="brand-link"
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 4v16M4 12h16"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="brand-text">
            <span className="brand-name">MediSlot</span>
            <span className="brand-sub">Private Clinical Atelier</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          {!token && (
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              <LogIn size={14} />
              <span>Portal Access</span>
            </Link>
          )}

          {token && role !== 'doctor' && (
            <>
              <Link to="/book" className={`nav-link ${isActive('/book') ? 'active' : ''}`}>
                <CalendarPlus size={14} />
                <span>Book Visit</span>
              </Link>

              <Link
                to="/my-appointments"
                className={`nav-link ${isActive('/my-appointments') ? 'active' : ''}`}
              >
                <ClipboardList size={14} />
                <span>My Appointments</span>
              </Link>
            </>
          )}

          {token && role === 'doctor' && (
            <Link
              to="/doctor"
              className={`nav-link ${isActive('/doctor') ? 'active' : ''}`}
            >
              <Stethoscope size={14} />
              <span>Doctor Panel</span>
            </Link>
          )}
        </nav>

        <div className="nav-user-area">
          {token ? (
            <>
              <div className="user-chip" title={user?.email || ''}>
                <span className="user-avatar">{initials}</span>
                <span className="user-meta">
                  <span className="user-name">{user?.name || 'Account'}</span>
                  <span className={`role-pill ${role === 'doctor' ? 'doctor' : ''}`}>
                    {role || 'patient'}
                  </span>
                </span>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleLogout}
                title="Sign out"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <span className="live-pill">
              <span className="live-dot" aria-hidden="true" />
              OPD 09:00 – 12:30
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
