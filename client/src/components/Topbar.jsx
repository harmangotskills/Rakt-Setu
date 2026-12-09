import React, { useEffect, useState } from 'react';
import { Breadcrumbs } from './Breadcrumbs';
import { Icons } from './Icons';

function formatClockTime() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

export function Topbar({ portalRole = 'DONOR', pageTitle = 'Overview', session, onLogoutClick }) {
  const [clockText, setClockText] = useState(formatClockTime);

  useEffect(() => {
    const interval = setInterval(() => {
      setClockText(formatClockTime());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const isSuperAdmin =
    session &&
    (session.role === 'SUPER_ADMIN' || session.actualRole === 'SUPER_ADMIN');

  return (
    <header className="topbar">
      <Breadcrumbs portalRole={portalRole} pageTitle={pageTitle} />

      <div
        className="topbar-actions"
        style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
      >
        <div className="topbar-status-chip" title="Live Telemetry: Node Active">
          <span
            className="status-dot pulse"
            style={{ backgroundColor: '#10B981' }}
          />
          <span>
            Live Node • <span id="topbar-live-clock">{clockText}</span>
          </span>
        </div>

        {isSuperAdmin && (
          <span
            className="badge badge-purple"
            style={{ fontSize: '0.65rem', padding: '2px 8px', fontWeight: 700 }}
          >
            SUPER ADMIN
          </span>
        )}

        <button
          type="button"
          className="btn btn-ghost btn-icon btn-action-logout"
          title="Sign Out"
          aria-label="Sign Out"
          onClick={onLogoutClick}
        >
          <Icons.logout size={16} />
        </button>
      </div>
    </header>
  );
}
