import React from 'react';
import { Link } from 'react-router-dom';

export function LandingFooter({ onNavigateSection }) {
  const handleSectionClick = (event, targetId) => {
    event.preventDefault();
    if (onNavigateSection) {
      onNavigateSection(targetId);
    }
  };

  return (
    <footer className="rs-footer-dark">
      <div className="rs-footer-content">
        <div>
          <div className="rs-footer-brand-title">
            <div className="rs-nav-logo-badge" style={{ width: '30px', height: '30px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
              </svg>
            </div>
            <span>RAKT-SETU</span>
          </div>
          <p className="rs-footer-desc">
            Connecting voluntary blood donors, medical trauma centers, and licensed blood banks
            across Patiala through an interconnected digital coordination network.
          </p>
          <div style={{ fontSize: '0.75rem', color: 'var(--crimson-accent)', fontWeight: 600 }}>
            Patiala, Punjab • Digital Blood Coordination Infrastructure
          </div>
        </div>

        <div>
          <h5 className="rs-footer-col-title">Navigation</h5>
          <ul className="rs-footer-col-links">
            <li>
              <a href="#hero" onClick={(e) => handleSectionClick(e, 'hero')}>
                Home
              </a>
            </li>
            <li>
              <a href="#how-it-works" onClick={(e) => handleSectionClick(e, 'how-it-works')}>
                How It Works
              </a>
            </li>
            <li>
              <a href="#impact" onClick={(e) => handleSectionClick(e, 'impact')}>
                Our Impact
              </a>
            </li>
            <li>
              <a
                href="#emergency-requests"
                onClick={(e) => handleSectionClick(e, 'emergency-requests')}
              >
                Emergency Requests
              </a>
            </li>
            <li>
              <a href="#compatibility" onClick={(e) => handleSectionClick(e, 'compatibility')}>
                Blood Compatibility
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h5 className="rs-footer-col-title">Portals</h5>
          <ul className="rs-footer-col-links">
            <li>
              <Link to="/donor/login">Donor Login</Link>
            </li>
            <li>
              <Link to="/donor/signup">Donor Registration</Link>
            </li>
            <li>
              <Link to="/hospital/login">Hospital Portal</Link>
            </li>
            <li>
              <Link to="/hospital/signup">Hospital Registration</Link>
            </li>
            <li>
              <Link to="/blood-bank/login">Blood Bank Depot</Link>
            </li>
          </ul>
        </div>

        <div>
          <h5 className="rs-footer-col-title">Emergency</h5>
          <ul className="rs-footer-col-links">
            <li>
              <Link to="/hospital/emergency-requests">Active STAT Requisitions</Link>
            </li>
            <li>
              <Link to="/donor/schedule-donation">Book Donation Appointment</Link>
            </li>
            <li>
              <a href="#compatibility" onClick={(e) => handleSectionClick(e, 'compatibility')}>
                Universal Compatibility
              </a>
            </li>
            <li>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                District Emergency: 108 / 104
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="rs-footer-bottom-row">
        <div>&copy; 2026 Rakt-Setu. All rights reserved. Built for public healthcare resilience.</div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <a
            href="#hero"
            style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
            onClick={(e) => handleSectionClick(e, 'hero')}
          >
            Back to Top &uarr;
          </a>
        </div>
      </div>
    </footer>
  );
}
