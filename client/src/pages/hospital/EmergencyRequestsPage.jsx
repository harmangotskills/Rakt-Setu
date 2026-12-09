import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Icons } from '../../components/Icons';
import { useFacilityProfile } from '../../hooks/useFacilityProfile';
import { useConfirmDialog } from '../../hooks/useConfirmDialog';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';
import PrintEngine from '../../utils/printEngine';

const STATUS_FILTERS = ['ALL', 'Pending', 'Dispatched', 'Fulfilled', 'Cancelled'];

export function EmergencyRequestsPage() {
  const { facility: hospital } = useFacilityProfile('HOSPITAL');
  const { showConfirmDialog } = useConfirmDialog();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const initialCreated = location.state?.createdRequest || null;
  const initialConfirmation = location.state?.confirmationMessage || '';

  const [requests, setRequests] = useState(initialCreated ? [initialCreated] : []);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [confirmationBanner, setConfirmationBanner] = useState(initialConfirmation);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await ApiClient.requests.getAll();
      if (res && res.success && res.data && Array.isArray(res.data.requests)) {
        const fetched = res.data.requests;
        if (initialCreated) {
          const createdKey = initialCreated._id || initialCreated.requestId;
          const alreadyPresent = fetched.some(
            (item) => (item._id && item._id === createdKey) || (item.requestId && item.requestId === initialCreated.requestId)
          );
          setRequests(alreadyPresent ? fetched : [initialCreated, ...fetched]);
        } else {
          setRequests(fetched);
        }
      }
    } catch (err) {
      setLoadError(err?.message || 'Unable to load requisition tracking feed.');
    } finally {
      setLoading(false);
    }
  }, [initialCreated]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'ALL') return requests;
    return requests.filter((r) => r.status === statusFilter);
  }, [requests, statusFilter]);

  const handleMarkReceived = (req) => {
    const reqId = req._id || req.id;
    if (busyId) return;

    showConfirmDialog({
      title: 'Acknowledge Delivery & Stock Intake',
      message: `Confirm receipt of ${req.unitsRequired} Units of ${req.bloodGroup} ${req.component}? Status will transition to Fulfilled in MongoDB.`,
      confirmText: 'Confirm Delivery',
      onConfirm: async () => {
        setBusyId(reqId);
        try {
          await ApiClient.requests.updateStatus(
            reqId,
            'Fulfilled',
            'Blood units received and accepted into clinical care unit.',
            'Delivered to OT/ICU'
          );
          showToast(
            'Delivery Confirmed',
            `${req.unitsRequired} units marked as Fulfilled in database.`,
            'success'
          );
          await loadRequests();
        } catch (err) {
          showToast('Action Failed', err.message || 'Unable to confirm delivery.', 'error');
        } finally {
          setBusyId(null);
        }
      },
    });
  };

  const handleCancelRequest = (req) => {
    const reqId = req._id || req.id;
    if (busyId) return;

    showConfirmDialog({
      title: 'Cancel Requisition',
      message:
        'Are you sure you want to cancel this blood requisition? Reserved units will be released back to the donor pool.',
      confirmText: 'Yes, Cancel',
      destructive: true,
      onConfirm: async () => {
        setBusyId(reqId);
        try {
          await ApiClient.requests.updateStatus(
            reqId,
            'Cancelled',
            'Cancelled by clinical staff'
          );
          showToast('Order Cancelled', 'Requisition cancelled in MongoDB.', 'info');
          await loadRequests();
        } catch (err) {
          showToast('Action Failed', err.message || 'Unable to cancel order.', 'error');
        } finally {
          setBusyId(null);
        }
      },
    });
  };

  return (
    <PortalLayout
      portalRole="HOSPITAL"
      activePageKey="emergency-requests"
      pageTitle="Emergency Tracking"
    >
      <PortalPageHeader
        title="Emergency STAT Requisition Tracker"
        subtitle="Live GPS and cold-chain courier tracking for high-priority emergency blood dispatches."
        actions={
          <Link to="/hospital/request-blood" className="btn btn-primary btn-sm">
            + New STAT Order
          </Link>
        }
      />

      <div className="flex gap-2 mb-6 flex-wrap">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            className={`btn btn-sm btn-secondary${statusFilter === st ? ' active' : ''}`}
            onClick={() => setStatusFilter(st)}
          >
            {st === 'ALL' ? 'All Orders' : st}
          </button>
        ))}
      </div>

      {confirmationBanner && (
        <div
          id="req-confirmation-banner"
          role="status"
          aria-live="polite"
          className="mb-4 flex items-center justify-between gap-3"
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--success-bg)',
            border: '1px solid var(--success-border)',
            color: 'var(--success-color)',
            fontSize: '0.875rem',
            fontWeight: 500,
          }}
        >
          <span>{confirmationBanner}</span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setConfirmationBanner('')}
            aria-label="Dismiss confirmation banner"
          >
            ✕
          </button>
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-3"
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#991B1B',
            fontSize: '0.875rem',
          }}
        >
          <span>{loadError}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadRequests}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading emergency dispatch stream..." />
      ) : (
        <div id="emergency-requests-container">
          {filteredRequests.length === 0 ? (
            <EmptyState
              icon="emergency"
              title="No Active Emergency Tracking"
              subtitle="Submit a new STAT requisition to track priority courier logistics and real-time blood delivery."
              ctaText="+ Create STAT Requisition"
              onAction={() => navigate('/hospital/request-blood')}
            />
          ) : (
            filteredRequests.map((r) => {
              const reqId = r._id || r.id;
              const isHighUrgency =
                r.urgency === 'STAT' ||
                r.urgency === 'CRITICAL (STAT)' ||
                r.urgency === 'Critical';
              const statusClass =
                r.status === 'Dispatched'
                  ? 'badge-sky'
                  : r.status === 'Fulfilled'
                  ? 'badge-emerald'
                  : r.status === 'Cancelled'
                  ? 'badge-slate'
                  : 'badge-amber';

              return (
                <div key={reqId || r.requestId} className="emergency-stat-card animate-fade-in">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`badge ${isHighUrgency ? 'badge-crimson' : 'badge-amber'}`}>
                          {r.urgency || 'ROUTINE'}
                        </span>
                        {r.requestId && (
                          <span className="badge badge-slate" style={{ fontFamily: 'var(--font-mono)' }}>
                            {r.requestId}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-lg text-slate-900 mt-2">
                        {r.bloodGroup} {r.component} ({r.unitsRequired} Units)
                      </h4>
                      <p className="text-xs text-muted mt-1">
                        Case ID: <strong>{r.patientCaseId}</strong> &bull; Dept:{' '}
                        {r.department || 'Trauma'}
                      </p>
                      <div className="text-xs text-slate-700 mt-2 font-medium flex items-center gap-1.5">
                        <Icons.building size={13} />{' '}
                        <span>Depot: {r.targetBloodBank || 'Patiala Central Blood Centre'}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`badge ${statusClass}`}>{r.status}</span>
                      <div className="text-xs font-semibold text-slate-600 mt-2">
                        {r.courier || 'Awaiting Dispatch'}
                      </div>
                      <div className="text-xs text-muted mt-1">
                        {new Date(r.createdAt || Date.now()).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => PrintEngine.printRequisitionSlip(r, hospital)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Icons.printer size={13} />
                      <span>Print Slip</span>
                    </button>

                    {r.status === 'Dispatched' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={busyId === reqId}
                        onClick={() => handleMarkReceived(r)}
                      >
                        Confirm Delivery Receipt
                      </button>
                    )}

                    {r.status === 'Pending' && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm text-crimson"
                        disabled={busyId === reqId}
                        onClick={() => handleCancelRequest(r)}
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </PortalLayout>
  );
}
