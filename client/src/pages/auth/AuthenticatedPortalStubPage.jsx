import React from 'react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../hooks/useAuth';

const PORTAL_TITLES = {
  DONOR: 'Donor Portal',
  HOSPITAL: 'Hospital Center',
  BLOOD_BANK: 'Blood Bank Depot',
};

export function AuthenticatedPortalStubPage({ portalRole = 'DONOR', sectionLabel = 'Dashboard' }) {
  const { session } = useAuth();
  const portalName = PORTAL_TITLES[portalRole] || 'Portal';

  return (
    <PortalLayout portalRole={portalRole} activePageKey="dashboard" pageTitle={sectionLabel}>
      <PortalPageHeader
        title={`${portalName} — ${sectionLabel}`}
        subtitle="Authenticated HttpOnly session active and role-verified."
        actions={<StatusBadge tone="emerald">Session Verified</StatusBadge>}
      />

      <div className="card" style={{ padding: '24px' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '12px' }}>
          Active Session Profile
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            fontSize: '0.875rem',
          }}
        >
          <div>
            <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Account Name</div>
            <strong>{session?.name || 'Verified User'}</strong>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Email</div>
            <strong>{session?.email || '—'}</strong>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Portal Role</div>
            <strong>{session?.role || portalRole}</strong>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>Server Role</div>
            <strong>{session?.actualRole || '—'}</strong>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
