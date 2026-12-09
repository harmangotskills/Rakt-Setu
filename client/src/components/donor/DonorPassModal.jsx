import React, { useEffect } from 'react';
import { Icons } from '../Icons';
import PrintEngine from '../../utils/printEngine';

/**
 * Modal displaying the official Rakt-Setu Donor Appointment Pass
 * with one-click A4 slip printing via PrintEngine.
 */
export function DonorPassModal({ isOpen, appointment, donor, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !appointment) return null;

  const code = appointment.donorSlipCode || appointment.slipCode || 'RS-APT-9821';
  const statusText = appointment.status || 'Confirmed';
  const statusBadgeClass =
    statusText === 'Confirmed'
      ? 'badge-emerald'
      : statusText === 'Completed'
      ? 'badge-sky'
      : 'badge-slate';

  const handlePrint = () => {
    PrintEngine.printAppointmentSlip(
      {
        donorSlipCode: code,
        facilityName: appointment.facilityName || 'Central Regional Blood Depot',
        address: appointment.address || 'Medical Enclave, Healthcare Zone',
        donationType: appointment.donationType || 'Whole Blood',
        date: appointment.date,
        timeSlot: appointment.time || appointment.timeSlot || '10:00 AM - 11:30 AM',
        donorName: donor?.name || 'Voluntary Donor',
        bloodGroup: donor?.bloodGroup || 'O+',
        phone: donor?.phone || '+91 98765 43210',
      },
      donor || {}
    );
  };

  return (
    <div
      id="pass-modal-backdrop"
      className="modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-label="Official Donor Pass"
      style={{
        display: 'flex',
        position: 'fixed',
        inset: 0,
        background: 'rgba(15,23,42,0.65)',
        zIndex: 1050,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className="modal-card"
        style={{
          background: '#ffffff',
          borderRadius: '16px',
          maxWidth: '500px',
          width: '100%',
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            fontSize: '1.25rem',
            cursor: 'pointer',
            color: 'var(--text-muted)',
          }}
        >
          &times;
        </button>

        <div id="pass-modal-content" style={{ padding: '24px' }}>
          <div
            className="donor-slip animate-fade-in"
            style={{
              padding: 0,
              boxShadow: 'none',
              border: 'none',
              background: 'transparent',
            }}
          >
            <div className="slip-header text-center mb-3">
              <div className="flex items-center justify-center gap-2 mb-1">
                <span style={{ display: 'flex', alignItems: 'center', color: 'var(--crimson-primary)' }}>
                  <Icons.droplet size={18} />
                </span>
                <span className="font-extrabold text-lg text-slate-900">
                  Rakt-Setu Official Donor Pass
                </span>
              </div>
              <span className={`badge ${statusBadgeClass}`}>Status: {statusText}</span>
            </div>

            <div
              className="slip-qr-placeholder text-center py-4"
              style={{
                color: 'var(--text-muted)',
                background: '#f8fafc',
                borderRadius: '8px',
                marginBottom: '12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg
                width="64"
                height="64"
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
              <div
                className="font-mono font-bold text-sm text-slate-800 mt-2"
                style={{ letterSpacing: '0.08em' }}
              >
                {code}
              </div>
            </div>

            <div
              className="grid grid-cols-2 gap-3 text-xs mb-4"
              style={{ background: '#f1f5f9', padding: '12px', borderRadius: '8px' }}
            >
              <div>
                <strong className="text-muted">Donor Name:</strong>
                <div className="text-sm font-semibold text-slate-800">
                  {donor?.name || 'Voluntary Donor'}
                </div>
              </div>
              <div>
                <strong className="text-muted">Blood Group:</strong>
                <div className="text-sm font-bold text-crimson">{donor?.bloodGroup || 'O+'}</div>
              </div>
              <div>
                <strong className="text-muted">Center:</strong>
                <div className="text-sm font-semibold text-slate-800">
                  {appointment.facilityName || 'Patiala Central Blood Centre'}
                </div>
              </div>
              <div>
                <strong className="text-muted">Donation Type:</strong>
                <div className="text-sm font-semibold text-slate-800">
                  {appointment.donationType || 'Whole Blood'}
                </div>
              </div>
              <div>
                <strong className="text-muted">Date:</strong>
                <div className="text-sm font-semibold text-slate-800">{appointment.date}</div>
              </div>
              <div>
                <strong className="text-muted">Time Slot:</strong>
                <div className="text-sm font-semibold text-slate-800">
                  {appointment.time || appointment.timeSlot || '10:00 AM - 11:30 AM'}
                </div>
              </div>
            </div>

            <div className="p-3 text-xs bg-amber-50 border border-amber-200 rounded text-amber-800 mb-4">
              <strong>Important Instructions:</strong> Carry this digital pass along with a valid
              Government photo ID to the donation collection desk. Hydrate well prior to collection.
            </div>

            <div className="flex gap-2 justify-center pt-2 border-t border-slate-200">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handlePrint}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Icons.printer size={13} />
                <span>Print Official Slip</span>
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
