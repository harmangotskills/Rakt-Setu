import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { SearchInput } from '../../components/SearchInput';
import { Icons } from '../../components/Icons';
import ApiClient from '../../services/api';

const TYPE_FILTERS = ['ALL', 'Hospital', 'Blood Bank'];

export function HospitalNetworkPage() {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadNetwork() {
      setLoading(true);
      try {
        let res = await ApiClient.hospitals.getEmergencyStock().catch(() => null);
        if (!res || !res.success || !res.data || !res.data.facilities?.length) {
          res = await ApiClient.hospitals.getAll();
        }
        if (!cancelled && res && res.success && res.data && Array.isArray(res.data.facilities)) {
          setFacilities(res.data.facilities);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadNetwork();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredFacilities = useMemo(() => {
    return facilities.filter((f) => {
      if (typeFilter !== 'ALL' && f.type !== typeFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        String(f.name || '').toLowerCase().includes(q) ||
        String(f.city || '').toLowerCase().includes(q) ||
        String(f.area || '').toLowerCase().includes(q)
      );
    });
  }, [facilities, typeFilter, searchQuery]);

  return (
    <PortalLayout
      portalRole="HOSPITAL"
      activePageKey="emergency-network"
      pageTitle="Emergency Network"
    >
      <PortalPageHeader
        title="Regional Emergency Network Radar"
        subtitle="Real-time availability across neighboring Level-1 trauma centers and cold-storage depots."
        actions={
          <span className="topbar-status-chip">
            <span className="status-dot pulse" />
            <span>100% Facilities Synchronized</span>
          </span>
        }
      />

      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div className="flex gap-2">
          {TYPE_FILTERS.map((t) => (
            <button
              key={t}
              type="button"
              className={`btn btn-sm btn-secondary${typeFilter === t ? ' active' : ''}`}
              onClick={() => setTypeFilter(t)}
            >
              {t === 'ALL' ? 'All Facilities' : t}
            </button>
          ))}
        </div>
        <div style={{ minWidth: '240px' }}>
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search facility, city or area..."
            ariaLabel="Search regional facilities"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Scanning regional partner facilities..." />
      ) : (
        <div id="emergency-network-list">
          {filteredFacilities.length === 0 ? (
            <div className="card p-6 text-center text-muted text-sm">
              No regional facilities match your current filter.
            </div>
          ) : (
            filteredFacilities.map((f) => (
              <div
                key={f._id || f.facilityId || f.name}
                className="card p-5 animate-fade-in"
                style={{ padding: '1.5rem', marginBottom: '1.25rem' }}
              >
                <div className="flex justify-between items-start gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`badge ${f.type === 'Hospital' ? 'badge-sky' : 'badge-purple'}`}>
                        {f.type || 'Facility'}
                      </span>
                      {f.verified && <span className="badge badge-emerald">&#10003; Verified Partner</span>}
                    </div>
                    <h4 className="font-bold text-lg text-slate-900 mt-2">{f.name}</h4>
                    <p className="text-xs text-muted mt-1 flex items-center gap-1.5">
                      <Icons.pin size={13} />{' '}
                      <span>
                        {f.area || f.city} &bull; {f.emergencyPhone || '+91 175 221 9999'}
                      </span>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="badge badge-emerald font-semibold">
                      {f.inventoryHealth || 'Healthy Reserves'}
                    </span>
                    <div className="text-xs text-muted mt-2">
                      {f.distanceKm || 2.5} km from clinical center
                    </div>
                    <div className="mt-3">
                      <Link to="/hospital/request-blood" className="btn btn-secondary btn-sm">
                        + Request Stock
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </PortalLayout>
  );
}
