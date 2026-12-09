import React from 'react';
import { Link } from 'react-router-dom';
import { PORTAL_META } from '../utils/navigation';

export function Breadcrumbs({ portalRole = 'DONOR', pageTitle = 'Overview' }) {
  const meta = PORTAL_META[portalRole] || {
    topbarTitle: 'Portal',
    dashboardPath: '/'
  };

  return (
    <nav className="topbar-breadcrumbs" aria-label="Breadcrumb">
      <Link to={meta.dashboardPath}>{meta.topbarTitle}</Link>
      <span className="separator" aria-hidden="true">/</span>
      <span className="current-page" aria-current="page">
        {pageTitle}
      </span>
    </nav>
  );
}
