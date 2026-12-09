import React from 'react';
import { Link } from 'react-router-dom';

const EMERGENCY_ITEMS = [
  {
    urgencyClass: 'urgency-stat',
    urgencyLabel: 'CRITICAL (STAT)',
    timeAgo: '12 mins ago',
    hospitalName: 'Government Rajindra Hospital',
    bloodGroup: 'O-',
    unitsText: '2 Units Packed RBCs',
    description:
      'Pediatric trauma intensive surgery. Cold-chain dispatch requested immediately.',
  },
  {
    urgencyClass: 'urgency-high',
    urgencyLabel: 'URGENT',
    timeAgo: '34 mins ago',
    hospitalName: 'Patiala Civil Hospital',
    bloodGroup: 'B+',
    unitsText: '3 Units Whole Blood',
    description:
      'Highway collision emergency admissions requiring immediate cross-match reserve.',
  },
  {
    urgencyClass: 'urgency-stat',
    urgencyLabel: 'CRITICAL (STAT)',
    timeAgo: '1 hour ago',
    hospitalName: 'Mata Kaushalya Hospital',
    bloodGroup: 'AB-',
    unitsText: '1 Unit Platelets',
    description:
      'Oncology hematology therapy support. Apheresis platelet donor requested.',
  },
];

export function EmergencyRequestsSection() {
  return (
    <section className="rs-section" id="emergency-requests">
      <div className="emergency-banner-box">
        <div className="emergency-banner-top">
          <div>
            <div className="emergency-pill-tag">
              <span className="status-indicator-dot pulse-red" />
              <span>CRITICAL REQUISITION PIPELINE</span>
            </div>
            <h2
              style={{
                fontSize: 'clamp(2rem, 3.5vw, 2.8rem)',
                fontWeight: 900,
                color: '#fff',
                margin: '12px 0 6px 0',
                letterSpacing: '-0.02em',
              }}
            >
              WHEN EVERY SECOND COUNTS.
            </h2>
            <p
              style={{
                fontSize: '1.05rem',
                color: 'var(--text-secondary)',
                margin: 0,
                maxWidth: '620px',
              }}
            >
              Help connect critical blood requests with the right donors and blood banks across
              Patiala before clinical windows lapse.
            </p>
          </div>

          <Link
            to="/hospital/emergency-requests"
            className="rs-nav-btn-primary"
            style={{ padding: '14px 28px', fontSize: '0.95rem' }}
          >
            <span>Explore Emergency Requests</span>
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
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>

        <div className="emergency-stream-grid">
          {EMERGENCY_ITEMS.map((item) => (
            <div className="emergency-card-stream" key={item.hospitalName}>
              <div>
                <div className="emergency-card-urgency">
                  <span className={`urgency-chip ${item.urgencyClass}`}>{item.urgencyLabel}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {item.timeAgo}
                  </span>
                </div>
                <h4 className="emergency-hosp-name">{item.hospitalName}</h4>
                <div className="emergency-specs">
                  <span>
                    Required: <strong className="emergency-blood-badge">{item.bloodGroup}</strong>
                  </span>
                  <span>•</span>
                  <span>{item.unitsText}</span>
                </div>
                <p
                  style={{
                    fontSize: '0.8125rem',
                    color: 'var(--text-secondary)',
                    margin: '0 0 16px 0',
                  }}
                >
                  {item.description}
                </p>
              </div>
              <Link to="/donor/login" className="emergency-action-btn">
                <span>Respond as Donor</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
