import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { Icons } from '../../components/Icons';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';
import PrintEngine from '../../utils/printEngine';

const STEPS = [
  { num: 1, label: 'Donation Type' },
  { num: 2, label: 'Center' },
  { num: 3, label: 'Date & Slot' },
  { num: 4, label: 'Pre-Screen' },
  { num: 5, label: 'Confirmation' },
];

const DONATION_TYPES = [
  {
    type: 'Whole Blood',
    title: 'Whole Blood Donation',
    description:
      'The standard and most common donation. Takes only ~15 minutes and is separated into 3 life-saving components.',
    badgeText: 'Frequency: Every 90 Days',
    badgeClass: 'badge-crimson',
    iconBg: 'var(--crimson-light)',
    iconColor: 'var(--crimson-primary)',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    ),
  },
  {
    type: 'Platelets (Apheresis)',
    title: 'Platelets (Apheresis)',
    description:
      'Critical for cancer patients undergoing chemotherapy. Takes ~60-90 minutes via automated apheresis cell separator.',
    badgeText: 'Frequency: Every 15 Days',
    badgeClass: 'badge-sky',
    iconBg: 'var(--info-bg)',
    iconColor: 'var(--info-color)',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    type: 'Packed Red Blood Cells (PRBC)',
    title: 'Double Red Cells',
    description:
      'Allows you to donate a concentrated dose of red cells. Especially valuable for O-negative and trauma centers.',
    badgeText: 'Frequency: Every 180 Days',
    badgeClass: 'badge-amber',
    iconBg: 'var(--warning-bg)',
    iconColor: 'var(--warning-color)',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    type: 'Fresh Frozen Plasma',
    title: 'Plasma Donation',
    description:
      'Provides vital clotting factors, antibodies, and proteins for severe burn victims and clotting disorders.',
    badgeText: 'Frequency: Every 30 Days',
    badgeClass: 'badge-purple',
    iconBg: 'var(--purple-bg)',
    iconColor: 'var(--purple-color)',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 2v7.31L4.69 17.5A2 2 0 0 0 6.26 21h11.48a2 2 0 0 0 1.57-3.5L14 9.31V2" />
      </svg>
    ),
  },
];

const COLLECTION_CENTERS = [
  {
    name: 'Patiala Central Blood Centre',
    facilityType: 'Blood Bank',
    address: 'Urban Estate, Phase 2, Patiala',
    badgeClass: 'badge-purple',
    badgeLabel: 'Regional Blood Depot',
    highlight: 'Walk-in & Priority Fast Track',
  },
  {
    name: 'Government Rajindra Hospital, Patiala',
    facilityType: 'Hospital',
    address: 'Sangrur Road, Patiala',
    badgeClass: 'badge-sky',
    badgeLabel: 'Tertiary Hospital',
    highlight: 'Emergency Surgical & Trauma Wing',
  },
  {
    name: 'Amar Hospital, Patiala',
    facilityType: 'Hospital',
    address: 'Bank Colony, Patiala',
    badgeClass: 'badge-sky',
    badgeLabel: 'Trauma Center',
    highlight: 'Advanced Apheresis Suite',
  },
  {
    name: 'Patiala Blood Bank',
    facilityType: 'Blood Bank',
    address: 'Rajindra Hospital Campus, Patiala',
    badgeClass: 'badge-purple',
    badgeLabel: 'Blood Depot',
    highlight: 'Dedicated Voluntary Wing',
  },
];

const TIME_SLOTS = [
  '09:00 AM - 10:00 AM',
  '10:30 AM - 11:30 AM',
  '12:00 PM - 01:00 PM',
  '02:30 PM - 03:30 PM',
  '04:00 PM - 05:00 PM',
  '05:30 PM - 06:30 PM',
];

function getTomorrowIso() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

export function ScheduleDonationPage() {
  const { session } = useAuth();
  const { showToast } = useToast();

  const tomorrowIso = useMemo(() => getTomorrowIso(), []);
  const [currentStep, setCurrentStep] = useState(1);
  const [donationType, setDonationType] = useState('Whole Blood');
  const [selectedCenter, setSelectedCenter] = useState(COLLECTION_CENTERS[0]);
  const [date, setDate] = useState(tomorrowIso);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [checks, setChecks] = useState({
    feelWell: true,
    weight: true,
    noTattoo: true,
    consent: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [bookedApt, setBookedApt] = useState(null);

  const toggleCheck = (key) => (e) => {
    const checked = e.target.checked;
    setChecks((prev) => ({ ...prev, [key]: checked }));
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleNext = async () => {
    if (currentStep === 4) {
      if (!checks.feelWell || !checks.weight || !checks.noTattoo || !checks.consent) {
        showToast(
          'Pre-Screening Required',
          'Please review and check all mandatory medical eligibility confirmations.',
          'warning'
        );
        return;
      }

      if (submitting) return;
      setSubmitting(true);

      const generatedSlipCode = `RS-APT-${Math.floor(1000 + Math.random() * 9000)}`;
      const payload = {
        facilityName: selectedCenter.name,
        facilityType: selectedCenter.facilityType,
        address: selectedCenter.address,
        date: date || tomorrowIso,
        time: timeSlot,
        donationType,
        donorSlipCode: generatedSlipCode,
      };

      try {
        const res = await ApiClient.donor.bookAppointment(payload);
        const serverApt = res?.data?.appointment;
        const confirmed = {
          ...payload,
          ...(serverApt || {}),
          donorSlipCode: serverApt?.donorSlipCode || generatedSlipCode,
          timeSlot: serverApt?.time || timeSlot,
        };
        setBookedApt(confirmed);
        showToast('Appointment Confirmed!', 'Your digital donor slip has been created.', 'success');
        setCurrentStep(5);
      } catch (err) {
        showToast(
          'Booking Failed',
          err.message || 'Failed to persist appointment on server. Please try again.',
          'error'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (currentStep < 5) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrintSlip = () => {
    const apt = bookedApt || {
      donorSlipCode: 'RS-APT-9821',
      facilityName: selectedCenter.name,
      address: selectedCenter.address,
      donationType,
      date,
      timeSlot,
    };

    PrintEngine.printAppointmentSlip(
      {
        donorSlipCode: apt.donorSlipCode,
        facilityName: apt.facilityName,
        address: apt.address,
        donationType: apt.donationType,
        date: apt.date,
        timeSlot: apt.timeSlot || apt.time,
        donorName: session?.name || 'Voluntary Donor',
        bloodGroup: session?.bloodGroup || 'O+',
      },
      session || {}
    );
  };

  return (
    <PortalLayout
      portalRole="DONOR"
      activePageKey="schedule"
      pageTitle="Schedule Donation"
      contentStyle={{ maxWidth: '860px' }}
    >
      <div
        className="page-header text-center"
        style={{
          justifyContent: 'center',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: '24px',
        }}
      >
        <h1 className="page-header-title">Schedule a Voluntary Donation</h1>
        <p className="page-header-subtitle">
          Follow the 5-step guided booking workflow to select your collection center, time slot,
          and fast-track pass.
        </p>
      </div>

      <div className="wizard-stepper">
        {STEPS.map((step) => {
          const stateClass =
            step.num === currentStep ? 'active' : step.num < currentStep ? 'completed' : '';
          return (
            <div
              key={step.num}
              className={`wizard-step-item ${stateClass}`.trim()}
              id={`step-indicator-${step.num}`}
            >
              <div className="wizard-step-bubble">{step.num}</div>
              <div className="wizard-step-title">{step.label}</div>
            </div>
          );
        })}
      </div>

      <div className="card p-6" style={{ padding: '28px' }}>
        <div className={`wizard-pane${currentStep === 1 ? ' active' : ''}`} id="wizard-pane-1">
          <h3 className="text-lg font-bold mb-1">1. Select Donation Type</h3>
          <p className="text-xs text-muted mb-6">
            Choose the blood component you would like to contribute today.
          </p>

          <div className="grid grid-cols-2 gap-4">
            {DONATION_TYPES.map((item) => {
              const isSelected = donationType === item.type;
              return (
                <div
                  key={item.type}
                  role="button"
                  tabIndex={0}
                  className={`facility-card-select donation-type-card${isSelected ? ' selected' : ''}`}
                  data-type={item.type}
                  onClick={() => setDonationType(item.type)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setDonationType(item.type);
                    }
                  }}
                >
                  <div>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        background: item.iconBg,
                        color: item.iconColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '10px',
                      }}
                    >
                      {item.icon}
                    </div>
                    <div className="font-bold text-sm text-primary">{item.title}</div>
                    <p className="text-xs text-secondary mt-1">{item.description}</p>
                  </div>
                  <div className="mt-4">
                    <span className={`badge ${item.badgeClass}`}>{item.badgeText}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`wizard-pane${currentStep === 2 ? ' active' : ''}`} id="wizard-pane-2">
          <h3 className="text-lg font-bold mb-1">2. Choose Collection Center</h3>
          <p className="text-xs text-muted mb-6">
            Select a certified hospital or cold-chain regional blood bank near you.
          </p>

          <div className="facility-selection-grid">
            {COLLECTION_CENTERS.map((center) => {
              const isSelected = selectedCenter.name === center.name;
              return (
                <div
                  key={center.name}
                  role="button"
                  tabIndex={0}
                  className={`facility-card-select${isSelected ? ' selected' : ''}`}
                  data-name={center.name}
                  data-type={center.facilityType}
                  data-address={center.address}
                  onClick={() => setSelectedCenter(center)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedCenter(center);
                    }
                  }}
                >
                  <div>
                    <span className={`badge ${center.badgeClass}`}>{center.badgeLabel}</span>
                    <h4 className="font-bold mt-2">{center.name}</h4>
                    <p className="text-xs text-muted mt-1 flex items-center gap-1">
                      <Icons.pin size={12} /> {center.address}
                    </p>
                    <div className="text-xs text-emerald mt-2 font-medium">
                      &#10003; {center.highlight}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`wizard-pane${currentStep === 3 ? ' active' : ''}`} id="wizard-pane-3">
          <h3 className="text-lg font-bold mb-1">3. Preferred Date &amp; Slot</h3>
          <p className="text-xs text-muted mb-6">
            Select your preferred date and convenient 1-hour appointment window.
          </p>

          <div className="form-group mb-6" style={{ maxWidth: '300px' }}>
            <label className="form-label" htmlFor="schedule-date-input">
              Donation Date
            </label>
            <input
              type="date"
              id="schedule-date-input"
              className="form-input"
              min={tomorrowIso}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="form-label mb-2">Available Time Windows</div>
          <div className="grid grid-cols-3 gap-3">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`btn btn-secondary time-slot-btn${timeSlot === slot ? ' active' : ''}`}
                data-slot={slot}
                onClick={() => setTimeSlot(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        <div className={`wizard-pane${currentStep === 4 ? ' active' : ''}`} id="wizard-pane-4">
          <h3 className="text-lg font-bold mb-1">4. Medical Pre-Screening &amp; Consent</h3>
          <p className="text-xs text-muted mb-6">
            Confirm standard health criteria for blood donor safety and recipient protection.
          </p>

          <div className="flex flex-col gap-3">
            <label className="flex items-start gap-3 p-3 bg-slate-50 rounded border border-border-color cursor-pointer">
              <input
                type="checkbox"
                id="check-feel-well"
                checked={checks.feelWell}
                onChange={toggleCheck('feelWell')}
                style={{ marginTop: '2px' }}
              />
              <span className="text-xs text-secondary">
                I am currently in good health, well-rested, and free from cold, flu, fever, or
                infectious symptoms today.
              </span>
            </label>

            <label className="flex items-start gap-3 p-3 bg-slate-50 rounded border border-border-color cursor-pointer">
              <input
                type="checkbox"
                id="check-weight"
                checked={checks.weight}
                onChange={toggleCheck('weight')}
                style={{ marginTop: '2px' }}
              />
              <span className="text-xs text-secondary">
                My body weight is at least 45-50 kg and my hemoglobin levels meet standard donor
                thresholds (&ge; 12.5 g/dL).
              </span>
            </label>

            <label className="flex items-start gap-3 p-3 bg-slate-50 rounded border border-border-color cursor-pointer">
              <input
                type="checkbox"
                id="check-no-tattoo"
                checked={checks.noTattoo}
                onChange={toggleCheck('noTattoo')}
                style={{ marginTop: '2px' }}
              />
              <span className="text-xs text-secondary">
                I have not received a tattoo, body piercing, dental surgery, or major vaccination in
                the last 6 months.
              </span>
            </label>

            <label className="flex items-start gap-3 p-3 bg-slate-50 rounded border border-border-color cursor-pointer">
              <input
                type="checkbox"
                id="check-consent"
                checked={checks.consent}
                onChange={toggleCheck('consent')}
                style={{ marginTop: '2px' }}
              />
              <span className="text-xs text-secondary">
                <strong>Voluntary Informed Consent:</strong> I voluntarily agree to donate my
                blood/components for patient transfusion and clinical testing.
              </span>
            </label>
          </div>
        </div>

        <div className={`wizard-pane${currentStep === 5 ? ' active' : ''}`} id="wizard-pane-5">
          <div id="appointment-slip-mount">
            {bookedApt && (
              <div className="donor-slip animate-fade-in">
                <div className="slip-header">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        color: 'var(--crimson-primary)',
                      }}
                    >
                      <Icons.droplet size={18} />
                    </span>
                    <span className="font-extrabold text-lg text-slate-900">
                      Rakt-Setu Official Donor Pass
                    </span>
                  </div>
                  <span className="badge badge-emerald">Status: Confirmed &amp; Pre-Screened</span>
                </div>

                <div className="slip-qr-placeholder" style={{ color: 'var(--text-muted)' }}>
                  <svg
                    width="44"
                    height="44"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
                </div>
                <div className="text-center font-mono font-bold text-sm text-slate-700 mb-4">
                  {bookedApt.donorSlipCode || 'RS-APT-9821'}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                  <div>
                    <strong className="text-muted">Donor Name:</strong>
                    <div className="text-sm font-semibold">
                      {session?.name || 'Voluntary Donor'}
                    </div>
                  </div>
                  <div>
                    <strong className="text-muted">Blood Group:</strong>
                    <div className="text-sm font-bold text-crimson">
                      {session?.bloodGroup || 'O+'}
                    </div>
                  </div>
                  <div>
                    <strong className="text-muted">Center:</strong>
                    <div className="text-sm font-semibold">{bookedApt.facilityName}</div>
                  </div>
                  <div>
                    <strong className="text-muted">Donation Type:</strong>
                    <div className="text-sm font-semibold">{bookedApt.donationType}</div>
                  </div>
                  <div>
                    <strong className="text-muted">Date:</strong>
                    <div className="text-sm font-semibold">{bookedApt.date}</div>
                  </div>
                  <div>
                    <strong className="text-muted">Time Slot:</strong>
                    <div className="text-sm font-semibold">
                      {bookedApt.timeSlot || bookedApt.time}
                    </div>
                  </div>
                </div>

                <div className="p-3 text-xs bg-slate-50 border border-slate-200 rounded text-slate-600 mb-4">
                  <strong>Important Instructions:</strong> Please hydrate adequately, avoid
                  high-fat meals 3 hours prior, and carry a valid photo ID to the collection center.
                </div>

                <div className="flex gap-2 justify-center flex-wrap">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handlePrintSlip}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Icons.printer size={13} />
                    <span>Print Pass</span>
                  </button>
                  <Link to="/donor/appointments" className="btn btn-secondary btn-sm">
                    My Appointments
                  </Link>
                  <Link to="/donor/donation-history" className="btn btn-secondary btn-sm">
                    Donation History
                  </Link>
                  <Link to="/donor/dashboard" className="btn btn-primary btn-sm">
                    Go to Dashboard
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center mt-8 pt-4 border-t border-border-light">
          {currentStep > 1 && currentStep < 5 ? (
            <button
              type="button"
              className="btn btn-secondary"
              id="wizard-btn-prev"
              onClick={handleBack}
              disabled={submitting}
            >
              &larr; Back
            </button>
          ) : (
            <span />
          )}

          <div className="flex-1" />

          {currentStep < 5 && (
            <button
              type="button"
              className="btn btn-primary"
              id="wizard-btn-next"
              onClick={handleNext}
              disabled={submitting}
            >
              {submitting
                ? 'Confirming Booking...'
                : currentStep === 4
                ? 'Confirm & Generate Slip'
                : 'Continue to Next Step \u2192'}
            </button>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}
