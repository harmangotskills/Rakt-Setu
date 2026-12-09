import React from 'react';
import { NavLink } from 'react-router-dom';
import { NAV_GROUPS, PORTAL_META } from '../utils/navigation';
import { Icons, renderIcon } from './Icons';
import { UserProfileCard } from './UserProfileCard';

export function Sidebar({
  portalRole = 'DONOR',
  activePageKey,
  session,
  onLogoutClick
}) {
  const groups = NAV_GROUPS[portalRole] || [];
  const meta = PORTAL_META[portalRole];
  const isSuperAdmin =
    session?.role === 'SUPER_ADMIN' || session?.actualRole === 'SUPER_ADMIN';

  return (
    <aside className="sidebar" aria-label="Primary sidebar navigation">
      <div className="sidebar-header">
        <div className="sidebar-logo-icon">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
        </div>
        <div className="sidebar-brand-text">
          <div className="sidebar-brand-name">
            <span>Rakt-</span>
            <span className="brand-accent">Setu</span>
          </div>
          {meta && (
            <span className={`sidebar-role-badge ${meta.badgeClass}`}>
              {meta.badgeLabel}
            </span>
          )}
        </div>
      </div>

      <nav className="sidebar-nav-container">
        {isSuperAdmin && (
          <div className="mb-3" aria-label="Super Admin portal switcher">
            <div className="sidebar-nav-section-title">Universal Oversight</div>
            <div className="flex gap-1 px-2 mb-2 flex-wrap">
              <NavLink
                to="/donor/dashboard"
                className={`btn btn-sm ${portalRole === 'DONOR' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.7rem', padding: '4px 8px' }}
              >
                Donor
              </NavLink>
              <NavLink
                to="/hospital/dashboard"
                className={`btn btn-sm ${portalRole === 'HOSPITAL' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.7rem', padding: '4px 8px' }}
              >
                Hospital
              </NavLink>
              <NavLink
                to="/blood-bank/dashboard"
                className={`btn btn-sm ${portalRole === 'BLOOD_BANK' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.7rem', padding: '4px 8px' }}
              >
                Blood Bank
              </NavLink>
            </div>
          </div>
        )}
        {groups.map((group) => (
          <React.Fragment key={group.section}>
            <div className="sidebar-nav-section-title">{group.section}</div>
            {group.items.map((item) => (
              <NavLink
                key={item.key}
                to={item.to}
                className={({ isActive }) =>
                  `sidebar-link ${
                    activePageKey ? (item.key === activePageKey ? 'active' : '') : isActive ? 'active' : ''
                  }`.trim()
                }
              >
                <span className="sidebar-link-icon">{renderIcon(item.icon)}</span>
                <span>{item.label}</span>
                {item.badge && <span className="sidebar-link-badge">{item.badge}</span>}
              </NavLink>
            ))}
          </React.Fragment>
        ))}
      </nav>

      <div className="sidebar-footer">
        <UserProfileCard portalRole={portalRole} session={session} />
        <button
          type="button"
          className="btn btn-secondary btn-sm w-full btn-action-logout"
          style={{ width: '100%', justifyContent: 'flex-start', gap: '8px' }}
          onClick={onLogoutClick}
        >
          <Icons.logout size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
