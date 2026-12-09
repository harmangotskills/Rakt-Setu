import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../layouts/AuthLayout';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

const CAPACITY_OPTIONS = [
  { value: '1,000 Units', label: 'Up to 1,000 Units' },
  { value: '2,500 Units', label: '1,000 - 2,500 Units' },
  { value: '5,000+ Units', label: '5,000+ Units (Regional Hub)' },
];

export function BloodBankSignupPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [bbName, setBbName] = useState('');
  const [license, setLicense] = useState('');
  const [storageCapacity, setStorageCapacity] = useState('1,000 Units');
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
      const trimmedName = bbName.trim();
      const res = await register({
        name: trimmedName,
        bloodBankName: trimmedName,
        email: email.trim(),
        password,
        confirmPassword,
        role: 'ADMIN',
        license: license.trim(),
        storageCapacity,
        phone: phone.trim(),
        city: city.trim(),
        area: area.trim(),
      });

      if (res.success) {
        showToast(
          'Blood Bank Registered',
          'Your central depot console account is active.',
          'success'
        );
        navigate('/blood-bank/dashboard', { replace: true });
      } else {
        setError(res.message || 'Blood bank registration failed.');
      }
    } catch {
      setError('An unexpected error occurred during blood bank registration.');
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
        background: 'var(--purple-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#FFFFFF',
      }}
      brandIcon={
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
          <path d="M10 2v7.31L4.62 18.2A2 2 0 0 0 6.36 21h11.28a2 2 0 0 0 1.74-2.8L14 9.31V2" />
          <path d="M8.5 2h7" />
          <path d="M7 16h10" />
        </svg>
      }
      formSideStyle={{ paddingTop: '32px', paddingBottom: '32px' }}
      cardStyle={{ maxWidth: '440px' }}
      title="Register Blood Depot"
      description="Register your licensed regional blood storage center to manage component batches and hospital distribution."
      securityNote="Secured with SHA-256 Web Crypto Hashing. Pure browser-side architecture."
      bannerEyebrow="Supply Chain Network"
      bannerEyebrowColor="#D8B4FE"
      bannerSymbolStyle={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(circle, rgba(168,85,247,0.2) 0%, rgba(15,23,42,0.6) 80%)',
        borderRadius: '24px',
        width: '80px',
        height: '80px',
        margin: '0 auto 1.25rem',
        border: '1px solid rgba(192,132,252,0.3)',
        boxShadow: '0 12px 30px rgba(168,85,247,0.25)',
      }}
      bannerIcon={
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#c084fc"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 2v7.31L4.62 18.2A2 2 0 0 0 6.36 21h11.28a2 2 0 0 0 1.74-2.8L14 9.31V2" />
          <path d="M8.5 2h7" />
          <path d="M7 16h10" />
        </svg>
      }
      insightLabel="Regional Supply Grid"
      insightQuote='"Intelligent cold-chain rebalancing between surplus storage centers and trauma hospitals prevents critical shortage emergencies and stock wastage."'
      metrics={[
        { value: '100%', label: 'Batch Traceable' },
        { value: 'Automated', label: 'Order Queue' },
        { value: 'Zero', label: 'Server Overhead' },
      ]}
      bannerFooter="Rakt-Setu Blood Supply Grid • FDA Regulated Platform"
    >
      <form id="form-bloodbank-signup" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="reg-bb-name">
            Blood Bank / Center Name *
          </label>
          <input
            type="text"
            id="reg-bb-name"
            className="form-input"
            placeholder="e.g. Apex Regional Blood Center"
            value={bbName}
            onChange={(e) => setBbName(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="form-group">
            <label className="form-label" htmlFor="reg-license">
              FDA Drug License *
            </label>
            <input
              type="text"
              id="reg-license"
              className="form-input"
              placeholder="FDA-PB-BB-XXXX"
              value={license}
              onChange={(e) => setLicense(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-capacity">
              Storage Capacity *
            </label>
            <select
              id="reg-capacity"
              className="form-select"
              value={storageCapacity}
              onChange={(e) => setStorageCapacity(e.target.value)}
              required
            >
              {CAPACITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Official Email *
            </label>
            <input
              type="email"
              id="reg-email"
              className="form-input"
              placeholder="contact@bloodcenter.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-phone">
              Dispatch Desk Phone *
            </label>
            <input
              type="tel"
              id="reg-phone"
              className="form-input"
              placeholder="+91 175 221 0000"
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
              Operational Sector
            </label>
            <input
              type="text"
              id="reg-area"
              className="form-input"
              placeholder="e.g. Urban Estate / Rajpura Road"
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
          {submitting ? 'Registering blood depot...' : 'Register Blood Depot'}
        </button>
      </form>

      <div className="auth-footer-nav">
        Already registered?{' '}
        <Link to="/blood-bank/login" style={{ color: 'var(--purple-color)' }}>
          Sign in to Blood Bank Portal
        </Link>
      </div>
    </AuthLayout>
  );
}
