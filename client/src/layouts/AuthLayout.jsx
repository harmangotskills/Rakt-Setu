import React from 'react';
import { Link } from 'react-router-dom';

export function AuthLayout({
  theme = 'donor',
  brandSuffix,
  brandSuffixStyle,
  brandLogoStyle,
  brandIcon,
  title,
  description,
  cardStyle,
  formSideStyle,
  securityNote,
  bannerEyebrow,
  bannerEyebrowColor,
  bannerSymbolStyle,
  bannerIcon,
  insightLabel,
  insightQuote,
  metrics = [],
  bannerFooter,
  children,
}) {
  return (
    <div className={`theme-${theme}`}>
      <div className="auth-container">
        <div className="auth-form-side" style={formSideStyle}>
          <div>
            <Link to="/" className="auth-brand">
              <div className="auth-brand-logo" style={brandLogoStyle}>
                {brandIcon}
              </div>
              <div className="auth-brand-text">
                Rakt-Setu{' '}
                {brandSuffix && <span style={brandSuffixStyle}>{brandSuffix}</span>}
              </div>
            </Link>
          </div>

          <div className="auth-card" style={cardStyle}>
            <div className="auth-header">
              <h1 className="auth-title">{title}</h1>
              <p className="auth-desc">{description}</p>
            </div>
            {children}
          </div>

          <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
            {securityNote}
          </div>
        </div>

        <div className="auth-banner-side">
          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: bannerEyebrowColor,
            }}
          >
            {bannerEyebrow}
          </div>

          <div className="auth-visual-hero">
            <div className="auth-3d-symbol" style={bannerSymbolStyle}>
              {bannerIcon}
            </div>
            <div className="auth-insight-card">
              <div className="auth-insight-label">{insightLabel}</div>
              <div className="auth-insight-quote">{insightQuote}</div>
            </div>

            <div className="auth-metrics-grid">
              {metrics.map((metric) => (
                <div className="auth-metric-item" key={metric.label}>
                  <div className="auth-metric-val">{metric.value}</div>
                  <div className="auth-metric-lbl">{metric.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: '0.725rem', color: 'var(--slate-400)' }}>
            {bannerFooter}
          </div>
        </div>
      </div>
    </div>
  );
}
