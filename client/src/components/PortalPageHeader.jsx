import React from 'react';

export function PortalPageHeader({ title, subtitle, actions = null, className = '', style }) {
  return (
    <div className={`page-header ${className}`.trim()} style={style}>
      <div>
        <h1 className="page-header-title">{title}</h1>
        {subtitle && <p className="page-header-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </div>
  );
}
