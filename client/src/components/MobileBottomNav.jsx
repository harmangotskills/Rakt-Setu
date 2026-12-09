import React from 'react';
import { NavLink } from 'react-router-dom';
import { getMobileNavItems, PORTAL_META } from '../utils/navigation';
import { Icons, renderIcon } from './Icons';

export function MobileBottomNav({ portalRole = 'DONOR', activePageKey }) {
  const primaryItems = getMobileNavItems(portalRole);
  const meta = PORTAL_META[portalRole] || { profilePath: '/donor/profile' };

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile bottom navigation">
      {primaryItems.map((item) => (
        <NavLink
          key={item.key}
          to={item.to}
          className={({ isActive }) =>
            `mobile-nav-item ${
              activePageKey ? (item.key === activePageKey ? 'active' : '') : isActive ? 'active' : ''
            }`.trim()
          }
        >
          <span className="mobile-nav-icon">{renderIcon(item.icon)}</span>
          <span>{item.label.split(' ')[0]}</span>
        </NavLink>
      ))}
      <NavLink
        to={meta.profilePath}
        className={({ isActive }) =>
          `mobile-nav-item ${
            activePageKey ? (activePageKey === 'profile' ? 'active' : '') : isActive ? 'active' : ''
          }`.trim()
        }
      >
        <span className="mobile-nav-icon">
          <Icons.user />
        </span>
        <span>Profile</span>
      </NavLink>
    </nav>
  );
}
