import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { SearchInput } from '../../components/SearchInput';
import { Icons } from '../../components/Icons';
import { useFacilityProfile } from '../../hooks/useFacilityProfile';
import ApiClient from '../../services/api';
import PrintEngine from '../../utils/printEngine';

export function RequestHistoryPage() {
  const { facility: hospital } = useFacilityProfile('HOSPITAL');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadHistory() {
      setLoading(true);
      try {
        const res = await ApiClient.requests.getAll();
        if (!cancelled && res && res.success && res.data && Array.isArray(res.data.requests)) {
          setRequests(res.data.requests);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadHistory();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredRequests = useMemo(() => {
    if (!searchQuery.trim()) return requests;
    const q = searchQuery.toLowerCase();
    return requests.filter(
      (r) =>
        String(r.requestId || r._id || '').toLowerCase().includes(q) ||
        String(r.bloodGroup || '').toLowerCase().includes(q) ||
        String(r.patientCaseId || '').toLowerCase().includes(q) ||
        String(r.targetBloodBank || '').toLowerCase().includes(q)
    );
  }, [requests, searchQuery]);

  return (
    <PortalLayout
      portalRole="HOSPITAL"
      activePageKey="request-history"
      pageTitle="Requisition Logs"
    >
      <PortalPageHeader
        title="Requisition Logs & Clinical Archive"
        subtitle="Historical audit trail of all routine and emergency blood orders with printable verification slips."
        actions={
          <Link to="/hospital/request-blood" className="btn btn-primary btn-sm">
            + Create Requisition
          </Link>
        }
      />

      <div className="card">
        <div
          className="card-header"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}
        >
          <div>
            <h3 className="card-title">Completed &amp; Dispatched Requisition Archive</h3>
            <div className="card-subtitle">NABH Clinical Compliance Ledger</div>
          </div>
          <div style={{ minWidth: '240px' }}>
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search order ID, blood group, depot..."
              ariaLabel="Search requisition history"
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Retrieving requisition archive..." />
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Requisition ID &amp; Date</th>
                  <th>Priority</th>
                  <th>Component</th>
                  <th>Quantity</th>
                  <th>Target Depot</th>
                  <th>Status</th>
                  <th>Audit Copy</th>
                </tr>
              </thead>
              <tbody id="request-history-table">
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center text-muted py-8 text-xs">
                      No requisition history records found in MongoDB.
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((r) => (
                    <tr key={r._id || r.requestId}>
                      <td>
                        <strong>{r.requestId || r._id}</strong>
                        <br />
                        <span className="text-xs text-muted">
                          {new Date(r.createdAt || Date.now()).toLocaleDateString()}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            String(r.urgency || '').includes('STAT')
                              ? 'badge-crimson'
                              : 'badge-amber'
                          }`}
                        >
                          {r.urgency || 'ROUTINE'}
                        </span>
                      </td>
                      <td>
                        <span
                          className="blood-badge"
                          style={{ width: '28px', height: '28px', fontSize: '0.75rem' }}
                        >
                          {r.bloodGroup}
                        </span>{' '}
                        {r.component}
                      </td>
                      <td>{r.unitsRequired} Units</td>
                      <td>{r.targetBloodBank || 'Patiala Central Blood Centre'}</td>
                      <td>
                        <span
                          className={`badge ${
                            r.status === 'Fulfilled'
                              ? 'badge-emerald'
                              : r.status === 'Cancelled'
                              ? 'badge-slate'
                              : r.status === 'Dispatched'
                              ? 'badge-sky'
                              : 'badge-amber'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => PrintEngine.printRequisitionSlip(r, hospital)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Icons.printer size={13} />
                          <span>Print Slip</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
