import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../layouts/AuthLayout';
import { DemoAccountBox } from '../../components/auth/DemoAccountBox';
import { useAuth } from '../../hooks/useAuth';

export function DonorLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAutoFill = () => {
    setEmail('donor@raktsetu.org');
    setPassword('Password@123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await login(email.trim(), password, 'DONOR');
      if (res.success) {
        const redirectTarget = location.state?.from?.pathname;
        const target =
          redirectTarget && redirectTarget.startsWith('/donor')
            ? redirectTarget
            : '/donor/dashboard';
        navigate(target, { replace: true });
      } else {
        setError(res.message || 'Authentication failed.');
      }
    } catch {
      setError('An unexpected error occurred during authentication.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      theme="donor"
      brandSuffix="Donor"
      brandSuffixStyle={{
        fontWeight: 500,
        fontSize: '0.8rem',
        color: 'var(--crimson-primary)',
        marginLeft: '4px',
      }}
      brandLogoStyle={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, var(--crimson-primary), #86161B)',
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
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      }
      title="Welcome Back"
      description="Sign in to track your donation history, check eligibility, or schedule your next life-saving appointment."
      securityNote="Secured with browser-side Web Crypto API (SHA-256). Passwords never stored in plain text."
      bannerEyebrow="The Human Lifeline Network"
      bannerEyebrowColor="var(--crimson-300)"
      bannerSymbolStyle={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(circle, rgba(244,63,94,0.2) 0%, rgba(134,22,27,0.1) 70%)',
        border: '1px solid rgba(254,205,211,0.2)',
        borderRadius: '20px',
        boxShadow: '0 12px 32px rgba(169,43,39,0.25)',
      }}
      bannerIcon={
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FB7185"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      }
      insightLabel="Why It Matters"
      insightQuote='"A single blood donation separates into 3 life-saving components: Packed Red Cells, Platelets, and Plasma. One hour of your time can save up to three lives."'
      metrics={[
        { value: '3 Lives', label: 'Per Donation' },
        { value: '90 Days', label: 'Recovery Cycle' },
        { value: '100%', label: 'Voluntary Network' },
      ]}
      bannerFooter="Rakt-Setu Healthcare Infrastructure • City Health Registry"
    >
      <DemoAccountBox
        label="Demo Account"
        email="donor@raktsetu.org"
        password="Password@123"
        onAutoFill={handleAutoFill}
      />

      <form id="form-donor-login" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="login-email">
            Email Address
          </label>
          <input
            type="email"
            id="login-email"
            className="form-input"
            placeholder="you@example.com"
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
          {submitting ? 'Verifying credentials...' : 'Sign In to Donor Portal'}
        </button>
      </form>

      <div className="auth-footer-nav">
        Don&apos;t have a donor profile yet? <Link to="/donor/signup">Create Donor Account</Link>
      </div>

      <div className="auth-switch-role">
        <span>Accessing another facility?</span>
        <div>
          <Link to="/hospital/login">Hospital</Link> &bull;{' '}
          <Link to="/blood-bank/login">Blood Bank</Link>
        </div>
      </div>
    </AuthLayout>
  );
}
