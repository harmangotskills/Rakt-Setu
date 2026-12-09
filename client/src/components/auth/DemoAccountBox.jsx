import React from 'react';

export function DemoAccountBox({
  label = 'Demo Account',
  email,
  password = 'Password@123',
  onAutoFill,
}) {
  return (
    <div className="demo-account-box">
      <div className="demo-account-info">
        <strong>{label}:</strong> <code>{email}</code>
        <br />
        <span>
          Password: <code>{password}</code>
        </span>
      </div>
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        id="btn-autofill-demo"
        onClick={onAutoFill}
      >
        Auto Fill
      </button>
    </div>
  );
}
