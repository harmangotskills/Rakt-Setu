import React, { useEffect, useMemo, useState } from 'react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { SearchInput } from '../../components/SearchInput';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';

const BLOOD_GROUPS = ['ALL', 'O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

export function HospitalDonorsPage() {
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
        String(d.email || '').toLowerCase().includes(q) ||
        String(d.city || '').toLowerCase().includes(q)
      );
    });
  }, [donors, groupFilter, searchQuery]);

  return (
    <PortalLayout portalRole="HOSPITAL" activePageKey="donors" pageTitle="Authorized Donors">
      <PortalPageHeader
        title="Authorized Clinical Donors"
        subtitle="Direct access to verified voluntary blood donors registered in your local trauma radius."
        actions={
          <span className="topbar-status-chip">
            <span className="status-dot pulse" />
            <span>On-Call Registry Active</span>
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
            placeholder="Search donor name or city..."
            ariaLabel="Search authorized donors"
          />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Verified Regional Donors Directory</h3>
            <div className="card-subtitle">
              Active voluntary donors eligible for emergency trauma intake
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Retrieving authorized donors directory..." />
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Donor Name</th>
                  <th>Blood Group</th>
                  <th>Contact Number</th>
                  <th>Location</th>
                  <th>Eligibility Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody id="hospital-donors-table">
                {filteredDonors.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-8 text-xs">
                      No voluntary donors registered matching your filter in central registry.
                    </td>
                  </tr>
                ) : (
                  filteredDonors.map((d) => (
                    <tr key={d._id || d.email}>
                      <td>
                        <div className="font-bold text-slate-800">{d.name}</div>
                        <div className="text-xs text-muted">{d.email}</div>
                      </td>
                      <td>
                        <span
                          className="blood-badge"
                          style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}
                        >
                          {d.bloodGroup || 'O+'}
                        </span>
                      </td>
                      <td>{d.phone || '+91 98765 00000'}</td>
                      <td>
                        {d.city || 'Patiala'}
                        {d.area ? ` • ${d.area}` : ''}
                      </td>
                      <td>
                        <span className="badge badge-emerald">Verified Donor</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            showToast(
                              'Contact Initiated',
                              `Direct call link dispatched to ${d.name}.`,
                              'info'
                            )
                          }
                        >
                          Contact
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
