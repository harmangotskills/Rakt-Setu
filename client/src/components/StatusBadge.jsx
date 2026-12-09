import React from 'react';

const TONE_MAP = {
  emerald: 'badge-emerald',
  crimson: 'badge-crimson',
  amber: 'badge-amber',
  sky: 'badge-sky',
  slate: 'badge-slate',
  purple: 'badge-purple'
};

function inferTone(label = '') {
  const normalized = String(label).toLowerCase();
  if (
    normalized.includes('confirmed') ||
    normalized.includes('fulfilled') ||
    normalized.includes('completed') ||
    normalized.includes('verified') ||
    normalized.includes('adequate') ||
    normalized.includes('optimal') ||
    normalized.includes('approved') ||
    normalized.includes('available')
  ) {
    return 'emerald';
  }
  if (
    normalized.includes('dispatched') ||
    normalized.includes('in transit') ||
    normalized.includes('reserved')
  ) {
    return 'sky';
  }
  if (
    normalized.includes('critical') ||
    normalized.includes('stat') ||
    normalized.includes('low') ||
    normalized.includes('rejected') ||
    normalized.includes('expired')
  ) {
    return 'crimson';
  }
  if (
    normalized.includes('pending') ||
    normalized.includes('high') ||
    normalized.includes('moderate')
  ) {
    return 'amber';
  }
  if (normalized.includes('super admin')) {
    return 'purple';
  }
  return 'slate';
}

export function StatusBadge({ children, label, tone, className = '', style }) {
  const display = children !== undefined ? children : label;
  const resolvedTone = tone || inferTone(display);
  const badgeClass = TONE_MAP[resolvedTone] || 'badge-slate';

  return (
    <span className={`badge ${badgeClass} ${className}`.trim()} style={style}>
      {display}
    </span>
  );
}
