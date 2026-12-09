import React, { useEffect, useState } from 'react';

const ICON_COLOR_MAP = {
  success: 'var(--success-color)',
  error: 'var(--emergency-color)',
  warning: 'var(--warning-color)',
  info: 'var(--info-color)'
};

export function Toast({ id, title, message, type = 'success', onDismiss }) {
  const [exiting, setExiting] = useState(false);

  const handleClose = () => {
    setExiting(true);
    setTimeout(() => onDismiss?.(id), 220);
  };

  useEffect(() => {
    return () => setExiting(false);
  }, []);

  return (
    <div
      className={`toast toast-${type}`}
      role={type === 'error' ? 'alert' : 'status'}
      style={
        exiting
          ? { opacity: 0, transform: 'translateX(100%)' }
          : undefined
      }
    >
      <div className="toast-icon">
        <span style={{ color: ICON_COLOR_MAP[type] || ICON_COLOR_MAP.info }}>●</span>
      </div>
      <div className="toast-content">
        <div className="toast-title">{title}</div>
        {message && <div className="toast-message">{message}</div>}
      </div>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={handleClose}
        aria-label="Dismiss notification"
        style={{ padding: '2px 6px', marginLeft: '4px' }}
      >
        ✕
      </button>
    </div>
  );
}
