import React from 'react';

export function LoadingSpinner({ size = 'md', label = 'Loading...', fullHeight = false, inline = false }) {
  const sizePx = size === 'sm' ? 16 : size === 'lg' ? 36 : 24;
  const borderWidth = size === 'sm' ? 2 : 3;

  const spinnerNode = (
    <span
      role="status"
      aria-label={label}
      style={{
        display: 'inline-block',
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        border: `${borderWidth}px solid var(--slate-200)`,
        borderTopColor: 'var(--crimson-primary)',
        borderRadius: '50%',
        animation: 'rs-spin 0.75s linear infinite',
        flexShrink: 0
      }}
    />
  );

  if (inline) {
    return spinnerNode;
  }

  return (
    <div
      className="state-container"
      style={fullHeight ? { minHeight: '60vh' } : { padding: '32px 16px' }}
    >
      <style>{`@keyframes rs-spin { to { transform: rotate(360deg); } }`}</style>
      {spinnerNode}
      {label && (
        <div className="text-xs text-muted" style={{ marginTop: '10px', fontWeight: 500 }}>
          {label}
        </div>
      )}
    </div>
  );
}
