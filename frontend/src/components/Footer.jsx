import React from 'react';
import { Link } from 'react-router-dom';
import { FlameIcon, UtensilsIcon, ShieldCheckIcon, TruckIcon } from './Icons';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand Col */}
          <div>
            <Link to="/" className="navbar-brand" style={{ display: 'inline-flex' }}>
              <div className="brand-icon">
                <FlameIcon size={22} />
              </div>
              <span>Quick<span className="text-gradient">Bite</span></span>
            </Link>
            <p className="footer-brand-p">
              Ultra-fast gourmet food delivery platform designed for high performance, intuitive ordering workflows, and authentic flavors.
            </p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <TruckIcon size={14} className="text-gradient" />
                <span>30 Min Delivery</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <ShieldCheckIcon size={14} className="text-gradient" />
                <span>Verified Kitchens</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4>Platform</h4>
            <ul className="footer-links">
              <li><Link to="/">Home Overview</Link></li>
              <li><Link to="/restaurants">Browse Kitchens</Link></li>
              <li><Link to="/order">Custom Order</Link></li>
              <li><Link to="/admin">Admin Console</Link></li>
            </ul>
          </div>

          {/* Cuisines */}
          <div className="footer-col">
            <h4>Cuisines</h4>
            <ul className="footer-links">
              <li><Link to="/restaurants">North Indian</Link></li>
              <li><Link to="/restaurants">Artisan Italian</Link></li>
              <li><Link to="/restaurants">Japanese Ramen</Link></li>
              <li><Link to="/restaurants">Organic Vegetarian</Link></li>
            </ul>
          </div>

          {/* Stack & System Info */}
          <div className="footer-col">
            <h4>Technology Stack</h4>
            <p className="text-muted text-sm" style={{ marginBottom: '0.75rem', lineHeight: 1.6 }}>
              Built with React 18, Vite, React Router DOM, Express.js, MongoDB & Mongoose ODM.
            </p>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span style={{ background: 'rgba(255, 83, 42, 0.1)', border: '1px solid rgba(255, 83, 42, 0.25)', color: 'var(--accent-secondary)', padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                React + Vite
              </span>
              <span style={{ background: 'rgba(255, 83, 42, 0.1)', border: '1px solid rgba(255, 83, 42, 0.25)', color: 'var(--accent-secondary)', padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                Express.js
              </span>
              <span style={{ background: 'rgba(255, 83, 42, 0.1)', border: '1px solid rgba(255, 83, 42, 0.25)', color: 'var(--accent-secondary)', padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                MongoDB
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} QuickBite Food Ordering System. All rights reserved.</p>
          <p className="text-sm">Advanced Web Development Frameworks (AWDF) Practical Exam</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
