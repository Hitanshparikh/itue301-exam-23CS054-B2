import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FlameIcon, UtensilsIcon, ShoppingBagIcon, ActivityIcon, UserIcon, LogInIcon, LogOutIcon, SparklesIcon } from './Icons';

const Navbar = () => {
  const { customer, isAuthenticated, logout, login } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!emailInput) {
      setLoginError('Please enter your email');
      return;
    }

    setIsSubmitting(true);
    setLoginError('');

    const res = await login({
      email: emailInput,
      name: nameInput || undefined,
    });

    setIsSubmitting(false);

    if (res.success) {
      setShowLoginModal(false);
      setEmailInput('');
      setNameInput('');
    } else {
      setLoginError(res.error || 'Failed to sign in');
    }
  };

  const handleDemoLogin = async () => {
    setIsSubmitting(true);
    setLoginError('');
    const res = await login({
      name: 'Hitansh',
      email: 'hitansh@quickbite.com',
      phone: '+91 98765 43210',
      address: '14 Skyline Residency, Anand, Gujarat',
    });
    setIsSubmitting(false);
    if (res.success) {
      setShowLoginModal(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <header className="navbar">
        <div className="container navbar-container">
          {/* Brand Logo */}
          <Link to="/" className="navbar-brand">
            <div className="brand-icon">
              <FlameIcon size={22} />
            </div>
            <span>Quick<span className="text-gradient">Bite</span></span>
          </Link>

          {/* Navigation Links */}
          <nav className="navbar-nav">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
              <span>Home</span>
            </NavLink>
            <NavLink to="/restaurants" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <UtensilsIcon size={16} />
              <span>Restaurants</span>
            </NavLink>
            <NavLink to="/order" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ShoppingBagIcon size={16} />
              <span>Order</span>
            </NavLink>
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ActivityIcon size={16} />
              <span>Admin</span>
            </NavLink>
          </nav>

          {/* User Auth Section */}
          <div className="nav-auth">
            {isAuthenticated ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div className="user-profile-badge">
                  <div className="avatar-circle">
                    {customer?.name ? customer.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="text-sm" style={{ fontWeight: 600 }}>
                    {customer?.name || 'Customer'}
                  </span>
                </div>
                <button className="btn btn-sm btn-outline" onClick={handleLogout} title="Logout">
                  <LogOutIcon size={15} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                className="btn btn-sm btn-primary"
                onClick={() => setShowLoginModal(true)}
              >
                <LogInIcon size={15} />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Hamburger Button */}
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div
            style={{
              padding: '1.25rem 1.75rem 1.75rem',
              backgroundColor: 'var(--bg-secondary)',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.1rem',
            }}
          >
            <NavLink
              to="/"
              className="nav-link"
              onClick={() => setMobileMenuOpen(false)}
              end
            >
              Home
            </NavLink>
            <NavLink
              to="/restaurants"
              className="nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              <UtensilsIcon size={16} />
              <span>Restaurants</span>
            </NavLink>
            <NavLink
              to="/order"
              className="nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              <ShoppingBagIcon size={16} />
              <span>Order (Protected)</span>
            </NavLink>
            <NavLink
              to="/admin"
              className="nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              <ActivityIcon size={16} />
              <span>Admin Panel</span>
            </NavLink>
          </div>
        )}
      </header>

      {/* Authentication Modal */}
      {showLoginModal && (
        <div className="modal-backdrop" onClick={() => setShowLoginModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={() => setShowLoginModal(false)}
            >
              ✕
            </button>

            <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
              <div
                style={{
                  width: '3.25rem',
                  height: '3.25rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-gradient)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  boxShadow: 'var(--shadow-glow)',
                  marginBottom: '1rem',
                }}
              >
                <FlameIcon size={24} />
              </div>
              <h2 style={{ fontSize: '1.6rem', marginBottom: '0.35rem' }}>Welcome to QuickBite</h2>
              <p className="text-muted text-sm">
                Sign in to customize dishes, order food, and track live deliveries.
              </p>
            </div>

            {loginError && (
              <div className="alert alert-error" style={{ fontSize: '0.85rem' }}>
                {loginError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit}>
              <div className="form-group">
                <label className="form-label">
                  <UserIcon size={14} /> Full Name (Optional)
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Hitansh"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <LogInIcon size={14} /> Email Address *
                </label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@example.com"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.5rem' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Signing in...' : 'Continue to QuickBite'}
              </button>

              <div
                style={{
                  textAlign: 'center',
                  margin: '1.25rem 0',
                  color: 'var(--text-muted)',
                  fontSize: '0.8rem',
                  position: 'relative',
                }}
              >
                <span>— OR USE DEMO ACCOUNT —</span>
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%', gap: '0.5rem' }}
                onClick={handleDemoLogin}
                disabled={isSubmitting}
              >
                <SparklesIcon size={16} /> Fast 1-Click Demo Login (Hitansh)
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
