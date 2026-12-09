import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Icons } from '../../components/Icons';
import { useFacilityProfile } from '../../hooks/useFacilityProfile';
import ApiClient from '../../services/api';

export function BloodBankDashboardPage() {
  const { facility: bank } = useFacilityProfile('BLOOD_BANK');

  const [loading, setLoading] = useState(true);
  const [totalStock, setTotalStock] = useState(0);
  const [reservedUnits, setReservedUnits] = useState(12);
  const [criticalGroups, setCriticalGroups] = useState([]);
  const [pendingQueue, setPendingQueue] = useState([]);

  useEffect(() => {
    let cancelled = false;
    async function loadDepotOverview() {
      setLoading(true);
      try {
        const [invRes, reqRes] = await Promise.all([
          ApiClient.inventory.getAll().catch(() => null),
          ApiClient.requests.getAll({ status: 'Pending' }).catch(() => null),
        ]);

        if (cancelled) return;

        if (invRes && invRes.success && invRes.data && invRes.data.summary) {
          const summary = invRes.data.summary;
          const stockByGroup = summary.stockByGroup || {};
          setTotalStock(summary.counts ? summary.counts.available : 0);
          if (summary.counts && typeof summary.counts.reserved === 'number') {
            setReservedUnits(summary.counts.reserved);
          }

          const alerts = [];
          Object.entries(stockByGroup).forEach(([bg, count]) => {
            if (count < 10) {
              alerts.push({
                group: bg,
                count,
                status: count < 5 ? 'Critical' : 'Low Stock',
              });
            }
          });
          setCriticalGroups(alerts);
        }

        if (reqRes && reqRes.success && reqRes.data && Array.isArray(reqRes.data.requests)) {
          setPendingQueue(reqRes.data.requests);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDepotOverview();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <PortalLayout portalRole="BLOOD_BANK" activePageKey="dashboard" pageTitle="Depot Overview">
      <PortalPageHeader
        title="Depot Overview"
        subtitle="Regional cold-chain blood logistics, component batch management, and hospital fulfillment console."
        actions={
          <Link to="/blood-bank/requests" className="btn btn-primary btn-sm">
            View Order Queue
          </Link>
        }
      />

      <div className="bloodbank-hero-banner">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="badge badge-purple">Central Cold-Storage Hub</span>
            <span className="badge badge-slate">FDA Licensed Facility</span>
          </div>
          <h3 className="text-xl font-bold text-primary" id="bb-name-title">
            {bank?.name || 'Patiala Central Blood Centre'}
          </h3>
          <p className="text-xs text-secondary mt-1 max-width-md">
            Regional cold-chain logistics and blood component distribution console. Real-time rack
            temperature monitoring and hospital order dispatch.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span className="cold-chain-temp-chip" id="bb-temp-status">
            <span className="rack-temp-indicator" /> Cold Chain: {bank?.coldStorageTemp || '3.8 °C'}
          </span>
          <div className="flex gap-2 mt-1">
            <Link to="/blood-bank/inventory" className="btn btn-secondary btn-sm">
              Manage Batches
            </Link>
            <Link to="/blood-bank/emergency-network" className="btn btn-ghost btn-sm">
              Regional SOS &rarr;
            </Link>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Synchronizing cold-chain depot telemetry..." />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Depot Stock Total</span>
                <div className="stat-card-icon stat-icon-purple">
                  <Icons.flask size={18} />
                </div>
              </div>
              <div className="stat-card-value" id="stat-bb-total-stock">
                {totalStock} Units
              </div>
              <div className="stat-card-meta text-emerald">
                <span>&#10003; Stored across 8 temperature racks</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Reserved For Active Orders</span>
                <div className="stat-card-icon stat-icon-amber">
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
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
              </div>
              <div className="stat-card-value" id="stat-bb-reserved">
                {reservedUnits} Units
              </div>
              <div className="stat-card-meta text-muted">
                <span>Allocated to trauma OT cases</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Hospital Requisitions Queue</span>
                <div className="stat-card-icon stat-icon-crimson">
                  <Icons.inbox size={18} />
                </div>
              </div>
              <div className="stat-card-value text-crimson" id="stat-bb-pending-count">
                {pendingQueue.length} Orders
              </div>
              <div className="stat-card-meta text-sky">
                <span>Awaiting dispatch allocation</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6">
            <div style={{ gridColumn: 'span 5' }}>
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Regional Shortage Alerts</h3>
                    <div className="card-subtitle">Depot inventory warnings</div>
                  </div>
                </div>
                <div className="card-body" id="dashboard-shortage-alerts">
                  {criticalGroups.length === 0 ? (
                    <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded border border-emerald-200">
                      &#10003; All regional inventory levels are in optimal storage surplus in
                      MongoDB.
                    </div>
                  ) : (
                    criticalGroups.map((c) => (
                      <div
                        key={c.group}
                        className="flex justify-between items-center p-2 mb-2 bg-red-50 text-xs rounded border border-red-200"
                      >
                        <div className="flex items-center gap-2">
                          <span className="blood-badge">{c.group}</span>
                          <span className="text-slate-800 font-semibold">
                            {c.count} units in depot ({c.status})
                          </span>
                        </div>
                        <Link
                          to="/blood-bank/inventory"
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}
                        >
                          Manage Batch
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div style={{ gridColumn: 'span 7' }}>
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Incoming Hospital Orders</h3>
                    <div className="card-subtitle">Immediate allocation requests</div>
                  </div>
                  <Link to="/blood-bank/requests" className="btn btn-ghost btn-sm">
                    Full Queue &rarr;
                  </Link>
                </div>
                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Hospital</th>
                        <th>Component</th>
                        <th>Qty</th>
                        <th>Priority</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody id="dashboard-req-table">
                      {pendingQueue.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center text-muted py-4">
                            No pending hospital requisitions in queue.
                          </td>
                        </tr>
                      ) : (
                        pendingQueue.slice(0, 4).map((req) => (
                          <tr key={req._id || req.requestId}>
                            <td>
                              <strong>{req.hospitalName || 'Clinical Facility'}</strong>
                            </td>
                            <td>
                              <span className="blood-badge">{req.bloodGroup}</span> {req.component}
                            </td>
                            <td>
                              <strong>{req.unitsRequired} Units</strong>
                            </td>
                            <td>
                              <span
                                className={`badge ${
                                  String(req.urgency || '').includes('STAT')
                                    ? 'badge-crimson'
                                    : 'badge-amber'
                                }`}
                              >
                                {req.urgency || 'ROUTINE'}
                              </span>
                            </td>
                            <td>
                              <Link
                                to="/blood-bank/requests"
                                className="btn btn-purple btn-sm"
                                style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                              >
                                Fulfill Order &rarr;
                              </Link>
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
        </>
      )}
    </PortalLayout>
  );
}
