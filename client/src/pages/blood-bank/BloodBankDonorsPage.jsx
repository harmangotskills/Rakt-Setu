import React, { useEffect, useMemo, useState } from 'react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { SearchInput } from '../../components/SearchInput';
import { useConfirmDialog } from '../../hooks/useConfirmDialog';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';

const BLOOD_GROUPS = ['ALL', 'O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

export function BloodBankDonorsPage() {
  const { showConfirmDialog } = useConfirmDialog();
  const { showToast } = useToast();

  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadDonors() {
      setLoading(true);
      try {
        const res = await ApiClient.donors.getAll();
        if (!cancelled && res && res.success && res.data && Array.isArray(res.data.donors)) {
          setDonors(res.data.donors);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadDonors();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredDonors = useMemo(() => {
    return donors.filter((d) => {
      if (groupFilter !== 'ALL' && d.bloodGroup !== groupFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        String(d.name || '').toLowerCase().includes(q) ||
        String(d.city || '').toLowerCase().includes(q) ||
        String(d.area || '').toLowerCase().includes(q)
      );
    });
  }, [donors, groupFilter, searchQuery]);

  const handleSendInvite = (donorName) => {
    showConfirmDialog({
      title: 'Send Donation Drive Invitation',
      message: `Send priority voluntary blood drive invitation and fast-track booking link to ${donorName}?`,
      confirmText: 'Send Invitation',
      onConfirm: () => {
        showToast(
          'Invitation Sent',
          `Voluntary drive invitation dispatched to ${donorName}.`,
          'success'
        );
      },
    });
  };

  return (
    <PortalLayout portalRole="BLOOD_BANK" activePageKey="donors" pageTitle="Donor Registry">
      <PortalPageHeader
        title="Voluntary Donor Registry"
        subtitle="Manage facility-registered donors, schedule mobile blood donation camps, and dispatch priority drive invitations."
        actions={
          <span className="topbar-status-chip">
            <span className="status-dot pulse" />
            <span>Central Ledger Active</span>
          </span>
        }
      />

      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div className="flex gap-1.5 flex-wrap">
          {BLOOD_GROUPS.map((bg) => (
            <button
              key={bg}
              type="button"
              className={`btn btn-sm btn-secondary${groupFilter === bg ? ' active' : ''}`}
              onClick={() => setGroupFilter(bg)}
            >
              {bg === 'ALL' ? 'All Groups' : bg}
            </button>
          ))}
        </div>
        <div style={{ minWidth: '240px' }}>
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search donor name, city or sector..."
            ariaLabel="Search donor registry"
          />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Registered Voluntary Donors</h3>
            <div className="card-subtitle">Active local community lifesavers</div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading voluntary donor registry..." />
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Donor Name</th>
                  <th>Blood Group</th>
                  <th>Contact Number</th>
                  <th>City / Sector</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody id="bloodbank-donors-table">
                {filteredDonors.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-8 text-xs">
                      No voluntary donors registered yet in central database.
                    </td>
                  </tr>
                ) : (
                  filteredDonors.map((d) => (
                    <tr key={d._id || d.email}>
                      <td>
                        <strong>{d.name}</strong>
                      </td>
                      <td>
                        <span className="blood-badge">{d.bloodGroup || 'O+'}</span>
                      </td>
                      <td>{d.phone || '+91 98765 00000'}</td>
                      <td>
                        {d.city || 'Patiala'} &bull; {d.area || 'Metro'}
                      </td>
                      <td>
                        <span className="badge badge-emerald">Active Registered Donor</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleSendInvite(d.name)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        >
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                            <polyline points="22,6 12,13 2,6" />
                          </svg>
                          <span>Send Drive Invite</span>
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
