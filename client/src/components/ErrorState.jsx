import React from 'react';
import { Icons } from './Icons';

export function ErrorState({
  title = 'Unable to Load Data',
  message = 'A network or server error occurred while retrieving records.',
  onRetry,
  retryText = 'Try Again'
}) {
  return (
    <div className="state-container animate-fade-in" role="alert">
      <div
        className="empty-state-icon"
        style={{ backgroundColor: 'var(--emergency-bg)', color: 'var(--emergency-color)' }}
      >
        <Icons.alertTriangle size={22} />
      </div>
      <div className="state-title">{title}</div>
      {message && <div className="state-subtitle">{message}</div>}
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          {retryText}
        </button>
      )}
    </div>
  );
}
