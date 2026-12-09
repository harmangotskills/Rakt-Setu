import React from 'react';
import { Toast } from './Toast';

export function ToastContainer({ toasts = [], onDismiss }) {
  return (
    <div id="toast-container" className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          title={toast.title}
          message={toast.message}
          type={toast.type}
          onDismiss={onDismiss}
        />
      ))}
    </div>
  );
}
