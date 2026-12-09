import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { DonorPassModal } from '../../components/donor/DonorPassModal';
import { CompatibilityMatrixCard } from '../../components/donor/CompatibilityMatrixCard';
import { Icons } from '../../components/Icons';
import { useDonorProfile } from '../../hooks/useDonorProfile';
import PrintEngine from '../../utils/printEngine';

function formatRecordDate(rawDate) {
  if (!rawDate) return 'Recent';
  if (typeof rawDate === 'string') return rawDate.split('T')[0];
  return new Date(rawDate).toLocaleDateString();
}

export function DonorDashboardPage() {
  const { donor, loading } = useDonorProfile();
  const navigate = useNavigate();
  const [passModalApt, setPassModalApt] = useState(null);

  const totalDonations = donor?.totalDonations || 0;
  const livesSaved = donor?.livesSaved ?? totalDonations * 3;
  const donorBadge =
    donor?.badge ||
    (totalDonations >= 10
      ? 'Champion Donor'
      : totalDonations >= 5
      ? 'Silver Donor'
      : totalDonations > 0
      ? 'Bronze Donor'
      : 'New Donor');

  const tierHint =
    totalDonations >= 10
      ? 'Highest voluntary contributor tier'
      : totalDonations >= 5
      ? `${10 - totalDonations} more donation${10 - totalDonations === 1 ? '' : 's'} to Champion tier`
      : `${5 - totalDonations} more donation${5 - totalDonations === 1 ? '' : 's'} to Silver tier`;

  const appointments = donor?.appointments || [];
  const activeApt = appointments.find((a) => a.status === 'Confirmed') || null;
  const activeAptCode = activeApt?.donorSlipCode || activeApt?.slipCode || 'RS-APT-9821';
  const recentHistory = (donor?.donations || donor?.donationHistory || []).slice(0, 3);

  const handlePrintActiveSlip = () => {
    if (!activeApt) return;
    PrintEngine.printAppointmentSlip(
      {
        donorSlipCode: activeAptCode,
        facilityName: activeApt.facilityName || 'Central Regional Blood Depot',
        address: activeApt.address || 'Medical Enclave, Healthcare Zone',
        donationType: activeApt.donationType || 'Whole Blood',
        date: activeApt.date,
        timeSlot: activeApt.time || activeApt.timeSlot || '10:00 AM - 11:30 AM',
        donorName: donor?.name || 'Voluntary Donor',
        bloodGroup: donor?.bloodGroup || 'O+',
        phone: donor?.phone || '+91 98765 43210',
      },
      donor || {}
    );
  };

  return (
    <PortalLayout portalRole="DONOR" activePageKey="dashboard" pageTitle="Overview">
      <PortalPageHeader
        title="Donor Overview"
        subtitle={
          <>
            Welcome back,{' '}
            <span id="donor-greeting-name" className="font-semibold text-primary">
              {donor?.name || 'Donor'}
            </span>
            . Here is your donation activity and eligibility status.
          </>
        }
        actions={
          <Link to="/donor/schedule-donation" className="btn btn-primary btn-sm">
            + Schedule Donation
          </Link>
        }
      />

      {loading && !donor ? (
        <LoadingSpinner label="Synchronizing donor metrics..." />
      ) : (
        <>
          <div className="donor-hero-card">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="badge badge-crimson">Voluntary Donor Network</span>
                <span className="blood-badge" id="donor-hero-bloodgroup">
                  {donor?.bloodGroup || 'O+'}
                </span>
              </div>
              <h3 className="text-xl font-bold text-primary">Active Life-Saving Contributor</h3>
              <p className="text-xs text-secondary mt-1 max-width-md">
                Your voluntary donations have supported trauma emergencies and surgical recovery
                across regional hospitals.
              </p>
              <div className="flex gap-2 mt-4">
                <Link to="/donor/schedule-donation" className="btn btn-primary btn-sm">
                  + Schedule Donation
                </Link>
                <Link to="/donor/donation-history" className="btn btn-secondary btn-sm">
                  Donation History
                </Link>
              </div>
            </div>

            <div className="eligibility-countdown-box">
              <div className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                Next Eligible Date
              </div>
              <div className="eligibility-days" id="donor-eligibility-days">
                {donor?.daysUntilEligible ?? 0}
              </div>
              <div className="text-xs font-semibold text-primary mt-1">Days Remaining</div>
              <div className="text-xs text-muted mt-1" id="donor-next-date">
                {donor?.nextEligibleDate || 'Immediate'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Total Donations</span>
                <div className="stat-card-icon stat-icon-crimson">
                  <Icons.droplet size={18} />
                </div>
              </div>
              <div className="stat-card-value" id="stat-total-donations">
                {totalDonations}
              </div>
              <div className="stat-card-meta text-emerald">
                <span>&#10003; Verified in City Registry</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Estimated Lives Saved</span>
                <div className="stat-card-icon stat-icon-emerald">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </div>
              </div>
              <div className="stat-card-value" id="stat-lives-saved">
                {livesSaved}
              </div>
              <div className="stat-card-meta text-muted">
                <span>Calculated at 3 components per donation</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Donor Tier</span>
                <div className="stat-card-icon stat-icon-amber">
                  <Icons.award size={18} />
                </div>
              </div>
              <div
                className="stat-card-value"
                style={{ fontSize: '1.35rem' }}
                id="stat-donor-badge"
              >
                {donorBadge}
              </div>
              <div className="stat-card-meta text-muted">
                <span>{tierHint}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6">
            <div style={{ gridColumn: 'span 5' }}>
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Next Scheduled Appointment</h3>
                    <div className="card-subtitle">Active booking slip</div>
                  </div>
                </div>
                <div className="card-body" id="upcoming-appointment-box">
                  {activeApt ? (
                    <div
                      className="card p-5"
                      style={{ borderLeft: '4px solid var(--crimson-600)', padding: '1.5rem' }}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <span className="badge badge-emerald">Appointment Confirmed</span>
                          <h4 className="font-bold text-lg mt-2">{activeApt.facilityName}</h4>
                          <p className="text-xs text-muted mt-1 flex items-center gap-1">
                            <Icons.pin size={13} />{' '}
                            <span>{activeApt.address || 'Central Healthcare Zone'}</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-slate-900">{activeApt.date}</div>
                          <div className="text-xs text-muted">
                            {activeApt.time || activeApt.timeSlot || '10:00 AM'}
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-3 border-t border-slate-100 mt-2">
                        <div className="text-xs">
                          <strong>Pass Code:</strong>{' '}
                          <code
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 700,
                              color: 'var(--crimson-600)',
                            }}
                          >
                            {activeAptCode}
                          </code>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setPassModalApt(activeApt)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Icons.dashboard size={12} />
                            <span>View Pass</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={handlePrintActiveSlip}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Icons.printer size={12} />
                            <span>Print</span>
                          </button>
                          <Link to="/donor/appointments" className="btn btn-ghost btn-sm">
                            All Passes &rarr;
                          </Link>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      icon="calendar"
                      title="No Upcoming Appointments"
                      subtitle="You are eligible to schedule your next blood or platelet donation at any verified center."
                      ctaText="Book Donation Slot"
                      onAction={() => navigate('/donor/schedule-donation')}
                    />
                  )}
                </div>
              </div>
            </div>

            <div style={{ gridColumn: 'span 7' }}>
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Recent Donations</h3>
                    <div className="card-subtitle">Verified contribution records</div>
                  </div>
                  <Link to="/donor/donation-history" className="btn btn-ghost btn-sm">
                    View All History &rarr;
                  </Link>
                </div>
                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Facility</th>
                        <th>Type</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody id="donor-recent-table-body">
                      {recentHistory.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="text-center text-muted py-4">
                            No donation records yet. Schedule your first donation!
                          </td>
                        </tr>
                      ) : (
                        recentHistory.map((h, idx) => (
                          <tr key={h._id || h.certificateId || idx}>
                            <td>
                              <strong>{formatRecordDate(h.date)}</strong>
                            </td>
                            <td>
                              {h.facility || h.facilityName || 'Patiala Central Blood Centre'}
                            </td>
                            <td>
                              <span className="badge badge-slate">
                                {h.donationType || 'Whole Blood'}
                              </span>
                            </td>
                            <td>
                              <span className="badge badge-emerald">Verified &amp; Approved</span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <CompatibilityMatrixCard initialGroup={donor?.bloodGroup || 'O+'} />
        </>
      )}

      <DonorPassModal
        isOpen={Boolean(passModalApt)}
        appointment={passModalApt}
        donor={donor}
        onClose={() => setPassModalApt(null)}
      />
    </PortalLayout>
  );
}
