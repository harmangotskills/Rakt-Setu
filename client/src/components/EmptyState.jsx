import React from 'react';
import { renderIcon } from './Icons';

export function EmptyState({
  icon = 'inbox',
  title = 'No Records Found',
  subtitle = '',
  ctaText = '',
  onAction,
  actionNode = null
}) {
  const iconNode = typeof icon === 'string' ? renderIcon(icon, { size: 22 }) : icon;

  return (
    <div className="state-container animate-fade-in">
      {iconNode && <div className="empty-state-icon">{iconNode}</div>}
      <div className="state-title">{title}</div>
      {subtitle && <div className="state-subtitle">{subtitle}</div>}
      {actionNode || (ctaText && onAction ? (
        <button type="button" className="btn btn-primary btn-sm" onClick={onAction}>
          {ctaText}
        </button>
      ) : null)}
    </div>
  );
}
