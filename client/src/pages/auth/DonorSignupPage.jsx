import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../layouts/AuthLayout';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

const BLOOD_GROUPS = [
  { value: 'O+', label: 'O+ (Common)' },
  { value: 'O-', label: 'O- (Universal)' },
  { value: 'A+', label: 'A+' },
  { value: 'A-', label: 'A-' },
  { value: 'B+', label: 'B+' },
  { value: 'B-', label: 'B-' },
  { value: 'AB+', label: 'AB+' },
  { value: 'AB-', label: 'AB-' },
];

export function DonorSignupPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Patiala');
  const [area, setArea] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        role: 'DONOR',
        bloodGroup,
        phone: phone.trim(),
        city: city.trim(),
        area: area.trim(),
      });

      if (res.success) {
        showToast(
          'Registration Complete',
          'Welcome to Rakt-Setu. Your donor profile is active.',
          'success'
        );
        navigate('/donor/dashboard', { replace: true });
      } else {
        setError(res.message || 'Registration failed.');
      }
    } catch {
      setError('An unexpected error occurred during registration.');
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
      formSideStyle={{ paddingTop: '32px', paddingBottom: '32px' }}
      cardStyle={{ maxWidth: '440px' }}
      title="Join the Lifeline Registry"
      description="Register as a voluntary donor to receive alerts when emergency patients nearby urgently need your blood type."
      securityNote="Client-side SHA-256 Web Crypto hashing. Passwords are never stored in plain text."
      bannerEyebrow="Community Impact"
      bannerEyebrowColor="var(--crimson-300)"
      bannerSymbolStyle={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(circle, rgba(220,38,38,0.2) 0%, rgba(15,23,42,0.6) 80%)',
        borderRadius: '24px',
        width: '80px',
        height: '80px',
        margin: '0 auto 1.25rem',
        border: '1px solid rgba(239,68,68,0.3)',
        boxShadow: '0 12px 30px rgba(220,38,38,0.25)',
      }}
      bannerIcon={
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ef4444"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      }
      insightLabel="Why Register?"
      insightQuote='"When you register in our active donor ledger, emergency trauma centers can reach eligible donors in your blood type within minutes during unexpected shortages."'
      metrics={[
        { value: '100%', label: 'Confidential' },
        { value: 'Zero', label: 'Commercial Sale' },
        { value: 'Instant', label: 'Slot Booking' },
      ]}
      bannerFooter="Rakt-Setu Healthcare Infrastructure • Voluntary Donor Protection"
    >
      <form id="form-donor-signup" onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-3">
          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">
              Full Name *
            </label>
            <input
              type="text"
              id="reg-name"
              className="form-input"
              placeholder="e.g. Rahul Verma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-blood">
              Blood Group *
            </label>
            <select
              id="reg-blood"
              className="form-select"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              required
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg.value} value={bg.value}>
                  {bg.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Email Address *
            </label>
            <input
              type="email"
              id="reg-email"
              className="form-input"
              placeholder="rahul@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-phone">
              Phone Number *
            </label>
            <input
              type="tel"
              id="reg-phone"
              className="form-input"
              placeholder="+91 98765 00000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="form-group">
            <label className="form-label" htmlFor="reg-city">
              City
            </label>
            <input
              type="text"
              id="reg-city"
              className="form-input"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-area">
              Area / Locality
            </label>
            <input
              type="text"
              id="reg-area"
              className="form-input"
              placeholder="e.g. Urban Estate, Phase 2"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="form-group">
            <label className="form-label" htmlFor="reg-pass">
              Password *
            </label>
            <input
              type="password"
              id="reg-pass"
              className="form-input"
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-pass-confirm">
              Confirm Password *
            </label>
            <input
              type="password"
              id="reg-pass-confirm"
              className="form-input"
              placeholder="Repeat password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
        </div>

        {error && (
          <div
            id="signup-error-box"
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
          id="btn-signup-submit"
          disabled={submitting}
          style={{ width: '100%', padding: '11px' }}
        >
          {submitting ? 'Hashing and creating profile...' : 'Complete Donor Registration'}
        </button>
      </form>

      <div className="auth-footer-nav">
        Already registered? <Link to="/donor/login">Sign in here</Link>
      </div>
    </AuthLayout>
  );
}
