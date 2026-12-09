import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../layouts/AuthLayout';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

const FACILITY_TYPES = [
  { value: 'Tertiary Care & Trauma', label: 'Tertiary Care & Trauma' },
  { value: 'Multi-Specialty', label: 'Multi-Specialty Hospital' },
  { value: 'General Hospital', label: 'General Hospital' },
  { value: 'Maternity & Surgical', label: 'Maternity & Surgical Center' },
];

export function HospitalSignupPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [hospName, setHospName] = useState('');
  const [license, setLicense] = useState('');
  const [hospitalType, setHospitalType] = useState('Tertiary Care & Trauma');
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
      const trimmedName = hospName.trim();
      const res = await register({
        name: trimmedName,
        hospitalName: trimmedName,
        email: email.trim(),
        password,
        confirmPassword,
        role: 'HOSPITAL_STAFF',
        license: license.trim(),
        hospitalType,
        phone: phone.trim(),
        city: city.trim(),
        area: area.trim(),
      });

      if (res.success) {
        showToast(
          'Hospital Registered',
          'Your clinical portal account is active.',
          'success'
        );
        navigate('/hospital/dashboard', { replace: true });
      } else {
        setError(res.message || 'Hospital registration failed.');
      }
    } catch {
      setError('An unexpected error occurred during hospital registration.');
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
        background: 'var(--info-color)',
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
          <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" />
          <path d="M3 21h18" />
          <path d="M9 8h6" />
          <path d="M12 5v6" />
        </svg>
      }
      formSideStyle={{ paddingTop: '32px', paddingBottom: '32px' }}
      cardStyle={{ maxWidth: '440px' }}
      title="Register Medical Center"
      description="Integrate your hospital or clinic into the regional emergency blood requisition network."
      securityNote="Secured with SHA-256 Web Crypto Hashing. Zero external server dependencies."
      bannerEyebrow="Clinical Integration"
      bannerEyebrowColor="#93C5FD"
      bannerSymbolStyle={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(circle, rgba(14,165,233,0.2) 0%, rgba(15,23,42,0.6) 80%)',
        borderRadius: '24px',
        width: '80px',
        height: '80px',
        margin: '0 auto 1.25rem',
        border: '1px solid rgba(56,189,248,0.3)',
        boxShadow: '0 12px 30px rgba(14,165,233,0.25)',
      }}
      bannerIcon={
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" />
          <path d="M3 21h18" />
          <path d="M9 8h6" />
          <path d="M12 5v6" />
        </svg>
      }
      insightLabel="Network Capability"
      insightQuote='"Registered medical centers gain instant transparency into cold-chain depot reserves with fast-track STAT delivery coordination."'
      metrics={[
        { value: 'Instant', label: 'Order Queue' },
        { value: 'Direct', label: 'Courier Tracking' },
        { value: '100%', label: 'Digital Audit Trail' },
      ]}
      bannerFooter="Rakt-Setu Healthcare Infrastructure • NABH Compliant Workflow"
    >
      <form id="form-hospital-signup" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="reg-hosp-name">
            Hospital / Center Name *
          </label>
          <input
            type="text"
            id="reg-hosp-name"
            className="form-input"
            placeholder="e.g. City Multi-Specialty Hospital"
            value={hospName}
            onChange={(e) => setHospName(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="form-group">
            <label className="form-label" htmlFor="reg-license">
              NABH / State License *
            </label>
            <input
              type="text"
              id="reg-license"
              className="form-input"
              placeholder="PB-NABH-2026-XXXX"
              value={license}
              onChange={(e) => setLicense(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-type">
              Facility Type *
            </label>
            <select
              id="reg-type"
              className="form-select"
              value={hospitalType}
              onChange={(e) => setHospitalType(e.target.value)}
              required
            >
              {FACILITY_TYPES.map((ft) => (
                <option key={ft.value} value={ft.value}>
                  {ft.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Official Admin Email *
            </label>
            <input
              type="email"
              id="reg-email"
              className="form-input"
              placeholder="admin@hospital.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-phone">
              Emergency Hotline *
            </label>
            <input
              type="tel"
              id="reg-phone"
              className="form-input"
              placeholder="+91 175 220 0000"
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
              Area / District
            </label>
            <input
              type="text"
              id="reg-area"
              className="form-input"
              placeholder="e.g. Sangrur Road / Rajpura Road"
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
          {submitting ? 'Registering hospital...' : 'Register Hospital Account'}
        </button>
      </form>

      <div className="auth-footer-nav">
        Already registered?{' '}
        <Link to="/hospital/login" style={{ color: 'var(--info-color)' }}>
          Sign in to Hospital Portal
        </Link>
      </div>
    </AuthLayout>
  );
}
