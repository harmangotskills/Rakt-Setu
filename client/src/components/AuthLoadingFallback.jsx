import React from 'react';
import { LoadingSpinner } from './LoadingSpinner';

export function AuthLoadingFallback({ message = 'Verifying secure healthcare session...' }) {
  return (
    <div className="state-container" style={{ minHeight: '100vh' }}>
      <LoadingSpinner size="lg" inline label="Verifying session" />
      <div className="state-title" style={{ marginTop: '14px' }}>
        Rakt-Setu Security Check
      </div>
      <div className="state-subtitle">{message}</div>
    </div>
  );
}
