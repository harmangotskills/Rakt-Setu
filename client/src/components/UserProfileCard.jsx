import React from 'react';
import { mapServerRoleToPortalRole } from '../utils/session';

export function resolveSafePortalSession(portalRole, session) {
  const normalizedRole = mapServerRoleToPortalRole(portalRole) || 'DONOR';
  const isSuperAdmin =
    session &&
    (session.role === 'SUPER_ADMIN' || session.actualRole === 'SUPER_ADMIN');

  if (!session || (mapServerRoleToPortalRole(session.role) !== normalizedRole && !isSuperAdmin)) {
    return {
      name:
        normalizedRole === 'DONOR'
          ? 'Blood Donor'
          : normalizedRole === 'HOSPITAL'
          ? 'Clinical Staff'
          : 'Depot Admin',
      email:
        normalizedRole === 'DONOR'
          ? 'donor@raktsetu.org'
          : normalizedRole === 'HOSPITAL'
          ? 'staff@cityhospital.org'
          : 'admin@raktsetu.org',
      role: normalizedRole,
      actualRole: normalizedRole,
      facilityName:
        normalizedRole === 'DONOR'
          ? null
          : normalizedRole === 'HOSPITAL'
          ? 'Government Rajindra Hospital, Patiala'
          : 'Patiala Central Blood Centre',
      bloodGroup: null,
      profilePhoto: null
    };
  }

  return session;
}

export function UserProfileCard({ portalRole, session }) {
  const safeSession = resolveSafePortalSession(portalRole, session);
  const initial = safeSession.name ? safeSession.name.charAt(0).toUpperCase() : 'U';

  let primaryDisplayName = '';
  let secondaryDisplayMeta = '';
  let badgeClass = 'badge';
  let badgeText = portalRole;

  const isSuperAdmin =
    safeSession.role === 'SUPER_ADMIN' || safeSession.actualRole === 'SUPER_ADMIN';

  if (isSuperAdmin) {
    primaryDisplayName = safeSession.name || 'System Administrator';
    secondaryDisplayMeta = safeSession.email || 'superadmin@raktsetu.org';
    badgeClass = 'badge badge-purple';
    badgeText = 'SUPER ADMIN';
  } else if (portalRole === 'DONOR' || safeSession.role === 'DONOR') {
    primaryDisplayName = safeSession.name || 'Registered Donor';
    secondaryDisplayMeta = safeSession.email || 'donor@raktsetu.org';
    badgeClass = 'badge badge-crimson';
    badgeText = safeSession.bloodGroup
      ? `Verified Donor • ${safeSession.bloodGroup}`
      : 'Verified Donor';
  } else if (portalRole === 'HOSPITAL' || safeSession.actualRole === 'HOSPITAL_STAFF') {
    primaryDisplayName =
      safeSession.facilityName || 'Government Rajindra Hospital, Patiala';
    secondaryDisplayMeta = `${safeSession.name || 'Clinical Staff'} • ${safeSession.email}`;
    badgeClass = 'badge badge-emerald';
    badgeText = 'Hospital Staff';
  } else if (portalRole === 'BLOOD_BANK' || safeSession.actualRole === 'ADMIN') {
    primaryDisplayName =
      safeSession.facilityName || 'Patiala Central Blood Centre';
    secondaryDisplayMeta = `${safeSession.name || 'Depot Administrator'} • ${safeSession.email}`;
    badgeClass = 'badge badge-amber';
    badgeText = 'Blood Bank Admin';
  } else {
    primaryDisplayName = safeSession.name || 'User';
    secondaryDisplayMeta = safeSession.email || '';
  }

  return (
    <div className="sidebar-user-card">
      <div className="sidebar-user-avatar" id="sidebar-user-avatar">
        {safeSession.profilePhoto ? (
          <img
            src={safeSession.profilePhoto}
            alt={primaryDisplayName}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '50%'
            }}
          />
        ) : (
          initial
        )}
      </div>
      <div className="sidebar-user-info">
        <div className="sidebar-user-name" title={primaryDisplayName}>
          {primaryDisplayName}
        </div>
        <div className="sidebar-user-meta" title={secondaryDisplayMeta}>
          {secondaryDisplayMeta}
        </div>
        <div className="sidebar-user-role-badge-row">
          <span
            className={badgeClass}
            style={{
              fontSize: '0.65rem',
              padding: isSuperAdmin ? '2px 6px' : '1px 6px',
              fontWeight: isSuperAdmin ? 700 : 600,
              marginTop: '2px',
              display: 'inline-block'
            }}
          >
            {badgeText}
          </span>
        </div>
      </div>
    </div>
  );
}
