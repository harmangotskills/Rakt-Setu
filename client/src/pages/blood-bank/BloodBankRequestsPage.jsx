import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Modal } from '../../components/Modal';
import { Icons } from '../../components/Icons';
import { useFacilityProfile } from '../../hooks/useFacilityProfile';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';
import PrintEngine from '../../utils/printEngine';

const COURIER_OPTIONS = [
  {
    value: 'RapidCare Van #04 (+91 98721 88411)',
    label: 'Express Medical Van #04 (Patiala RapidCare)',
  },
  {
    value: 'LifeLine Express Courier (+91 98144 22001)',
    label: 'LifeLine Express Cold Courier Unit 2',
  },
  {
    value: 'State Drone Pilot 1A (AeroMed)',
    label: 'State Health Drone Dispatch (Patiala SkyLink)',
  },
];

const STATUS_FILTERS = ['ALL', 'Pending', 'Dispatched', 'Fulfilled', 'Cancelled'];

export function BloodBankRequestsPage() {
  const { facility: bank } = useFacilityProfile('BLOOD_BANK');
  const { showToast } = useToast();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [dispatchReq, setDispatchReq] = useState(null);
  const [courier, setCourier] = useState(COURIER_OPTIONS[0].value);
  const [dispatching, setDispatching] = useState(false);

  const [matchResult, setMatchResult] = useState(null);
  const [matchingId, setMatchingId] = useState(null);
  const [reservingUnitId, setReservingUnitId] = useState(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiClient.requests.getAll();
      if (res && res.success && res.data && Array.isArray(res.data.requests)) {
        setRequests(res.data.requests);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'ALL') return requests;
    return requests.filter((r) => r.status === statusFilter);
  }, [requests, statusFilter]);

  const openFulfillModal = (req) => {
    setDispatchReq(req);
    setCourier(COURIER_OPTIONS[0].value);
  };

  const handleConfirmDispatch = async (e) => {
    e.preventDefault();
    if (!dispatchReq || dispatching) return;

    const reqId = dispatchReq._id || dispatchReq.id;
    setDispatching(true);
    try {
      await ApiClient.requests.updateStatus(
        reqId,
        'Dispatched',
        'Order allocated and dispatched from depot',
        courier
      );
      showToast(
        'Units Dispatched',
        `Dispatched ${dispatchReq.unitsRequired} units to ${dispatchReq.hospitalName} via ${courier.split('(')[0]}.`,
        'success'
      );
      setDispatchReq(null);
      await loadRequests();
    } catch (err) {
      showToast('Dispatch Failed', err.message || 'Unable to dispatch order.', 'error');
    } finally {
      setDispatching(false);
    }
  };

  const handleOpenMatchModal = async (req) => {
    const reqId = req._id || req.id;
    setMatchingId(reqId);
    try {
      const res = await ApiClient.requests.match(reqId);
      if (res && res.success && res.data) {
        setMatchResult({ req, ...res.data });
      }
    } catch (err) {
      showToast('Match Error', err.message || 'Unable to run compatibility matcher.', 'error');
    } finally {
      setMatchingId(null);
    }
  };

  const handleReserveMatchedUnit = async (unit) => {
    if (!matchResult?.req || reservingUnitId) return;
    const reqId = matchResult.req._id || matchResult.req.id;
    setReservingUnitId(unit._id);
    try {
      await ApiClient.inventory.reserveUnit(unit._id, reqId);
      showToast(
        'Unit Reserved',
        `Reserved unit ${unit.unitId} (${unit.bloodType}) for order ${matchResult.req.requestId || reqId}.`,
        'success'
      );
      setMatchResult((prev) =>
        prev
          ? {
              ...prev,
              units: (prev.units || []).filter((u) => u._id !== unit._id),
            }
          : null
      );
      await loadRequests();
    } catch (err) {
      showToast('Reservation Failed', err.message || 'Could not reserve unit.', 'error');
    } finally {
      setReservingUnitId(null);
    }
  };

  return (
    <PortalLayout portalRole="BLOOD_BANK" activePageKey="requests" pageTitle="Hospital Orders">
      <PortalPageHeader
        title="Hospital Requisition Fulfillment Queue"
        subtitle="Review incoming hospital blood orders, allocate cold-storage inventory batches, and dispatch express couriers."
        actions={
          <span className="topbar-status-chip">
            <span className="status-dot pulse" />
            <span>Live Order Stream Active</span>
          </span>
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

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Pending Clinical Requisitions</h3>
            <div className="card-subtitle">STAT &amp; Routine hospital demands</div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Fetching hospital requisition queue..." />
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Hospital Facility</th>
                  <th>Component Details</th>
                  <th>Units</th>
                  <th>Urgency Tier</th>
                  <th>Status</th>
                  <th>Courier</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody id="bloodbank-requests-table">
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center text-muted py-8 text-xs">
                      No hospital requisitions currently in queue.
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((req) => {
                    const reqId = req._id || req.id;
                    const isStat = String(req.urgency || '').includes('STAT');
                    return (
                      <tr key={reqId || req.requestId}>
                        <td>
                          <div className="font-bold text-slate-900">
                            {req.hospitalName || 'Rajindra Hospital'}
                          </div>
                          <div className="text-xs text-muted">
                            ID: {req.requestId || req._id} &bull; Case: {req.patientCaseId}
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <span
                              className="blood-badge"
                              style={{ width: '28px', height: '28px', fontSize: '0.75rem' }}
                            >
                              {req.bloodGroup}
                            </span>
                            <span className="font-semibold text-xs">{req.component}</span>
                          </div>
                        </td>
                        <td>
                          <strong>{req.unitsRequired} Units</strong>
                        </td>
                        <td>
                          <span className={`badge ${isStat ? 'badge-crimson' : 'badge-amber'}`}>
                            {req.urgency}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              req.status === 'Dispatched'
                                ? 'badge-sky'
                                : req.status === 'Fulfilled'
                                ? 'badge-emerald'
                                : req.status === 'Cancelled'
                                ? 'badge-slate'
                                : 'badge-amber'
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>
                        <td>
                          <span className="text-xs text-slate-600 font-medium">
                            {req.courier || 'Pending Dispatch'}
                          </span>
                        </td>
                        <td>
                          <div className="flex gap-1.5 flex-wrap">
                            {req.status === 'Pending' ? (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  disabled={matchingId === reqId}
                                  onClick={() => handleOpenMatchModal(req)}
                                >
                                  {matchingId === reqId ? 'Matching...' : 'Match Units'}
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-purple btn-sm"
                                  onClick={() => openFulfillModal(req)}
                                >
                                  Dispatch Order
                                </button>
                              </>
                            ) : req.status === 'Dispatched' || req.status === 'Fulfilled' ? (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => PrintEngine.printDispatchGatePass(req, bank)}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                              >
                                <Icons.printer size={13} />
                                <span>Gate Pass</span>
                              </button>
                            ) : (
                              <span className="badge badge-slate">{req.status}</span>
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

      <Modal
        isOpen={Boolean(dispatchReq)}
        onClose={() => !dispatching && setDispatchReq(null)}
        title="Allocate & Dispatch Order"
        maxWidth="480px"
      >
        {dispatchReq && (
          <form onSubmit={handleConfirmDispatch}>
            <p className="text-xs text-muted mb-4">
              Allocating{' '}
              <strong>
                {dispatchReq.unitsRequired} units of {dispatchReq.bloodGroup}
              </strong>{' '}
              for <strong>{dispatchReq.hospitalName}</strong>. Select authorized medical courier.
            </p>
            <div className="form-group">
              <label className="form-label" htmlFor="ful-courier">
                Cold-Chain Courier Unit
              </label>
              <select
                id="ful-courier"
                className="form-select"
                value={courier}
                onChange={(e) => setCourier(e.target.value)}
              >
                {COURIER_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-200">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                id="btn-fulfill-cancel"
                onClick={() => setDispatchReq(null)}
                disabled={dispatching}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-purple btn-sm"
                id="btn-fulfill-submit"
                disabled={dispatching}
              >
                {dispatching ? 'Dispatching...' : 'Confirm & Dispatch'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(matchResult)}
        onClose={() => setMatchResult(null)}
        title={`Compatible Units Match (${matchResult?.recipientBloodGroup || ''})`}
        maxWidth="620px"
      >
        {matchResult && (
          <div>
            <p className="text-xs text-muted mb-3">
              Compatible donor groups:{' '}
              <strong>{(matchResult.compatibleBloodGroups || []).join(', ')}</strong> &bull;
              Available units matched: <strong>{(matchResult.units || []).length}</strong>
            </p>
            {(matchResult.units || []).length === 0 ? (
              <div className="p-4 text-center text-xs text-muted bg-slate-50 rounded">
                No compatible unreserved blood units currently available in depot.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {(matchResult.units || []).slice(0, 8).map((u) => (
                  <div
                    key={u._id}
                    className="flex justify-between items-center p-3 border border-slate-200 rounded bg-white"
                  >
                    <div className="flex items-center gap-3">
                      <span className="blood-badge">{u.bloodType}</span>
                      <div>
                        <div className="font-bold text-xs">{u.unitId}</div>
                        <div className="text-xs text-muted">
                          {u.componentType} &bull; {u.facilityName || 'Depot'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-purple btn-sm"
                      disabled={reservingUnitId === u._id}
                      onClick={() => handleReserveMatchedUnit(u)}
                    >
                      {reservingUnitId === u._id ? 'Reserving...' : 'Reserve Unit'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </PortalLayout>
  );
}
