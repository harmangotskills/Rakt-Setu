import React from 'react';

export function HowItWorksSection() {
  return (
    <section className="rs-section" id="how-it-works">
      <div className="rs-section-header">
        <span className="rs-section-eyebrow">SEAMLESS LIFELINE PIPELINE</span>
        <h2 className="rs-section-title">How Rakt-Setu Saves Lives</h2>
        <p className="rs-section-subtitle">
          Eliminating delays and bureaucratic friction between voluntary donors and critical surgical
          units.
        </p>
      </div>

      <div className="workflow-steps-container">
        <div className="workflow-step-card">
          <div className="step-num-watermark">01</div>
          <div className="step-icon-wrap">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <h3 className="step-title">1. CONNECT</h3>
          <p className="step-desc">
            Voluntary donors and licensed medical centers join the secure network. Real-time
            eligibility schedules prevent donor burnout and ensure continuous readiness.
          </p>
          <div className="step-tag-pill">
            <span className="status-indicator-dot" />
            <span>Unified Identity Ledger</span>
          </div>
        </div>

        <div className="workflow-step-card">
          <div className="step-num-watermark">02</div>
          <div className="step-icon-wrap">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m4.93 4.93 4.24 4.24" />
              <path d="m14.83 9.17 4.24-4.24" />
              <path d="m14.83 14.83 4.24 4.24" />
              <path d="m9.17 14.83-4.24 4.24" />
            </svg>
          </div>
          <h3 className="step-title">2. MATCH</h3>
          <p className="step-desc">
            Automated compatibility engine cross-references ABO/Rh factors, component suitability,
            temperature logs, and delivery radius in under three seconds.
          </p>
          <div className="step-tag-pill">
            <span className="status-indicator-dot" />
            <span>Algorithmic Precision</span>
          </div>
        </div>

        <div className="workflow-step-card">
          <div className="step-num-watermark">03</div>
          <div className="step-icon-wrap">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <h3 className="step-title">3. SAVE</h3>
          <p className="step-desc">
            Cold-chain verified blood units reach emergency surgical and trauma theaters before
            critical clinical windows close, turning intention into survival.
          </p>
          <div className="step-tag-pill">
            <span className="status-indicator-dot" />
            <span>Zero Wastage Protocol</span>
          </div>
        </div>
      </div>
    </section>
  );
}
