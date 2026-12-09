import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../layouts/AuthLayout';
import { DemoAccountBox } from '../../components/auth/DemoAccountBox';
import { useAuth } from '../../hooks/useAuth';

export function HospitalLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAutoFill = () => {
    setEmail('staff@cityhospital.org');
    setPassword('Password@123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await login(email.trim(), password, 'HOSPITAL');
      if (res.success) {
        const redirectTarget = location.state?.from?.pathname;
        const target =
          redirectTarget && redirectTarget.startsWith('/hospital')
            ? redirectTarget
            : '/hospital/dashboard';
        navigate(target, { replace: true });
      } else {
        setError(res.message || 'Authentication failed.');
      }
    } catch {
      setError('An unexpected error occurred during hospital authentication.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      theme="hospital"
      brandSuffix="Hospital"
      brandSuffixStyle={{
        fontWeight: 500,
        fontSize: '0.8rem',
        color: 'var(--info-color)',
        marginLeft: '4px',
      }}
      brandLogoStyle={{
        background: 'linear-gradient(135deg, #0284C7, #0369A1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      brandIcon={
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
          <line x1="9" y1="22" x2="9" y2="22.01" />
          <line x1="15" y1="22" x2="15" y2="22.01" />
          <line x1="9" y1="6" x2="9" y2="6.01" />
          <line x1="15" y1="6" x2="15" y2="6.01" />
          <line x1="9" y1="10" x2="9" y2="10.01" />
          <line x1="15" y1="10" x2="15" y2="10.01" />
          <line x1="9" y1="14" x2="9" y2="14.01" />
          <line x1="15" y1="14" x2="15" y2="14.01" />
          <line x1="9" y1="18" x2="9" y2="18.01" />
          <line x1="15" y1="18" x2="15" y2="18.01" />
        </svg>
      }
      title="Clinical Portal"
      description="Sign in to monitor blood reserves, submit emergency STAT requisitions, or coordinate inter-hospital blood transfers."
      securityNote="NABH & FDA Compliance Gateway • Web Crypto Hashing"
      bannerEyebrow="Emergency Clinical Readiness"
      bannerEyebrowColor="#93C5FD"
      bannerSymbolStyle={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(circle, rgba(2,132,199,0.2) 0%, rgba(3,105,161,0.1) 70%)',
        border: '1px solid rgba(147,197,253,0.2)',
        borderRadius: '20px',
        boxShadow: '0 12px 32px rgba(2,132,199,0.25)',
      }}
      bannerIcon={
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#60A5FA"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
          <line x1="9" y1="22" x2="9" y2="22.01" />
          <line x1="15" y1="22" x2="15" y2="22.01" />
          <line x1="9" y1="6" x2="9" y2="6.01" />
          <line x1="15" y1="6" x2="15" y2="6.01" />
          <line x1="9" y1="10" x2="9" y2="10.01" />
          <line x1="15" y1="10" x2="15" y2="10.01" />
          <line x1="9" y1="14" x2="9" y2="14.01" />
          <line x1="15" y1="14" x2="15" y2="14.01" />
          <line x1="9" y1="18" x2="9" y2="18.01" />
          <line x1="15" y1="18" x2="15" y2="18.01" />
        </svg>
      }
      insightLabel="Clinical Protocol"
      insightQuote='"In severe trauma hemorrhages, rapid access to uncrossed Packed Red Blood Cells within 15 minutes reduces clinical mortality significantly."'
      metrics={[
        { value: '< 15m', label: 'Emergency STAT ETA' },
        { value: '8 Types', label: 'Component Tracking' },
        { value: '100%', label: 'Cold-Chain Logged' },
      ]}
      bannerFooter="Rakt-Setu Clinical Operations Hub • Level-1 Trauma Network"
    >
      <DemoAccountBox
        label="Demo Hospital"
        email="staff@cityhospital.org"
        password="Password@123"
        onAutoFill={handleAutoFill}
      />

      <form id="form-hospital-login" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="login-email">
            Hospital Official Email
          </label>
          <input
            type="email"
            id="login-email"
            className="form-input"
            placeholder="bloodbank.officer@hospital.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="login-password">
            <span>Password</span>
          </label>
          <input
            type="password"
            id="login-password"
            className="form-input"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && (
          <div
            id="auth-error-box"
            role="alert"
            className="form-error mb-3"
            style={{
              padding: '10px 12px',
              background: 'var(--emergency-bg)',
              border: '1px solid var(--emergency-border)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '16px',
            }}
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary w-full"
          id="btn-submit"
          disabled={submitting}
          style={{ width: '100%', padding: '11px' }}
        >
          {submitting ? 'Verifying hospital credentials...' : 'Sign In to Clinical Cockpit'}
        </button>
      </form>

      <div className="auth-footer-nav">
        Register new medical center?{' '}
        <Link to="/hospital/signup" style={{ color: 'var(--info-color)' }}>
          Register Hospital
        </Link>
      </div>

      <div className="auth-switch-role">
        <span>Accessing another facility?</span>
        <div>
          <Link to="/donor/login">Donor</Link> &bull;{' '}
          <Link to="/blood-bank/login">Blood Bank</Link>
        </div>
      </div>
    </AuthLayout>
  );
}
