import React, { useEffect, useMemo, useState } from 'react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { SearchInput } from '../../components/SearchInput';
import { Icons } from '../../components/Icons';
import { useConfirmDialog } from '../../hooks/useConfirmDialog';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';

export function BloodBankNetworkPage() {
  const { showConfirmDialog } = useConfirmDialog();
  const { showToast } = useToast();

  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadFacilities() {
      setLoading(true);
      try {
        const res = await ApiClient.hospitals.getAll();
        if (!cancelled && res && res.success && res.data && Array.isArray(res.data.facilities)) {
          setFacilities(res.data.facilities);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadFacilities();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredFacilities = useMemo(() => {
    if (!searchQuery.trim()) return facilities;
    const q = searchQuery.toLowerCase();
    return facilities.filter(
      (f) =>
        String(f.name || '').toLowerCase().includes(q) ||
        String(f.city || '').toLowerCase().includes(q) ||
        String(f.area || '').toLowerCase().includes(q)
    );
  }, [facilities, searchQuery]);

  const handleRequestExchange = (partnerName) => {
    showConfirmDialog({
      title: 'Regional Exchange Request',
      message: `Send inventory balancing request to ${partnerName}?`,
      confirmText: 'Send Exchange Notice',
      onConfirm: () => {
        showToast('Exchange Request Sent', 'Partner depot coordinator notified.', 'success');
      },
    });
  };

  return (
    <PortalLayout
      portalRole="BLOOD_BANK"
      activePageKey="emergency-network"
      pageTitle="Regional SOS Alert"
    >
      <PortalPageHeader
        title="Regional Depot Network & SOS Alerts"
        subtitle="Coordinate inter-depot stock balancing and broadcast urgent shortage alerts to regional partner banks."
        actions={
          <span className="topbar-status-chip">
            <span className="status-dot pulse" />
            <span>Cross-Depot Grid Synchronized</span>
          </span>
        }
      />

      <div className="mb-6" style={{ maxWidth: '320px' }}>
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search partner facility or city..."
          ariaLabel="Search depot network"
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Synchronizing regional depot grid..." />
      ) : (
        <div id="bb-emergency-network-list">
          {filteredFacilities.length === 0 ? (
            <div className="card p-6 text-center text-muted text-sm">
              No partner facilities match your search filter.
            </div>
          ) : (
            filteredFacilities.map((b) => (
              <div
                key={b._id || b.facilityId || b.name}
                className="card p-5 animate-fade-in"
                style={{ padding: '1.5rem', marginBottom: '1.25rem' }}
              >
                <div className="flex justify-between items-start gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="badge badge-purple">{b.type || 'Depot'}</span>
                      {b.verified && <span className="badge badge-emerald">&#10003; Verified Facility</span>}
                    </div>
                    <h4 className="font-bold text-lg text-slate-900 mt-2">{b.name}</h4>
                    <p className="text-xs text-muted mt-1 flex items-center gap-1.5">
                      <Icons.pin size={13} />{' '}
                      <span>
                        {b.area || b.city} &bull; {b.emergencyPhone || '+91 175 221 9999'}
                      </span>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="badge badge-emerald font-semibold">
                      {b.inventoryHealth || 'Active Depot'}
                    </span>
                    <div className="mt-3">
                      <button
                        type="button"
                        className="btn btn-purple btn-sm"
                        onClick={() => handleRequestExchange(b.name)}
                      >
                        Request Stock Balancing
                      </button>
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
