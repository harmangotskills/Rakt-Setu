import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const NAV_LINKS = [
  { id: 'hero', label: 'Home' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'impact', label: 'Our Impact' },
  { id: 'emergency-requests', label: 'Emergency Requests' },
  { id: 'compatibility', label: 'Compatibility' },
  { id: 'portals', label: 'Portals' },
];

export function LandingNavbar({
  navRef,
  activeSection,
  isNavScrolled,
  onNavigateSection,
}) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 960) {
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSectionClick = (event, targetId) => {
    event.preventDefault();
    setIsDrawerOpen(false);
    if (onNavigateSection) {
      onNavigateSection(targetId);
    }
  };

  return (
    <>
      <header
        ref={navRef}
        className={`rs-nav-floating${isNavScrolled ? ' scrolled' : ''}`}
        id="rs-nav-floating"
      >
        <a
          href="#hero"
          className="rs-nav-brand"
          onClick={(e) => handleSectionClick(e, 'hero')}
        >
          <div className="rs-nav-logo-badge">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
          </div>
          <div className="rs-nav-brand-text">
            RAKT-<span>SETU</span>
          </div>
        </a>

        <ul className="rs-nav-links">
          {NAV_LINKS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`rs-nav-link${activeSection === item.id ? ' active' : ''}`}
                onClick={(e) => handleSectionClick(e, item.id)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="rs-nav-actions">
          <Link to="/donor/login" className="rs-nav-btn-secondary">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            <span>Login</span>
          </Link>
          <Link to="/donor/signup" className="rs-nav-btn-primary">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <span>Become a Donor</span>
          </Link>
        </div>

        <button
          type="button"
          className="rs-nav-mobile-toggle"
          id="rs-mobile-toggle"
          aria-label="Toggle Navigation Menu"
          aria-expanded={isDrawerOpen}
          onClick={() => setIsDrawerOpen((prev) => !prev)}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </header>

      <div
        className={`rs-mobile-drawer${isDrawerOpen ? ' open' : ''}`}
        id="rs-mobile-drawer"
      >
        <a href="#hero" onClick={(e) => handleSectionClick(e, 'hero')}>
          Home
        </a>
        <a href="#how-it-works" onClick={(e) => handleSectionClick(e, 'how-it-works')}>
          How It Works
        </a>
        <a href="#impact" onClick={(e) => handleSectionClick(e, 'impact')}>
          Our Impact
        </a>
        <a
          href="#emergency-requests"
          onClick={(e) => handleSectionClick(e, 'emergency-requests')}
        >
          Emergency Requests
        </a>
        <a href="#compatibility" onClick={(e) => handleSectionClick(e, 'compatibility')}>
          Blood Compatibility
        </a>
        <a href="#portals" onClick={(e) => handleSectionClick(e, 'portals')}>
          Portals &amp; About Us
        </a>
        <hr
          style={{
            border: 0,
            borderTop: '1px solid rgba(255,255,255,0.08)',
            margin: '4px 0',
          }}
        />
        <Link
          to="/donor/login"
          style={{ color: 'var(--crimson-accent)' }}
          onClick={() => setIsDrawerOpen(false)}
        >
          Login (Donor, Hospital, Blood Bank)
        </Link>
        <Link
          to="/donor/signup"
          style={{
            background: 'var(--crimson-primary)',
            color: '#fff',
            fontWeight: 700,
            textAlign: 'center',
          }}
          onClick={() => setIsDrawerOpen(false)}
        >
          Register as Blood Donor
        </Link>
      </div>
    </>
  );
}
