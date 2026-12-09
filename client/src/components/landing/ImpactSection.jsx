import React, { useMemo, useRef } from 'react';
import { useAnimatedCounters } from '../../hooks/useAnimatedCounters';

const IMPACT_METRICS = [
  {
    target: 1248,
    suffix: '+',
    label: 'Registered Donors',
    sub: 'Voluntary verified citizens',
  },
  {
    target: 3744,
    suffix: '+',
    label: 'Lives Impacted',
    sub: 'Transfusions facilitated',
  },
  {
    target: 18,
    suffix: '+',
    label: 'Partner Hospitals',
    sub: 'Connected trauma theaters',
  },
  {
    target: 480,
    suffix: '+',
    label: 'Blood Units Available',
    sub: 'Cold-chain verified inventory',
  },
];

export function ImpactSection() {
  const sectionRef = useRef(null);
  const targets = useMemo(() => IMPACT_METRICS.map((item) => item.target), []);
  const counts = useAnimatedCounters(sectionRef, targets);

  return (
    <section className="rs-section" id="impact" ref={sectionRef}>
      <div className="rs-section-header">
        <span className="rs-section-eyebrow">REGIONAL TELEMETRY &amp; TRANSPARENCY</span>
        <h2 className="rs-section-title">Verified Healthcare Impact in Real Time</h2>
        <p className="rs-section-subtitle">
          Real-time coordination metrics synchronized with Patiala district blood depots, trauma
          centers, and registered voluntary donors.
        </p>
      </div>

      <div className="impact-metrics-grid">
        {IMPACT_METRICS.map((metric, idx) => (
          <div className="impact-metric-card" key={metric.label}>
            <div
              className="impact-metric-number animate-counter"
              data-target={metric.target}
              data-suffix={metric.suffix}
            >
              {counts[idx].toLocaleString()}
              {metric.suffix}
            </div>
            <div className="impact-metric-label">{metric.label}</div>
            <div className="impact-metric-sub">{metric.sub}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
