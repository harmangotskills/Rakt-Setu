import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../layouts/AuthLayout';
import { DemoAccountBox } from '../../components/auth/DemoAccountBox';
import { useAuth } from '../../hooks/useAuth';

export function BloodBankLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAutoFill = () => {
    setEmail('admin@raktsetu.org');
    setPassword('Password@123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await login(email.trim(), password, 'BLOOD_BANK');
      if (res.success) {
        const redirectTarget = location.state?.from?.pathname;
        const target =
          redirectTarget && redirectTarget.startsWith('/blood-bank')
            ? redirectTarget
            : '/blood-bank/dashboard';
        navigate(target, { replace: true });
      } else {
        setError(res.message || 'Authentication failed.');
      }
    } catch {
      setError('An unexpected error occurred during blood bank authentication.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      theme="blood-bank"
      brandSuffix="Blood Bank"
      brandSuffixStyle={{
        fontWeight: 500,
        fontSize: '0.8rem',
        color: 'var(--purple-color)',
        marginLeft: '4px',
      }}
      brandLogoStyle={{
        background: 'linear-gradient(135deg, #7C3AED, #5B21B6)',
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
          <path d="M10 2v7.31L4.69 17.5A2 2 0 0 0 6.26 21h11.48a2 2 0 0 0 1.57-3.5L14 9.31V2" />
          <line x1="8.5" y1="2" x2="15.5" y2="2" />
          <line x1="14" y1="9.31" x2="10" y2="9.31" />
        </svg>
      }
      title="Central Depot Portal"
      description="Log in to manage cold-chain blood reserves, fulfill hospital requisitions, and coordinate regional blood logistics."
      securityNote="FDA Cold-Chain Logged • Web Crypto (SHA-256) Architecture"
      bannerEyebrow="Cold-Chain Supply Logistics"
      bannerEyebrowColor="#D8B4FE"
      bannerSymbolStyle={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(circle, rgba(124,58,237,0.2) 0%, rgba(91,33,182,0.1) 70%)',
        border: '1px solid rgba(216,180,254,0.2)',
        borderRadius: '20px',
        boxShadow: '0 12px 32px rgba(124,58,237,0.25)',
      }}
      bannerIcon={
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#C084FC"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 2v7.31L4.69 17.5A2 2 0 0 0 6.26 21h11.48a2 2 0 0 0 1.57-3.5L14 9.31V2" />
          <line x1="8.5" y1="2" x2="15.5" y2="2" />
          <line x1="14" y1="9.31" x2="10" y2="9.31" />
        </svg>
      }
      insightLabel="Storage Integrity"
      insightQuote='"Maintaining continuous cold-chain storage at 2°C to 6°C preserves red cell viability for 42 days, ensuring maximum therapeutic safety for surgical patients."'
      metrics={[
        { value: '2 - 6°C', label: 'Target PRBC Temp' },
        { value: '5 Days', label: 'Platelet Shelf Life' },
        { value: '1 Year', label: 'FFP Frozen Life' },
      ]}
      bannerFooter="Rakt-Setu Central Logistics Console • Regional Depot Oversight"
    >
      <DemoAccountBox
        label="Demo Blood Bank"
        email="admin@raktsetu.org"
        password="Password@123"
        onAutoFill={handleAutoFill}
      />

      <form id="form-bloodbank-login" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="login-email">
            Facility Email Address
          </label>
          <input
            type="email"
            id="login-email"
            className="form-input"
            placeholder="depot@bloodcenter.org"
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
          {submitting ? 'Verifying depot credentials...' : 'Sign In to Depot Console'}
        </button>
      </form>

      <div className="auth-footer-nav">
        Register new blood center?{' '}
        <Link to="/blood-bank/signup" style={{ color: 'var(--purple-color)' }}>
          Register Blood Bank
        </Link>
      </div>

      <div className="auth-switch-role">
        <span>Accessing another facility?</span>
        <div>
          <Link to="/donor/login">Donor</Link> &bull;{' '}
          <Link to="/hospital/login">Hospital</Link>
        </div>
      </div>
    </AuthLayout>
  );
}
