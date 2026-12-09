import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { DonorPassModal } from '../../components/donor/DonorPassModal';
import { Icons } from '../../components/Icons';
import { useDonorProfile } from '../../hooks/useDonorProfile';
import { useConfirmDialog } from '../../hooks/useConfirmDialog';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';
import PrintEngine from '../../utils/printEngine';

export function DonationHistoryPage() {
  const { donor } = useDonorProfile();
  const { showConfirmDialog } = useConfirmDialog();
  const { showToast } = useToast();

  const [donations, setDonations] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [passModalApt, setPassModalApt] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiClient.donor.getHistory();
      if (res && res.success && res.data) {
        if (Array.isArray(res.data.donations)) {
          setDonations(res.data.donations);
        }
        if (Array.isArray(res.data.appointments)) {
          setAppointments(res.data.appointments);
        }
      }
    } catch {
      if (donor?.donations) setDonations(donor.donations);
      if (donor?.appointments) setAppointments(donor.appointments);
    } finally {
      setLoading(false);
    }
  }, [donor?.appointments, donor?.donations]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const activeAppointmentsCount = appointments.filter((a) => a.status === 'Confirmed').length;

  const handleCancelAppointment = (apt) => {
    const aptId = apt._id || apt.id;
    showConfirmDialog({
      title: 'Cancel Appointment',
      message: 'Are you sure you want to cancel this scheduled donation appointment?',
      confirmText: 'Yes, Cancel',
      destructive: true,
      onConfirm: async () => {
        try {
          await ApiClient.donor.cancelAppointment(aptId);
          setAppointments((prev) =>
            prev.map((item) =>
              (item._id || item.id) === aptId ? { ...item, status: 'Cancelled' } : item
            )
          );
          showToast(
            'Appointment Cancelled',
            'Your booking has been cancelled in the registry.',
            'info'
          );
        } catch (err) {
          showToast(
            'Cancellation Failed',
            err.message || 'Unable to cancel appointment.',
            'error'
          );
        }
      },
    });
  };

  const handlePrintCertificate = (record) => {
    PrintEngine.printDonationCertificate(
      {
        certificateId: record.certificateId,
        date: record.date,
        facility: record.facility || record.facilityName,
        donationType: record.donationType || 'Whole Blood',
        donorName: donor?.name || 'Valued Voluntary Donor',
        bloodGroup: donor?.bloodGroup || 'O+',
      },
      donor || {}
    );
  };

  return (
    <PortalLayout portalRole="DONOR" activePageKey="history" pageTitle="Donation History">
      <PortalPageHeader
        title="My Donation History"
        subtitle="Official records of your voluntary contributions, scheduled appointments, and verified digital certificates."
        actions={
          <Link to="/donor/schedule-donation" className="btn btn-primary btn-sm">
            + Book Next Donation
          </Link>
        }
      />

      {loading && donations.length === 0 && appointments.length === 0 ? (
        <LoadingSpinner label="Retrieving donation history..." />
      ) : (
        <>
          <div className="card mb-6" style={{ marginBottom: '24px' }}>
            <div
              className="card-header"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <div>
                <h3 className="card-title">Scheduled Appointments &amp; Digital Passes</h3>
                <div className="card-subtitle" id="appointments-total-count">
                  {activeAppointmentsCount} Active Scheduled{' '}
                  {activeAppointmentsCount === 1 ? 'Pass' : 'Passes'} &bull;{' '}
                  {appointments.length} Total Bookings
                </div>
              </div>
              <Link
                to="/donor/appointments"
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.75rem' }}
              >
                Manage All Appointments &rarr;
              </Link>
            </div>

            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Pass Code</th>
                    <th>Appointment Window</th>
                    <th>Collection Center</th>
                    <th>Donation Type</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody id="appointments-table-body">
                  {appointments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-6 text-muted text-xs">
                        No scheduled donation appointments yet.{' '}
                        <Link
                          to="/donor/schedule-donation"
                          className="text-primary font-bold"
                          style={{ marginLeft: '4px' }}
                        >
                          + Schedule Your First Appointment
                        </Link>
                      </td>
                    </tr>
                  ) : (
                    appointments.map((apt) => {
                      const code = apt.donorSlipCode || apt.slipCode || 'RS-APT-9821';
                      return (
                        <tr key={apt._id || apt.id || code}>
                          <td>
                            <span
                              className="badge badge-crimson font-mono font-bold"
                              style={{ letterSpacing: '0.05em' }}
                            >
                              {code}
                            </span>
                          </td>
                          <td>
                            <strong>{apt.date}</strong>
                            <br />
                            <span className="text-xs text-muted">
                              {apt.time || apt.timeSlot || '10:00 AM - 11:30 AM'}
                            </span>
                          </td>
                          <td>
                            <strong>{apt.facilityName || 'Patiala Central Blood Centre'}</strong>
                            <br />
                            <span className="text-xs text-muted">{apt.address || 'Patiala'}</span>
                          </td>
                          <td>
                            <span className="badge badge-slate">
                              {apt.donationType || 'Whole Blood'}
                            </span>
                          </td>
                          <td>
                            {apt.status === 'Confirmed' ? (
                              <span className="badge badge-emerald">&#9679; Confirmed</span>
                            ) : apt.status === 'Completed' ? (
                              <span className="badge badge-sky">Completed</span>
                            ) : (
                              <span className="badge badge-slate">Cancelled</span>
                            )}
                          </td>
                          <td>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setPassModalApt(apt)}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                              >
                                <Icons.dashboard size={13} />
                                <span>View Pass</span>
                              </button>
                              {apt.status === 'Confirmed' && (
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm text-crimson"
                                  onClick={() => handleCancelAppointment(apt)}
                                  title="Cancel this appointment"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Completed Donations Log</h3>
                <div className="card-subtitle" id="history-total-count">
                  {donations.length} Completed Donations &bull; Authenticated Clinical Records
                </div>
              </div>
            </div>

            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Donation Date</th>
                    <th>Collection Center</th>
                    <th>Component Type</th>
                    <th>Quantity</th>
                    <th>Laboratory Screening</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody id="history-table-body">
                  {donations.length === 0 ? (
                    <tr>
                      <td colSpan={6}>
                        <EmptyState
                          icon="history"
                          title="No Completed Donations"
                          subtitle="Completed donation records and verified digital certificates will appear here after facility confirmation."
                        />
                      </td>
                    </tr>
                  ) : (
                    donations.map((h, idx) => (
                      <tr key={h._id || h.certificateId || idx}>
                        <td>
                          <strong>{h.date}</strong>
                        </td>
                        <td>{h.facility || h.facilityName}</td>
                        <td>
                          <span className="badge badge-slate">
                            {h.donationType || 'Whole Blood'}
                          </span>
                        </td>
                        <td>
                          <strong>{h.units || 1} Unit</strong>
                        </td>
                        <td>
                          <span className="badge badge-emerald">
                            &#10003; {h.testStatus || 'Screened & Approved'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handlePrintCertificate(h)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Icons.award size={13} />
                            <span>Certificate</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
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
