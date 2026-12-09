import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { DonorPassModal } from '../../components/donor/DonorPassModal';
import { Icons } from '../../components/Icons';
import { useDonorProfile } from '../../hooks/useDonorProfile';
import { useConfirmDialog } from '../../hooks/useConfirmDialog';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'Confirmed', label: 'Confirmed' },
  { key: 'Completed', label: 'Completed' },
  { key: 'Cancelled', label: 'Cancelled' },
];

export function DonorAppointmentsPage() {
  const { donor } = useDonorProfile();
  const { showConfirmDialog } = useConfirmDialog();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [passModalApt, setPassModalApt] = useState(null);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiClient.donor.getAppointments();
      if (res && res.success && res.data && Array.isArray(res.data.appointments)) {
        setAppointments(res.data.appointments);
      } else if (donor?.appointments) {
        setAppointments(donor.appointments);
      }
    } catch {
      if (donor?.appointments) {
        setAppointments(donor.appointments);
      }
    } finally {
      setLoading(false);
    }
  }, [donor?.appointments]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const filteredAppointments = useMemo(() => {
    if (filter === 'ALL') return appointments;
    return appointments.filter((a) => a.status === filter);
  }, [appointments, filter]);

  const activeCount = useMemo(
    () => appointments.filter((a) => a.status === 'Confirmed').length,
    [appointments]
  );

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

  return (
    <PortalLayout portalRole="DONOR" activePageKey="appointments" pageTitle="My Appointments">
      <PortalPageHeader
        title="My Appointments & Passes"
        subtitle="Manage your scheduled blood donation appointments, view digital entry passes, or cancel bookings."
        actions={
          <Link to="/donor/schedule-donation" className="btn btn-primary btn-sm">
            + Book New Appointment
          </Link>
        }
      />

      <div className="card">
        <div
          className="card-header"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <div>
            <h3 className="card-title">Scheduled Donation Appointments</h3>
            <div className="card-subtitle" id="appointments-status-subtitle">
              Showing {filteredAppointments.length} appointments ({activeCount} active entry slips)
            </div>
          </div>

          <div className="flex gap-2" id="apt-filter-group">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`btn btn-sm btn-secondary${filter === f.key ? ' active' : ''}`}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading && appointments.length === 0 ? (
          <LoadingSpinner label="Loading scheduled appointments..." />
        ) : (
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
              <tbody id="appointments-page-table-body">
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-muted text-xs">
                      No {filter === 'ALL' ? '' : `${filter.toLowerCase()} `}appointments found.{' '}
                      <Link
                        to="/donor/schedule-donation"
                        className="text-primary font-bold"
                        style={{ marginLeft: '4px' }}
                      >
                        + Book an Appointment
                      </Link>
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map((apt) => {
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
                              <span>View / Print Pass</span>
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
        )}
      </div>

      <DonorPassModal
        isOpen={Boolean(passModalApt)}
        appointment={passModalApt}
        donor={donor}
        onClose={() => setPassModalApt(null)}
      />
    </PortalLayout>
  );
}
