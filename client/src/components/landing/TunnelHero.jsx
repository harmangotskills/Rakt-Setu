import React from 'react';
import { Link } from 'react-router-dom';
import { TUNNEL_CARDS_CONFIG, useTunnelAnimation } from '../../hooks/useTunnelAnimation';

export function TunnelHero({ onNavigateSection, onSelectBloodGroup }) {
  const {
    heroTrackRef,
    worldStageRef,
    heroContentRef,
    scrollCueRef,
    heartCoreRef,
    heartSvgRef,
    heartBpmRef,
    registerCardRef,
    registerHudRef,
  } = useTunnelAnimation();

  const handleCompatibilityCardClick = (group) => () => {
    if (onSelectBloodGroup) {
      onSelectBloodGroup(group);
    }
    if (onNavigateSection) {
      onNavigateSection('compatibility');
    }
  };

  const handleSectionCardClick = (sectionId) => () => {
    if (onNavigateSection) {
      onNavigateSection(sectionId);
    }
  };

  // Preserve the exact card order and structure from public/index.html
  void TUNNEL_CARDS_CONFIG;

  return (
    <section className="tunnel-hero-track" id="hero" ref={heroTrackRef}>
      <div className="tunnel-hero-sticky" id="tunnel-hero-sticky">
        <div className="tunnel-backdrop-rings">
          <div className="tunnel-ring ring-1" />
          <div className="tunnel-ring ring-2" />
          <div className="tunnel-ring ring-3" />
          <div className="tunnel-ring ring-4" />
          <div className="tunnel-ring ring-5" />
        </div>

        <div className="tunnel-grid-perspective" />

        <div className="tunnel-world-stage" id="tunnel-world-stage" ref={worldStageRef}>
          <div className="tunnel-heart-core" id="tunnel-heart-core" ref={heartCoreRef}>
            <div className="heart-hud-ring ring-outer" />
            <div className="heart-hud-ring ring-mid" />
            <div className="heart-glow-backdrop" />
            <div className="heart-pulse-wave wave-1" />
            <div className="heart-pulse-wave wave-2" />

            <div className="heart-svg-wrapper">
              <svg
                ref={heartSvgRef}
                className="heart-svg"
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <radialGradient id="rubyGlow" cx="50%" cy="45%" r="55%" fx="45%" fy="35%">
                    <stop offset="0%" stopColor="#FF6B7A" />
                    <stop offset="35%" stopColor="#E53945" />
                    <stop offset="70%" stopColor="#A91424" />
                    <stop offset="100%" stopColor="#52050E" />
                  </radialGradient>
                  <linearGradient id="arterialAorta" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#FFA8B0" />
                    <stop offset="100%" stopColor="#E53945" />
                  </linearGradient>
                  <linearGradient id="specularGlint" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#FFB3B8" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#E53945" stopOpacity="0" />
                  </linearGradient>
                  <filter id="rubyShadowFilter" x="-40%" y="-40%" width="180%" height="180%">
                    <feDropShadow
                      dx="0"
                      dy="12"
                      stdDeviation="16"
                      floodColor="rgba(229,57,69,0.85)"
                    />
                    <feDropShadow
                      dx="0"
                      dy="4"
                      stdDeviation="6"
                      floodColor="rgba(255,107,122,0.9)"
                    />
                  </filter>
                </defs>

                <path
                  d="M42 22 C42 14, 48 10, 53 10 C57 10, 60 13, 60 18 L55 24 Z"
                  fill="url(#arterialAorta)"
                  opacity="0.9"
                />
                <path
                  d="M34 25 C34 18, 38 14, 43 14 L45 22 Z"
                  fill="#C9182B"
                  opacity="0.8"
                />
                <path
                  d="M58 20 C62 16, 68 16, 71 21 L64 26 Z"
                  fill="#991120"
                  opacity="0.8"
                />

                <path
                  filter="url(#rubyShadowFilter)"
                  fill="url(#rubyGlow)"
                  d="M50 88 C46 84, 14 62, 14 36 C14 22, 25 14, 37 14 C44 14, 48 18, 50 22 C52 18, 56 14, 63 14 C75 14, 86 22, 86 36 C86 62, 54 84, 50 88 Z"
                />

                <path
                  d="M50 24 L50 84 C50 84, 20 60, 20 36 C20 25, 28 18, 37 18 C44 18, 48 22, 50 24 Z"
                  fill="url(#specularGlint)"
                  opacity="0.35"
                />

                <path
                  d="M22 34 C22 24, 29 18, 37 18 C41 18, 44 20, 46 23 C42 25, 30 32, 25 45 C23 41, 22 37, 22 34 Z"
                  fill="#FFFFFF"
                  opacity="0.65"
                />
                <circle cx="34" cy="24" r="3.5" fill="#FFFFFF" opacity="0.8" />
                <circle cx="41" cy="28" r="1.8" fill="#FFFFFF" opacity="0.6" />
              </svg>
            </div>

            <div className="heart-ecg-telemetry">
              <div className="ecg-monitor-screen">
                <svg className="ecg-svg" viewBox="0 0 200 48" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="ecgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="rgba(255, 77, 90, 0.2)" />
                      <stop offset="60%" stopColor="#FF4D5A" />
                      <stop offset="100%" stopColor="#FFFFFF" />
                    </linearGradient>
                  </defs>
                  <line
                    x1="0"
                    y1="24"
                    x2="200"
                    y2="24"
                    stroke="rgba(229,57,69,0.18)"
                    strokeWidth="0.8"
                    strokeDasharray="2,3"
                  />
                  <polyline
                    className="ecg-polyline"
                    points="0,24 25,24 35,24 40,20 45,26 50,24 65,24 70,8 75,42 80,18 85,27 90,24 110,24 125,24 135,24 140,20 145,26 150,24 165,24 170,8 175,42 180,18 185,27 190,24 200,24"
                  />
                </svg>
                <div className="ecg-scan-beam" />
              </div>

              <div className="ecg-telemetry-meta">
                <div className="ecg-pulse-indicator">
                  <span className="pulse-beacon" />
                  <span className="ecg-bpm-readout" id="heart-telemetry-bpm" ref={heartBpmRef}>
                    72 BPM
                  </span>
                </div>
                <div className="ecg-status-divider" />
                <div className="ecg-status-label">
                  <span className="status-micro-text">SINUS RHYTHM</span>
                  <span className="status-live-tag">LIFELINE ACTIVE</span>
                </div>
              </div>
            </div>
          </div>

          <div
            className="tunnel-card"
            id="card-o-neg"
            ref={registerCardRef('card-o-neg')}
            onClick={handleCompatibilityCardClick('O-')}
          >
            <div className="tunnel-card-header">
              <span className="tunnel-card-eyebrow">UNIVERSAL DONOR</span>
              <span className="tunnel-card-badge">O- NEG</span>
            </div>
            <h3 className="tunnel-card-title">
              <span className="status-indicator-dot pulse-red" />
              Critical Emergency Red Cells
            </h3>
            <p className="tunnel-card-desc">
              Transfused immediately in trauma emergencies when a patient's blood type is unknown.
            </p>
            <div className="tunnel-card-footer">
              <span>
                Can Give To: <strong>All 8 Blood Types</strong>
              </span>
              <span style={{ color: 'var(--crimson-accent)' }}>Learn More &rarr;</span>
            </div>
          </div>

          <div
            className="tunnel-card"
            id="card-stat-trauma"
            ref={registerCardRef('card-stat-trauma')}
            onClick={handleSectionCardClick('emergency-requests')}
          >
            <div className="tunnel-card-header">
              <span className="tunnel-card-eyebrow">STAT REQUISITION</span>
              <span
                className="tunnel-card-badge"
                style={{ background: 'rgba(229,57,69,0.3)', color: '#fff' }}
              >
                ACTIVE
              </span>
            </div>
            <h3 className="tunnel-card-title">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ef4444"
                strokeWidth="2.5"
              >
                <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" />
                <path d="M3 21h18" />
                <path d="M9 8h6" />
                <path d="M12 5v6" />
              </svg>
              Govt. Rajindra Hospital
            </h3>
            <p className="tunnel-card-desc">
              2 Units O+ Packed RBCs requested for pediatric trauma intensive surgery.
            </p>
            <div className="tunnel-card-footer">
              <span>
                Status: <strong style={{ color: '#f87171' }}>Dispatch Queued</strong>
              </span>
              <span style={{ color: '#6ee7b7' }}>Cold-Chain Verified</span>
            </div>
          </div>

          <div
            className="tunnel-card"
            id="card-a-pos"
            ref={registerCardRef('card-a-pos')}
            onClick={handleCompatibilityCardClick('A+')}
          >
            <div className="tunnel-card-header">
              <span className="tunnel-card-eyebrow">DEPOT INVENTORY</span>
              <span className="tunnel-card-badge">A+ POS</span>
            </div>
            <h3 className="tunnel-card-title">
              <span className="status-indicator-dot" />
              42 Units In Reserve
            </h3>
            <p className="tunnel-card-desc">
              High hospital utility for scheduled cardiovascular and general surgeries across Patiala.
            </p>
            <div className="tunnel-card-footer">
              <span>
                Compatibility: <strong>A+, AB+</strong>
              </span>
              <span>4°C Monitored</span>
            </div>
          </div>

          <div
            className="tunnel-card"
            id="card-donor-aarav"
            ref={registerCardRef('card-donor-aarav')}
            onClick={handleSectionCardClick('donor-stories')}
          >
            <div className="tunnel-card-header">
              <span className="tunnel-card-eyebrow">COMMUNITY HERO</span>
              <span className="tunnel-card-badge">SILVER DONOR</span>
            </div>
            <h3 className="tunnel-card-title">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ef4444"
                strokeWidth="2"
              >
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
              Aarav S. • Patiala
            </h3>
            <p className="tunnel-card-desc">
              "One donation takes 15 minutes of my time, but it touched 21 critical surgical lives."
            </p>
            <div className="tunnel-card-footer">
              <span>
                Total Donations: <strong>7</strong>
              </span>
              <strong style={{ color: 'var(--crimson-accent)' }}>21 Lives Saved</strong>
            </div>
          </div>

          <div
            className="tunnel-card"
            id="card-apheresis-info"
            ref={registerCardRef('card-apheresis-info')}
          >
            <div className="tunnel-card-header">
              <span className="tunnel-card-eyebrow">CLINICAL IMPACT</span>
              <span className="tunnel-card-badge">1 = 3</span>
            </div>
            <h3 className="tunnel-card-title">1 Donation = 3 Lives</h3>
            <p className="tunnel-card-desc">
              Whole blood separates into Packed RBCs, Platelets, and Plasma for targeted treatments.
            </p>
            <div className="tunnel-card-footer">
              <span>
                Recovery: <strong>90 Days</strong>
              </span>
              <span>Safe &amp; Sterile</span>
            </div>
          </div>

          <div
            className="tunnel-card"
            id="card-hosp-rajindra"
            ref={registerCardRef('card-hosp-rajindra')}
          >
            <div className="tunnel-card-header">
              <span className="tunnel-card-eyebrow">TRAUMA PARTNER</span>
              <span className="tunnel-card-badge">TIER-1</span>
            </div>
            <h3 className="tunnel-card-title">State Trauma Center</h3>
            <p className="tunnel-card-desc">
              Direct digital ledger integration enables zero-delay requisition and live courier
              dispatch.
            </p>
            <div className="tunnel-card-footer">
              <span>
                Network: <strong>18 Hospitals</strong>
              </span>
              <span>Zero Wastage</span>
            </div>
          </div>

          <div className="tunnel-card" id="card-b-pos" style={{ display: 'none' }}>
            <div className="tunnel-card-header">
              <span className="tunnel-card-eyebrow">REGIONAL DEMAND</span>
              <span className="tunnel-card-badge">B+ POS</span>
            </div>
            <h3 className="tunnel-card-title">
              <span className="status-indicator-dot pulse-red" />
              Surge Protection
            </h3>
            <p className="tunnel-card-desc">
              32% of regional trauma admissions require B+ red cells. Active donor alerts dispatch
              in minutes.
            </p>
            <div className="tunnel-card-footer">
              <span>
                Registered: <strong>340+ Donors</strong>
              </span>
              <span>High Readiness</span>
            </div>
          </div>

          <div
            className="tunnel-card"
            id="card-ab-pos"
            ref={registerCardRef('card-ab-pos')}
          >
            <div className="tunnel-card-header">
              <span className="tunnel-card-eyebrow">UNIVERSAL RECIPIENT</span>
              <span className="tunnel-card-badge">AB+ POS</span>
            </div>
            <h3 className="tunnel-card-title">Universal Recipient</h3>
            <p className="tunnel-card-desc">
              Can receive red blood cells from any blood type. AB plasma is universal for burn
              recovery.
            </p>
            <div className="tunnel-card-footer">
              <span>Universal Plasma</span>
              <span style={{ color: 'var(--crimson-accent)' }}>Vital Balance</span>
            </div>
          </div>

          <div
            className="tunnel-card"
            id="card-depot-storage"
            ref={registerCardRef('card-depot-storage')}
          >
            <div className="tunnel-card-header">
              <span className="tunnel-card-eyebrow">COLD-CHAIN DEPOT</span>
              <span className="tunnel-card-badge">FDA CERT</span>
            </div>
            <h3 className="tunnel-card-title">Patiala Central Depot</h3>
            <p className="tunnel-card-desc">
              2,500 unit cryogenic capacity with continuous digital temperature telemetry logging.
            </p>
            <div className="tunnel-card-footer">
              <span>
                Capacity: <strong>2,500 Units</strong>
              </span>
              <span>100% Traceable</span>
            </div>
          </div>

          <div className="tunnel-card" id="card-community-vital" style={{ display: 'none' }}>
            <div className="tunnel-card-header">
              <span className="tunnel-card-eyebrow">VOLUNTARY CORE</span>
              <span className="tunnel-card-badge">ETHICAL</span>
            </div>
            <h3 className="tunnel-card-title">100% Voluntary Network</h3>
            <p className="tunnel-card-desc">
              Zero commercial sale. Transparent, humane digital coordination across Punjab.
            </p>
            <div className="tunnel-card-footer">
              <span>Verified Registry</span>
              <span>Public Health First</span>
            </div>
          </div>
        </div>

        <div className="tunnel-hero-content" id="tunnel-hero-content" ref={heroContentRef}>
          <div className="hero-eyebrow-pill">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
            <span>CONNECTING LIVES. SAVING FUTURES.</span>
          </div>

          <h1 className="tunnel-hero-title">
            <span>ONE DONATION.</span>
            <span className="crimson-gradient-text">THREE LIVES.</span>
            <span>INFINITE HOPE.</span>
          </h1>

          <p className="tunnel-hero-subtext">
            Every second matters. Every drop counts. Rakt-Setu connects blood donors, hospitals, and
            blood banks to make life-saving blood accessible when it matters most.
          </p>

          <div className="tunnel-hero-ctas">
            <Link to="/donor/signup" className="btn-hero-primary">
              <svg
                width="18"
                height="18"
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
            <a
              href="#emergency-requests"
              className="btn-hero-secondary"
              onClick={(e) => {
                e.preventDefault();
                if (onNavigateSection) onNavigateSection('emergency-requests');
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span>Find Blood</span>
            </a>
          </div>
        </div>

        <div className="hero-scroll-cue" id="hero-scroll-cue" ref={scrollCueRef}>
          <div className="scroll-indicator-mouse">
            <div className="scroll-indicator-wheel" />
          </div>
          <span>Scroll to Explore</span>
        </div>

        <div
          className="tunnel-corner-hud hud-top-left"
          id="hud-top-left"
          ref={registerHudRef(0)}
        >
          <span className="hud-bracket" />
          <div className="hud-meta">
            <span className="hud-tag">BIO-TELEMETRY GRID</span>
            <span className="hud-val">PUNJAB REGIONAL NODE 01</span>
          </div>
        </div>
        <div
          className="tunnel-corner-hud hud-top-right"
          id="hud-top-right"
          ref={registerHudRef(1)}
        >
          <span className="hud-bracket" />
          <div className="hud-meta">
            <span className="hud-tag">CLINICAL NETWORK</span>
            <span className="hud-val">18 TRAUMA HOSPITALS SYNCD</span>
          </div>
        </div>
        <div
          className="tunnel-corner-hud hud-bottom-left"
          id="hud-bottom-left"
          ref={registerHudRef(2)}
        >
          <span className="hud-bracket" />
          <div className="hud-meta">
            <span className="hud-tag">COLD-CHAIN FLEET</span>
            <span className="hud-val">4.0°C CRYO-STABLE • TRACEABLE</span>
          </div>
        </div>
        <div
          className="tunnel-corner-hud hud-bottom-right"
          id="hud-bottom-right"
          ref={registerHudRef(3)}
        >
          <span className="hud-bracket" />
          <div className="hud-meta">
            <span className="hud-tag">DONOR READINESS</span>
            <span className="hud-val">STATUS: OPTIMAL • 98.4%</span>
          </div>
        </div>
      </div>
    </section>
  );
}
