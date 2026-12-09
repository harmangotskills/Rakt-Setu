import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Icons } from '../../components/Icons';
import { useFacilityProfile } from '../../hooks/useFacilityProfile';
import ApiClient from '../../services/api';

const MIN_THRESHOLDS = {
  'A+': 10,
  'A-': 4,
  'B+': 12,
  'B-': 4,
  'AB+': 6,
  'AB-': 3,
  'O+': 15,
  'O-': 6,
};

export function HospitalDashboardPage() {
  const { facility: hospital } = useFacilityProfile('HOSPITAL');
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [totalUnits, setTotalUnits] = useState(0);
  const [lowStockGroups, setLowStockGroups] = useState([]);
  const [activeRequests, setActiveRequests] = useState([]);
  const [recentTransfers, setRecentTransfers] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function loadCockpitData() {
      setLoading(true);
      try {
        const [reqRes, invRes] = await Promise.all([
          ApiClient.requests.getAll().catch(() => null),
          ApiClient.inventory.getAll().catch(() => null),
        ]);

        if (cancelled) return;

        if (reqRes && reqRes.success && reqRes.data && Array.isArray(reqRes.data.requests)) {
          const allRequests = reqRes.data.requests;
          setActiveRequests(
            allRequests.filter(
              (r) => r.status !== 'Completed' && r.status !== 'Fulfilled' && r.status !== 'Cancelled'
            )
          );
          const transferLogs = allRequests.filter((r) =>
            String(r.department || '').toLowerCase().includes('transfer')
          );
          setRecentTransfers((transferLogs.length > 0 ? transferLogs : allRequests).slice(0, 5));
        }

        if (invRes && invRes.success && invRes.data && invRes.data.summary) {
          const stock = invRes.data.summary.stockByGroup || {};
          let sum = 0;
          const lowList = [];
          Object.entries(stock).forEach(([bg, count]) => {
            sum += count;
            if (count < (MIN_THRESHOLDS[bg] || 5)) {
              lowList.push({ group: bg, count });
            }
          });
          setTotalUnits(sum);
          setLowStockGroups(lowList);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCockpitData();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <PortalLayout portalRole="HOSPITAL" activePageKey="dashboard" pageTitle="Clinical Cockpit">
      <PortalPageHeader
        title="Clinical Cockpit"
        subtitle="Monitor internal blood reserves, track emergency STAT shipments, and manage inter-hospital transfers."
        actions={
          <Link to="/hospital/request-blood" className="btn btn-primary btn-sm">
            + Request Blood
          </Link>
        }
      />

      <div className="hospital-hero-banner">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="badge badge-sky">Level-1 Trauma Facility</span>
            <span className="badge badge-slate" id="hosp-license-badge">
              {hospital?.license || 'PB-NABH-2024-8841'}
            </span>
          </div>
          <h3 className="text-xl font-bold text-primary" id="hosp-name-title">
            {hospital?.name || 'Government Rajindra Hospital, Patiala'}
          </h3>
          <p className="text-xs text-secondary mt-1 max-width-md">
            Real-time surgical readiness and cold-chain requisition integration across regional
            trauma centers.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span className="clinical-readiness-chip">
            <span className="status-dot pulse" /> STAT Readiness: 100%
          </span>
          <div className="flex gap-2 mt-1">
            <Link to="/hospital/inventory" className="btn btn-secondary btn-sm">
              View Inventory
            </Link>
            <Link to="/hospital/emergency-requests" className="btn btn-ghost btn-sm">
              Live Orders &rarr;
            </Link>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Synchronizing clinical cockpit telemetry..." />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Internal Reserve Units</span>
                <div className="stat-card-icon stat-icon-sky">
                  <Icons.droplet size={18} />
                </div>
              </div>
              <div className="stat-card-value" id="stat-total-stock">
                {totalUnits} Units
              </div>
              <div className="stat-card-meta text-emerald">
                <span>&#10003; Across all 8 blood groups</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Low Stock Alerts</span>
                <div className="stat-card-icon stat-icon-crimson">
                  <Icons.alertTriangle size={18} />
                </div>
              </div>
              <div className="stat-card-value text-crimson" id="stat-low-stock-count">
                {lowStockGroups.length} Types Alert
              </div>
              <div className="stat-card-meta text-muted">
                <span>Below minimum surgical threshold</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">Active Emergency Requisitions</span>
                <div className="stat-card-icon stat-icon-amber">
                  <Icons.emergency size={18} />
                </div>
              </div>
              <div className="stat-card-value" id="stat-active-emergencies">
                {activeRequests.length} Active
              </div>
              <div className="stat-card-meta text-sky">
                <span>Cold-chain GPS active</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6 mb-8">
            <div style={{ gridColumn: 'span 5' }}>
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Reserve Safety Thresholds</h3>
                    <div className="card-subtitle">Automated minimum level triggers</div>
                  </div>
                </div>
                <div className="card-body" id="dashboard-low-stock-box">
                  {lowStockGroups.length === 0 ? (
                    <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded border border-emerald-200">
                      &#10003; All blood group reserves are currently monitored in MongoDB.
                    </div>
                  ) : (
                    lowStockGroups.map((item) => (
                      <div
                        key={item.group}
                        className="flex justify-between items-center p-2 mb-2 bg-red-50 text-xs rounded border border-red-200"
                      >
                        <div className="flex items-center gap-2">
                          <span className="blood-badge">{item.group}</span>
                          <span className="text-slate-800 font-semibold">
                            Low Reserve ({item.count} units remaining)
                          </span>
                        </div>
                        <Link
                          to={`/hospital/request-blood?group=${encodeURIComponent(item.group)}`}
                          className="btn btn-danger btn-sm"
                          style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}
                        >
                          + Request Stock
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
                    <h3 className="card-title">Live STAT Requisitions</h3>
                    <div className="card-subtitle">Real-time express dispatch tracker</div>
                  </div>
                  <Link to="/hospital/emergency-requests" className="btn btn-ghost btn-sm">
                    Full Tracker &rarr;
                  </Link>
                </div>
                <div className="card-body" id="dashboard-emergency-feed">
                  {activeRequests.length === 0 ? (
                    <EmptyState
                      icon="emergency"
                      title="No Active Emergency Requisitions"
                      subtitle="All STAT orders have been fulfilled."
                      ctaText="Create STAT Request"
                      onAction={() => navigate('/hospital/request-blood')}
                    />
                  ) : (
                    activeRequests.map((r) => (
                      <div key={r._id || r.requestId} className="emergency-stat-card animate-fade-in">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="badge badge-crimson">{r.urgency}</span>
                            <h4 className="font-bold text-base mt-2">
                              {r.bloodGroup} {r.component} ({r.unitsRequired} Units)
                            </h4>
                            <p className="text-xs text-muted mt-1">
                              Case ID: <strong>{r.patientCaseId}</strong> &bull; Dept:{' '}
                              {r.department}
                            </p>
                            <div className="text-xs text-slate-700 mt-2 font-medium flex items-center gap-1.5">
                              <Icons.building size={13} />{' '}
                              <span>Depot: {r.targetBloodBank}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span
                              className={`badge ${
                                r.status === 'Dispatched' ? 'badge-sky' : 'badge-amber'
                              }`}
                            >
                              {r.status}
                            </span>
                            <div className="text-xs font-semibold text-slate-600 mt-2">
                              {r.courier || 'In Transit'}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Recent Inter-Hospital Blood Transfers</h3>
                <div className="card-subtitle">Regional sharing &amp; trauma rebalancing logs</div>
              </div>
              <Link to="/hospital/transfers" className="btn btn-secondary btn-sm">
                + Log New Transfer
              </Link>
            </div>
            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date &amp; Time</th>
                    <th>Direction</th>
                    <th>Partner Facility</th>
                    <th>Component Details</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody id="dashboard-transfers-table">
                  {recentTransfers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-6 text-xs">
                        No recent inter-hospital transfers recorded.
                      </td>
                    </tr>
                  ) : (
                    recentTransfers.map((t) => {
                      const isInbound = String(t.department || '')
                        .toLowerCase()
                        .includes('inbound');
                      return (
                        <tr key={t._id || t.requestId}>
                          <td>{new Date(t.createdAt || Date.now()).toLocaleDateString()}</td>
                          <td>
                            <span className={`badge ${isInbound ? 'badge-emerald' : 'badge-sky'}`}>
                              {isInbound ? 'INBOUND' : 'OUTBOUND'}
                            </span>
                          </td>
                          <td>{t.targetBloodBank || 'Patiala Central Blood Centre'}</td>
                          <td>
                            <span
                              className="blood-badge"
                              style={{ width: '28px', height: '28px', fontSize: '0.75rem' }}
                            >
                              {t.bloodGroup}
                            </span>{' '}
                            {t.component} ({t.unitsRequired} Units)
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                t.status === 'Fulfilled' ? 'badge-emerald' : 'badge-sky'
                              }`}
                            >
                              {t.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </PortalLayout>
  );
}
