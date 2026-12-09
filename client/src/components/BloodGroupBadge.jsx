import React from 'react';

export function BloodGroupBadge({ group, size = 'md', className = '', style }) {
  const sizeStyles =
    size === 'sm'
      ? { width: '28px', height: '28px', fontSize: '0.75rem', padding: 0 }
      : size === 'lg'
      ? { width: '44px', height: '44px', fontSize: '1.1rem', padding: 0 }
      : undefined;

  return (
    <span
      className={`blood-badge ${className}`.trim()}
      style={{ ...sizeStyles, ...style }}
    >
      {group}
    </span>
  );
}
