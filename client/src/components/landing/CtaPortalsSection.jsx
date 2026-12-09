import React from 'react';
import { Link } from 'react-router-dom';

export function CtaPortalsSection() {
  return (
    <section className="rs-section" id="portals">
      <div className="cta-cinematic-banner">
        <div className="hero-eyebrow-pill" style={{ marginBottom: '20px' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
          <span>STAND TOGETHER FOR HUMANITY</span>
        </div>

        <h2 className="cta-cinematic-title">BE SOMEONE&apos;S REASON TO LIVE.</h2>

        <p className="cta-cinematic-sub">
          Your decision to donate could become someone else&apos;s second chance. Join thousands of
          voluntary donors in Punjab&apos;s trusted lifeline network.
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <Link
            to="/donor/signup"
            className="btn-hero-primary"
            style={{ padding: '18px 42px', fontSize: '1.1rem' }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <span>Join Rakt-Setu Today</span>
          </Link>
          <Link
            to="/hospital/login"
            className="btn-hero-secondary"
            style={{ padding: '18px 36px', fontSize: '1.1rem' }}
          >
            <span>Explore Hospital Network</span>
          </Link>
        </div>

        <div className="cta-portal-shortcuts">
          <span
            style={{
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              fontWeight: 700,
            }}
          >
            Role Portals:
          </span>
          <Link to="/donor/login" className="portal-link-pill">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <span>Donor Portal</span>
          </Link>
          <Link to="/hospital/login" className="portal-link-pill">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" />
              <path d="M3 21h18" />
              <path d="M9 8h6" />
              <path d="M12 5v6" />
            </svg>
            <span>Hospital Center</span>
          </Link>
          <Link to="/blood-bank/login" className="portal-link-pill">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M10 2v7.31L4.62 18.2A2 2 0 0 0 6.36 21h11.28a2 2 0 0 0 1.74-2.8L14 9.31V2" />
              <path d="M8.5 2h7" />
              <path d="M7 16h10" />
            </svg>
            <span>Blood Bank Depot</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
